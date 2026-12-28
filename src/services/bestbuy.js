/**
 * Best Buy Developer API Client Service — Pre-configured for Store #268 (Concord Mills, NC)
 * Uses local proxy /api/bestbuy/* (or custom proxy URL) to pull official BestBuy.com
 * product images, live regular/sale pricing, and real-time store in-stock availability.
 */

import { isAndroidNativeApp, nativeFetchJson } from './nativeBridge.js';

const STORAGE_KEYS = {
  apiKey: 'mx-studio-bby-api-key',
  proxyBase: 'mx-studio-bby-proxy-base',
  storeId: 'mx-studio-bby-store-id',
  storeMeta: 'mx-studio-bby-store-meta',
  newOnly: 'mx-studio-bby-new-only',
  pinnedSkus: 'mx-studio-bby-pinned-skus'
};

export const DEFAULT_STORE = {
  storeId: '268',
  name: 'Concord Mills',
  longName: 'Best Buy — Concord Mills',
  city: 'Concord',
  region: 'NC'
};

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const memoryCache = new Map();

const ACCESSORY_EXCLUSION_RE =
  /\b(case|cover|screen protector|tempered glass|charger|charging|cable|adapter|band|strap|loop|dock|stand|stylus tip|s pen replacement|eartip|ear tip|sleeve|folio|keyboard cover|book cover|mount|carabiner|protective|bumper|skin|film)\b/i;

/**
 * Class-specific Best Buy API filter rules + smart client-side refinement
 * so accessories and mismatched classes never pollute the sales floor view.
 */
