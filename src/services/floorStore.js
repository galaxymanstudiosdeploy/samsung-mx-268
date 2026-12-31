/**
 * Zero-Key Floor Mode Store — Per-Tier Pricing & Per-Variant Stock/SKU Persistence
 * Syncs cleanly with ./assets/products/floor-sheet.json & ./assets/products/manifest.json
 * when served via serve.ps1, with automatic offline localStorage fallback on Galaxy Tab S.
 */

import { isAndroidNativeApp, nativeFetchJson, nativeFetchText } from './nativeBridge.js';

const FLOOR_SHEET_STORAGE_KEY = 'mx-studio-floor-sheet-v3';
const FEED_URL_STORAGE_KEY = 'mx-studio-feed-url-v1';
const REMOTE_OTA_FLOOR_SHEET_URL =
  'https://galaxymanstudiosdeploy.github.io/samsung-mx-268/assets/products/floor-sheet.json';
const COLOR_PHOTOS_KEY = 'mx-studio-color-photos-v1';

export const STOCK_STATES = [
  { id: 'in_stock', label: 'In Stock · #268', shortLabel: 'In Stock', badgeClass: 'in-stock', defaultPickup: 'Pickup Today · 1 hr' },
  { id: 'low_stock', label: 'Low Stock · #268', shortLabel: 'Low Stock', badgeClass: 'low-stock', defaultPickup: 'Few Left · Verify Cage' },
  { id: 'out_of_stock', label: 'Out of Stock · #268', shortLabel: 'Out of Stock', badgeClass: 'out-stock', defaultPickup: 'Out at #268 · Check Ship' },
  { id: 'order', label: 'Order / Ship', shortLabel: 'Order / Ship', badgeClass: 'order-stock', defaultPickup: 'Ship to Store · 2–3 days' },
  { id: 'unchecked', label: 'Check #268', shortLabel: 'Tap to set stock', badgeClass: 'neutral', defaultPickup: 'Tap to set stock' }
];

let bundledPhotoManifest = {};
let localSaverAvailable = false;
let floorSheetState = loadLocalFloorSheet();

function createEmptyFloorSheet() {
  return {
    version: 3,
    checkedDate: '',
    updatedAt: null,
    tierPricing: {},
    variantOverrides: {}
  };
}

function loadLocalFloorSheet() {
  try {
    const raw = localStorage.getItem(FLOOR_SHEET_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          version: 3,
          checkedDate: parsed.checkedDate || '',
          updatedAt: parsed.updatedAt || null,
          tierPricing: parsed.tierPricing || {},
          variantOverrides: parsed.variantOverrides || {}
        };
      }
    }
  } catch {}
  return createEmptyFloorSheet();
}

function saveLocalFloorSheetMirror() {
  try {
    localStorage.setItem(FLOOR_SHEET_STORAGE_KEY, JSON.stringify(floorSheetState));
  } catch {}
}

async function persistFloorSheetToDisk() {
  saveLocalFloorSheetMirror();
  try {
    const res = await fetch('/api/floor/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(floorSheetState)
    });
    if (res.ok) {
      localSaverAvailable = true;
      return { ok: true, savedToDisk: true };
    }
  } catch {}
  return { ok: true, savedToDisk: false };
}

