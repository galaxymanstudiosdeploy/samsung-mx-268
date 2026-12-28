/**
 * Official Best Buy Developer API 6-Hour Sync for Store #268 (Concord Mills, NC)
 * Updates assets/products/floor-sheet.json with live Best Buy pricing, promos,
 * SKUs, and real-time Store #268 in-stock / pickup availability across all 6 MX categories.
 *
 * Requires environment variable BESTBUY_API_KEY (from developer.bestbuy.com).
 * Run manually:  BESTBUY_API_KEY=your_key node scripts/sync-bestbuy-store268.mjs
 * Runs automatically every 6 hours via .github/workflows/sync-bestbuy-store268.yml
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MX_CATEGORIES } from '../src/data/catalog.js';
import { CLASS_BBY_RULES } from '../src/services/bestbuy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FLOOR_SHEET_PATH = path.join(ROOT, 'assets', 'products', 'floor-sheet.json');

const API_KEY = (process.env.BESTBUY_API_KEY || '').trim();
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

  // Enrich with real-time Store #268 availability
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

async function main() {
  if (!API_KEY) {
    console.log(
      'BESTBUY_API_KEY is not configured yet. Skipping automated sync cleanly.\n' +
        'To enable 6-hour automatic Store #268 updates:\n' +
        '  GitHub Repo -> Settings -> Secrets and variables -> Actions -> New repository secret -> BESTBUY_API_KEY'
    );
    return;
  }

  const rawSheet = await fs.readFile(FLOOR_SHEET_PATH, 'utf8');
  const sheet = JSON.parse(rawSheet);
  sheet.tierPricing = sheet.tierPricing || {};
  sheet.variantOverrides = sheet.variantOverrides || {};

  const nowIso = new Date().toISOString();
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

  sheet.checkedDate = formatTodayStamp();
  sheet.updatedAt = nowIso;

  await fs.writeFile(FLOOR_SHEET_PATH, `${JSON.stringify(sheet, null, 2)}\n`, 'utf8');
  console.log(
    `Best Buy Store #${STORE_ID} sync finished: ${classesChecked} classes checked, ${pricesUpdated} deals updated, ${stockUpdated} stock statuses updated.`
  );
}

main().catch((err) => {
  console.error('Best Buy Store sync failed:', err);
  process.exitCode = 1;
});