export const CLASS_BBY_RULES = {
  'phone-a': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209400050001&search=Galaxy A',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy A',
    searchUrlQuery: 'Samsung Galaxy A unlocked cell phone',
    match: (name) => /\bgalaxy\s+a\d/i.test(name) && !/\btab\b/i.test(name) && !/\ba56\b/i.test(name)
  },
  'phone-s': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209400050001&search=Galaxy S',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy S2',
    searchUrlQuery: 'Samsung Galaxy S series smartphone',
    match: (name) => /\bgalaxy\s+s\d/i.test(name) && !/\btab\b/i.test(name)
  },
  'phone-z': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209400050001&search=Galaxy Z',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Z Fold Flip',
    searchUrlQuery: 'Samsung Galaxy Z Fold Z Flip',
    match: (name) => /\bgalaxy\s+z\s*(fold|flip)/i.test(name)
  },
  'tab-lite': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209000050007&search=Galaxy Tab Lite',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Tab Lite',
    searchUrlQuery: 'Samsung Galaxy Tab Lite',
    match: (name) => /\bgalaxy\s+tab\b/i.test(name) && /\blite\b/i.test(name)
  },
  'tab-a': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209000050007&search=Galaxy Tab A',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Tab A',
    searchUrlQuery: 'Samsung Galaxy Tab A',
    match: (name) => /\bgalaxy\s+tab\s+a/i.test(name) && !/\blite\b/i.test(name) && !/\bfe\b/i.test(name)
  },
  'tab-fe': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209000050007&search=Galaxy Tab FE',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Tab FE',
    searchUrlQuery: 'Samsung Galaxy Tab FE',
    match: (name) => /\bgalaxy\s+tab\b/i.test(name) && /\bfe\b/i.test(name)
  },
  'tab-s': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=pcmcat209000050007&search=Galaxy Tab S',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Tab S',
    searchUrlQuery: 'Samsung Galaxy Tab S',
    match: (name) => /\bgalaxy\s+tab\s+s\d/i.test(name) && !/\bfe\b/i.test(name) && !/\blite\b/i.test(name)
  },
  'buds-regular': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=abcat0204000&search=Galaxy Buds',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Buds',
    searchUrlQuery: 'Samsung Galaxy Buds',
    match: (name) =>
      /\bgalaxy\s+buds/i.test(name) &&
      !/\bpro\b/i.test(name) &&
      !/\bfe\b/i.test(name) &&
      !/\bon\b/i.test(name)
  },
  'buds-pro': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=abcat0204000&search=Galaxy Buds Pro',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Buds Pro',
    searchUrlQuery: 'Samsung Galaxy Buds Pro',
    match: (name) => /\bgalaxy\s+buds/i.test(name) && /\bpro\b/i.test(name)
  },
  'buds-fe': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=abcat0204000&search=Galaxy Buds FE',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Buds FE',
    searchUrlQuery: 'Samsung Galaxy Buds FE',
    match: (name) => /\bgalaxy\s+buds/i.test(name) && /\bfe\b/i.test(name)
  },
  'buds-on': {
    filter: () => 'manufacturer=Samsung&active=true&categoryPath.id=abcat0204000&search=Galaxy Buds On',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Buds',
    searchUrlQuery: 'Samsung Galaxy Buds On',
    match: (name) => /\bgalaxy\s+buds/i.test(name) && /\b(on|open|core)\b/i.test(name)
  },
  'watch-regular': {
    filter: (size) => `manufacturer=Samsung&active=true&search=Galaxy Watch ${size || '40mm'}`,
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Watch',
    searchUrlQuery: (size) => `Samsung Galaxy Watch ${size || '40mm'}`,
    match: (name, size) =>
      /\bgalaxy\s+watch/i.test(name) &&
      !/\bclassic\b/i.test(name) &&
      !/\bultra/i.test(name) &&
      (!size || new RegExp(`\\b${size}\\b`, 'i').test(name))
  },
  'watch-classic': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Watch Classic 46mm',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Watch Classic',
    searchUrlQuery: 'Samsung Galaxy Watch Classic 46mm',
    match: (name) => /\bgalaxy\s+watch/i.test(name) && /\bclassic\b/i.test(name)
  },
  'watch-ultra2': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Watch Ultra 47mm',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Watch Ultra',
    searchUrlQuery: 'Samsung Galaxy Watch Ultra 47mm',
    match: (name) => /\bgalaxy\s+watch/i.test(name) && /\bultra/i.test(name)
  },
  'book-standard': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book6',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book',
    searchUrlQuery: 'Samsung Galaxy Book6 laptop',
    match: (name) => /\bgalaxy\s+book/i.test(name) && !/\b(pro|ultra|360|edge)\b/i.test(name)
  },
  'book-pro': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book6 Pro',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book Pro',
    searchUrlQuery: 'Samsung Galaxy Book6 Pro laptop',
    match: (name) => /\bgalaxy\s+book/i.test(name) && /\bpro\b/i.test(name) && !/\b360\b/i.test(name)
  },
  'book-360': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book Pro 360',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book 360',
    searchUrlQuery: 'Samsung Galaxy Book5 Pro 360',
    match: (name) => /\bgalaxy\s+book/i.test(name) && /\b360\b/i.test(name)
  },
  'book-ultra': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book6 Ultra',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book Ultra',
    searchUrlQuery: 'Samsung Galaxy Book6 Ultra',
    match: (name) => /\bgalaxy\s+book/i.test(name) && /\bultra\b/i.test(name)
  },
  'book-edge': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book Edge',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Book Edge',
    searchUrlQuery: 'Samsung Galaxy Book Edge',
    match: (name) => /\bgalaxy\s+book/i.test(name) && /\bedge\b/i.test(name)
  },
  'ring-titanium': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Ring',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Ring',
    searchUrlQuery: 'Samsung Galaxy Ring',
    match: (name) => /\bgalaxy\s+ring\b/i.test(name) && !/\bsizing\s+kit\b/i.test(name)
  },
  'ring-sizing-kit': {
    filter: () => 'manufacturer=Samsung&active=true&search=Galaxy Ring Sizing Kit',
    fallbackFilter: () => 'manufacturer=Samsung&active=true&search=Galaxy Ring Sizing Kit',
    searchUrlQuery: 'Samsung Galaxy Ring Sizing Kit',
    match: (name) => /\bgalaxy\s+ring\b/i.test(name) && /\bsizing\s+kit\b/i.test(name)
  }
};