export async function initBundledAssets({ forceRemote = false } = {}) {
  const bust = Date.now();
  // 1. Load bundled photos manifest
  try {
    const res = await fetch(`./assets/products/manifest.json?t=${bust}`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json && typeof json === 'object') bundledPhotoManifest = json;
    }
  } catch {}

  try {
    const probe = await fetch('/api/photos/list', { cache: 'no-store' });
    if (probe.ok) {
      const data = await probe.json();
      if (data?.ok && data.photos) {
        bundledPhotoManifest = data.photos;
        localSaverAvailable = true;
      }
    }
  } catch {}

  // 2. Load bundled / GitHub Pages floor-sheet.json with cache-busting so fresh prices always arrive
  let diskSheet = null;
  try {
    const targetUrl = localSaverAvailable
      ? '/api/floor/get'
      : `./assets/products/floor-sheet.json?t=${bust}`;
    const res = await fetch(targetUrl, { cache: 'no-store' });
    if (res.ok) {
      const parsed = await res.json();
      if (parsed && typeof parsed === 'object') diskSheet = parsed;
    }
  } catch {}

  // 2b. Inside native Android APK (or explicit forceRemote): pull latest OTA floor-sheet.json from GitHub Pages
  if (isAndroidNativeApp() || (forceRemote && !localSaverAvailable)) {
    try {
      const remoteUrl = `${REMOTE_OTA_FLOOR_SHEET_URL}?t=${bust}`;
      let remoteData = null;
      if (isAndroidNativeApp()) {
        const remoteRes = await nativeFetchJson(remoteUrl);
        if (remoteRes.ok && remoteRes.data && typeof remoteRes.data === 'object') {
          remoteData = remoteRes.data;
        }
      } else {
        const remoteRes = await fetch(remoteUrl, { cache: 'no-store' });
        if (remoteRes.ok) {
          const parsed = await remoteRes.json();
          if (parsed && typeof parsed === 'object') remoteData = parsed;
        }
      }
      if (remoteData) {
        const remoteTime = remoteData.updatedAt ? new Date(remoteData.updatedAt).getTime() : 0;
        const diskTime = diskSheet?.updatedAt ? new Date(diskSheet.updatedAt).getTime() : 0;
        if (forceRemote || remoteTime >= diskTime) {
          diskSheet = remoteData;
        }
      }
    } catch {}
  }

  if (diskSheet) {
    const diskTime = diskSheet.updatedAt ? new Date(diskSheet.updatedAt).getTime() : 0;
    const localTime = floorSheetState.updatedAt ? new Date(floorSheetState.updatedAt).getTime() : 0;
    const localHasData =
      Object.keys(floorSheetState.tierPricing || {}).length > 0 ||
      Object.keys(floorSheetState.variantOverrides || {}).length > 0;
    const dateChanged = Boolean(diskSheet.checkedDate && diskSheet.checkedDate !== floorSheetState.checkedDate);

    if (forceRemote || localSaverAvailable || !localHasData || dateChanged || diskTime >= localTime) {
      // Always adopt newer pricing & checkedDate while preserving local tablet stock overrides
      const mergedVariants = localSaverAvailable
        ? diskSheet.variantOverrides || {}
        : {
            ...(diskSheet.variantOverrides || {}),
            ...(floorSheetState.variantOverrides || {})
          };
      floorSheetState = {
        version: 3,
        checkedDate: diskSheet.checkedDate || '',
        updatedAt: diskSheet.updatedAt || new Date().toISOString(),
        tierPricing: diskSheet.tierPricing || {},
        variantOverrides: mergedVariants
      };
      saveLocalFloorSheetMirror();
    }
  }

  return {
    photos: bundledPhotoManifest,
    floorSheet: floorSheetState,
    localSaverAvailable
  };
}

export function isLocalSaverActive() {
  return localSaverAvailable;
}

export function getFloorSheetMeta() {
  const tierPricing = floorSheetState.tierPricing || {};
  const variantOverrides = floorSheetState.variantOverrides || {};
  const activeSalesCount = Object.values(tierPricing).filter(
    (entry) => entry && typeof entry.salePrice === 'number' && entry.salePrice > 0
  ).length;
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let orderCount = 0;
  let totalUnits = 0;

  for (const entry of Object.values(variantOverrides)) {
    if (!entry) continue;
    if (entry.stockStatus === 'in_stock') inStockCount += 1;
    else if (entry.stockStatus === 'low_stock') lowStockCount += 1;
    else if (entry.stockStatus === 'out_of_stock') outOfStockCount += 1;
    else if (entry.stockStatus === 'order') orderCount += 1;
    if (typeof entry.stockQty === 'number' && entry.stockQty > 0) {
      totalUnits += entry.stockQty;
    }
  }

  return {
    checkedDate: floorSheetState.checkedDate || 'Not stamped',
    updatedAt: floorSheetState.updatedAt,
    activeSalesCount,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    orderCount,
    totalUnits
  };
}

