/**
 * Official 6-Hour Sync for Store #268 (Concord Mills, NC)
 * Supports TWO automated sources (either or both via GitHub Repository Secrets):
 *   1. FEED_URL        — Google Workspace Sheets Published CSV OR ScrapeHero Cloud CSV/JSON URL
 *   2. BESTBUY_API_KEY — Official Best Buy Developer API key (from developer.bestbuy.com)
 *
 * Updates assets/products/floor-sheet.json cleanly and chains into GitHub Pages + APK OTA sync.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MX_CATEGORIES } from '../src/data/catalog.js';
import { CLASS_BBY_RULES } from '../src/services/bestbuy.js';
import { mapFeedTextToFloorUpdates } from '../src/services/feedImporter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FLOOR_SHEET_PATH = path.join(ROOT, 'assets', 'products', 'floor-sheet.json');

const API_KEY = (process.env.BESTBUY_API_KEY || '').trim();
const FEED_URL = (process.env.FEED_URL || '').trim();
const STORE_ID = (process.env.BESTBUY_STORE_ID || '268').replace(/[^0-9]/g, '') || '268';
const SHOW_FIELDS =
  'sku,name,modelNumber,color,condition,regularPrice,salePrice,onSale,dollarSavings,onlineAvailability,inStoreAvailability,inStorePickup';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function formatTodayStamp() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/New_York'
  });
}

function buildTierKey(modelId, sel) {
  const parts = [modelId];
  if (sel.size) parts.push(sel.size);
  if (sel.storage) parts.push(sel.storage);
  if (sel.connectivity) parts.push(sel.connectivity);
  if (sel.carrier && sel.carrier !== 'Unlocked') parts.push(sel.carrier);
  return parts.join('::');
}

function buildVariantKey(modelId, sel) {
  const parts = [modelId];
  if (sel.size) parts.push(sel.size);
  if (sel.storage) parts.push(sel.storage);
  if (sel.connectivity) parts.push(sel.connectivity);
  if (sel.carrier && sel.carrier !== 'Unlocked') parts.push(sel.carrier);
  if (sel.color) parts.push(sel.color);
  return parts.join('::');
}

async function fetchBbyJson(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Best Buy API HTTP ${res.status}: ${body.slice(0, 180)}`);
  }
  return res.json();
}

async function fetchClassLiveProducts(classId, size) {
  const rule = CLASS_BBY_RULES[classId];
  if (!rule) return [];

  const filter = rule.filter(size);
  const url = `https://api.bestbuy.com/v1/products((${encodeURIComponent(filter)}))?apiKey=${encodeURIComponent(
    API_KEY
  )}&format=json&pageSize=25&show=${encodeURIComponent(SHOW_FIELDS)}`;
  const data = await fetchBbyJson(url);
  let products = Array.isArray(data.products) ? data.products : [];

  if (products.length === 0 && rule.fallbackFilter) {
    await sleep(350);
    const fbFilter = rule.fallbackFilter(size);
    const fbUrl = `https://api.bestbuy.com/v1/products((${encodeURIComponent(fbFilter)}))?apiKey=${encodeURIComponent(
      API_KEY
    )}&format=json&pageSize=25&show=${encodeURIComponent(SHOW_FIELDS)}`;
    const fbData = await fetchBbyJson(fbUrl);
    products = Array.isArray(fbData.products) ? fbData.products : [];
  }

  const skus = [...new Set(products.map((p) => String(p.sku || '')).filter(Boolean))].slice(0, 25);
  const inStockSkuSet = new Set();
  let storeChecked = false;

  if (skus.length > 0) {
    await sleep(350);
    try {
      const storeUrl = `https://api.bestbuy.com/v1/products(sku%20in(${skus.join(
        ','
      )}))+stores(storeId=${STORE_ID})?apiKey=${encodeURIComponent(API_KEY)}&format=json&pageSize=25&show=sku,stores.storeId`;
      const storeData = await fetchBbyJson(storeUrl);
      storeChecked = true;
      for (const sp of storeData.products || []) {
        if (sp?.sku && Array.isArray(sp.stores) && sp.stores.length > 0) {
          inStockSkuSet.add(String(sp.sku));
        }
      }
    } catch (err) {
      console.warn(`Store #${STORE_ID} availability enrichment skipped for ${classId}:`, err.message);
    }
  }

  return products.map((p) => ({
    ...p,
    sku: String(p.sku),
    inStockAtStore: inStockSkuSet.has(String(p.sku)),
    storeAvailabilityChecked: storeChecked
  }));
}

async function syncFromUniversalFeed(sheet, nowIso) {
  const res = await fetch(FEED_URL, {
    headers: { Accept: 'text/csv, application/json, text/plain, */*' },
    redirect: 'follow'
  });
  if (!res.ok) {
    throw new Error(`FEED_URL returned HTTP ${res.status}`);
  }
  const rawText = await res.text();
  const mapped = mapFeedTextToFloorUpdates(rawText, sheet);

  for (const [tierKey, patch] of Object.entries(mapped.tierUpdates)) {
    const next = { ...(sheet.tierPricing[tierKey] || {}) };
    if (patch.salePrice === '') delete next.salePrice;
    else if (typeof patch.salePrice === 'number') next.salePrice = patch.salePrice;
    if (typeof patch.msrpOverride === 'number') next.msrpOverride = patch.msrpOverride;
    if (patch.promoNote) next.promoNote = patch.promoNote;
    if (Object.keys(next).filter((k) => k !== 'updatedAt').length === 0) {
      delete sheet.tierPricing[tierKey];
    } else {
      next.updatedAt = nowIso;
      sheet.tierPricing[tierKey] = next;
    }
  }

  for (const item of mapped.variantUpdates) {
    const next = { ...(sheet.variantOverrides[item.variantKey] || {}) };
    if (item.sku) next.sku = item.sku;
    if (item.stockStatus) {
      next.stockStatus = item.stockStatus;
      next.stockCheckedAt = nowIso;
    }
    if (typeof item.stockQty === 'number') next.stockQty = item.stockQty;
    if (item.pickupNote) next.pickupNote = item.pickupNote;
    next.updatedAt = nowIso;
    sheet.variantOverrides[item.variantKey] = next;
  }

  console.log(
    `Universal FEED_URL sync (${mapped.format.toUpperCase()}): matched ${mapped.matchedRows}/${mapped.totalRows} rows (${mapped.priceUpdatesCount} prices, ${mapped.stockUpdatesCount} stock entries).`
  );
  return mapped.matchedRows > 0;
}