export function getBestBuyConfig() {
  let apiKey = '';
  let storeId = DEFAULT_STORE.storeId;
  let storeMeta = { ...DEFAULT_STORE };
  let newOnly = true;

  try {
    apiKey = (localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim();
    const savedStore = (localStorage.getItem(STORAGE_KEYS.storeId) || '').replace(/[^0-9]/g, '');
    if (savedStore) storeId = savedStore;

    const rawMeta = localStorage.getItem(STORAGE_KEYS.storeMeta);
    if (rawMeta) {
      const parsed = JSON.parse(rawMeta);
      if (parsed && String(parsed.storeId) === String(storeId)) {
        storeMeta = parsed;
      }
    }

    const rawNewOnly = localStorage.getItem(STORAGE_KEYS.newOnly);
    if (rawNewOnly !== null) newOnly = rawNewOnly === 'true';
  } catch {
    // Fallback to defaults if storage unavailable
  }

  return {
    apiKey,
    hasApiKey: apiKey.length > 0,
    storeId,
    storeMeta,
    newOnly
  };
}

export function saveBestBuyConfig({ apiKey, storeId, storeMeta, newOnly }) {
  try {
    if (typeof apiKey === 'string') {
      const clean = apiKey.trim();
      if (clean) localStorage.setItem(STORAGE_KEYS.apiKey, clean);
      else localStorage.removeItem(STORAGE_KEYS.apiKey);
    }
    if (typeof storeId === 'string') {
      const cleanStore = storeId.replace(/[^0-9]/g, '') || DEFAULT_STORE.storeId;
      localStorage.setItem(STORAGE_KEYS.storeId, cleanStore);
    }
    if (storeMeta) {
      localStorage.setItem(STORAGE_KEYS.storeMeta, JSON.stringify(storeMeta));
    }
    if (typeof newOnly === 'boolean') {
      localStorage.setItem(STORAGE_KEYS.newOnly, String(newOnly));
    }
  } catch {
    // Ignore storage errors
  }
  clearBestBuyCache();
}

export function getPinnedSkusMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.pinnedSkus);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getPinnedSkusForSlot(slotKey) {
  const map = getPinnedSkusMap();
  return Array.isArray(map[slotKey]) ? map[slotKey] : [];
}

export function addPinnedSku(slotKey, skuRaw) {
  const sku = String(skuRaw || '').replace(/[^0-9]/g, '');
  if (sku.length < 6 || sku.length > 9) {
    return { ok: false, error: 'Enter a valid 7-digit Best Buy SKU (from the ESL tag or BestBuy.com).' };
  }
  const map = getPinnedSkusMap();
  const list = Array.isArray(map[slotKey]) ? map[slotKey] : [];
  if (!list.includes(sku)) {
    map[slotKey] = [sku, ...list];
    try {
      localStorage.setItem(STORAGE_KEYS.pinnedSkus, JSON.stringify(map));
    } catch {
      // Ignore
    }
  }
  memoryCache.delete(slotKey);
  return { ok: true, sku, list: map[slotKey] };
}

export function removePinnedSku(slotKey, sku) {
  const map = getPinnedSkusMap();
  const list = Array.isArray(map[slotKey]) ? map[slotKey] : [];
  map[slotKey] = list.filter((s) => String(s) !== String(sku));
  try {
    localStorage.setItem(STORAGE_KEYS.pinnedSkus, JSON.stringify(map));
  } catch {
    // Ignore
  }
  memoryCache.delete(slotKey);
  return map[slotKey];
}

export function clearBestBuyCache() {
  memoryCache.clear();
}

export function getSlotKey(classId, size) {
  return size ? `${classId}::${size}` : classId;
}