export function formatTodayStamp() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function getAllColorPhotos() {
  try {
    const raw = localStorage.getItem(COLOR_PHOTOS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getColorPhotoUrl(colorPhotoKey) {
  if (bundledPhotoManifest[colorPhotoKey]) return bundledPhotoManifest[colorPhotoKey];
  const local = getAllColorPhotos();
  return local[colorPhotoKey] || '';
}

export async function saveColorPhotoLocally(colorPhotoKey, { dataUrl = '', imageUrl = '' }) {
  const cleanData = String(dataUrl || '').trim();
  const cleanUrl = String(imageUrl || '').trim();
  if (!cleanData && !cleanUrl) return deleteColorPhotoLocally(colorPhotoKey);

  try {
    const res = await fetch('/api/photos/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        colorPhotoKey,
        dataUrl: cleanData || undefined,
        imageUrl: cleanUrl || undefined
      })
    });
    const data = await res.json();
    if (res.ok && data?.ok && data.localPath) {
      localSaverAvailable = true;
      const busted = `${data.localPath}?v=${Date.now()}`;
      bundledPhotoManifest[colorPhotoKey] = busted;
      const local = getAllColorPhotos();
      if (local[colorPhotoKey]) {
        delete local[colorPhotoKey];
        try {
          localStorage.setItem(COLOR_PHOTOS_KEY, JSON.stringify(local));
        } catch {}
      }
      return { ok: true, src: busted, savedToDisk: true, localPath: data.localPath };
    }
    if (data?.error) return { ok: false, error: data.error };
  } catch {}

  const fallbackSrc = cleanData || cleanUrl;
  const local = getAllColorPhotos();
  local[colorPhotoKey] = fallbackSrc;
  try {
    localStorage.setItem(COLOR_PHOTOS_KEY, JSON.stringify(local));
    return { ok: true, src: fallbackSrc, savedToDisk: false };
  } catch {
    return { ok: false, error: 'Browser storage is full. Run with serve.ps1 to save images directly to disk.' };
  }
}

export async function deleteColorPhotoLocally(colorPhotoKey) {
  delete bundledPhotoManifest[colorPhotoKey];
  const local = getAllColorPhotos();
  delete local[colorPhotoKey];
  try {
    localStorage.setItem(COLOR_PHOTOS_KEY, JSON.stringify(local));
  } catch {}

  try {
    await fetch('/api/photos/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ colorPhotoKey })
    });
  } catch {}
  return { ok: true };
}

export function getDefaultSelection(model, forcedSize = null) {
  const v = model.variants || {};
  const defaultSize =
    forcedSize && v.sizes?.some((s) => s.label === forcedSize)
      ? forcedSize
      : v.sizes?.[0]?.label || null;
  return {
    carrier: v.carriers?.[0]?.label || null,
    storage: v.storage?.[0]?.label || null,
    size: defaultSize,
    connectivity: v.connectivity?.[0]?.label || null,
    color: v.colors?.[0]?.name || null
  };
}

export function normalizeSelection(model, selection = {}, forcedSize = null) {
  const v = model.variants || {};
  const defaults = getDefaultSelection(model, forcedSize);
  const carrier =
    selection.carrier && v.carriers?.some((c) => c.label === selection.carrier)
      ? selection.carrier
      : defaults.carrier;
  const storage =
    selection.storage && v.storage?.some((s) => s.label === selection.storage)
      ? selection.storage
      : defaults.storage;
  const size =
    forcedSize && v.sizes?.some((s) => s.label === forcedSize)
      ? forcedSize
      : selection.size && v.sizes?.some((s) => s.label === selection.size)
        ? selection.size
        : defaults.size;
  const connectivity =
    selection.connectivity && v.connectivity?.some((c) => c.label === selection.connectivity)
      ? selection.connectivity
      : defaults.connectivity;
  const color =
    selection.color && v.colors?.some((c) => c.name === selection.color)
      ? selection.color
      : defaults.color;

  return { carrier, storage, size, connectivity, color };
}

/**
 * Tier Key (shared across all colors of the same storage / size / Wi-Fi-LTE / carrier config)
 * Unlocked omits suffix to preserve backward compatibility: "galaxy-s26-ultra::256GB"
 * Carrier variants append carrier: "galaxy-s26-ultra::256GB::AT&T", "galaxy-s26-ultra::512GB::Verizon"
 */
export function buildTierKey(modelId, sel) {
  const parts = [modelId];
  if (sel.size) parts.push(sel.size);
  if (sel.storage) parts.push(sel.storage);
  if (sel.connectivity) parts.push(sel.connectivity);
  if (sel.carrier && sel.carrier !== 'Unlocked') parts.push(sel.carrier);
  return parts.join('::');
}