async function syncFromBestBuyApi(sheet, nowIso) {
  let classesChecked = 0;
  let pricesUpdated = 0;
  let stockUpdated = 0;

  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      const size = cls.sizes ? cls.sizes[0].label : null;
      try {
        const products = await fetchClassLiveProducts(cls.id, size);
        classesChecked += 1;

        for (const model of cls.models || []) {
          const v = model.variants || {};
          const carriers = v.carriers?.length ? v.carriers.map((c) => c.label) : [null];
          const storages = v.storage?.length ? v.storage.map((s) => s.label) : [null];
          const defaultColor = v.colors?.[0]?.name || null;

          for (const carrier of carriers) {
            for (const storage of storages) {
              const match = products.find((p) => {
                const pName = String(p.name || '').toLowerCase();
                if (!pName.includes(model.name.toLowerCase())) return false;
                if (storage && !pName.includes(storage.toLowerCase())) return false;
                if (carrier === 'AT&T' && !/\bat&t\b/i.test(pName)) return false;
                if (carrier === 'Verizon' && !/\bverizon\b/i.test(pName)) return false;
                if (carrier === 'Unlocked' && (/\bat&t\b/i.test(pName) || /\bverizon\b/i.test(pName))) return false;
                return true;
              });

              if (!match) continue;
              const sel = {
                carrier,
                size: size || v.sizes?.[0]?.label || null,
                storage,
                connectivity: v.connectivity?.[0]?.label || null,
                color: defaultColor
              };

              const tierKey = buildTierKey(model.id, sel);
              const variantKey = buildVariantKey(model.id, sel);

              if (match.onSale && typeof match.salePrice === 'number') {
                const savings =
                  typeof match.dollarSavings === 'number'
                    ? match.dollarSavings
                    : match.regularPrice && match.regularPrice > match.salePrice
                      ? +(match.regularPrice - match.salePrice).toFixed(2)
                      : 0;
                sheet.tierPricing[tierKey] = {
                  ...(sheet.tierPricing[tierKey] || {}),
                  salePrice: +match.salePrice.toFixed(2),
                  promoNote: `${carrier && carrier !== 'Unlocked' ? `${carrier} ` : 'Best Buy '}Live Deal · Save $${savings.toFixed(savings % 1 === 0 ? 0 : 2)}`,
                  updatedAt: nowIso
                };
                pricesUpdated += 1;
              }

              if (match.storeAvailabilityChecked || match.inStockAtStore || match.onlineAvailability) {
                const stockStatus = match.inStockAtStore
                  ? 'in_stock'
                  : match.onlineAvailability
                    ? 'order'
                    : 'out_of_stock';
                const prev = sheet.variantOverrides[variantKey] || {};
                sheet.variantOverrides[variantKey] = {
                  ...prev,
                  sku: match.sku,
                  stockStatus,
                  pickupNote: match.inStockAtStore
                    ? `Pickup Today · 1 hr (#${STORE_ID} Live)`
                    : match.onlineAvailability
                      ? `Ship to Store #${STORE_ID} · 2–3 days`
                      : `Out of Stock · #${STORE_ID}`,
                  stockCheckedAt: nowIso,
                  updatedAt: nowIso
                };
                stockUpdated += 1;
              }
            }
          }
        }
        await sleep(350);
      } catch (err) {
        console.warn(`Sync warning for ${cls.id}:`, err.message);
      }
    }
  }

  console.log(
    `Best Buy API sync finished: ${classesChecked} classes checked, ${pricesUpdated} deals updated, ${stockUpdated} stock statuses updated.`
  );
  return pricesUpdated > 0 || stockUpdated > 0;
}

