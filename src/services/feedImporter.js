/**
 * Universal Price, Promo & Store #268 Stock Feed Importer
 * Zero-dependency ES Module shared across Browser, Android APK, and Node.js GitHub Actions.
 *
 * Accepts:
 *  - ScrapeHero Cloud CSV or JSON exports
 *  - Google Sheets published CSV (from your Google Workspace sheet)
 *  - Store #268 downloadable CSV template or custom Excel/CSV/JSON feeds
 */

import { MX_CATEGORIES } from '../data/catalog.js';

/**
 * RFC-4180 compliant CSV parser (handles quoted commas, escaped quotes, CRLF, UTF-8 BOM).
 */
export function parseCsvText(rawText) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) =>
    h
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
  );

  const objects = [];
  for (let r = 1; r < rows.length; r += 1) {
    const line = rows[r];
    const obj = {};
    for (let c = 0; c < headers.length; c += 1) {
      if (!headers[c]) continue;
      obj[headers[c]] = line[c] !== undefined ? line[c] : '';
    }
    objects.push(obj);
  }
  return objects;
}

/**
 * Parse raw CSV or JSON string into a normalized array of row objects.
 */
export function parseFeedText(rawText) {
  const trimmed = String(rawText || '').trim().replace(/^\uFEFF/, '');
  if (!trimmed) return { format: 'empty', rows: [] };

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      let list = [];
      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (parsed && typeof parsed === 'object') {
        const arrayCandidate =
          parsed.products ||
          parsed.items ||
          parsed.data ||
          parsed.results ||
          parsed.rows ||
          parsed.records;
        if (Array.isArray(arrayCandidate)) {
          list = arrayCandidate;
        } else {
          list = [parsed];
        }
      }

      const normalized = list
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const out = {};
          for (const [k, v] of Object.entries(item)) {
            const normKey = String(k)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '_')
              .replace(/^_|_$/g, '');
            out[normKey] = v;
          }
          return out;
        });

      return { format: 'json', rows: normalized };
    } catch (err) {
      throw new Error(`Invalid JSON feed: ${err.message}`);
    }
  }

  return { format: 'csv', rows: parseCsvText(trimmed) };
}

function pickField(row, keys) {
  for (const k of keys) {
    const val = row[k];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return val;
    }
  }
  return '';
}

function parsePriceNumber(raw) {
  if (typeof raw === 'number' && !Number.isNaN(raw) && raw >= 0) return +raw.toFixed(2);
  const str = String(raw ?? '').trim();
  if (!str) return null;
  const cleaned = str.replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isNaN(num) || num < 0 ? null : +num.toFixed(2);
}

function parseIntNumber(raw) {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return Math.max(0, Math.round(raw));
  const str = String(raw ?? '').trim();
  if (!str) return null;
  const cleaned = str.replace(/[^0-9]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isNaN(num) ? null : Math.max(0, Math.round(num));
}

function normalizeStockStatus(rawStatus, rawPickup, qty) {
  const combined = `${String(rawStatus ?? '')} ${String(rawPickup ?? '')}`.toLowerCase().trim();

  if (/\b(out_of_stock|out of stock|sold_out|sold out|unavailable|not available|no stock)\b/.test(combined) || combined === 'false' || combined === 'no') {
    return 'out_of_stock';
  }
  if (/\b(low_stock|low stock|few left|limited|only \d+ left)\b/.test(combined)) {
    return 'low_stock';
  }
  if (/\b(order|ship_to_store|ship to store|shipping only|backorder|preorder|pre-order|delivery only)\b/.test(combined)) {
    return 'order';
  }
  if (/\b(in_stock|in stock|available|add_to_cart|add to cart|ready in|pickup today|pick up today|ready today)\b/.test(combined) || combined === 'true' || combined === 'yes') {
    return 'in_stock';
  }
  if (typeof qty === 'number') {
    if (qty === 0) return 'out_of_stock';
    if (qty <= 2) return 'low_stock';
    return 'in_stock';
  }
  return null;
}

function buildCatalogSearchIndex() {
  const items = [];
  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      for (const model of cls.models || []) {
        items.push({
          cat,
          cls,
          model,
          normName: model.name.toLowerCase().replace(/\s+/g, ' ').trim(),
          normId: model.id.toLowerCase()
        });
      }
    }
  }
  // Longest model name first so "Galaxy S26 Ultra" matches before "Galaxy S26",
  // "Galaxy Tab S10 FE+" before "Galaxy Tab S10 FE", "Galaxy Book6 Pro" before "Galaxy Book6"
  items.sort((a, b) => b.normName.length - a.normName.length);
  return items;
}