export function buildVariantKey(modelId, sel) {
  const parts = [modelId];
  if (sel.size) parts.push(sel.size);
  if (sel.storage) parts.push(sel.storage);
  if (sel.connectivity) parts.push(sel.connectivity);
  if (sel.carrier && sel.carrier !== 'Unlocked') parts.push(sel.carrier);
  if (sel.color) parts.push(sel.color);
  return parts.join('::');
}

export function buildColorPhotoKey(modelId, colorName) {
  return colorName ? `${modelId}::color::${colorName}` : `${modelId}::default`;
}

export function computeVariantBaseMsrp(model, sel) {
  const v = model.variants || {};
  let price = typeof model.msrp === 'number' ? model.msrp : 0;

  if (v.storage && sel.storage) {
    const match = v.storage.find((s) => s.label === sel.storage);
    if (match && typeof match.price === 'number') price = match.price;
  }

  if (v.sizes && sel.size) {
    const sm = v.sizes.find((s) => s.label === sel.size);
    if (sm && typeof sm.priceDelta === 'number') price += sm.priceDelta;
  }
  if (v.connectivity && sel.connectivity) {
    const cm = v.connectivity.find((c) => c.label === sel.connectivity);
    if (cm && typeof cm.priceDelta === 'number') price += cm.priceDelta;
  }
  return +price.toFixed(2);
}

export function formatMonthly(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  return `$${value.toFixed(2)}/mo`;
}

export function formatVariantSummary(sel) {
  const parts = [];
  if (sel.carrier) parts.push(sel.carrier);
  if (sel.size) parts.push(sel.size);
  if (sel.storage) parts.push(sel.storage);
  if (sel.connectivity) parts.push(sel.connectivity);
  if (sel.color) parts.push(sel.color);
  return parts.join(' · ');
}

export function formatTierSummary(sel) {
  const parts = [];
  if (sel.carrier) parts.push(sel.carrier);
  if (sel.size) parts.push(sel.size);
  if (sel.storage) parts.push(sel.storage);
  if (sel.connectivity) parts.push(sel.connectivity);
  return parts.join(' · ') || 'Standard';
}

export function resolveModelVariant(model, selection = {}, forcedSize = null) {
  const sel = normalizeSelection(model, selection, forcedSize);
  const tierKey = buildTierKey(model.id, sel);
  const variantKey = buildVariantKey(model.id, sel);
  const colorPhotoKey = buildColorPhotoKey(model.id, sel.color);

  const isCarrierPlan = Boolean(sel.carrier && sel.carrier !== 'Unlocked');
  const tierOv =
    (floorSheetState.tierPricing || {})[tierKey] ||
    (!isCarrierPlan ? (floorSheetState.tierPricing || {})[model.id] : null) ||
    {};
  const varOv = (floorSheetState.variantOverrides || {})[variantKey] || {};

  const baseMsrp = computeVariantBaseMsrp(model, sel);
  const msrp =
    typeof tierOv.msrpOverride === 'number'
      ? tierOv.msrpOverride
      : baseMsrp;
  const salePrice =
    typeof tierOv.salePrice === 'number'
      ? tierOv.salePrice
      : null;
  const activePrice = salePrice !== null ? salePrice : msrp;
  const savings = salePrice !== null && msrp && msrp > salePrice ? +(msrp - salePrice).toFixed(2) : 0;

  const monthly24 = +(activePrice / 24).toFixed(2);
  const monthly36 = +(activePrice / 36).toFixed(2);
  const carrierMeta = (model.variants?.carriers || []).find((c) => c.label === sel.carrier) || null;
  const carrierTermMonths = carrierMeta?.termMonths || 36;
  const carrierMonthly = isCarrierPlan ? +(activePrice / carrierTermMonths).toFixed(2) : null;
  const carrierMaxTradeIn = isCarrierPlan && typeof carrierMeta?.maxTradeInCredit === 'number'
    ? carrierMeta.maxTradeInCredit
    : 0;
  const carrierAfterTradePrice = isCarrierPlan && carrierMaxTradeIn > 0
    ? Math.max(0, +(activePrice - carrierMaxTradeIn).toFixed(2))
    : null;
  const carrierAfterTradeMonthly = carrierAfterTradePrice !== null
    ? +(carrierAfterTradePrice / carrierTermMonths).toFixed(2)
    : null;

  const colorObj = (model.variants?.colors || []).find((c) => c.name === sel.color) || null;
  const imageUrl = getColorPhotoUrl(colorPhotoKey) || model.imageUrl || '';

  return {
    ...model,
    selection: sel,
    tierKey,
    variantKey,
    colorPhotoKey,
    tierLabel: formatTierSummary(sel),
    variantLabel: formatVariantSummary(sel),
    colorHex: colorObj?.hex || null,
    baseMsrp,
    msrp,
    salePrice,
    activePrice,
    monthly24,
    monthly36,
    isCarrierPlan,
    carrierMeta,
    carrierTermMonths,
    carrierMonthly,
    carrierMaxTradeIn,
    carrierAfterTradePrice,
    carrierAfterTradeMonthly,
    onSale: savings > 0.01,
    savings,
    sku: varOv.sku || '',
    promoNote: tierOv.promoNote || (isCarrierPlan ? carrierMeta?.promoSummary || '' : ''),
    imageUrl,
    stockStatus: varOv.stockStatus || 'unchecked',
    stockQty: typeof varOv.stockQty === 'number' ? varOv.stockQty : null,
    pickupNote: varOv.pickupNote || '',
    stockCheckedAt: varOv.stockCheckedAt || null,
    updatedAt: varOv.updatedAt || tierOv.updatedAt || null
  };
}