export function getBestBuySearchUrl(classId, size) {
  const rule = CLASS_BBY_RULES[classId];
  const q = rule
    ? typeof rule.searchUrlQuery === 'function'
      ? rule.searchUrlQuery(size)
      : rule.searchUrlQuery
    : 'Samsung Galaxy';
  return `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(q)}`;
}

async function callNativeBestBuyDirect(path, params, key) {
  const storeId = String(params.storeId || DEFAULT_STORE.storeId).replace(/[^0-9]/g, '') || DEFAULT_STORE.storeId;

  if (path === 'store') {
    const url = `https://api.bestbuy.com/v1/stores(storeId=${storeId})?apiKey=${encodeURIComponent(
      key
    )}&format=json&show=storeId,name,longName,address,city,region,postalCode,phone,hoursAmPm`;
    const res = await nativeFetchJson(url);
    if (!res.ok) {
      throw new Error(res.data?.error?.message || res.data?.errorMessage || `Best Buy API HTTP ${res.status}`);
    }
    return res.data;
  }

  if (path === 'products') {
    const filter = String(params.filter || 'manufacturer=Samsung&active=true');
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 25));
    const show =
      'sku,name,modelNumber,color,condition,regularPrice,salePrice,onSale,dollarSavings,image,largeFrontImage,largeImage,thumbnailImage,url,onlineAvailability,inStoreAvailability,inStorePickup,customerReviewAverage,customerReviewCount';
    const prodUrl = `https://api.bestbuy.com/v1/products((${encodeURIComponent(
      filter
    )}))?apiKey=${encodeURIComponent(key)}&format=json&pageSize=${pageSize}&show=${encodeURIComponent(show)}`;
    const prodRes = await nativeFetchJson(prodUrl);
    if (!prodRes.ok) {
      throw new Error(prodRes.data?.error?.message || prodRes.data?.errorMessage || `Best Buy API HTTP ${prodRes.status}`);
    }

    const rawProducts = Array.isArray(prodRes.data?.products) ? prodRes.data.products : [];
    const skus = [...new Set(rawProducts.map((p) => String(p.sku || '')).filter(Boolean))].slice(0, 25);
    const inStockSkuSet = new Set();
    let availabilityChecked = false;
    let storeMeta = null;

    if (skus.length > 0) {
      try {
        const storeUrl = `https://api.bestbuy.com/v1/products(sku%20in(${skus.join(
          ','
        )}))+stores(storeId=${storeId})?apiKey=${encodeURIComponent(
          key
        )}&format=json&pageSize=25&show=sku,stores.storeId,stores.name,stores.city,stores.region`;
        const storeRes = await nativeFetchJson(storeUrl);
        if (storeRes.ok && Array.isArray(storeRes.data?.products)) {
          availabilityChecked = true;
          for (const sp of storeRes.data.products) {
            if (sp?.sku && Array.isArray(sp.stores) && sp.stores.length > 0) {
              inStockSkuSet.add(String(sp.sku));
              if (!storeMeta) {
                const st = sp.stores[0];
                storeMeta = {
                  storeId: String(st.storeId || storeId),
                  name: st.name || DEFAULT_STORE.name,
                  city: st.city || DEFAULT_STORE.city,
                  region: st.region || DEFAULT_STORE.region
                };
              }
            }
          }
        }
      } catch {}
    }

    const enriched = rawProducts.map((p) => ({
      ...p,
      inStockAtStore: inStockSkuSet.has(String(p.sku)),
      storeAvailabilityChecked: availabilityChecked
    }));

    return {
      storeId: Number(storeId),
      store: storeMeta,
      availabilityChecked,
      fetchedAt: new Date().toISOString(),
      total: prodRes.data?.total || enriched.length,
      products: enriched
    };
  }

  throw new Error(`Unknown Best Buy route: ${path}`);
}