const CATALOG_INDEX = buildCatalogSearchIndex();

function findMatchingModel(row, existingSkuToModelMap = {}) {
  const rawModelId = String(pickField(row, ['model_id', 'modelid', 'id'])).trim().toLowerCase();
  if (rawModelId) {
    const exactId = CATALOG_INDEX.find((it) => it.normId === rawModelId);
    if (exactId) return exactId;
  }

  const rawSku = String(pickField(row, ['sku', 'product_id', 'bby_sku'])).replace(/[^0-9]/g, '');
  if (rawSku && existingSkuToModelMap[rawSku]) {
    const bySku = CATALOG_INDEX.find((it) => it.normId === existingSkuToModelMap[rawSku]);
    if (bySku) return bySku;
  }

  const rawTitle = String(
    pickField(row, ['model', 'model_name', 'product_name', 'title', 'name', 'device', 'product'])
  )
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  if (!rawTitle) return null;

  // Normalize common retail variations ("Plus" <-> "+", "5G" optional)
  const titlePlusNorm = rawTitle.replace(/\bplus\b/g, '+').replace(/\s*\+/g, '+');

  for (const item of CATALOG_INDEX) {
    const target = item.normName;
    const targetNo5g = target.replace(/\s+5g\b/g, '');
    if (rawTitle.includes(target) || titlePlusNorm.includes(target)) return item;
    if (targetNo5g.length >= 9 && (rawTitle.includes(targetNo5g) || titlePlusNorm.includes(targetNo5g))) {
      return item;
    }
  }

  return null;
}

function detectSelectionForModel(model, row, fullText) {
  const v = model.variants || {};
  const textLower = fullText.toLowerCase();

  // Carrier
  let carrier = v.carriers?.[0]?.label || null;
  if (v.carriers?.length) {
    const rawCarrier = String(pickField(row, ['carrier', 'network', 'activation'])).toLowerCase();
    const hay = `${rawCarrier} ${textLower}`;
    if (/\b(at&t|att)\b/i.test(hay) && v.carriers.some((c) => c.label === 'AT&T')) {
      carrier = 'AT&T';
    } else if (/\b(verizon|vzw)\b/i.test(hay) && v.carriers.some((c) => c.label === 'Verizon')) {
      carrier = 'Verizon';
    } else if (/\bunlocked\b/i.test(hay) && v.carriers.some((c) => c.label === 'Unlocked')) {
      carrier = 'Unlocked';
    }
  }

  // Size (Watches 40mm/44mm/46mm/47mm, Galaxy Books 14"/16", Galaxy Ring Size 5..13)
  let size = v.sizes?.[0]?.label || null;
  if (v.sizes?.length) {
    const rawSize = String(pickField(row, ['size', 'case_size', 'screen_size', 'ring_size'])).toLowerCase();
    const hay = `${rawSize} ${textLower}`;
    const matchedSize = v.sizes.find((sz) => {
      const lbl = sz.label.toLowerCase();
      const digits = lbl.replace(/[^0-9.]/g, '');
      if (hay.includes(lbl)) return true;
      if (lbl.endsWith('"') && new RegExp(`\\b${digits}\\s*(?:"|in|inch)\\b`, 'i').test(hay)) return true;
      if (lbl.startsWith('size ') && new RegExp(`\\bsize\\s*${digits}\\b`, 'i').test(hay)) return true;
      return false;
    });
    if (matchedSize) size = matchedSize.label;
  }

  // Storage (128GB, 256GB, 512GB, 1TB, 2TB)
  let storage = v.storage?.[0]?.label || null;
  if (v.storage?.length) {
    const rawStorage = String(pickField(row, ['storage', 'capacity', 'memory', 'ssd'])).toLowerCase();
    const hay = `${rawStorage} ${textLower}`;
    const matchedStorage = v.storage.find((st) =>
      new RegExp(`\\b${st.label.replace(/\s+/g, '\\s*')}\\b`, 'i').test(hay)
    );
    if (matchedStorage) storage = matchedStorage.label;
  }

  // Connectivity (Wi-Fi / BT vs LTE)
  let connectivity = v.connectivity?.[0]?.label || null;
  if (v.connectivity?.length) {
    const rawConn = String(pickField(row, ['connectivity', 'wireless', 'cellular'])).toLowerCase();
    const hay = `${rawConn} ${textLower}`;
    if (/\b(lte|cellular|4g|5g\s*lte)\b/i.test(hay)) {
      const lteOpt = v.connectivity.find((c) => /lte/i.test(c.label));
      if (lteOpt) connectivity = lteOpt.label;
    } else if (/\b(wi-?fi|bluetooth|bt|gps)\b/i.test(hay)) {
      const wifiOpt = v.connectivity.find((c) => /wi-?fi|bt/i.test(c.label));
      if (wifiOpt) connectivity = wifiOpt.label;
    }
  }

  // Color
  let color = v.colors?.[0]?.name || null;
  if (v.colors?.length) {
    const rawColor = String(pickField(row, ['color', 'finish', 'colour'])).toLowerCase();
    const hay = `${rawColor} ${textLower}`;
    const sortedColors = [...v.colors].sort((a, b) => b.name.length - a.name.length);
    const matchedColor = sortedColors.find((col) => hay.includes(col.name.toLowerCase()));
    if (matchedColor) color = matchedColor.name;
  }

  return { carrier, size, storage, connectivity, color };
}