export function getResolvedModelsForClass(cls, selectionsMap = {}, forcedSize = null) {
  const baseModels = Array.isArray(cls.models) ? cls.models : [];
  return baseModels.map((m) => resolveModelVariant(m, selectionsMap[m.id], forcedSize));
}

/**
 * Save tier-wide Sale Price, MSRP override, and Promo Note (applies across all colors of this tier)
 */
export async function saveTierPricing(tierKey, { salePrice, msrpOverride, promoNote }) {
  const map = { ...(floorSheetState.tierPricing || {}) };
  const next = { ...(map[tierKey] || {}) };

  if (salePrice !== undefined) {
    if (salePrice === '' || salePrice === null || Number.isNaN(Number(salePrice))) {
      delete next.salePrice;
    } else {
      next.salePrice = +Number(salePrice).toFixed(2);
    }
  }

  if (msrpOverride !== undefined) {
    if (msrpOverride === '' || msrpOverride === null || Number.isNaN(Number(msrpOverride))) {
      delete next.msrpOverride;
    } else {
      next.msrpOverride = +Number(msrpOverride).toFixed(2);
    }
  }

  if (promoNote !== undefined) {
    const clean = String(promoNote || '').trim();
    if (clean) next.promoNote = clean;
    else delete next.promoNote;
  }

  if (Object.keys(next).filter((k) => k !== 'updatedAt').length === 0) {
    delete map[tierKey];
  } else {
    next.updatedAt = new Date().toISOString();
    map[tierKey] = next;
  }

  floorSheetState = {
    ...floorSheetState,
    checkedDate: formatTodayStamp(),
    updatedAt: new Date().toISOString(),
    tierPricing: map
  };

  return persistFloorSheetToDisk();
}

/**
 * Save exact variant SKU, Store #268 stock status, on-hand unit count, and pickup timing (per color + tier)
 */
export async function saveVariantStockSku(variantKey, { sku, stockStatus, stockQty, pickupNote }) {
  const map = { ...(floorSheetState.variantOverrides || {}) };
  const next = { ...(map[variantKey] || {}) };
  const nowIso = new Date().toISOString();

  if (sku !== undefined) {
    const clean = String(sku || '').replace(/[^0-9]/g, '');
    if (clean) next.sku = clean;
    else delete next.sku;
  }

  if (stockStatus !== undefined) {
    if (stockStatus && stockStatus !== 'unchecked') {
      next.stockStatus = stockStatus;
      next.stockCheckedAt = nowIso;
    } else {
      delete next.stockStatus;
      delete next.stockCheckedAt;
    }
  }

  if (stockQty !== undefined) {
    if (stockQty === '' || stockQty === null || Number.isNaN(Number(stockQty))) {
      delete next.stockQty;
    } else {
      next.stockQty = Math.max(0, Math.round(Number(stockQty)));
      next.stockCheckedAt = nowIso;
    }
  }

  if (pickupNote !== undefined) {
    const cleanNote = String(pickupNote || '').trim();
    if (cleanNote) next.pickupNote = cleanNote;
    else delete next.pickupNote;
  }

  if (Object.keys(next).filter((k) => k !== 'updatedAt' && k !== 'stockCheckedAt').length === 0) {
    delete map[variantKey];
  } else {
    next.updatedAt = nowIso;
    map[variantKey] = next;
  }

  floorSheetState = {
    ...floorSheetState,
    updatedAt: nowIso,
    variantOverrides: map
  };

  return persistFloorSheetToDisk();
}