async function callProxy(path, params, apiKeyOverride) {
  const cfg = getBestBuyConfig();
  const key = (apiKeyOverride !== undefined ? apiKeyOverride : cfg.apiKey).trim();
  if (!key) {
    throw new Error('NO_API_KEY');
  }

  // Native Android APK: direct CORS-free Best Buy API access straight from the Galaxy S Tablet!
  if (isAndroidNativeApp()) {
    return callNativeBestBuyDirect(path, params, key);
  }

  const qs = new URLSearchParams(params);
  let proxyBase = '';
  try {
    proxyBase = (localStorage.getItem(STORAGE_KEYS.proxyBase) || '').trim().replace(/\/+$/, '');
  } catch {}
  const res = await fetch(`${proxyBase}/api/bestbuy/${path}?${qs.toString()}`, {
    method: 'GET',
    headers: {
      'X-BBY-API-Key': key,
      Accept: 'application/json'
    }
  });

  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = { error: text || `HTTP ${res.status}` };
  }

  if (!res.ok) {
    const msg =
      data?.error?.message ||
      data?.errorMessage ||
      (typeof data?.error === 'string' ? data.error : null) ||
      `Best Buy API returned HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data;
}

export async function testStoreConnection(storeId, apiKey) {
  const cleanStore = String(storeId || DEFAULT_STORE.storeId).replace(/[^0-9]/g, '') || DEFAULT_STORE.storeId;
  const data = await callProxy('store', { storeId: cleanStore }, apiKey);
  const store = data?.stores?.[0];
  if (!store) {
    throw new Error(`Store #${cleanStore} was not found in Best Buy's store directory.`);
  }
  return {
    storeId: String(store.storeId),
    name: store.name || `Store #${cleanStore}`,
    longName: store.longName || `Best Buy — ${store.name || cleanStore}`,
    address: store.address || '',
    city: store.city || '',
    region: store.region || '',
    postalCode: store.postalCode || '',
    phone: store.phone || '',
    hoursAmPm: store.hoursAmPm || store.hours || ''
  };
}

function normalizeProduct(p, pinnedSet) {
  const bestImage = p.largeFrontImage || p.largeImage || p.image || p.thumbnailImage || '';
  const salePrice = typeof p.salePrice === 'number' ? p.salePrice : Number(p.salePrice) || null;
  const regularPrice = typeof p.regularPrice === 'number' ? p.regularPrice : Number(p.regularPrice) || null;
  const savings =
    typeof p.dollarSavings === 'number'
      ? p.dollarSavings
      : regularPrice && salePrice && regularPrice > salePrice
        ? +(regularPrice - salePrice).toFixed(2)
        : 0;

  return {
    sku: String(p.sku),
    name: p.name || 'Samsung Device',
    modelNumber: p.modelNumber || '',
    color: p.color || '',
    condition: p.condition || 'New',
    image: bestImage,
    url: p.url || `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(p.sku)}`,
    salePrice,
    regularPrice,
    onSale: Boolean(p.onSale) || savings > 0.01,
    dollarSavings: savings,
    inStockAtStore: Boolean(p.inStockAtStore),
    storeAvailabilityChecked: Boolean(p.storeAvailabilityChecked),
    onlineAvailability: Boolean(p.onlineAvailability),
    inStorePickup: Boolean(p.inStorePickup),
    rating: p.customerReviewAverage || null,
    reviewCount: p.customerReviewCount || 0,
    isPinned: pinnedSet.has(String(p.sku))
  };
}

function filterAndRankProducts(rawProducts, classId, size, newOnly, pinnedSet) {
  const rule = CLASS_BBY_RULES[classId];
  const seen = new Set();
  const kept = [];

  for (const raw of rawProducts) {
    const skuStr = String(raw.sku || '');
    if (!skuStr || seen.has(skuStr)) continue;
    seen.add(skuStr);

    const isPinned = pinnedSet.has(skuStr);
    const name = raw.name || '';
    const condition = String(raw.condition || 'New').toLowerCase();

    if (!isPinned) {
      if (newOnly && condition !== 'new' && /\b(refurbished|pre-owned|open-box)\b/i.test(name + ' ' + condition)) {
        continue;
      }
      if (ACCESSORY_EXCLUSION_RE.test(name)) continue;
      if (rule && rule.match && !rule.match(name, size)) continue;
    }

    kept.push(normalizeProduct(raw, pinnedSet));
  }

  // Sort: Pinned SKUs first -> In Stock at Store #268 -> On Sale -> Best price/order
  kept.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (a.inStockAtStore !== b.inStockAtStore) return a.inStockAtStore ? -1 : 1;
    return 0;
  });

  return kept;
}