async function main() {
  if (!FEED_URL && !API_KEY) {
    console.log(
      'Neither FEED_URL nor BESTBUY_API_KEY is configured yet. Skipping automated sync cleanly.\n' +
        'To enable 6-hour automatic Store #268 updates, add either secret under:\n' +
        '  GitHub Repo -> Settings -> Secrets and variables -> Actions -> New repository secret:\n' +
        '    - FEED_URL (Google Workspace Sheet published CSV OR ScrapeHero Cloud CSV/JSON URL)\n' +
        '    - BESTBUY_API_KEY (Official Best Buy Developer API key)'
    );
    return;
  }

  const rawSheet = await fs.readFile(FLOOR_SHEET_PATH, 'utf8');
  const sheet = JSON.parse(rawSheet);
  sheet.tierPricing = sheet.tierPricing || {};
  sheet.variantOverrides = sheet.variantOverrides || {};

  const nowIso = new Date().toISOString();
  let changed = false;

  if (FEED_URL) {
    changed = (await syncFromUniversalFeed(sheet, nowIso)) || changed;
  }
  if (API_KEY) {
    changed = (await syncFromBestBuyApi(sheet, nowIso)) || changed;
  }

  if (changed) {
    sheet.checkedDate = formatTodayStamp();
    sheet.updatedAt = nowIso;
    await fs.writeFile(FLOOR_SHEET_PATH, `${JSON.stringify(sheet, null, 2)}\n`, 'utf8');
  }
}

main().catch((err) => {
  console.error('Store #268 sync failed:', err);
  process.exitCode = 1;
});