export async function bulkSaveVariantInventory(updates = []) {
  if (!Array.isArray(updates) || updates.length === 0) return { ok: true, savedToDisk: false };
  const map = { ...(floorSheetState.variantOverrides || {}) };
  const nowIso = new Date().toISOString();

  for (const item of updates) {
    if (!item?.variantKey) continue;
    const next = { ...(map[item.variantKey] || {}) };
    if (item.sku !== undefined) {
      const clean = String(item.sku || '').replace(/[^0-9]/g, '');
      if (clean) next.sku = clean;
    }
    if (item.stockStatus !== undefined) {
      if (item.stockStatus && item.stockStatus !== 'unchecked') {
        next.stockStatus = item.stockStatus;
        next.stockCheckedAt = nowIso;
      } else {
        delete next.stockStatus;
      }
    }
    if (item.stockQty !== undefined) {
      if (item.stockQty === null || item.stockQty === '') delete next.stockQty;
      else next.stockQty = Math.max(0, Math.round(Number(item.stockQty)));
    }
    if (item.pickupNote !== undefined) {
      const cleanNote = String(item.pickupNote || '').trim();
      if (cleanNote) next.pickupNote = cleanNote;
      else delete next.pickupNote;
    }
    next.updatedAt = nowIso;
    map[item.variantKey] = next;
  }

  floorSheetState = {
    ...floorSheetState,
    checkedDate: formatTodayStamp(),
    updatedAt: nowIso,
    variantOverrides: map
  };
  return persistFloorSheetToDisk();
}

export function getFloorSheetSnapshot() {
  return floorSheetState;
}