export function getCachedClassProducts(classId, size) {
  const slotKey = getSlotKey(classId, size);
  const entry = memoryCache.get(slotKey);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) return null;
  return entry;
}

export async function fetchClassProducts(classId, size, { force = false } = {}) {
  const cfg = getBestBuyConfig();
  const slotKey = getSlotKey(classId, size);

  if (!cfg.hasApiKey) {
    return {
      status: 'unconfigured',
      storeId: cfg.storeId,
      store: cfg.storeMeta,
      products: [],
      fetchedAt: null
    };
  }

  if (!force) {
    const cached = getCachedClassProducts(classId, size);
    if (cached) return cached;
  }

  const rule = CLASS_BBY_RULES[classId];
  const pinnedSkus = getPinnedSkusForSlot(slotKey);
  const pinnedSet = new Set(pinnedSkus);
  const collectedRaw = [];
  let fetchedAt = new Date().toISOString();
  let storeFromApi = cfg.storeMeta;

  // 1. Fetch pinned floor SKUs first (exact ESL tag matches)
  if (pinnedSkus.length > 0) {
    const pinData = await callProxy('products', {
      storeId: cfg.storeId,
      filter: `sku in(${pinnedSkus.join(',')})`,
      pageSize: String(Math.max(10, pinnedSkus.length))
    });
    if (pinData.store) storeFromApi = { ...cfg.storeMeta, ...pinData.store };
    if (pinData.fetchedAt) fetchedAt = pinData.fetchedAt;
    if (Array.isArray(pinData.products)) collectedRaw.push(...pinData.products);
  }

  // 2. Fetch live Best Buy catalog matches for this class
  if (rule) {
    const primaryFilter = rule.filter(size);
    const catData = await callProxy('products', {
      storeId: cfg.storeId,
      filter: primaryFilter,
      pageSize: '25'
    });
    if (catData.store) storeFromApi = { ...cfg.storeMeta, ...catData.store };
    if (catData.fetchedAt) fetchedAt = catData.fetchedAt;
    if (Array.isArray(catData.products)) collectedRaw.push(...catData.products);

    // Fallback broader query if strict category filter yielded zero matches
    let filtered = filterAndRankProducts(collectedRaw, classId, size, cfg.newOnly, pinnedSet);
    if (filtered.length === 0 && rule.fallbackFilter) {
      const fbData = await callProxy('products', {
        storeId: cfg.storeId,
        filter: rule.fallbackFilter(size),
        pageSize: '25'
      });
      if (Array.isArray(fbData.products)) {
        collectedRaw.push(...fbData.products);
        filtered = filterAndRankProducts(collectedRaw, classId, size, cfg.newOnly, pinnedSet);
      }
    }

    const result = {
      status: 'live',
      storeId: cfg.storeId,
      store: storeFromApi,
      products: filtered.slice(0, 12),
      fetchedAt,
      timestamp: Date.now()
    };
    memoryCache.set(slotKey, result);
    return result;
  }

  const products = filterAndRankProducts(collectedRaw, classId, size, cfg.newOnly, pinnedSet);
  const result = {
    status: 'live',
    storeId: cfg.storeId,
    store: storeFromApi,
    products,
    fetchedAt,
    timestamp: Date.now()
  };
  memoryCache.set(slotKey, result);
  return result;
}

export function formatMoney(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return 'Check Price';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 15) return 'Updated just now';
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  const mins = Math.round(diffSec / 60);
  return `Updated ${mins}m ago`;
}