function buildKeys(modelId, sel) {
  const tierParts = [modelId];
  if (sel.size) tierParts.push(sel.size);
  if (sel.storage) tierParts.push(sel.storage);
  if (sel.connectivity) tierParts.push(sel.connectivity);
  if (sel.carrier && sel.carrier !== 'Unlocked') tierParts.push(sel.carrier);

  const variantParts = [...tierParts];
  if (sel.color) variantParts.push(sel.color);

  return {
    tierKey: tierParts.join('::'),
    variantKey: variantParts.join('::')
  };
}

function computeBaseMsrp(model, sel) {
  const v = model.variants || {};
  let price = typeof model.msrp === 'number' ? model.msrp : 0;
  if (v.storage && sel.storage) {
    const st = v.storage.find((s) => s.label === sel.storage);
    if (st && typeof st.price === 'number') price = st.price;
  }
  if (v.sizes && sel.size) {
    const sz = v.sizes.find((s) => s.label === sel.size);
    if (sz && typeof sz.priceDelta === 'number') price += sz.priceDelta;
  }
  if (v.connectivity && sel.connectivity) {
    const cn = v.connectivity.find((c) => c.label === sel.connectivity);
    if (cn && typeof cn.priceDelta === 'number') price += cn.priceDelta;
  }
  return +price.toFixed(2);
}

/**
 * Parse & map an entire CSV or JSON feed into floor-sheet.json tierUpdates & variantUpdates.
 */