export function getSavedFeedUrl() {
  try {
    return (localStorage.getItem(FEED_URL_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveFeedUrl(url) {
  const clean = String(url || '').trim();
  try {
    if (clean) localStorage.setItem(FEED_URL_STORAGE_KEY, clean);
    else localStorage.removeItem(FEED_URL_STORAGE_KEY);
  } catch {}
  return clean;
}

export async function fetchRemoteFeedText(feedUrl) {
  const cleanUrl = String(feedUrl || '').trim();
  if (!/^https:\/\//i.test(cleanUrl)) {
    throw new Error('Feed URL must start with https:// (e.g. Google Sheets published CSV or ScrapeHero feed URL).');
  }

  // 1. Native Android APK bridge (CORS-free)
  if (isAndroidNativeApp()) {
    const res = await nativeFetchText(cleanUrl);
    if (!res.ok) throw new Error(`Remote feed returned HTTP ${res.status}`);
    return res.text;
  }

  // 2. Local serve.ps1 proxy (CORS-free on PC)
  if (localSaverAvailable) {
    try {
      const proxyRes = await fetch(`/api/feed/fetch?url=${encodeURIComponent(cleanUrl)}`, {
        cache: 'no-store'
      });
      if (proxyRes.ok) {
        return await proxyRes.text();
      }
      const errBody = await proxyRes.text().catch(() => '');
      if (proxyRes.status !== 404) {
        throw new Error(errBody || `Feed proxy returned HTTP ${proxyRes.status}`);
      }
    } catch (err) {
      if (err?.message && !/Failed to fetch/i.test(err.message)) throw err;
    }
  }

  // 3. Direct browser fetch (works for CORS-enabled Google Sheets CSV & GitHub raw links)
  const res = await fetch(cleanUrl, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Remote feed returned HTTP ${res.status}`);
  return res.text();
}

export async function applyBulkFeedUpdates({ tierUpdates = {}, variantUpdates = [] }) {
  const tMap = { ...(floorSheetState.tierPricing || {}) };
  const vMap = { ...(floorSheetState.variantOverrides || {}) };
  const nowIso = new Date().toISOString();

  for (const [tierKey, patch] of Object.entries(tierUpdates)) {
    if (!tierKey || !patch) continue;
    const next = { ...(tMap[tierKey] || {}) };

    if (patch.salePrice !== undefined) {
      if (patch.salePrice === '' || patch.salePrice === null || Number.isNaN(Number(patch.salePrice))) {
        delete next.salePrice;
      } else {
        next.salePrice = +Number(patch.salePrice).toFixed(2);
      }
    }
    if (patch.msrpOverride !== undefined) {
      if (patch.msrpOverride === '' || patch.msrpOverride === null || Number.isNaN(Number(patch.msrpOverride))) {
        delete next.msrpOverride;
      } else {
        next.msrpOverride = +Number(patch.msrpOverride).toFixed(2);
      }
    }
    if (patch.promoNote !== undefined) {
      const clean = String(patch.promoNote || '').trim();
      if (clean) next.promoNote = clean;
      else delete next.promoNote;
    }

    if (Object.keys(next).filter((k) => k !== 'updatedAt').length === 0) {
      delete tMap[tierKey];
    } else {
      next.updatedAt = nowIso;
      tMap[tierKey] = next;
    }
  }

  for (const item of variantUpdates) {
    if (!item?.variantKey) continue;
    const next = { ...(vMap[item.variantKey] || {}) };
    if (item.sku !== undefined) {
      const clean = String(item.sku || '').replace(/[^0-9]/g, '');
      if (clean) next.sku = clean;
    }
    if (item.stockStatus !== undefined) {
      if (item.stockStatus && item.stockStatus !== 'unchecked') {
        next.stockStatus = item.stockStatus;
        next.stockCheckedAt = nowIso;
      } else {
        delete next.stockStatus;
      }
    }
    if (item.stockQty !== undefined) {
      if (item.stockQty === null || item.stockQty === '') delete next.stockQty;
      else next.stockQty = Math.max(0, Math.round(Number(item.stockQty)));
    }
    if (item.pickupNote !== undefined) {
      const cleanNote = String(item.pickupNote || '').trim();
      if (cleanNote) next.pickupNote = cleanNote;
      else delete next.pickupNote;
    }
    next.updatedAt = nowIso;
    vMap[item.variantKey] = next;
  }

  floorSheetState = {
    ...floorSheetState,
    checkedDate: formatTodayStamp(),
    updatedAt: nowIso,
    tierPricing: tMap,
    variantOverrides: vMap
  };

  return persistFloorSheetToDisk();
}

export async function saveQuickFloorEdit(
  resolved,
  { salePrice, msrpOverride, promoNote, sku, stockStatus, stockQty, pickupNote }
) {
  await saveTierPricing(resolved.tierKey, { salePrice, msrpOverride, promoNote });
  return saveVariantStockSku(resolved.variantKey, { sku, stockStatus, stockQty, pickupNote });
}

export async function resetVariantAndTier(resolved) {
  const tMap = { ...(floorSheetState.tierPricing || {}) };
  delete tMap[resolved.tierKey];
  const vMap = { ...(floorSheetState.variantOverrides || {}) };
  delete vMap[resolved.variantKey];

  floorSheetState = {
    ...floorSheetState,
    updatedAt: new Date().toISOString(),
    tierPricing: tMap,
    variantOverrides: vMap
  };

  await persistFloorSheetToDisk();
  await deleteColorPhotoLocally(resolved.colorPhotoKey);
}

export async function clearAllWeeklySales() {
  const tMap = { ...(floorSheetState.tierPricing || {}) };
  for (const key of Object.keys(tMap)) {
    const entry = { ...tMap[key] };
    delete entry.salePrice;
    delete entry.promoNote;
    if (Object.keys(entry).filter((k) => k !== 'updatedAt').length === 0) {
      delete tMap[key];
    } else {
      tMap[key] = entry;
    }
  }
  floorSheetState = {
    ...floorSheetState,
    checkedDate: formatTodayStamp(),
    updatedAt: new Date().toISOString(),
    tierPricing: tMap
  };
  return persistFloorSheetToDisk();
}

export async function cycleVariantStockStatus(variantKey) {
  const curOv = (floorSheetState.variantOverrides || {})[variantKey] || {};
  const current = curOv.stockStatus || 'unchecked';
  const order = ['in_stock', 'low_stock', 'out_of_stock', 'order', 'unchecked'];
  const nextStatus = order[(order.indexOf(current) + 1) % order.length];
  let nextQty = curOv.stockQty;
  if (nextStatus === 'out_of_stock' || nextStatus === 'order') nextQty = 0;
  else if (nextStatus === 'unchecked') nextQty = null;
  else if (nextStatus === 'low_stock' && (nextQty === null || nextQty === undefined || nextQty === 0 || nextQty > 2)) {
    nextQty = 1;
  } else if (nextStatus === 'in_stock' && (nextQty === null || nextQty === undefined || nextQty < 1)) {
    nextQty = 3;
  }
  await saveVariantStockSku(variantKey, { stockStatus: nextStatus, stockQty: nextQty });
  return nextStatus;
}

export async function adjustVariantStockQty(variantKey, delta) {
  const curOv = (floorSheetState.variantOverrides || {})[variantKey] || {};
  const fallbackBase =
    curOv.stockStatus === 'in_stock' ? 3 : curOv.stockStatus === 'low_stock' ? 1 : 0;
  const currentQty = typeof curOv.stockQty === 'number' ? curOv.stockQty : fallbackBase;
  const nextQty = Math.max(0, currentQty + Number(delta || 0));
  const nextStatus = nextQty === 0 ? 'out_of_stock' : nextQty <= 2 ? 'low_stock' : 'in_stock';
  await saveVariantStockSku(variantKey, { stockStatus: nextStatus, stockQty: nextQty });
  return { stockQty: nextQty, stockStatus: nextStatus };
}

export function getStockMeta(stockStatus, storeId = '268', stockQty = null, pickupNote = '') {
  const base = STOCK_STATES.find((s) => s.id === stockStatus) || STOCK_STATES[4];
  const hasQty = typeof stockQty === 'number' && !Number.isNaN(stockQty);
  let label = `Check #${storeId}`;
  if (base.id === 'in_stock') {
    label = hasQty && stockQty > 0 ? `In Stock · ${stockQty} at #${storeId}` : `In Stock · #${storeId}`;
  } else if (base.id === 'low_stock') {
    label = hasQty && stockQty > 0 ? `Low Stock · ${stockQty} left` : `Low Stock · #${storeId}`;
  } else if (base.id === 'out_of_stock') {
    label = `Out of Stock · #${storeId}`;
  } else if (base.id === 'order') {
    label = 'Order / Ship';
  }

  const pickupLabel = String(pickupNote || '').trim() || base.defaultPickup;
  return { ...base, label, pickupLabel, stockQty: hasQty ? stockQty : null };
}

export function getBestBuyVariantUrl(resolvedModel) {
  if (resolvedModel.sku) {
    return `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(resolvedModel.sku)}`;
  }
  const qParts = [resolvedModel.bbyQuery || `Samsung ${resolvedModel.name}`];
  const sel = resolvedModel.selection || {};
  if (sel.size) qParts.push(sel.size);
  if (sel.storage) qParts.push(sel.storage);
  if (sel.connectivity) qParts.push(sel.connectivity === 'Wi-Fi / BT' ? 'Bluetooth' : sel.connectivity);
  if (sel.carrier) qParts.push(sel.carrier);
  if (sel.color) qParts.push(sel.color);
  return `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(qParts.join(' '))}`;
}

export function compressImageFile(file, maxSize = 520) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const dataUrl = canvas.toDataURL('image/webp', 0.84);
          resolve(dataUrl.startsWith('data:image/webp') ? dataUrl : canvas.toDataURL('image/jpeg', 0.84));
        } catch {
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function exportFloorDataJson() {
  return JSON.stringify(
    {
      version: 3,
      exportedAt: new Date().toISOString(),
      floorSheet: floorSheetState,
      colorPhotos: getAllColorPhotos()
    },
    null,
    2
  );
}

export async function importFloorDataJson(rawJson) {
  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid floor backup file.');
  }
  if (parsed.floorSheet && typeof parsed.floorSheet === 'object') {
    floorSheetState = {
      version: 3,
      checkedDate: parsed.floorSheet.checkedDate || formatTodayStamp(),
      updatedAt: new Date().toISOString(),
      tierPricing: parsed.floorSheet.tierPricing || {},
      variantOverrides: parsed.floorSheet.variantOverrides || {}
    };
    await persistFloorSheetToDisk();
  }
  if (parsed.colorPhotos && typeof parsed.colorPhotos === 'object') {
    localStorage.setItem(COLOR_PHOTOS_KEY, JSON.stringify(parsed.colorPhotos));
  }
}