export function mapFeedTextToFloorUpdates(rawText, existingFloorSheet = {}) {
  const { format, rows } = parseFeedText(rawText);

  // Build reverse lookup of saved SKUs -> modelId
  const skuToModel = {};
  for (const [vKey, ov] of Object.entries(existingFloorSheet.variantOverrides || {})) {
    if (ov?.sku) {
      const mId = vKey.split('::')[0];
      skuToModel[String(ov.sku)] = mId;
    }
  }

  const tierUpdates = {};
  const variantUpdates = [];
  const unmatchedSamples = [];
  let matchedRows = 0;

  for (const row of rows) {
    const matched = findMatchingModel(row, skuToModel);
    if (!matched) {
      const label = String(
        pickField(row, ['model', 'product_name', 'title', 'name', 'sku'])
      ).trim();
      if (label && unmatchedSamples.length < 5) unmatchedSamples.push(label);
      continue;
    }

    matchedRows += 1;
    const { model } = matched;
    const fullText = [
      pickField(row, ['model', 'model_name', 'product_name', 'title', 'name']),
      pickField(row, ['carrier', 'network']),
      pickField(row, ['size', 'case_size', 'screen_size']),
      pickField(row, ['storage', 'capacity']),
      pickField(row, ['connectivity', 'wireless']),
      pickField(row, ['color', 'finish'])
    ]
      .filter(Boolean)
      .join(' ');

    const sel = detectSelectionForModel(model, row, fullText);
    const { tierKey, variantKey } = buildKeys(model.id, sel);
    const baseMsrp = computeBaseMsrp(model, sel);

    const regularPrice = parsePriceNumber(
      pickField(row, ['regular_price', 'regularprice', 'original_price', 'msrp', 'list_price'])
    );
    const salePrice = parsePriceNumber(
      pickField(row, ['sale_price', 'saleprice', 'current_price', 'price', 'offer_price', 'floor_price'])
    );
    const rawPromo = String(
      pickField(row, ['promo_note', 'promonote', 'promo', 'deal_note', 'offer', 'savings_text', 'discount'])
    ).trim();

    const refMsrp = regularPrice !== null && regularPrice > 0 ? regularPrice : baseMsrp;
    const isActualSale = salePrice !== null && salePrice > 0 && salePrice < refMsrp - 0.01;

    if (isActualSale || rawPromo || (regularPrice !== null && Math.abs(regularPrice - baseMsrp) > 0.01)) {
      const tEntry = {};
      if (isActualSale) {
        tEntry.salePrice = salePrice;
      } else if (salePrice !== null && salePrice >= refMsrp - 0.01) {
        // Explicit MSRP price clears stale sale
        tEntry.salePrice = '';
      }
      if (regularPrice !== null && Math.abs(regularPrice - baseMsrp) > 0.01) {
        tEntry.msrpOverride = regularPrice;
      }
      if (rawPromo) {
        tEntry.promoNote = rawPromo;
      } else if (isActualSale) {
        const saved = +(refMsrp - salePrice).toFixed(2);
        tEntry.promoNote = `Feed Deal · Save $${saved % 1 === 0 ? saved.toFixed(0) : saved.toFixed(2)}`;
      }
      if (Object.keys(tEntry).length > 0) {
        tierUpdates[tierKey] = tEntry;
      }
    }

    const rawSku = String(pickField(row, ['sku', 'product_id', 'bby_sku'])).replace(/[^0-9]/g, '');
    const rawStatus = pickField(row, ['stock_status', 'stockstatus', 'availability', 'in_stock', 'status']);
    const rawPickup = String(
      pickField(row, ['pickup_note', 'pickupnote', 'store_pickup', 'fulfillment', 'location', 'cage'])
    ).trim();
    const qty = parseIntNumber(pickField(row, ['stock_qty', 'qty', 'quantity', 'on_hand', 'units', 'count']));
    const stockStatus = normalizeStockStatus(rawStatus, rawPickup, qty);

    if (rawSku || stockStatus || qty !== null || rawPickup) {
      variantUpdates.push({
        variantKey,
        ...(rawSku ? { sku: rawSku } : {}),
        ...(stockStatus ? { stockStatus } : {}),
        ...(qty !== null ? { stockQty: qty } : {}),
        ...(rawPickup ? { pickupNote: rawPickup } : {})
      });
    }
  }

  return {
    format,
    totalRows: rows.length,
    matchedRows,
    skippedRows: rows.length - matchedRows,
    tierUpdates,
    variantUpdates,
    priceUpdatesCount: Object.keys(tierUpdates).length,
    stockUpdatesCount: variantUpdates.length,
    unmatchedSamples
  };
}

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generate a ready-to-use Google Sheets / Excel CSV template pre-filled with all 29 models
 * (including Unlocked, AT&T, and Verizon phone tiers) and current Store #268 pricing/stock.
 */
export function generateFloorFeedCsvTemplate(resolveModelVariantFn) {
  const headers = [
    'model_id',
    'category',
    'model',
    'carrier',
    'size',
    'storage',
    'connectivity',
    'color',
    'sku',
    'regular_price',
    'sale_price',
    'promo_note',
    'stock_status',
    'stock_qty',
    'pickup_note'
  ];

  const lines = [headers.join(',')];

  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      for (const model of cls.models || []) {
        const v = model.variants || {};
        const carriers = v.carriers?.length ? v.carriers.map((c) => c.label) : [null];
        const sizes = cls.sizes?.length
          ? cls.sizes.map((s) => s.label)
          : v.sizes?.length && cat.id === 'galaxybooks'
            ? v.sizes.map((s) => s.label)
            : [v.sizes?.[0]?.label || null];
        const storages = v.storage?.length ? v.storage.map((s) => s.label) : [null];
        const defaultConn = v.connectivity?.[0]?.label || null;
        const defaultColor = v.colors?.[0]?.name || null;

        for (const carrier of carriers) {
          for (const size of sizes) {
            for (const storage of storages) {
              const resolved = resolveModelVariantFn(
                model,
                { carrier, size, storage, connectivity: defaultConn, color: defaultColor },
                cls.sizes ? size : null
              );
              const row = [
                model.id,
                cat.name,
                model.name,
                resolved.selection.carrier || '',
                resolved.selection.size || '',
                resolved.selection.storage || '',
                resolved.selection.connectivity || '',
                resolved.selection.color || '',
                resolved.sku || '',
                resolved.msrp !== null && resolved.msrp !== undefined ? resolved.msrp : '',
                resolved.salePrice !== null && resolved.salePrice !== undefined ? resolved.salePrice : '',
                resolved.promoNote || '',
                resolved.stockStatus === 'unchecked' ? '' : resolved.stockStatus,
                resolved.stockQty !== null && resolved.stockQty !== undefined ? resolved.stockQty : '',
                resolved.pickupNote || ''
              ];
              lines.push(row.map(csvEscape).join(','));
            }
          }
        }
      }
    }
  }

  return `${lines.join('\r\n')}\r\n`;
}
