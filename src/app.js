import { MX_CATEGORIES, DESIGN_SYSTEM_SWATCHES } from './data/catalog.js';
import {
  isAndroidNativeApp,
  syncAndroidSystemBars,
  shareQuoteNatively
} from './services/nativeBridge.js';
import { getNavIcon, getDeviceSilhouette, getSamsungWordmark, getBestBuyLogo } from './components/icons.js';
import { renderCompareView } from './views/compareView.js';
import { renderQualifierView } from './views/qualifierView.js';
import { renderBasketView } from './views/basketView.js';
import {
  getBasketItemCount,
  isVariantInBasket,
  addMxItemToBasket,
  addAccessoryToBasket,
  updateBasketItemQty,
  removeBasketItem,
  clearBasket,
  toggleBasketOfferManually,
  updateBasketOffer,
  updateBasketField,
  calculateBasketSummary,
  buildBasketTextQuote
} from './services/basketStore.js';
import {
  getBestBuyConfig,
  saveBestBuyConfig,
  testStoreConnection,
  fetchClassProducts,
  getCachedClassProducts,
  getSlotKey,
  formatMoney,
  formatRelativeTime
} from './services/bestbuy.js';
import {
  mapFeedTextToFloorUpdates,
  generateFloorFeedCsvTemplate
} from './services/feedImporter.js';
import {
  STOCK_STATES,
  initBundledAssets,
  isLocalSaverActive,
  getFloorSheetMeta,
  getFloorSheetSnapshot,
  getSavedFeedUrl,
  saveFeedUrl,
  fetchRemoteFeedText,
  applyBulkFeedUpdates,
  getColorPhotoUrl,
  saveColorPhotoLocally,
  deleteColorPhotoLocally,
  buildColorPhotoKey,
  buildTierKey,
  getResolvedModelsForClass,
  resolveModelVariant,
  getStockMeta,
  formatMonthly,
  getBestBuyVariantUrl,
  saveTierPricing,
  saveVariantStockSku,
  bulkSaveVariantInventory,
  saveQuickFloorEdit,
  resetVariantAndTier,
  clearAllWeeklySales,
  cycleVariantStockStatus,
  adjustVariantStockQty,
  compressImageFile,
  exportFloorDataJson,
  importFloorDataJson
} from './services/floorStore.js';

const RAIL_NAV_ITEMS = [
  { id: 'hub', label: 'MX Hub', shortLabel: 'Hub', icon: 'hub', section: 'Portfolio' },
  { id: 'phones', label: 'Phones', shortLabel: 'Phones', icon: 'phone', section: 'Portfolio' },
  { id: 'tablets', label: 'Tablets', shortLabel: 'Tablets', icon: 'tablet', section: 'Portfolio' },
  { id: 'galaxybooks', label: 'Galaxy Books', shortLabel: 'Books', icon: 'laptop', section: 'Portfolio' },
  { id: 'earbuds', label: 'Earbuds', shortLabel: 'Buds', icon: 'earbuds', section: 'Portfolio' },
  { id: 'smartwatches', label: 'Smartwatches', shortLabel: 'Watch', icon: 'watch', section: 'Portfolio' },
  { id: 'ring', label: 'Galaxy Ring', shortLabel: 'Ring', icon: 'ring', section: 'Portfolio' },
  { id: 'basket', label: 'Basket Builder', shortLabel: 'Basket', icon: 'basket', section: 'Advisory Tools' },
  { id: 'qualifier', label: 'Device Advisor', shortLabel: 'Advisor', icon: 'spark', section: 'Advisory Tools' },
  { id: 'compare', label: 'Compare', shortLabel: 'Compare', icon: 'compare', section: 'Advisory Tools' },
  { id: 'prices', label: 'Price Board', shortLabel: 'Prices', icon: 'price', section: 'Advisory Tools' },
  { id: 'photos', label: 'Photo Studio', shortLabel: 'Photos', icon: 'photo', section: 'Advisory Tools' },
  { id: 'system', label: 'One UI 9 System', shortLabel: 'System', icon: 'system', section: 'Advisory Tools' }
];

// Portrait One UI 9 Floating Glass Dock — all 6 MX Categories + Hub + Basket (Advisory Tools inside sub-bar)
const DOCK_NAV_ITEMS = [
  { id: 'hub', shortLabel: 'Hub', icon: 'hub' },
  { id: 'phones', shortLabel: 'Phones', icon: 'phone' },
  { id: 'tablets', shortLabel: 'Tablets', icon: 'tablet' },
  { id: 'galaxybooks', shortLabel: 'Books', icon: 'laptop' },
  { id: 'earbuds', shortLabel: 'Buds', icon: 'earbuds' },
  { id: 'smartwatches', shortLabel: 'Watch', icon: 'watch' },
  { id: 'ring', shortLabel: 'Ring', icon: 'ring' },
  { id: 'basket', shortLabel: 'Basket', icon: 'basket', matchRoutes: ['basket', 'qualifier', 'compare', 'prices', 'photos', 'system'] }
];

const state = {
  route: 'hub',
  activeFilter: 'all',
  selectedClassId: null,
  selectedSizes: {
    'watch-regular': '40mm',
    'watch-classic': '46mm',
    'watch-ultra2': '47mm'
  },
  selectedCarriers: {},
  modelSelections: {},
  theme: loadSavedTheme(),
  bbySlots: {},
  copiedSku: null,
  editingTarget: null,
  editStockStatus: 'unchecked',
  editPendingImage: '',
  editImageChanged: false,
  // Photo Studio state
  photoCategoryFilter: 'all',
  photoMissingOnly: false,
  armedPhotoModelId: null,
  photoCardFeedback: {},
  // Price & Stock Board state
  priceCategoryFilter: 'all',
  priceOnSaleOnly: false,
  priceStockFilter: 'all',
  categoryInStockOnly: false,
  confirmResetSales: false,
  priceBoardToast: '',
  // Side-by-Side Compare, Qualifier & Basket state
  compareIds: ['galaxy-s26', 'galaxy-s26-plus', 'galaxy-s26-ultra'],
  qualifierCategory: 'phones',
  qualifierOptionId: 'phone-camera-pro',
  basketToast: '',
  deferredInstallPrompt: null
};

const els = {
  railNav: document.getElementById('rail-nav'),
  railSamsungLockup: document.getElementById('rail-samsung-lockup'),
  topbarSamsungLockup: document.getElementById('topbar-samsung-lockup'),
  bottomDock: document.getElementById('bottom-dock'),
  railThemeBtn: document.getElementById('rail-theme-btn'),
  topbarThemeBtn: document.getElementById('topbar-theme-btn'),
  topbarEyebrow: document.getElementById('topbar-eyebrow'),
  topbarTitle: document.getElementById('topbar-title'),
  orientationLabel: document.getElementById('orientation-label'),
  storeStatusBtn: document.getElementById('store-status-btn'),
  storeStatusDot: document.getElementById('store-status-dot'),
  storeStatusLabel: document.getElementById('store-status-label'),
  compareTrayBtn: document.getElementById('compare-tray-btn'),
  compareTrayLabel: document.getElementById('compare-tray-label'),
  basketTopbarBtn: document.getElementById('basket-topbar-btn'),
  basketTopbarLabel: document.getElementById('basket-topbar-label'),
  pwaInstallBtn: document.getElementById('pwa-install-btn'),
  mainCanvas: document.getElementById('main-canvas'),
  inspector: document.getElementById('detail-inspector'),
  inspectorBackdrop: document.getElementById('inspector-backdrop'),
  inspectorEyebrow: document.getElementById('inspector-eyebrow'),
  inspectorTitle: document.getElementById('inspector-title'),
  inspectorBody: document.getElementById('inspector-body'),
  inspectorCloseBtn: document.getElementById('inspector-close-btn'),
  metaThemeColor: document.getElementById('meta-theme-color'),
  // Store Settings Modal
  bbyModal: document.getElementById('bby-modal'),
  bbyModalClose: document.getElementById('bby-modal-close'),
  bbyModalTitle: document.getElementById('bby-modal-title'),
  bbySettingsForm: document.getElementById('bby-settings-form'),
  bbyStoreInput: document.getElementById('bby-store-input'),
  bbyKeyInput: document.getElementById('bby-key-input'),
  bbyToggleKey: document.getElementById('bby-toggle-key'),
  bbyNewOnly: document.getElementById('bby-new-only'),
  bbyModalFeedback: document.getElementById('bby-modal-feedback'),
  bbyClearKey: document.getElementById('bby-clear-key'),
  bbySaveTest: document.getElementById('bby-save-test'),
  floorExportBtn: document.getElementById('floor-export-btn'),
  floorImportInput: document.getElementById('floor-import-input'),
  // Quick Floor Edit Modal
  floorEditModal: document.getElementById('floor-edit-modal'),
  floorEditClose: document.getElementById('floor-edit-close'),
  floorEditEyebrow: document.getElementById('floor-edit-eyebrow'),
  floorEditTitle: document.getElementById('floor-edit-title'),
  floorEditForm: document.getElementById('floor-edit-form'),
  feModelId: document.getElementById('fe-model-id'),
  feStockGroup: document.getElementById('fe-stock-group'),
  feStockQty: document.getElementById('fe-stock-qty'),
  fePickupNote: document.getElementById('fe-pickup-note'),
  feSalePrice: document.getElementById('fe-sale-price'),
  feMsrp: document.getElementById('fe-msrp'),
  feSku: document.getElementById('fe-sku'),
  fePromoNote: document.getElementById('fe-promo-note'),
  fePhotoPreview: document.getElementById('fe-photo-preview'),
  feImageUrl: document.getElementById('fe-image-url'),
  fePhotoFile: document.getElementById('fe-photo-file'),
  feRemovePhoto: document.getElementById('fe-remove-photo'),
  feFeedback: document.getElementById('fe-feedback'),
  feResetBtn: document.getElementById('fe-reset-btn'),
  // Weekly Promo Sync Modal
  weeklySyncModal: document.getElementById('weekly-sync-modal'),
  weeklySyncClose: document.getElementById('weekly-sync-close'),
  weeklySyncBody: document.getElementById('weekly-sync-body')
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadSavedTheme() {
  try {
    const saved = localStorage.getItem('mx-studio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  els.metaThemeColor.setAttribute('content', theme === 'dark' ? '#070D1D' : '#B5CEF7');
  syncAndroidSystemBars(theme === 'dark');
  try {
    localStorage.setItem('mx-studio-theme', theme);
  } catch {}
  renderThemeButtons();
  if (state.route === 'system') updateSystemTelemetry();
}

function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}

function renderThemeButtons() {
  const isDark = state.theme === 'dark';
  const icon = getNavIcon(isDark ? 'sun' : 'moon');
  const nextLabel = isDark ? 'Floor Light' : 'AMOLED Dark';
  const shortNext = isDark ? 'Light Mode' : 'Dark Mode';

  els.topbarThemeBtn.innerHTML = `${icon}<span class="btn-label-hide-sm">${nextLabel}</span>`;
  els.railThemeBtn.innerHTML = `${icon}<span class="rail-label">${shortNext}</span>`;
}

function renderBasketTopbarPill() {
  const count = getBasketItemCount();
  els.basketTopbarBtn.classList.toggle('has-items', count > 0);
  els.basketTopbarLabel.textContent = `Basket (${count})`;
}

function resolveByModelAndSelection(modelId, selection) {
  const found = findRawModelById(modelId);
  if (!found) return null;
  const { category, cls, rawModel } = found;
  const forcedSize = cls.sizes && selection?.size ? selection.size : null;
  const resolved = resolveModelVariant(rawModel, selection || {}, forcedSize);
  return { category, cls, rawModel, resolved };
}

function renderCompareTrayPill() {
  const count = state.compareIds.length;
  els.compareTrayBtn.classList.toggle('has-items', count > 0);
  els.compareTrayLabel.textContent = `Compare (${count})`;
}

function toggleCompareModel(modelId) {
  if (state.compareIds.includes(modelId)) {
    state.compareIds = state.compareIds.filter((id) => id !== modelId);
  } else {
    const next = [...state.compareIds, modelId];
    state.compareIds = next.slice(-3);
  }
  renderCompareTrayPill();
  renderMainCanvas();
  renderInspector();
}

function renderBrandLockups() {
  const cfg = getBestBuyConfig();
  if (els.railSamsungLockup) {
    els.railSamsungLockup.innerHTML = `
      ${getSamsungWordmark({ height: 15 })}
      <div class="rail-brand-meta">
        <span>MX Advisory</span>
        <span class="bby-mini-tag">BBY #${escapeHtml(cfg.storeId)}</span>
      </div>
    `;
  }
  if (els.topbarSamsungLockup) {
    els.topbarSamsungLockup.innerHTML = getSamsungWordmark({ height: 13 });
  }
}

function renderStoreStatusPill() {
  const cfg = getBestBuyConfig();
  const storeName = cfg.storeMeta?.name || 'Concord Mills';
  els.storeStatusDot.className = 'status-dot is-live';
  els.storeStatusLabel.textContent = cfg.hasApiKey
    ? `Store #${cfg.storeId} · Live API`
    : `Store #${cfg.storeId} · ${storeName}`;
}

function getLayoutInfo() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isLandscape = w > h;
  const usesRail = (w >= 840 && isLandscape) || w >= 960;
  const usesSplitPane = (w >= 1024 && isLandscape) || w >= 1120;
  return {
    width: w,
    height: h,
    orientation: isLandscape ? 'Landscape' : 'Portrait',
    navMode: usesRail ? 'Left Rail' : 'Bottom Dock',
    inspectorMode: usesSplitPane ? 'Split Pane' : 'Bottom Sheet'
  };
}

function updateOrientationUI() {
  const info = getLayoutInfo();
  els.orientationLabel.textContent = `${info.orientation} · ${info.navMode}`;
  if (state.route === 'system') updateSystemTelemetry();
}

function findCategory(categoryId) {
  return MX_CATEGORIES.find((cat) => cat.id === categoryId) || null;
}

function findClassById(classId) {
  for (const cat of MX_CATEGORIES) {
    const found = cat.classes.find((item) => item.id === classId);
    if (found) return { category: cat, item: found };
  }
  return null;
}

function findRawModelById(modelId) {
  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      const found = (cls.models || []).find((m) => m.id === modelId);
      if (found) return { category: cat, cls, rawModel: found };
    }
  }
  return null;
}

function getActiveSizeForClass(cls) {
  if (!cls || !cls.sizes || cls.sizes.length === 0) return null;
  return state.selectedSizes[cls.id] || cls.sizes[0].label;
}

function getResolvedModel(modelId) {
  const found = findRawModelById(modelId);
  if (!found) return null;
  const { category, cls, rawModel } = found;
  const forcedSize = cls.sizes ? getActiveSizeForClass(cls) : null;
  const resolved = resolveModelVariant(rawModel, state.modelSelections[modelId], forcedSize);
  return { category, cls, rawModel, resolved };
}

function setModelVariantChoice(modelId, field, value) {
  const found = findRawModelById(modelId);
  if (!found) return;
  const { cls } = found;
  const prev = state.modelSelections[modelId] || {};
  state.modelSelections[modelId] = { ...prev, [field]: value };

  if (field === 'size' && cls.sizes) {
    state.selectedSizes[cls.id] = value;
  }

  renderMainCanvas();
  renderInspector();
  if (field === 'size' && cls.sizes) {
    loadBestBuyForClass(cls.id, value);
  }
}

function getSlotState(classId, size) {
  const key = getSlotKey(classId, size);
  const existing = state.bbySlots[key];
  if (existing) return existing;
  const cached = getCachedClassProducts(classId, size);
  if (cached) {
    state.bbySlots[key] = { loading: false, error: null, data: cached };
    return state.bbySlots[key];
  }
  return { loading: false, error: null, data: null };
}

async function loadBestBuyForClass(classId, size, { force = false } = {}) {
  const cfg = getBestBuyConfig();
  if (!cfg.hasApiKey) return;

  const key = getSlotKey(classId, size);
  const current = state.bbySlots[key];
  if (current?.loading) return;
  if (!force && getCachedClassProducts(classId, size)) {
    state.bbySlots[key] = { loading: false, error: null, data: getCachedClassProducts(classId, size) };
    renderMainCanvas();
    renderInspector();
    return;
  }

  state.bbySlots[key] = { loading: true, error: null, data: current?.data || null };
  renderMainCanvas();
  renderInspector();

  try {
    const data = await fetchClassProducts(classId, size, { force });
    state.bbySlots[key] = { loading: false, error: null, data };
  } catch (err) {
    state.bbySlots[key] = {
      loading: false,
      error: err?.message || 'Unable to reach Best Buy API.',
      data: current?.data || null
    };
  }
  renderMainCanvas();
  renderInspector();
}

function preloadCategoryLiveData(cat) {
  const cfg = getBestBuyConfig();
  if (!cfg.hasApiKey || !cat) return;
  cat.classes.forEach((cls, idx) => {
    const size = getActiveSizeForClass(cls);
    const slotKey = getSlotKey(cls.id, size);
    if (!getCachedClassProducts(cls.id, size) && !state.bbySlots[slotKey]?.loading) {
      setTimeout(() => {
        if (state.route === cat.id) loadBestBuyForClass(cls.id, size);
      }, idx * 240);
    }
  });
}

function navigateTo(route, { filter = 'all', selectClassId = null } = {}) {
  state.route = route;
  state.activeFilter = filter;
  state.confirmResetSales = false;
  if (selectClassId) {
    state.selectedClassId = selectClassId;
  } else if (['hub', 'system', 'photos', 'prices', 'compare', 'qualifier', 'basket'].includes(route)) {
    state.selectedClassId = null;
  } else if (state.selectedClassId) {
    const current = findClassById(state.selectedClassId);
    if (!current || current.category.id !== route) {
      state.selectedClassId = null;
    }
  }
  renderAll();
  window.scrollTo(0, 0);

  const cat = findCategory(route);
  if (cat) preloadCategoryLiveData(cat);
  if (state.selectedClassId) {
    const match = findClassById(state.selectedClassId);
    if (match) loadBestBuyForClass(match.item.id, getActiveSizeForClass(match.item));
  }
}

function renderNavigation() {
  let lastSection = '';
  els.railNav.innerHTML = RAIL_NAV_ITEMS.map((item) => {
    const active = state.route === item.id ? 'is-active' : '';
    const sectionHeader =
      item.section && item.section !== lastSection
        ? `<div class="rail-section-label">${escapeHtml(item.section)}</div>`
        : '';
    lastSection = item.section || lastSection;
    return `
      ${sectionHeader}
      <button class="rail-btn ${active}" type="button" data-route="${item.id}" aria-current="${active ? 'page' : 'false'}">
        ${getNavIcon(item.icon)}
        <span class="rail-label">${item.label}</span>
      </button>
    `;
  }).join('');

  els.bottomDock.innerHTML = DOCK_NAV_ITEMS.map((item) => {
    const isMatch = item.matchRoutes ? item.matchRoutes.includes(state.route) : state.route === item.id;
    const active = isMatch ? 'is-active' : '';
    return `
      <button class="dock-btn ${active}" type="button" data-route="${item.id}" aria-current="${active ? 'page' : 'false'}">
        <span class="dock-icon-pill">${getNavIcon(item.icon)}</span>
        <span>${item.shortLabel}</span>
      </button>
    `;
  }).join('');
}

function renderTopbarHeader() {
  const cfg = getBestBuyConfig();
  if (state.route === 'hub') {
    els.topbarEyebrow.textContent = `Samsung MX · Best Buy #${cfg.storeId}`;
    els.topbarTitle.textContent = 'MX Advisory Hub';
    return;
  }
  if (state.route === 'basket') {
    els.topbarEyebrow.textContent = 'Concord, NC · 7.00% Sales Tax';
    els.topbarTitle.textContent = 'Customer Basket Builder';
    return;
  }
  if (state.route === 'qualifier') {
    els.topbarEyebrow.textContent = 'Samsung Guided Consultation';
    els.topbarTitle.textContent = 'Device Recommendation';
    return;
  }
  if (state.route === 'compare') {
    els.topbarEyebrow.textContent = `Side-by-Side · Store #${cfg.storeId}`;
    els.topbarTitle.textContent = 'Compare Galaxy Devices';
    return;
  }
  if (state.route === 'prices') {
    els.topbarEyebrow.textContent = `Best Buy #${cfg.storeId} · Weekly Pricing`;
    els.topbarTitle.textContent = 'Price & Stock Board';
    return;
  }
  if (state.route === 'photos') {
    els.topbarEyebrow.textContent = 'Samsung Imagery · Local Library';
    els.topbarTitle.textContent = 'Photo Studio';
    return;
  }
  if (state.route === 'system') {
    els.topbarEyebrow.textContent = 'Samsung One UI 9 × BBY #268';
    els.topbarTitle.textContent = 'One UI 9 Design System';
    return;
  }
  const cat = findCategory(state.route);
  if (cat) {
    els.topbarEyebrow.textContent = `SAMSUNG · ${cat.eyebrow}`;
    els.topbarTitle.textContent = cat.id === 'galaxybooks' || cat.id === 'ring' ? cat.name : `Galaxy ${cat.name}`;
  }
}

function countTotalVariants() {
  let count = 0;
  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      for (const m of cls.models || []) {
        const v = m.variants || {};
        count +=
          Math.max(1, v.carriers?.length || 0) *
          Math.max(1, v.storage?.length || 0) *
          Math.max(1, v.sizes?.length || 0) *
          Math.max(1, v.connectivity?.length || 0) *
          Math.max(1, v.colors?.length || 0);
      }
    }
  }
  return count;
}

function getPhotoCoverageStats() {
  let totalColors = 0;
  let savedColors = 0;
  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      for (const m of cls.models || []) {
        for (const col of m.variants?.colors || []) {
          totalColors += 1;
          if (getColorPhotoUrl(buildColorPhotoKey(m.id, col.name))) savedColors += 1;
        }
      }
    }
  }
  return { totalColors, savedColors };
}

function renderStudioSubnav() {
  const basketCount = getBasketItemCount();
  const tabs = [
    { id: 'basket', label: `Basket (${basketCount})` },
    { id: 'qualifier', label: 'Find Match' },
    { id: 'compare', label: `Compare (${state.compareIds.length})` },
    { id: 'prices', label: 'Price Board' },
    { id: 'photos', label: 'Photo Studio' },
    { id: 'system', label: 'Style System' }
  ];
  return `
    <div class="studio-subnav" role="tablist" aria-label="Floor Tools">
      ${tabs.map((t) => `
        <button
          type="button"
          role="tab"
          aria-selected="${state.route === t.id}"
          class="studio-subnav-btn ${state.route === t.id ? 'is-active' : ''}"
          data-route="${t.id}"
        >
          ${t.label}
        </button>
      `).join('')}
    </div>
  `;
}

function getTopSpotlightDeals(limit = 3) {
  const candidates = [];

  for (const cat of MX_CATEGORIES) {
    for (const cls of cat.classes) {
      for (const model of cls.models || []) {
        const v = model.variants || {};
        const sizes = v.sizes?.length ? v.sizes.map((s) => s.label) : [null];
        const storages = v.storage?.length ? v.storage.map((s) => s.label) : [null];
        const conns = v.connectivity?.length ? v.connectivity.map((c) => c.label) : [null];

        for (const size of sizes) {
          for (const storage of storages) {
            for (const connectivity of conns) {
              const resolved = resolveModelVariant(
                model,
                { size, storage, connectivity },
                cls.sizes ? size : null
              );
              if (resolved.onSale && resolved.savings > 0) {
                const pctOff = resolved.msrp
                  ? Math.round((resolved.savings / resolved.msrp) * 100)
                  : 0;
                candidates.push({
                  cat,
                  cls,
                  model,
                  resolved,
                  pctOff
                });
              }
            }
          }
        }
      }
    }
  }

  // Sort by biggest dollar savings first, then highest % off
  candidates.sort((a, b) => b.resolved.savings - a.resolved.savings || b.pctOff - a.pctOff);

  // Pick top 1 deal per distinct category first for eye-catching cross-MX variety
  const picked = [];
  const usedCats = new Set();
  const usedModels = new Set();

  for (const item of candidates) {
    if (picked.length >= limit) break;
    if (!usedCats.has(item.cat.id) && !usedModels.has(item.model.id)) {
      picked.push(item);
      usedCats.add(item.cat.id);
      usedModels.add(item.model.id);
    }
  }

  // Fill remaining slots with next biggest distinct-model deals if fewer than 3 categories are on sale
  for (const item of candidates) {
    if (picked.length >= limit) break;
    if (!usedModels.has(item.model.id)) {
      picked.push(item);
      usedModels.add(item.model.id);
    }
  }

  return picked;
}

function renderHubSpotlightDeals(sheetMeta) {
  const topDeals = getTopSpotlightDeals(3);
  if (topDeals.length === 0) return '';

  const gradients = [
    'linear-gradient(90deg, #1428A0 0%, #0046BE 100%)',
    'linear-gradient(90deg, #0B1222 0%, #1428A0 100%)',
    'linear-gradient(90deg, #0046BE 0%, #1428A0 100%)'
  ];

  return `
    <section class="deals-spotlight-section" aria-label="Featured Store Promotions">
      <div class="section-header">
        <div>
          <h3 class="section-title">Featured Store #${escapeHtml(getBestBuyConfig().storeId)} Promotions</h3>
          <p class="section-sub">Top verified Samsung savings as of ${escapeHtml(sheetMeta.checkedDate)} — select any offer to view specifications and stock.</p>
        </div>
        <button type="button" class="category-open-btn" data-route="prices">
          <span>View All ${sheetMeta.activeSalesCount} Offers</span>
          ${getNavIcon('chevronRight')}
        </button>
      </div>

      <div class="deals-spotlight-grid">
        ${topDeals.map(({ cat, cls, model, resolved, pctOff }, idx) => {
          const sel = resolved.selection;
          const cfg = getBestBuyConfig();
          const stockMeta = getStockMeta(resolved.stockStatus, cfg.storeId, resolved.stockQty, resolved.pickupNote);
          return `
            <button
              type="button"
              class="deal-spot-card"
              style="--deal-grad: ${gradients[idx % gradients.length]}; --tier-color: var(${cls.colorVar});"
              data-jump-deal-cat="${escapeHtml(cat.id)}"
              data-jump-deal-class="${escapeHtml(cls.id)}"
              data-jump-deal-model="${escapeHtml(model.id)}"
              data-jump-deal-size="${escapeHtml(sel.size || '')}"
              data-jump-deal-storage="${escapeHtml(sel.storage || '')}"
              data-jump-deal-conn="${escapeHtml(sel.connectivity || '')}"
            >
              <div class="deal-spot-top">
                <span class="deal-save-hero">Save ${formatMoney(resolved.savings)}</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span class="stock-pill ${stockMeta.badgeClass}" style="padding: 3px 8px; font-size: 0.66rem;">${escapeHtml(stockMeta.label)}</span>
                  ${pctOff > 0 ? `<span class="deal-pct-badge">${pctOff}% OFF</span>` : ''}
                </div>
              </div>

              <div class="deal-spot-body">
                <div class="deal-spot-photo ${resolved.imageUrl ? 'has-photo' : ''}">
                  ${resolved.imageUrl
                    ? `<img src="${escapeHtml(resolved.imageUrl)}" alt="${escapeHtml(model.name)}" loading="lazy" />`
                    : getDeviceSilhouette(cls.silhouette)}
                </div>
                <div class="deal-spot-info">
                  <span class="deal-spot-cat">${escapeHtml(cat.name)} · ${escapeHtml(cls.shortLabel)}</span>
                  <h4 class="deal-spot-name">${escapeHtml(model.name)}</h4>
                  <span class="deal-spot-tier">${escapeHtml(resolved.tierLabel)}</span>
                  <div class="deal-spot-price-row">
                    <span class="deal-spot-sale">${formatMoney(resolved.activePrice)}</span>
                    <span class="deal-spot-msrp">${formatMoney(resolved.msrp)}</span>
                  </div>
                  <div class="deal-spot-finance">${formatMonthly(resolved.monthly24)} · 24 mo 0% APR</div>
                </div>
              </div>

              <div class="deal-spot-footer">
                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(resolved.promoNote || `Best Buy Store #268 Deal`)}
                </span>
                ${getNavIcon('chevronRight')}
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function renderHubView() {
  const totalModels = MX_CATEGORIES.reduce(
    (sum, c) => sum + c.classes.reduce((s2, cls) => s2 + (cls.models?.length || 0), 0),
    0
  );
  const { savedColors, totalColors } = getPhotoCoverageStats();
  const sheetMeta = getFloorSheetMeta();
  const cfg = getBestBuyConfig();
  const storeCity =
    cfg.storeMeta?.city && cfg.storeMeta?.region
      ? `${cfg.storeMeta.city}, ${cfg.storeMeta.region}`
      : 'Concord, NC';

  return `
    <section class="hero-banner" aria-label="Samsung x Best Buy Advisory Overview">
      <div style="position: relative; z-index: 1;">
        <div class="cobrand-bar" aria-label="Samsung and Best Buy Partnership">
          ${getSamsungWordmark({ height: 18 })}
          <span class="cobrand-sep" aria-hidden="true"></span>
          ${getBestBuyLogo({ height: 22 })}
          <span class="cobrand-store-chip">Store #${escapeHtml(cfg.storeId)} · ${escapeHtml(cfg.storeMeta?.name || 'Concord Mills')}</span>
        </div>
        <h2 class="hero-heading">Mobile Experience Advisory Console</h2>
        <p class="hero-sub">
          Samsung Experience Consultant executive platform for Best Buy #${escapeHtml(cfg.storeId)} (${escapeHtml(storeCity)}). Verified pricing as of <strong>${escapeHtml(sheetMeta.checkedDate)}</strong> across ${totalModels} MX devices and ${sheetMeta.activeSalesCount} active offers.
        </p>
        <div class="bby-btn-row" style="margin-top: 16px;">
          <button class="primary-pill-btn" type="button" data-route="basket">
            ${getNavIcon('basket')}
            <span>Customer Basket (${getBasketItemCount()})</span>
          </button>
          <button class="secondary-pill-btn" type="button" data-open-weekly-sync="true">
            ${getNavIcon('refresh')}
            <span>Sync Weekly Promos</span>
          </button>
          <button class="secondary-pill-btn" type="button" data-route="qualifier">
            ${getNavIcon('spark')}
            <span>Device Advisor</span>
          </button>
          <button class="secondary-pill-btn" type="button" data-route="compare">
            ${getNavIcon('compare')}
            <span>Compare (${state.compareIds.length})</span>
          </button>
          <button class="secondary-pill-btn" type="button" data-route="prices">
            ${getNavIcon('price')}
            <span>Price Board (${sheetMeta.activeSalesCount})</span>
          </button>
          <button class="secondary-pill-btn" type="button" data-route="photos">
            ${getNavIcon('photo')}
            <span>Photo Studio (${savedColors}/${totalColors})</span>
          </button>
        </div>
      </div>
      <div class="hero-metrics" aria-label="Catalog Summary">
        <div class="hero-stat">
          <span class="hero-stat-num">${sheetMeta.activeSalesCount}</span>
          <span class="hero-stat-label">Active Offers</span>
        </div>
        <div class="hero-stat">
          <span class="hero-stat-num">${totalModels}</span>
          <span class="hero-stat-label">MX Models</span>
        </div>
        <div class="hero-stat">
          <span class="hero-stat-num">7.00%</span>
          <span class="hero-stat-label">Concord Tax</span>
        </div>
      </div>
    </section>

    ${renderHubSpotlightDeals(sheetMeta)}

    <div class="section-header">
      <div>
        <h3 class="section-title">Samsung MX Product Portfolio</h3>
        <p class="section-sub">Select a category or device class to review configurations, specifications, and Store #${escapeHtml(cfg.storeId)} pricing.</p>
      </div>
    </div>

    <section class="hub-grid" aria-label="Device Categories">
      ${MX_CATEGORIES.map((cat) => `
        <article class="category-card">
          <div class="category-card-head">
            <div style="display: flex; gap: 14px; align-items: flex-start; min-width: 0;">
              <div class="category-icon-box" data-cat-icon="${escapeHtml(cat.id)}">${getNavIcon(cat.icon)}</div>
              <div style="min-width: 0;">
                <h4 class="category-card-title">${cat.name}</h4>
                <p class="category-card-desc">${cat.description}</p>
              </div>
            </div>
            <button class="category-open-btn" type="button" data-open-category="${cat.id}">
              <span>Explore</span>
              ${getNavIcon('chevronRight')}
            </button>
          </div>
          <div class="quick-class-list" aria-label="${cat.name} classes">
            ${cat.classes.map((cls) => {
              const sizeSummary = cls.sizes
                ? ` · ${cls.sizes.map((s) => s.label).join(' / ')}`
                : '';
              return `
                <button
                  class="quick-class-chip"
                  type="button"
                  style="--tier-color: var(${cls.colorVar}); --tier-soft: var(${cls.softVar});"
                  data-jump-category="${cat.id}"
                  data-jump-class="${cls.id}"
                >
                  <span class="tier-dot" aria-hidden="true"></span>
                  <span>${cls.shortLabel}${sizeSummary}</span>
                </button>
              `;
            }).join('')}
          </div>
        </article>
      `).join('')}
    </section>
  `;
}

function modelHasAnySale(model, cls) {
  const v = model.variants || {};
  const carriers = v.carriers?.length ? v.carriers.map((c) => c.label) : [null];
  const storages = v.storage?.length ? v.storage.map((s) => s.label) : [null];
  const sizes = v.sizes?.length ? v.sizes.map((s) => s.label) : [null];
  const conns = v.connectivity?.length ? v.connectivity.map((c) => c.label) : [null];
  for (const carrier of carriers) {
    for (const size of sizes) {
      for (const storage of storages) {
        for (const connectivity of conns) {
          const res = resolveModelVariant(model, { carrier, size, storage, connectivity }, cls.sizes ? size : null);
          if (res.onSale) return true;
        }
      }
    }
  }
  return false;
}

function renderPriceBoardView() {
  const cfg = getBestBuyConfig();
  const sheetMeta = getFloorSheetMeta();
  const diskActive = isLocalSaverActive();

  const entries = [];
  for (const cat of MX_CATEGORIES) {
    if (state.priceCategoryFilter !== 'all' && state.priceCategoryFilter !== cat.id) continue;
    for (const cls of cat.classes) {
      for (const model of cls.models || []) {
        const resolved = resolveModelVariant(
          model,
          state.modelSelections[model.id],
          cls.sizes ? getActiveSizeForClass(cls) : null
        );
        const anySale = modelHasAnySale(model, cls);
        if (state.priceOnSaleOnly && !resolved.onSale && !anySale) continue;
        if (state.priceStockFilter === 'in_stock' && resolved.stockStatus !== 'in_stock' && resolved.stockStatus !== 'low_stock') continue;
        if (state.priceStockFilter === 'low_out' && resolved.stockStatus !== 'low_stock' && resolved.stockStatus !== 'out_of_stock' && resolved.stockStatus !== 'order') continue;
        entries.push({ cat, cls, model, resolved });
      }
    }
  }

  return `
    ${renderStudioSubnav()}

    <section class="photo-progress-card" aria-label="Sunday Price and Stock Board Header">
      <div class="photo-progress-top">
        <div>
          <h2 class="section-title" style="margin-bottom: 2px;">Store #${escapeHtml(cfg.storeId)} Price &amp; Floor Stock Board</h2>
          <p class="section-sub" style="margin: 0;">
            Checked <strong>${escapeHtml(sheetMeta.checkedDate)}</strong> · <strong>${sheetMeta.activeSalesCount} active promos</strong>. Update prices, tap <strong>− / +</strong> to adjust Concord Mills #${escapeHtml(cfg.storeId)} cage counts, or add pickup timing notes.
          </p>
          <div class="stock-summary-strip" aria-label="Store #${escapeHtml(cfg.storeId)} Inventory Summary">
            <span class="stock-pill in-stock">${sheetMeta.inStockCount} In Stock</span>
            <span class="stock-pill low-stock">${sheetMeta.lowStockCount} Low Stock</span>
            <span class="stock-pill out-stock">${sheetMeta.outOfStockCount} Out of Stock</span>
            <span class="stock-pill order-stock">${sheetMeta.orderCount} Order / Ship</span>
            <span class="live-price-pill">${sheetMeta.totalUnits} Units On Hand</span>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <span class="stock-pill ${diskActive ? 'in-stock' : 'neutral'}">
            ${diskActive ? 'Saving locally to floor-sheet.json' : 'Saved on this tablet'}
          </span>
          <button type="button" class="primary-pill-btn" style="min-height: 38px; padding: 0 14px; font-size: 0.76rem;" data-open-weekly-sync="true">
            <span>Import CSV / JSON / Sheet Feed</span>
          </button>
          <button type="button" class="secondary-pill-btn" style="min-height: 38px; padding: 0 14px; font-size: 0.76rem;" data-bulk-mark-instock="true">
            <span>Mark Visible In Stock (Qty 4)</span>
          </button>
          <button type="button" class="danger-pill-btn" data-reset-all-sales="true">
            ${state.confirmResetSales ? 'Tap Again to Clear All Weekly Sales' : 'Reset Weekly Sales'}
          </button>
        </div>
      </div>
      ${state.priceBoardToast ? `<div class="photo-card-msg is-ok">${escapeHtml(state.priceBoardToast)}</div>` : ''}
    </section>

    <div class="filter-strip" role="tablist" aria-label="Filter Price and Stock Board">
      <button
        type="button"
        class="filter-pill ${state.priceCategoryFilter === 'all' ? 'is-active' : ''}"
        data-price-cat="all"
      >
        All Models
      </button>
      ${MX_CATEGORIES.map((cat) => `
        <button
          type="button"
          class="filter-pill ${state.priceCategoryFilter === cat.id ? 'is-active' : ''}"
          data-price-cat="${cat.id}"
        >
          ${cat.name}
        </button>
      `).join('')}
      <button
        type="button"
        class="filter-pill ${state.priceOnSaleOnly ? 'is-active' : ''}"
        data-price-sale-only="toggle"
      >
        On Sale (${sheetMeta.activeSalesCount})
      </button>
      <button
        type="button"
        class="filter-pill ${state.priceStockFilter === 'in_stock' ? 'is-active' : ''}"
        data-price-stock-filter="in_stock"
      >
        In Stock at #${escapeHtml(cfg.storeId)} (${sheetMeta.inStockCount + sheetMeta.lowStockCount})
      </button>
      <button
        type="button"
        class="filter-pill ${state.priceStockFilter === 'low_out' ? 'is-active' : ''}"
        data-price-stock-filter="low_out"
      >
        Low / Out (${sheetMeta.lowStockCount + sheetMeta.outOfStockCount + sheetMeta.orderCount})
      </button>
    </div>

    ${entries.length === 0 ? `
      <div class="sys-card" style="text-align: center; padding: 36px;">
        <h3 class="category-card-title">No active sale prices in this filter</h3>
        <p class="category-card-desc">Turn off "On Sale Only" to enter new Sunday sale prices for any model.</p>
      </div>
    ` : `
      <section class="price-board-grid" aria-label="Editable Model Prices">
        ${entries.map(({ cls, model, resolved }) => {
          const v = model.variants || {};
          const sel = resolved.selection;
          const stockMeta = getStockMeta(resolved.stockStatus, cfg.storeId, resolved.stockQty, resolved.pickupNote);
          const bbyUrl = getBestBuyVariantUrl(resolved);

          return `
            <article
              class="price-row-card ${resolved.onSale ? 'is-on-sale' : ''}"
              style="--tier-color: var(${cls.colorVar}); --tier-soft: var(${cls.softVar});"
            >
              <div class="tier-card-top">
                <div style="min-width: 0;">
                  <h3 style="margin: 0; font-size: var(--text-base); font-weight: 800;">${escapeHtml(model.name)}</h3>
                  <div style="font-size: 0.72rem; color: var(--text-secondary);">
                    ${escapeHtml(resolved.tierLabel)} · MSRP ${formatMoney(resolved.msrp)}
                    ${resolved.onSale ? ` · <strong style="color: #DC2626;">Save ${formatMoney(resolved.savings)}</strong>` : ''}
                  </div>
                  <div style="font-size: 0.7rem; font-weight: 700; color: var(--accent-primary); font-variant-numeric: tabular-nums; margin-top: 2px;">
                    24-mo 0%: ${formatMonthly(resolved.monthly24)}${resolved.isCarrierPlan && resolved.carrierMonthly ? ` · ${escapeHtml(sel.carrier)} 36-mo: ${formatMonthly(resolved.carrierMonthly)}` : ''}
                  </div>
                </div>
                <span class="tier-badge">${escapeHtml(cls.code)}</span>
              </div>

              ${(v.carriers?.length || v.sizes?.length || v.connectivity?.length || v.storage?.length) ? `
                <div class="variant-pill-row">
                  ${(v.carriers || []).map((cr) => {
                    const test = resolveModelVariant(model, { ...sel, carrier: cr.label }, sel.size);
                    return `
                      <button
                        type="button"
                        class="variant-opt-btn carrier-btn is-${escapeHtml(cr.code)} ${sel.carrier === cr.label ? 'is-active' : ''}"
                        data-var-model="${escapeHtml(model.id)}"
                        data-var-field="carrier"
                        data-var-value="${escapeHtml(cr.label)}"
                      >
                        <span class="carrier-dot is-${escapeHtml(cr.code)}" aria-hidden="true"></span>
                        <span>${escapeHtml(cr.label)}</span>${test.onSale ? '<span class="tier-sale-dot" title="On Sale"></span>' : ''}
                      </button>
                    `;
                  }).join('')}
                  ${(v.sizes || []).map((sz) => {
                    const test = resolveModelVariant(model, { ...sel, size: sz.label }, sz.label);
                    return `
                      <button
                        type="button"
                        class="variant-opt-btn ${sel.size === sz.label ? 'is-active' : ''}"
                        data-var-model="${escapeHtml(model.id)}"
                        data-var-field="size"
                        data-var-value="${escapeHtml(sz.label)}"
                      >
                        ${escapeHtml(sz.label)}${test.onSale ? '<span class="tier-sale-dot" title="On Sale"></span>' : ''}
                      </button>
                    `;
                  }).join('')}
                  ${(v.connectivity || []).map((cn) => {
                    const test = resolveModelVariant(model, { ...sel, connectivity: cn.label }, sel.size);
                    return `
                      <button
                        type="button"
                        class="variant-opt-btn ${sel.connectivity === cn.label ? 'is-active' : ''}"
                        data-var-model="${escapeHtml(model.id)}"
                        data-var-field="connectivity"
                        data-var-value="${escapeHtml(cn.label)}"
                      >
                        ${escapeHtml(cn.label)}${test.onSale ? '<span class="tier-sale-dot" title="On Sale"></span>' : ''}
                      </button>
                    `;
                  }).join('')}
                  ${(v.storage || []).map((st) => {
                    const test = resolveModelVariant(model, { ...sel, storage: st.label }, sel.size);
                    return `
                      <button
                        type="button"
                        class="variant-opt-btn ${sel.storage === st.label ? 'is-active' : ''}"
                        data-var-model="${escapeHtml(model.id)}"
                        data-var-field="storage"
                        data-var-value="${escapeHtml(st.label)}"
                      >
                        ${escapeHtml(st.label)}${test.onSale ? '<span class="tier-sale-dot" title="On Sale"></span>' : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : ''}

              <div class="price-input-grid">
                <div class="price-input-wrap">
                  <label class="price-input-label" for="pb-sale-${escapeHtml(model.id)}">Sale Price ($)</label>
                  <input
                    id="pb-sale-${escapeHtml(model.id)}"
                    class="price-inline-input"
                    type="number"
                    step="0.01"
                    min="0"
                    value="${resolved.salePrice !== null ? escapeHtml(String(resolved.salePrice)) : ''}"
                    placeholder="${escapeHtml(String(resolved.msrp))}"
                    data-pb-sale="${escapeHtml(resolved.tierKey)}"
                    data-pb-model="${escapeHtml(model.id)}"
                  />
                </div>
                <div class="price-input-wrap">
                  <label class="price-input-label" for="pb-promo-${escapeHtml(model.id)}">Promo / Ad Note</label>
                  <input
                    id="pb-promo-${escapeHtml(model.id)}"
                    class="price-inline-input"
                    type="text"
                    value="${escapeHtml(resolved.promoNote)}"
                    placeholder="e.g. Best Buy Sunday Deal"
                    data-pb-promo="${escapeHtml(resolved.tierKey)}"
                    data-pb-model="${escapeHtml(model.id)}"
                  />
                </div>
              </div>

              <div class="price-input-wrap" style="margin-top: 2px;">
                <label class="price-input-label" for="pb-pickup-${escapeHtml(model.id)}">Pickup / Cage Note (${escapeHtml(sel.color || 'Variant')})</label>
                <input
                  id="pb-pickup-${escapeHtml(model.id)}"
                  class="price-inline-input"
                  type="text"
                  value="${escapeHtml(resolved.pickupNote)}"
                  placeholder="${escapeHtml(stockMeta.pickupLabel)}"
                  data-pb-pickup="${escapeHtml(resolved.variantKey)}"
                  data-pb-model="${escapeHtml(model.id)}"
                />
              </div>

              <div class="floor-action-bar" style="padding-top: 6px;">
                <div class="stock-inventory-row">
                  <button
                    type="button"
                    class="stock-cycle-btn ${stockMeta.badgeClass}"
                    data-cycle-model="${escapeHtml(model.id)}"
                    title="Cycle Store #${escapeHtml(cfg.storeId)} stock for ${escapeHtml(sel.color || 'this model')}"
                  >
                    ${resolved.stockStatus === 'in_stock' ? getNavIcon('check') : ''}
                    <span>${escapeHtml(stockMeta.label)} (${escapeHtml(sel.color || '')})</span>
                  </button>
                  <div class="stock-qty-stepper" aria-label="On-hand unit count at Store #${escapeHtml(cfg.storeId)}">
                    <button type="button" class="stock-qty-btn" data-stock-qty-model="${escapeHtml(model.id)}" data-delta="-1" aria-label="Decrease quantity">−</button>
                    <span class="stock-qty-num">${resolved.stockQty !== null ? resolved.stockQty : '—'}</span>
                    <button type="button" class="stock-qty-btn" data-stock-qty-model="${escapeHtml(model.id)}" data-delta="1" aria-label="Increase quantity">+</button>
                  </div>
                  ${resolved.onSale ? `
                    <button
                      type="button"
                      class="floor-mini-btn"
                      data-clear-tier-sale="${escapeHtml(resolved.tierKey)}"
                      title="Clear sale price back to MSRP"
                    >
                      Clear Sale
                    </button>
                  ` : ''}
                </div>
                <a class="floor-mini-btn" href="${escapeHtml(bbyUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-primary);">
                  <span>BestBuy.com</span>
                  ${getNavIcon('external')}
                </a>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `}
  `;
}

function renderPhotoStudioView() {
  const { savedColors, totalColors } = getPhotoCoverageStats();
  const pct = totalColors > 0 ? Math.round((savedColors / totalColors) * 100) : 0;
  const diskActive = isLocalSaverActive();

  const entries = [];
  for (const cat of MX_CATEGORIES) {
    if (state.photoCategoryFilter !== 'all' && state.photoCategoryFilter !== cat.id) continue;
    for (const cls of cat.classes) {
      for (const m of cls.models || []) {
        const resolved = resolveModelVariant(m, state.modelSelections[m.id], cls.sizes ? getActiveSizeForClass(cls) : null);
        const colors = m.variants?.colors || [];
        const savedForModel = colors.filter((c) => Boolean(getColorPhotoUrl(buildColorPhotoKey(m.id, c.name)))).length;
        if (state.photoMissingOnly && savedForModel >= colors.length) continue;
        entries.push({ cat, cls, model: m, resolved, colors, savedForModel });
      }
    }
  }

  return `
    ${renderStudioSubnav()}

    <section class="photo-progress-card" aria-label="Photo Studio Progress">
      <div class="photo-progress-top">
        <div>
          <h2 class="section-title" style="margin-bottom: 2px;">BestBuy.com Zero-Key Photo Studio</h2>
          <p class="section-sub" style="margin: 0;">
            <strong>${savedColors} of ${totalColors}</strong> official color photos bundled (${pct}%). Each saved color automatically carries across all storage &amp; Wi-Fi/LTE variants.
          </p>
        </div>
        <span class="stock-pill ${diskActive ? 'in-stock' : 'neutral'}">
          ${diskActive ? 'Saving locally to assets/products/' : 'Saving to browser storage'}
        </span>
      </div>
      <div class="photo-progress-track" aria-hidden="true">
        <div class="photo-progress-fill" style="width: ${pct}%;"></div>
      </div>
      <div class="photo-steps-row">
        <span><strong>1.</strong> Tap <em>BestBuy.com ↗</em> on a card</span>
        <span><strong>2.</strong> Right-click product photo → <em>Copy image</em> or <em>Copy image address</em></span>
        <span><strong>3.</strong> Click the dropzone (or tap <em>Paste</em>) → press <strong>Ctrl+V</strong></span>
      </div>
    </section>

    <div class="filter-strip" role="tablist" aria-label="Filter Photo Studio by category">
      <button
        type="button"
        class="filter-pill ${state.photoCategoryFilter === 'all' ? 'is-active' : ''}"
        data-photo-cat="all"
      >
        All Categories
      </button>
      ${MX_CATEGORIES.map((cat) => `
        <button
          type="button"
          class="filter-pill ${state.photoCategoryFilter === cat.id ? 'is-active' : ''}"
          data-photo-cat="${cat.id}"
        >
          ${cat.name}
        </button>
      `).join('')}
      <button
        type="button"
        class="filter-pill ${state.photoMissingOnly ? 'is-active' : ''}"
        data-photo-missing="toggle"
      >
        ${state.photoMissingOnly ? 'Showing Missing Only' : 'Missing Only'}
      </button>
    </div>

    ${entries.length === 0 ? `
      <div class="sys-card" style="text-align: center; padding: 36px;">
        <h3 class="category-card-title">All color photos in this view are saved!</h3>
        <p class="category-card-desc">Turn off "Missing Only" to review or swap existing photos.</p>
      </div>
    ` : `
      <section class="photo-grid" aria-label="Model Color Photo Slots">
        ${entries.map(({ cls, model, resolved, colors, savedForModel }) => {
          const isArmed = state.armedPhotoModelId === model.id;
          const activeColor = resolved.selection.color || '';
          const colorKey = resolved.colorPhotoKey;
          const hasPhoto = Boolean(resolved.imageUrl);
          const bbyUrl = getBestBuyVariantUrl(resolved);
          const msg = state.photoCardFeedback[model.id];

          return `
            <article
              class="photo-studio-card ${isArmed ? 'is-armed' : ''}"
              style="--tier-color: var(${cls.colorVar}); --tier-soft: var(${cls.softVar});"
              data-photo-card="${escapeHtml(model.id)}"
            >
              <div class="tier-card-top">
                <div style="min-width: 0;">
                  <h3 style="margin: 0; font-size: var(--text-base); font-weight: 800;">${escapeHtml(model.name)}</h3>
                  <div style="font-size: 0.72rem; color: var(--text-secondary);">
                    ${escapeHtml(cls.shortLabel)} · ${savedForModel}/${colors.length} colors saved
                  </div>
                </div>
                <span class="tier-badge">${escapeHtml(cls.code)}</span>
              </div>

              <div class="variant-row">
                <div class="variant-row-head">
                  <span>Selected Color</span>
                  <span class="variant-row-val">${escapeHtml(activeColor)}</span>
                </div>
                <div class="swatch-row">
                  ${colors.map((col) => {
                    const colHasImg = Boolean(getColorPhotoUrl(buildColorPhotoKey(model.id, col.name)));
                    return `
                      <button
                        type="button"
                        class="color-swatch-btn ${activeColor === col.name ? 'is-active' : ''} ${colHasImg ? 'swatch-has-photo' : ''}"
                        data-var-model="${escapeHtml(model.id)}"
                        data-var-field="color"
                        data-var-value="${escapeHtml(col.name)}"
                        title="${escapeHtml(col.name)}${colHasImg ? ' (Photo saved)' : ''}"
                        aria-label="${escapeHtml(col.name)}"
                      >
                        <span class="color-swatch-dot" style="--swatch-hex: ${escapeHtml(col.hex)};"></span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <div
                class="photo-dropzone ${hasPhoto ? 'has-photo' : ''}"
                data-arm-photo="${escapeHtml(model.id)}"
                data-drop-model="${escapeHtml(model.id)}"
                tabindex="0"
                role="button"
                aria-label="Click to arm ${escapeHtml(model.name)} ${escapeHtml(activeColor)} for Ctrl+V paste, or drop image here"
              >
                ${resolved.colorHex ? `<span class="thumb-color-dot" style="--swatch-hex: ${escapeHtml(resolved.colorHex)};" aria-hidden="true"></span>` : ''}
                ${hasPhoto
                  ? `<img src="${escapeHtml(resolved.imageUrl)}" alt="${escapeHtml(model.name)} ${escapeHtml(activeColor)}" loading="lazy" />
                     <span class="photo-saved-tag">SAVED</span>`
                  : `${getDeviceSilhouette(cls.silhouette)}
                     <span class="photo-drop-hint">${isArmed ? 'Ready! Press Ctrl+V to paste image or URL' : 'Click to arm Ctrl+V · or Drop Image'}</span>`}
              </div>

              <form class="photo-url-form" data-photo-url-form="${escapeHtml(model.id)}">
                <input
                  class="oneui-input"
                  type="url"
                  name="imageUrl"
                  placeholder="Paste BestBuy.com image URL..."
                  aria-label="Paste image URL for ${escapeHtml(model.name)} ${escapeHtml(activeColor)}"
                />
                <button class="primary-pill-btn" type="submit" style="min-height: 38px; padding: 0 12px;">Save</button>
              </form>

              <div class="floor-action-bar" style="padding-top: 6px;">
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                  <button class="floor-mini-btn" type="button" data-paste-photo="${escapeHtml(model.id)}">
                    <span>Paste</span>
                  </button>
                  <label class="floor-mini-btn" style="cursor: pointer;">
                    <span>Upload</span>
                    <input type="file" accept="image/*" data-upload-photo="${escapeHtml(model.id)}" hidden />
                  </label>
                  ${hasPhoto ? `
                    <button class="floor-mini-btn" type="button" data-clear-photo="${escapeHtml(model.id)}" data-clear-key="${escapeHtml(colorKey)}">
                      <span>Clear</span>
                    </button>
                  ` : ''}
                </div>
                <a class="floor-mini-btn" href="${escapeHtml(bbyUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-primary);">
                  <span>BestBuy.com</span>
                  ${getNavIcon('external')}
                </a>
              </div>

              ${msg ? `<div class="photo-card-msg ${msg.ok ? 'is-ok' : 'is-err'}">${escapeHtml(msg.text)}</div>` : ''}
            </article>
          `;
        }).join('')}
      </section>
    `}
  `;
}

function renderTierCardVisual(cls, resolvedModels, apiSlot) {
  const floorPhoto = resolvedModels.find((m) => m.imageUrl);
  const apiPhoto = (apiSlot?.data?.products || []).find((p) => p.image);
  const imgSrc = floorPhoto ? floorPhoto.imageUrl : apiPhoto ? apiPhoto.image : '';
  const imgAlt = floorPhoto ? floorPhoto.name : apiPhoto ? apiPhoto.name : cls.name;

  if (imgSrc) {
    return `
      <div class="tier-visual has-photo">
        <img
          class="tier-product-photo"
          src="${escapeHtml(imgSrc)}"
          alt="${escapeHtml(imgAlt)}"
          loading="lazy"
          onerror="this.parentElement.classList.remove('has-photo'); this.remove();"
        />
      </div>
    `;
  }
  return `
    <div class="tier-visual">
      ${getDeviceSilhouette(cls.silhouette)}
    </div>
  `;
}

function renderTierCardSummaryStrip(cls, resolvedModels, cfg) {
  const prices = resolvedModels
    .map((m) => m.activePrice)
    .filter((v) => typeof v === 'number' && v > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const minMonthly24 = minPrice !== null ? +(minPrice / 24).toFixed(2) : null;
  const inStockCount = resolvedModels.filter((m) => m.stockStatus === 'in_stock').length;
  const lowStockCount = resolvedModels.filter((m) => m.stockStatus === 'low_stock').length;
  const outStockCount = resolvedModels.filter((m) => m.stockStatus === 'out_of_stock').length;
  const orderCount = resolvedModels.filter((m) => m.stockStatus === 'order').length;
  const totalUnits = resolvedModels.reduce(
    (sum, m) => sum + (typeof m.stockQty === 'number' && m.stockQty > 0 ? m.stockQty : 0),
    0
  );
  const hasPromo = (cls.models || []).some((m) => modelHasAnySale(m, cls));
  const activeCarrier = resolvedModels[0]?.isCarrierPlan ? resolvedModels[0].carrierMeta : null;
  const minCarrierMonthly = activeCarrier && minPrice !== null
    ? +(minPrice / (activeCarrier.termMonths || 36)).toFixed(2)
    : null;

  let stockBadgeHtml = `<span class="stock-pill neutral">Check #${escapeHtml(cfg.storeId)}</span>`;
  if (inStockCount > 0) {
    stockBadgeHtml = `<span class="stock-pill in-stock">${
      totalUnits > 0
        ? `In Stock · ${totalUnits} at #${escapeHtml(cfg.storeId)}`
        : `${inStockCount}/${resolvedModels.length} In Stock · #${escapeHtml(cfg.storeId)}`
    }</span>`;
  } else if (lowStockCount > 0) {
    stockBadgeHtml = `<span class="stock-pill low-stock">${
      totalUnits > 0 ? `Low Stock · ${totalUnits} left` : `Low Stock · #${escapeHtml(cfg.storeId)}`
    }</span>`;
  } else if (outStockCount > 0) {
    stockBadgeHtml = `<span class="stock-pill out-stock">Out of Stock · #${escapeHtml(cfg.storeId)}</span>`;
  } else if (orderCount > 0) {
    stockBadgeHtml = `<span class="stock-pill order-stock">Order / Ship</span>`;
  }

  return `
    <div class="tier-live-strip">
      ${minPrice ? `<span class="live-price-pill">From ${formatMoney(minPrice)}</span>` : ''}
      ${minMonthly24 ? `<span class="finance-24-pill"><strong>${formatMonthly(minMonthly24)}</strong><span>· 24 mo 0%</span></span>` : ''}
      ${activeCarrier && minCarrierMonthly ? `<span class="carrier-badge is-${escapeHtml(activeCarrier.code)}">${escapeHtml(activeCarrier.label)} from ${formatMonthly(minCarrierMonthly)}/36m</span>` : ''}
      ${stockBadgeHtml}
      <span class="stock-pill neutral">${resolvedModels.length} ${resolvedModels.length === 1 ? 'Model' : 'Models'}</span>
      ${hasPromo ? `<span class="bby-save-badge">On Sale</span>` : ''}
    </div>
  `;
}

function renderCategoryView(cat) {
  const cfg = getBestBuyConfig();
  let visibleClasses =
    state.activeFilter === 'all'
      ? cat.classes
      : cat.classes.filter((cls) => cls.id === state.activeFilter);

  if (state.categoryInStockOnly) {
    visibleClasses = visibleClasses.filter((cls) => {
      const resolvedModels = getResolvedModelsForClass(cls, state.modelSelections, getActiveSizeForClass(cls));
      return resolvedModels.some((m) => m.stockStatus === 'in_stock' || m.stockStatus === 'low_stock');
    });
  }

  return `
    <div class="section-header">
      <div>
        <h2 class="section-title">${cat.name} Lineup Architecture</h2>
        <p class="section-sub">${cat.description}</p>
      </div>
    </div>

    <div class="filter-strip" role="tablist" aria-label="Filter ${cat.name} by class">
      <button
        class="filter-pill ${state.activeFilter === 'all' ? 'is-active' : ''}"
        type="button"
        role="tab"
        aria-selected="${state.activeFilter === 'all'}"
        data-filter="all"
      >
        All ${cat.name} (${cat.classes.length})
      </button>
      ${cat.classes.map((cls) => {
        const active = state.activeFilter === cls.id ? 'is-active' : '';
        const sizeHint = cls.sizes ? ` · ${cls.sizes.map((s) => s.label).join('/')}` : '';
        return `
          <button
            class="filter-pill ${active}"
            type="button"
            role="tab"
            aria-selected="${active ? 'true' : 'false'}"
            data-filter="${cls.id}"
          >
            ${cls.shortLabel}${sizeHint}
          </button>
        `;
      }).join('')}
      <button
        class="filter-pill ${state.categoryInStockOnly ? 'is-active' : ''}"
        type="button"
        aria-pressed="${state.categoryInStockOnly}"
        data-cat-instock-only="toggle"
      >
        In Stock at #${escapeHtml(cfg.storeId)} Only
      </button>
    </div>

    ${visibleClasses.length === 0 ? `
      <div class="sys-card" style="text-align: center; padding: 36px;">
        <h3 class="category-card-title">No ${escapeHtml(cat.name)} currently marked In Stock at #${escapeHtml(cfg.storeId)}</h3>
        <p class="category-card-desc">Turn off the In Stock filter or open the <strong>Price &amp; Stock Board</strong> to stamp your current cage counts.</p>
        <div class="bby-btn-row" style="justify-content: center; margin-top: 12px;">
          <button type="button" class="secondary-pill-btn" data-cat-instock-only="toggle">Show All ${escapeHtml(cat.name)}</button>
          <button type="button" class="primary-pill-btn" data-route="prices">Open Price &amp; Stock Board</button>
        </div>
      </div>
    ` : ''}

    <section class="tier-grid" aria-label="${cat.name} Classes">
      ${visibleClasses.map((cls) => {
        const isSelected = state.selectedClassId === cls.id ? 'is-selected' : '';
        const selectedSize = getActiveSizeForClass(cls);
        const resolvedModels = getResolvedModelsForClass(cls, state.modelSelections, selectedSize);
        const apiSlot = getSlotState(cls.id, selectedSize);

        return `
          <article
            class="tier-card ${isSelected}"
            style="--tier-color: var(${cls.colorVar}); --tier-soft: var(${cls.softVar});"
            data-select-class="${cls.id}"
          >
            <div class="tier-card-top">
              <span class="tier-badge">${cls.code}</span>
              <span class="tier-rank">${cls.rank}</span>
            </div>

            ${renderTierCardVisual(cls, resolvedModels, apiSlot)}

            <div>
              <h3 class="tier-name">${cls.name}</h3>
              <p class="tier-tagline">${cls.tagline}</p>
            </div>

            ${cls.sizes ? `
              <div class="size-pill-group" aria-label="Available case sizes">
                ${cls.sizes.map((sz) => `
                  <button
                    class="size-pill ${selectedSize === sz.label ? 'is-active' : ''}"
                    type="button"
                    data-size-class="${cls.id}"
                    data-size-value="${sz.label}"
                  >
                    ${sz.label}
                  </button>
                `).join('')}
              </div>
            ` : ''}

            ${cls.models?.[0]?.variants?.carriers?.length ? `
              <div class="size-pill-group" aria-label="Available carriers">
                ${cls.models[0].variants.carriers.map((cr) => {
                  const activeCarrierLabel = state.selectedCarriers[cls.id] || resolvedModels[0]?.selection?.carrier || 'Unlocked';
                  return `
                    <button
                      class="size-pill carrier-pill is-${escapeHtml(cr.code)} ${activeCarrierLabel === cr.label ? 'is-active' : ''}"
                      type="button"
                      data-carrier-class="${cls.id}"
                      data-carrier-value="${escapeHtml(cr.label)}"
                    >
                      <span class="carrier-dot is-${escapeHtml(cr.code)}" aria-hidden="true"></span>
                      <span>${escapeHtml(cr.label)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            ` : ''}

            ${renderTierCardSummaryStrip(cls, resolvedModels, cfg)}

            <div class="tier-pillars">
              ${cls.pillars.map((pillar) => `<span class="pillar-chip">${pillar}</span>`).join('')}
            </div>

            <button
              class="tier-card-footer"
              type="button"
              data-select-class="${cls.id}"
              aria-expanded="${isSelected ? 'true' : 'false'}"
            >
              <span>Configure Variants &amp; #${escapeHtml(cfg.storeId)} Stock</span>
              ${getNavIcon('chevronRight')}
            </button>
          </article>
        `;
      }).join('')}
    </section>
  `;
}

function renderStyleSystemView() {
  const info = getLayoutInfo();
  const cfg = getBestBuyConfig();
  return `
    ${renderStudioSubnav()}

    <div class="section-header">
      <div>
        <h2 class="section-title">Samsung One UI 9 Adaptive Design System</h2>
        <p class="section-sub">
          Unified frosted glass-mirror layering, specular depth, and 70% Samsung / 30% Best Buy #268 brand precision for your Galaxy S Tablet.
        </p>
      </div>
    </div>

    <section class="system-grid">
      <article class="sys-card">
        <div>
          <h3 class="category-card-title">Live Tablet Orientation Telemetry</h3>
          <p class="category-card-desc">Container queries and orientation rules reflow without zooming or clipping.</p>
        </div>
        <div class="telemetry-grid">
          <div class="telemetry-box">
            <div class="telemetry-label">Orientation</div>
            <div class="telemetry-val" id="tel-orientation">${info.orientation}</div>
          </div>
          <div class="telemetry-box">
            <div class="telemetry-label">Viewport (CSS px)</div>
            <div class="telemetry-val" id="tel-viewport">${info.width} × ${info.height}</div>
          </div>
          <div class="telemetry-box">
            <div class="telemetry-label">Navigation Shell</div>
            <div class="telemetry-val" id="tel-nav">${info.navMode}</div>
          </div>
          <div class="telemetry-box">
            <div class="telemetry-label">Detail Inspector</div>
            <div class="telemetry-val" id="tel-inspector">${info.inspectorMode}</div>
          </div>
          <div class="telemetry-box">
            <div class="telemetry-label">Active Theme</div>
            <div class="telemetry-val" id="tel-theme">${state.theme === 'dark' ? 'AMOLED Dark' : 'Bright Floor Light'}</div>
          </div>
          <div class="telemetry-box">
            <div class="telemetry-label">Best Buy Store</div>
            <div class="telemetry-val">#${escapeHtml(cfg.storeId)} · ${cfg.hasApiKey ? 'Live API' : 'Zero-Key Floor'}</div>
          </div>
        </div>
      </article>

      <article class="sys-card">
        <div>
          <h3 class="category-card-title">Fluid Typography Scale</h3>
          <p class="category-card-desc">Clamped tokens keep headings readable across arms-length floor demos.</p>
        </div>
        <div class="type-sample">
          <div class="type-row">
            <span style="font-size: var(--text-2xl); font-weight: 800; letter-spacing: -0.03em;">Galaxy S Series</span>
            <span class="type-token">--text-2xl</span>
          </div>
          <div class="type-row">
            <span style="font-size: var(--text-xl); font-weight: 700;">Category Heading</span>
            <span class="type-token">--text-xl</span>
          </div>
          <div class="type-row">
            <span style="font-size: var(--text-lg); font-weight: 700;">Card Title / Nav Header</span>
            <span class="type-token">--text-lg</span>
          </div>
          <div class="type-row">
            <span style="font-size: var(--text-base); color: var(--text-secondary);">Customer-facing selling copy &amp; talking points</span>
            <span class="type-token">--text-base</span>
          </div>
          <div class="type-row">
            <span style="font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent-primary);">40mm · 44mm · 46mm · 47mm</span>
            <span class="type-token">--text-xs</span>
          </div>
        </div>
      </article>

      <article class="sys-card" style="grid-column: 1 / -1;">
        <div>
          <h3 class="category-card-title">Adaptive Surfaces &amp; Category Tier Tokens</h3>
          <p class="category-card-desc">Toggle Light/Dark mode in the top bar to preview bright Best Buy store glare resistance vs. OLED Dark mode.</p>
        </div>
        <div class="swatch-grid">
          ${DESIGN_SYSTEM_SWATCHES.map((sw) => `
            <div class="swatch">
              <div class="swatch-chip" style="background: var(${sw.token});"></div>
              <div class="swatch-meta">
                <span class="swatch-name">${sw.name}</span>
                <span class="swatch-val">${sw.usage}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </article>
    </section>
  `;
}

function updateSystemTelemetry() {
  const info = getLayoutInfo();
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set('tel-orientation', info.orientation);
  set('tel-viewport', `${info.width} × ${info.height}`);
  set('tel-nav', info.navMode);
  set('tel-inspector', info.inspectorMode);
  set('tel-theme', state.theme === 'dark' ? 'AMOLED Dark' : 'Bright Floor Light');
}

function renderVariantControls(m) {
  const v = m.variants || {};
  const sel = m.selection || {};
  const rows = [];

  if (v.carriers && v.carriers.length > 0) {
    rows.push(`
      <div class="variant-row">
        <div class="variant-row-head">
          <span>Carrier</span>
          <span class="variant-row-val">${escapeHtml(sel.carrier)}</span>
        </div>
        <div class="variant-pill-row" role="group" aria-label="${escapeHtml(m.name)} Carrier">
          ${v.carriers.map((cr) => `
            <button
              type="button"
              class="variant-opt-btn carrier-btn is-${escapeHtml(cr.code)} ${sel.carrier === cr.label ? 'is-active' : ''}"
              data-var-model="${escapeHtml(m.id)}"
              data-var-field="carrier"
              data-var-value="${escapeHtml(cr.label)}"
              aria-pressed="${sel.carrier === cr.label}"
            >
              <span class="carrier-dot is-${escapeHtml(cr.code)}" aria-hidden="true"></span>
              <span>${escapeHtml(cr.label)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `);
  }

  if (v.sizes && v.sizes.length > 0) {
    rows.push(`
      <div class="variant-row">
        <div class="variant-row-head">
          <span>Case Size</span>
          <span class="variant-row-val">${escapeHtml(sel.size)}</span>
        </div>
        <div class="variant-pill-row" role="group" aria-label="${escapeHtml(m.name)} Case Size">
          ${v.sizes.map((sz) => `
            <button
              type="button"
              class="variant-opt-btn ${sel.size === sz.label ? 'is-active' : ''}"
              data-var-model="${escapeHtml(m.id)}"
              data-var-field="size"
              data-var-value="${escapeHtml(sz.label)}"
              aria-pressed="${sel.size === sz.label}"
            >
              ${escapeHtml(sz.label)}
            </button>
          `).join('')}
        </div>
      </div>
    `);
  }

  if (v.connectivity && v.connectivity.length > 0) {
    rows.push(`
      <div class="variant-row">
        <div class="variant-row-head">
          <span>Connectivity</span>
          <span class="variant-row-val">${escapeHtml(sel.connectivity)}</span>
        </div>
        <div class="variant-pill-row" role="group" aria-label="${escapeHtml(m.name)} Connectivity">
          ${v.connectivity.map((cn) => `
            <button
              type="button"
              class="variant-opt-btn ${sel.connectivity === cn.label ? 'is-active' : ''}"
              data-var-model="${escapeHtml(m.id)}"
              data-var-field="connectivity"
              data-var-value="${escapeHtml(cn.label)}"
              aria-pressed="${sel.connectivity === cn.label}"
            >
              ${escapeHtml(cn.label)}
            </button>
          `).join('')}
        </div>
      </div>
    `);
  }

  if (v.storage && v.storage.length > 0) {
    rows.push(`
      <div class="variant-row">
        <div class="variant-row-head">
          <span>Storage</span>
          <span class="variant-row-val">${escapeHtml(sel.storage)}</span>
        </div>
        <div class="variant-pill-row" role="group" aria-label="${escapeHtml(m.name)} Storage">
          ${v.storage.map((st) => `
            <button
              type="button"
              class="variant-opt-btn ${sel.storage === st.label ? 'is-active' : ''}"
              data-var-model="${escapeHtml(m.id)}"
              data-var-field="storage"
              data-var-value="${escapeHtml(st.label)}"
              aria-pressed="${sel.storage === st.label}"
            >
              ${escapeHtml(st.label)}
            </button>
          `).join('')}
        </div>
      </div>
    `);
  }

  if (v.colors && v.colors.length > 0) {
    rows.push(`
      <div class="variant-row">
        <div class="variant-row-head">
          <span>Color</span>
          <span class="variant-row-val">${escapeHtml(sel.color)}</span>
        </div>
        <div class="swatch-row" role="group" aria-label="${escapeHtml(m.name)} Color">
          ${v.colors.map((col) => {
            const colHasImg = Boolean(getColorPhotoUrl(buildColorPhotoKey(m.id, col.name)));
            return `
              <button
                type="button"
                class="color-swatch-btn ${sel.color === col.name ? 'is-active' : ''} ${colHasImg ? 'swatch-has-photo' : ''}"
                data-var-model="${escapeHtml(m.id)}"
                data-var-field="color"
                data-var-value="${escapeHtml(col.name)}"
                title="${escapeHtml(col.name)}"
                aria-label="${escapeHtml(col.name)}"
                aria-pressed="${sel.color === col.name}"
              >
                <span class="color-swatch-dot" style="--swatch-hex: ${escapeHtml(col.hex)};"></span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `);
  }

  return rows.length > 0 ? `<div class="variant-panel">${rows.join('')}</div>` : '';
}

function renderFloorModelCards(item, activeSizeLabel) {
  const cfg = getBestBuyConfig();
  const models = getResolvedModelsForClass(item, state.modelSelections, activeSizeLabel);
  const storeLabel = `Store #${cfg.storeId} · ${cfg.storeMeta?.name || 'Concord Mills'}`;

  return `
    <div>
      <div class="bby-section-head">
        <h3 class="inspector-block-title" style="margin: 0;">Models &amp; ${escapeHtml(storeLabel)}</h3>
        <button type="button" class="bby-link-btn" style="padding: 0; font-size: 0.72rem;" data-route="prices">Price Board ↗</button>
      </div>

      <div class="bby-product-list">
        ${models.map((m) => {
          const stockMeta = getStockMeta(m.stockStatus, cfg.storeId, m.stockQty, m.pickupNote);
          const bbyUrl = getBestBuyVariantUrl(m);
          return `
            <article class="floor-model-card" style="--tier-color: var(${item.colorVar});">
              <div class="floor-model-top">
                <button
                  type="button"
                  class="floor-thumb-btn ${m.imageUrl ? 'has-photo' : ''}"
                  data-edit-model="${escapeHtml(m.id)}"
                  title="Tap to attach or change ${escapeHtml(m.selection.color || '')} product photo"
                >
                  ${m.colorHex ? `<span class="thumb-color-dot" style="--swatch-hex: ${escapeHtml(m.colorHex)};" aria-hidden="true"></span>` : ''}
                  ${m.imageUrl
                    ? `<img src="${escapeHtml(m.imageUrl)}" alt="${escapeHtml(m.name)} ${escapeHtml(m.variantLabel)}" loading="lazy" />`
                    : getDeviceSilhouette(item.silhouette)}
                  <span class="floor-thumb-badge" aria-hidden="true">${getNavIcon('photo')}</span>
                </button>

                <div class="bby-product-info">
                  <div>
                    <h4 class="bby-product-name" style="-webkit-line-clamp: 2;">${escapeHtml(m.name)}</h4>
                    <p class="floor-model-variant">${escapeHtml(m.variantLabel)}</p>
                  </div>

                  <div class="bby-price-row">
                    <span class="bby-sale-price">${formatMoney(m.activePrice)}</span>
                    ${m.onSale && m.msrp
                      ? `<span class="bby-reg-price">${formatMoney(m.msrp)}</span>
                         <span class="bby-save-badge">Save ${formatMoney(m.savings)}</span>`
                      : `<span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">MSRP</span>`}
                  </div>

                  <div class="finance-24-pill">
                    <strong>${formatMonthly(m.monthly24)}</strong>
                    <span>for 24 mos</span>
                    <span class="finance-apr-tag">0% APR</span>
                  </div>

                  ${m.isCarrierPlan && m.carrierMeta ? `
                    <div class="carrier-promo-card is-${escapeHtml(m.carrierMeta.code)}">
                      <div class="carrier-promo-top">
                        <span class="carrier-badge is-${escapeHtml(m.carrierMeta.code)}">${escapeHtml(m.carrierMeta.label)} ${m.carrierTermMonths}-Mo</span>
                        <span class="carrier-monthly-val">${formatMonthly(m.carrierMonthly)} × ${m.carrierTermMonths} mos</span>
                      </div>
                      ${m.carrierMaxTradeIn > 0 ? `
                        <div class="carrier-trade-line">As low as ${formatMonthly(m.carrierAfterTradeMonthly)} w/ up to ${formatMoney(m.carrierMaxTradeIn)} eligible trade-in</div>
                      ` : ''}
                      <div class="carrier-plan-note">${escapeHtml(m.carrierMeta.promoSummary)}</div>
                    </div>
                  ` : ''}

                  ${m.promoNote && (!m.isCarrierPlan || m.promoNote !== m.carrierMeta?.promoSummary) ? `
                    <div class="promo-note-pill">
                      ${getNavIcon('tag')}
                      <span>${escapeHtml(m.promoNote)}</span>
                    </div>
                  ` : ''}

                  <div class="stock-inventory-row">
                    <button
                      type="button"
                      class="stock-cycle-btn ${stockMeta.badgeClass}"
                      data-cycle-model="${escapeHtml(m.id)}"
                      title="Tap to cycle Store #${escapeHtml(cfg.storeId)} stock for ${escapeHtml(m.variantLabel)}"
                    >
                      ${m.stockStatus === 'in_stock' ? getNavIcon('check') : ''}
                      <span>${escapeHtml(stockMeta.label)}</span>
                    </button>
                    <div class="stock-qty-stepper" aria-label="Store #${escapeHtml(cfg.storeId)} unit count for ${escapeHtml(m.name)}">
                      <button type="button" class="stock-qty-btn" data-stock-qty-model="${escapeHtml(m.id)}" data-delta="-1" aria-label="Decrease on-hand quantity">−</button>
                      <span class="stock-qty-num">${m.stockQty !== null ? m.stockQty : '—'}</span>
                      <button type="button" class="stock-qty-btn" data-stock-qty-model="${escapeHtml(m.id)}" data-delta="1" aria-label="Increase on-hand quantity">+</button>
                    </div>
                    <span class="pickup-timing-chip">${escapeHtml(stockMeta.pickupLabel)}</span>
                    ${m.sku ? `
                      <button
                        type="button"
                        class="floor-mini-btn"
                        style="font-family: var(--font-mono); min-height: 30px;"
                        data-copy-sku="${escapeHtml(m.sku)}"
                      >
                        SKU ${escapeHtml(m.sku)}${state.copiedSku === m.sku ? ' · Copied!' : ''}
                      </button>
                    ` : ''}
                  </div>
                </div>
              </div>

              ${renderVariantControls(m)}

              ${Array.isArray(m.specs) && m.specs.length > 0 ? `
                <div class="floor-spec-row">
                  ${m.specs.map((sp) => `<span class="floor-spec-chip">${escapeHtml(sp)}</span>`).join('')}
                </div>
              ` : ''}

              <div class="floor-action-bar">
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                  <button
                    class="floor-mini-btn ${isVariantInBasket(m.variantKey) ? 'is-in-basket' : ''}"
                    type="button"
                    data-basket-add-model="${escapeHtml(m.id)}"
                  >
                    ${isVariantInBasket(m.variantKey) ? 'In Basket ✓' : '+ Basket'}
                  </button>
                  <button
                    class="floor-mini-btn ${state.compareIds.includes(m.id) ? 'is-in-compare' : ''}"
                    type="button"
                    data-compare-toggle="${escapeHtml(m.id)}"
                  >
                    ${state.compareIds.includes(m.id) ? 'In Compare ✓' : '+ Compare'}
                  </button>
                  <button class="floor-mini-btn" type="button" data-edit-model="${escapeHtml(m.id)}">
                    ${getNavIcon('edit')}
                    <span>Edit</span>
                  </button>
                </div>
                <a class="floor-mini-btn" href="${escapeHtml(bbyUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-primary);">
                  <span>BestBuy.com</span>
                  ${getNavIcon('external')}
                </a>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderOptionalLiveApiSection(item, activeSizeLabel) {
  const cfg = getBestBuyConfig();
  if (!cfg.hasApiKey) return '';

  const slot = getSlotState(item.id, activeSizeLabel);
  const products = slot?.data?.products || [];
  const updatedText = slot?.data?.fetchedAt ? formatRelativeTime(slot.data.fetchedAt) : '';

  return `
    <div>
      <div class="bby-section-head">
        <h3 class="inspector-block-title" style="margin: 0;">Live Best Buy API Feed (#${escapeHtml(cfg.storeId)})</h3>
        <button class="bby-refresh-btn" type="button" data-refresh-bby="${item.id}" ${slot.loading ? 'disabled' : ''}>
          ${getNavIcon('refresh')}
          <span>${slot.loading ? 'Syncing...' : 'Refresh'}</span>
        </button>
      </div>
      ${slot.loading && !slot.data ? `<div class="loading-shimmer"></div>` : ''}
      ${slot.error ? `<div class="feedback-banner is-err">${escapeHtml(slot.error)}</div>` : ''}
      ${products.length > 0 ? `
        ${updatedText ? `<div style="font-size: 0.72rem; color: var(--text-tertiary); margin-bottom: 8px;">${escapeHtml(updatedText)}</div>` : ''}
        <div class="bby-product-list">
          ${products.slice(0, 6).map((p) => `
            <article class="bby-product-card">
              <div class="bby-product-thumb">
                ${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />` : getDeviceSilhouette(item.silhouette)}
              </div>
              <div class="bby-product-info">
                <h4 class="bby-product-name">${escapeHtml(p.name)}</h4>
                <div class="bby-price-row">
                  <span class="bby-sale-price">${formatMoney(p.salePrice)}</span>
                  ${p.onSale && p.regularPrice > p.salePrice ? `<span class="bby-reg-price">${formatMoney(p.regularPrice)}</span>` : ''}
                </div>
                <div class="bby-product-actions">
                  <span class="stock-pill ${p.inStockAtStore ? 'in-stock' : 'out-stock'}">
                    ${p.inStockAtStore ? `In Stock · #${escapeHtml(cfg.storeId)}` : `Out at #${escapeHtml(cfg.storeId)}`}
                  </span>
                  <a class="bby-link-btn" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
                    <span>BestBuy.com</span>${getNavIcon('external')}
                  </a>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function renderInspector() {
  const match = state.selectedClassId ? findClassById(state.selectedClassId) : null;
  if (!match) {
    els.inspector.classList.remove('is-open');
    els.inspectorBackdrop.classList.remove('is-open');
    els.inspector.setAttribute('aria-hidden', 'true');
    return;
  }

  const { category, item } = match;
  const activeSizeLabel = getActiveSizeForClass(item);
  const activeSizeObj = item.sizes
    ? item.sizes.find((s) => s.label === activeSizeLabel) || item.sizes[0]
    : null;

  els.inspectorEyebrow.textContent = `${category.name} · ${item.tierLabel}`;
  els.inspectorTitle.textContent = activeSizeLabel ? `${item.name} (${activeSizeLabel})` : item.name;
  els.inspectorCloseBtn.innerHTML = getNavIcon('close');

  els.inspectorBody.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
      <span
        class="tier-badge"
        style="--tier-color: var(${item.colorVar}); --tier-soft: var(${item.softVar});"
      >
        Class: ${item.code}
      </span>
      <span class="tier-rank">${item.rank}</span>
    </div>

    ${activeSizeObj ? `
      <p style="margin: 0; font-size: var(--text-xs); color: var(--text-secondary);">
        <strong style="color: var(--text-primary);">${activeSizeObj.label} Fit:</strong> ${activeSizeObj.note}
      </p>
    ` : ''}

    ${renderFloorModelCards(item, activeSizeLabel)}

    ${renderOptionalLiveApiSection(item, activeSizeLabel)}

    <div class="inspector-block">
      <h3 class="inspector-block-title">Best Customer Fit</h3>
      <ul class="inspector-list">
        ${item.bestFor.map((point) => `<li>${point}</li>`).join('')}
      </ul>
    </div>
  `;

  els.inspector.classList.add('is-open');
  els.inspectorBackdrop.classList.add('is-open');
  els.inspector.setAttribute('aria-hidden', 'false');
}

function renderMainCanvas() {
  const cfg = getBestBuyConfig();
  if (state.route === 'hub') {
    els.mainCanvas.innerHTML = renderHubView();
  } else if (state.route === 'basket') {
    els.mainCanvas.innerHTML = renderBasketView({
      resolveByModelAndSelection,
      cfg,
      renderSubnav: renderStudioSubnav,
      basketToast: state.basketToast
    });
  } else if (state.route === 'qualifier') {
    els.mainCanvas.innerHTML = renderQualifierView({
      qualifierCategory: state.qualifierCategory,
      qualifierOptionId: state.qualifierOptionId,
      getResolvedModel,
      cfg,
      renderSubnav: renderStudioSubnav
    });
  } else if (state.route === 'compare') {
    els.mainCanvas.innerHTML = renderCompareView({
      compareIds: state.compareIds,
      getResolvedModel,
      cfg,
      renderSubnav: renderStudioSubnav
    });
  } else if (state.route === 'prices') {
    els.mainCanvas.innerHTML = renderPriceBoardView();
  } else if (state.route === 'photos') {
    els.mainCanvas.innerHTML = renderPhotoStudioView();
  } else if (state.route === 'system') {
    els.mainCanvas.innerHTML = renderStyleSystemView();
  } else {
    const cat = findCategory(state.route);
    els.mainCanvas.innerHTML = cat ? renderCategoryView(cat) : renderHubView();
  }
}

function renderAll() {
  renderBrandLockups();
  renderNavigation();
  renderTopbarHeader();
  renderStoreStatusPill();
  renderCompareTrayPill();
  renderBasketTopbarPill();
  renderMainCanvas();
  renderInspector();
  updateOrientationUI();
}

/* ---------- Photo Studio Save Helpers ---------- */
async function savePhotoForModel(modelId, { file = null, imageUrl = '' }) {
  const target = getResolvedModel(modelId);
  if (!target) return;
  const { resolved } = target;
  const colorName = resolved.selection.color || 'default';

  state.photoCardFeedback[modelId] = { ok: true, text: `Saving ${colorName} photo...` };
  renderMainCanvas();

  try {
    const payload = { dataUrl: '', imageUrl: '' };
    if (file) payload.dataUrl = await compressImageFile(file, 520);
    else if (imageUrl) payload.imageUrl = imageUrl.trim();
    else throw new Error('No image or URL provided.');

    const res = await saveColorPhotoLocally(resolved.colorPhotoKey, payload);
    if (!res.ok) {
      state.photoCardFeedback[modelId] = { ok: false, text: res.error || 'Could not save photo.' };
    } else {
      state.photoCardFeedback[modelId] = {
        ok: true,
        text: res.savedToDisk
          ? `Saved ${colorName} to ${res.localPath}`
          : `Saved ${colorName} to tablet storage`
      };
    }
  } catch (err) {
    state.photoCardFeedback[modelId] = { ok: false, text: err?.message || 'Failed to save photo.' };
  }

  renderMainCanvas();
  renderInspector();
}

async function handleClipboardPasteForModel(modelId) {
  state.armedPhotoModelId = modelId;
  if (!navigator.clipboard) {
    state.photoCardFeedback[modelId] = { ok: false, text: 'Card armed — press Ctrl+V on your keyboard to paste.' };
    renderMainCanvas();
    return;
  }

  try {
    if (navigator.clipboard.read) {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          await savePhotoForModel(modelId, { file: blob });
          return;
        }
      }
    }
    if (navigator.clipboard.readText) {
      const txt = (await navigator.clipboard.readText()).trim();
      if (/^https?:\/\//i.test(txt)) {
        await savePhotoForModel(modelId, { imageUrl: txt });
        return;
      }
    }
    state.photoCardFeedback[modelId] = {
      ok: false,
      text: 'Clipboard had no image or image URL. Right-click a BestBuy.com photo → Copy image, then tap Paste or Ctrl+V.'
    };
    renderMainCanvas();
  } catch {
    state.photoCardFeedback[modelId] = {
      ok: false,
      text: 'Card armed! Press Ctrl+V to paste your copied BestBuy.com image or image URL.'
    };
    renderMainCanvas();
  }
}

document.addEventListener('paste', async (event) => {
  if (state.route !== 'photos' || !state.armedPhotoModelId) return;
  if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;

  const cd = event.clipboardData;
  if (!cd) return;

  for (const item of cd.items || []) {
    if (item.type && item.type.startsWith('image/')) {
      event.preventDefault();
      const file = item.getAsFile();
      if (file) await savePhotoForModel(state.armedPhotoModelId, { file });
      return;
    }
  }

  const text = (cd.getData('text/plain') || '').trim();
  if (/^https?:\/\//i.test(text)) {
    event.preventDefault();
    await savePhotoForModel(state.armedPhotoModelId, { imageUrl: text });
  }
});

document.addEventListener('dragover', (event) => {
  const dz = event.target.closest('[data-drop-model]');
  if (!dz) return;
  event.preventDefault();
  dz.classList.add('is-dragover');
});

document.addEventListener('dragleave', (event) => {
  const dz = event.target.closest('[data-drop-model]');
  if (dz) dz.classList.remove('is-dragover');
});

document.addEventListener('drop', async (event) => {
  const dz = event.target.closest('[data-drop-model]');
  if (!dz) return;
  event.preventDefault();
  dz.classList.remove('is-dragover');
  const modelId = dz.dataset.dropModel;
  state.armedPhotoModelId = modelId;

  const file = event.dataTransfer?.files?.[0];
  if (file && file.type.startsWith('image/')) {
    await savePhotoForModel(modelId, { file });
    return;
  }
  const url = (event.dataTransfer?.getData('text/uri-list') || event.dataTransfer?.getData('text/plain') || '').trim();
  if (/^https?:\/\//i.test(url)) {
    await savePhotoForModel(modelId, { imageUrl: url });
  }
});

/* ---------- Quick Floor Edit Modal ---------- */
function renderFeStockButtons() {
  const cfg = getBestBuyConfig();
  els.feStockGroup.innerHTML = STOCK_STATES.map((st) => {
    const meta = getStockMeta(st.id, cfg.storeId);
    const active = state.editStockStatus === st.id ? 'is-active' : '';
    return `
      <button type="button" class="stock-seg-btn ${active}" data-fe-stock="${st.id}">
        ${escapeHtml(meta.label)}
      </button>
    `;
  }).join('');
}

function renderFePhotoPreview(src, silhouette) {
  if (src) {
    els.fePhotoPreview.innerHTML = `<img src="${escapeHtml(src)}" alt="Device photo preview" />`;
  } else {
    els.fePhotoPreview.innerHTML = `<div style="color: var(--accent-primary); width: 44px; height: 44px; display: grid; place-items: center;">${getDeviceSilhouette(silhouette || 'phone-s')}</div>`;
  }
}

function openFloorEditModal(modelId) {
  const target = getResolvedModel(modelId);
  if (!target) return;
  const { cls, resolved } = target;
  const cfg = getBestBuyConfig();

  state.editingTarget = target;
  state.editStockStatus = resolved.stockStatus || 'unchecked';
  state.editPendingImage = resolved.imageUrl || '';
  state.editImageChanged = false;

  els.floorEditClose.innerHTML = getNavIcon('close');
  els.floorEditEyebrow.textContent = `Store #${cfg.storeId} · ${resolved.variantLabel}`;
  els.floorEditTitle.textContent = resolved.name;
  els.feModelId.value = resolved.id;
  els.feStockQty.value = resolved.stockQty !== null && resolved.stockQty !== undefined ? String(resolved.stockQty) : '';
  els.fePickupNote.value = resolved.pickupNote || '';
  els.feSalePrice.value = resolved.salePrice !== null ? String(resolved.salePrice) : '';
  els.feMsrp.value = resolved.msrp !== null && resolved.msrp !== undefined ? String(resolved.msrp) : '';
  els.feSku.value = resolved.sku || '';
  els.fePromoNote.value = resolved.promoNote || '';
  els.feImageUrl.value =
    resolved.imageUrl && !resolved.imageUrl.startsWith('data:') && !resolved.imageUrl.startsWith('./assets/')
      ? resolved.imageUrl
      : '';
  els.feFeedback.innerHTML = `<div style="font-size: 0.72rem; color: var(--text-secondary);">Sale price &amp; promo apply to all colors of <strong>${escapeHtml(resolved.tierLabel)}</strong>; SKU &amp; stock save specifically for <strong>${escapeHtml(resolved.selection.color || 'this variant')}</strong>.</div>`;

  renderFeStockButtons();
  renderFePhotoPreview(state.editPendingImage, cls.silhouette);
  els.floorEditModal.classList.add('is-open');
}

function closeFloorEditModal() {
  els.floorEditModal.classList.remove('is-open');
  state.editingTarget = null;
}

els.floorEditClose.addEventListener('click', closeFloorEditModal);
els.floorEditModal.addEventListener('click', (e) => {
  if (e.target === els.floorEditModal) closeFloorEditModal();
});

els.feImageUrl.addEventListener('input', () => {
  const val = els.feImageUrl.value.trim();
  state.editPendingImage = val;
  state.editImageChanged = true;
  renderFePhotoPreview(val, state.editingTarget?.cls?.silhouette);
});

els.fePhotoFile.addEventListener('change', async () => {
  const file = els.fePhotoFile.files?.[0];
  if (!file) return;
  els.feFeedback.innerHTML = `<div class="feedback-banner is-ok">Optimizing photo...</div>`;
  try {
    const dataUrl = await compressImageFile(file, 520);
    state.editPendingImage = dataUrl;
    state.editImageChanged = true;
    els.feImageUrl.value = '';
    renderFePhotoPreview(dataUrl, state.editingTarget?.cls?.silhouette);
    els.feFeedback.innerHTML = `<div class="feedback-banner is-ok">Photo ready for ${escapeHtml(state.editingTarget?.resolved?.selection?.color || 'this model')}! Tap "Save Floor Card".</div>`;
  } catch (err) {
    els.feFeedback.innerHTML = `<div class="feedback-banner is-err">${escapeHtml(err.message)}</div>`;
  } finally {
    els.fePhotoFile.value = '';
  }
});

els.feRemovePhoto.addEventListener('click', () => {
  state.editPendingImage = '';
  state.editImageChanged = true;
  els.feImageUrl.value = '';
  renderFePhotoPreview('', state.editingTarget?.cls?.silhouette);
});

els.feResetBtn.addEventListener('click', async () => {
  if (!state.editingTarget) return;
  await resetVariantAndTier(state.editingTarget.resolved);
  closeFloorEditModal();
  renderAll();
});

els.floorEditForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.editingTarget) return;
  const { resolved } = state.editingTarget;
  const msrpInput = els.feMsrp.value.trim();
  const msrpChanged = msrpInput && Number(msrpInput) !== resolved.baseMsrp;

  await saveQuickFloorEdit(resolved, {
    stockStatus: state.editStockStatus,
    stockQty: els.feStockQty.value.trim(),
    pickupNote: els.fePickupNote.value.trim(),
    salePrice: els.feSalePrice.value.trim(),
    msrpOverride: msrpChanged ? msrpInput : '',
    sku: els.feSku.value.trim(),
    promoNote: els.fePromoNote.value.trim()
  });

  if (state.editImageChanged) {
    const imgVal = state.editPendingImage.trim();
    if (!imgVal) {
      await deleteColorPhotoLocally(resolved.colorPhotoKey);
    } else {
      const payload = imgVal.startsWith('data:') ? { dataUrl: imgVal } : { imageUrl: imgVal };
      const photoRes = await saveColorPhotoLocally(resolved.colorPhotoKey, payload);
      if (!photoRes.ok) {
        els.feFeedback.innerHTML = `<div class="feedback-banner is-err">${escapeHtml(photoRes.error)}</div>`;
        return;
      }
    }
  }

  closeFloorEditModal();
  renderAll();
});

/* ---------- Weekly Promo Sync Modal ---------- */
let weeklySyncBusy = false;
let weeklySyncStatusHtml = '';

function buildAntigravityWeeklyPrompt() {
  const cfg = getBestBuyConfig();
  return `Look up today's active Best Buy US sale prices and promos (including Unlocked, AT&T, and Verizon phone offers) for our Samsung MX lineup (Galaxy A17 5G, A37 5G, S26/S26+/S26 Ultra, Z Flip8/Fold8/Fold8 Ultra, Tab S10 Lite/A11/A11+/S10 FE/S10 FE+/S11/S11 Ultra, Galaxy Book6/Book6 Pro/Book5 Pro 360/Book6 Ultra/Book Edge, Buds4/Buds4 Pro/Buds FE/Buds On, Watch9 40mm & 44mm, Watch8 Classic 46mm, Watch Ultra2 47mm, and Galaxy Ring) and update C:\\Users\\stank\\.gemini\\antigravity\\scratch\\samsung-mx-sales-companion\\assets\\products\\floor-sheet.json with today's checkedDate and current tierPricing for Best Buy Store #${cfg.storeId}.`;
}

function renderWeeklySyncModalBody() {
  const cfg = getBestBuyConfig();
  const sheetMeta = getFloorSheetMeta();
  const hasKey = cfg.hasApiKey;
  const savedFeedUrl = getSavedFeedUrl();

  els.weeklySyncBody.innerHTML = `
    <div class="inspector-block">
      <h3 class="inspector-block-title">Current Store #${escapeHtml(cfg.storeId)} Sheet Status</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px;">
        <span class="live-price-pill">Checked: ${escapeHtml(sheetMeta.checkedDate)}</span>
        <span class="stock-pill in-stock">${sheetMeta.activeSalesCount} Active Promos</span>
        <span class="stock-pill order-stock">${sheetMeta.inStockCount + sheetMeta.lowStockCount} Tracked In Stock</span>
      </div>
      <p class="field-help">
        Stored locally in <code>assets/products/floor-sheet.json</code> and automatically synced OTA to your Galaxy S Tablet APK &amp; PWA.
      </p>
    </div>

    <div class="inspector-block">
      <h3 class="inspector-block-title">Universal Feed Importer (ScrapeHero Cloud · Google Sheets · CSV / JSON)</h3>
      <p class="field-help" style="margin-bottom: 10px;">
        Import prices, promos, and Store #${escapeHtml(cfg.storeId)} stock directly from a <strong>ScrapeHero Cloud CSV/JSON export</strong> or a <strong>Google Workspace Sheet</strong> (<em>File → Share → Publish to web → CSV</em>). Add the same URL as GitHub Secret <code>FEED_URL</code> to auto-sync every 6 hours!
      </p>
      <div class="sku-pin-form" style="margin-bottom: 10px;">
        <input
          class="oneui-input"
          id="ws-feed-url"
          type="url"
          value="${escapeHtml(savedFeedUrl)}"
          placeholder="https://docs.google.com/spreadsheets/.../pub?output=csv"
          aria-label="Google Sheets CSV or ScrapeHero Cloud JSON/CSV Feed URL"
          style="height: 40px; font-size: 0.78rem;"
        />
        <button class="primary-pill-btn" type="button" id="ws-sync-feed-url" style="min-height: 40px; padding: 0 14px; white-space: nowrap;" ${weeklySyncBusy ? 'disabled' : ''}>
          ${weeklySyncBusy ? 'Syncing...' : 'Sync Feed URL'}
        </button>
      </div>
      <div class="bby-btn-row" style="margin-top: 0;">
        <label class="secondary-pill-btn" style="cursor: pointer; min-height: 40px; padding: 0 14px;">
          <span>Upload ScrapeHero / CSV / JSON File</span>
          <input id="ws-feed-file" type="file" accept=".csv,.json,.txt,text/csv,application/json" hidden />
        </label>
        <button class="secondary-pill-btn" type="button" id="ws-download-template" style="min-height: 40px; padding: 0 14px;">
          <span>Download Store #${escapeHtml(cfg.storeId)} Sheet Template (.csv)</span>
        </button>
      </div>
    </div>

    ${hasKey ? `
      <div class="inspector-block">
        <h3 class="inspector-block-title">Automatic Best Buy Developer API Sync</h3>
        <p class="field-help" style="margin-bottom: 10px;">
          Pull live Best Buy regular &amp; sale prices plus Store #${escapeHtml(cfg.storeId)} availability across all MX classes directly into <code>floor-sheet.json</code>.
        </p>
        <button class="primary-pill-btn" type="button" id="ws-run-api-sync" ${weeklySyncBusy ? 'disabled' : ''}>
          ${getNavIcon('refresh')}
          <span>${weeklySyncBusy ? 'Syncing Best Buy Prices...' : `Run Live Store #${escapeHtml(cfg.storeId)} API Sync Now`}</span>
        </button>
      </div>
    ` : `
      <div class="inspector-block">
        <h3 class="inspector-block-title">Other Fast Floor Update Options</h3>
        <div class="bby-btn-row" style="flex-direction: column; align-items: stretch;">
          <button class="secondary-pill-btn" type="button" id="ws-copy-prompt">
            <span>Copy Weekly Sync Prompt for Antigravity</span>
          </button>
          <button class="secondary-pill-btn" type="button" id="ws-reload-sheet">
            ${getNavIcon('refresh')}
            <span>Reload Latest floor-sheet.json From Disk</span>
          </button>
          <button class="secondary-pill-btn" type="button" id="ws-open-board">
            ${getNavIcon('price')}
            <span>Open Price &amp; Floor Stock Board to Edit Inline</span>
          </button>
        </div>
        <p class="field-help" style="margin-top: 10px;">
          <strong>Best Buy API Key:</strong> Once approved, paste it in <button type="button" class="bby-link-btn" style="padding: 0;" id="ws-open-settings">Store #${escapeHtml(cfg.storeId)} Settings</button> for direct API sync too.
        </p>
      </div>
    `}

    ${weeklySyncStatusHtml ? `<div aria-live="polite">${weeklySyncStatusHtml}</div>` : ''}
  `;
}

function openWeeklySyncModal() {
  els.weeklySyncClose.innerHTML = getNavIcon('close');
  weeklySyncStatusHtml = '';
  renderWeeklySyncModalBody();
  els.weeklySyncModal.classList.add('is-open');
}

function closeWeeklySyncModal() {
  els.weeklySyncModal.classList.remove('is-open');
}

async function runLiveApiWeeklySync() {
  if (weeklySyncBusy) return;
  weeklySyncBusy = true;
  weeklySyncStatusHtml = `<div class="feedback-banner is-ok">Checking live Best Buy prices across all MX classes...</div>`;
  renderWeeklySyncModalBody();

  let updatedDeals = 0;
  let updatedStock = 0;
  let checkedClasses = 0;
  const inventoryBatch = [];

  try {
    for (const cat of MX_CATEGORIES) {
      for (const cls of cat.classes) {
        const size = cls.sizes ? cls.sizes[0].label : null;
        try {
          const data = await fetchClassProducts(cls.id, size, { force: true });
          checkedClasses += 1;
          const products = data?.products || [];
          for (const model of cls.models || []) {
            const v = model.variants || {};
            const carriers = v.carriers?.length ? v.carriers.map((c) => c.label) : [null];
            const storages = v.storage?.length ? v.storage.map((s) => s.label) : [null];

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
                const resolved = resolveModelVariant(model, { carrier, storage }, size);
                if (match.onSale && typeof match.salePrice === 'number') {
                  await saveTierPricing(resolved.tierKey, {
                    salePrice: match.salePrice,
                    promoNote: `${carrier && carrier !== 'Unlocked' ? `${carrier} ` : 'Best Buy '}Live Sale · Save ${formatMoney(match.dollarSavings || 0)}`
                  });
                  updatedDeals += 1;
                }
                if (match.storeAvailabilityChecked || match.inStockAtStore || match.onlineAvailability) {
                  const stockStatus = match.inStockAtStore
                    ? 'in_stock'
                    : match.onlineAvailability
                      ? 'order'
                      : 'out_of_stock';
                  inventoryBatch.push({
                    variantKey: resolved.variantKey,
                    sku: match.sku || '',
                    stockStatus,
                    pickupNote: match.inStockAtStore
                      ? 'Pickup Today · 1 hr (Live API)'
                      : match.onlineAvailability
                        ? 'Order / Ship to #268 (Live API)'
                        : 'Out at #268 (Live API)'
                  });
                  updatedStock += 1;
                }
              }
            }
          }
        } catch {}
      }
    }
    if (inventoryBatch.length > 0) {
      await bulkSaveVariantInventory(inventoryBatch);
    }
    weeklySyncStatusHtml = `<div class="feedback-banner is-ok"><strong>Sync complete!</strong> Checked ${checkedClasses} MX classes — saved <strong>${updatedDeals} live promos</strong> and <strong>${updatedStock} Store #${escapeHtml(getBestBuyConfig().storeId)} stock statuses</strong> to <code>floor-sheet.json</code>.</div>`;
    renderAll();
  } catch (err) {
    weeklySyncStatusHtml = `<div class="feedback-banner is-err">${escapeHtml(err?.message || 'Live sync failed.')}</div>`;
  } finally {
    weeklySyncBusy = false;
    renderWeeklySyncModalBody();
  }
}

els.weeklySyncClose.addEventListener('click', closeWeeklySyncModal);
els.weeklySyncModal.addEventListener('click', (e) => {
  if (e.target === els.weeklySyncModal) closeWeeklySyncModal();
});

async function ingestFeedTextAndSave(rawText, sourceLabel) {
  const mapped = mapFeedTextToFloorUpdates(rawText, getFloorSheetSnapshot());
  if (mapped.totalRows === 0) {
    throw new Error('The feed contained zero readable rows. Check that it is valid CSV or JSON.');
  }
  if (mapped.matchedRows === 0) {
    const sampleNote = mapped.unmatchedSamples.length
      ? ` Unmatched samples: ${mapped.unmatchedSamples.join(', ')}.`
      : '';
    throw new Error(`Parsed ${mapped.totalRows} ${mapped.format.toUpperCase()} rows, but none matched our Samsung MX lineup.${sampleNote}`);
  }
  const saveRes = await applyBulkFeedUpdates({
    tierUpdates: mapped.tierUpdates,
    variantUpdates: mapped.variantUpdates
  });
  const destLabel = saveRes.savedToDisk ? 'saved to assets/products/floor-sheet.json' : 'saved on this device';
  weeklySyncStatusHtml = `
    <div class="feedback-banner is-ok">
      <strong>Feed Imported (${escapeHtml(sourceLabel)} · ${escapeHtml(mapped.format.toUpperCase())}):</strong>
      Matched <strong>${mapped.matchedRows}/${mapped.totalRows}</strong> rows — updated <strong>${mapped.priceUpdatesCount} prices/promos</strong> and <strong>${mapped.stockUpdatesCount} Store #${escapeHtml(getBestBuyConfig().storeId)} stock entries</strong> (${destLabel}).
    </div>
  `;
  renderAll();
}

els.weeklySyncBody.addEventListener('change', async (e) => {
  const fileInput = e.target.closest('#ws-feed-file');
  if (!fileInput) return;
  const file = fileInput.files?.[0];
  if (!file) return;
  weeklySyncBusy = true;
  weeklySyncStatusHtml = `<div class="feedback-banner is-ok">Importing <strong>${escapeHtml(file.name)}</strong>...</div>`;
  renderWeeklySyncModalBody();
  try {
    const text = await file.text();
    await ingestFeedTextAndSave(text, file.name);
  } catch (err) {
    weeklySyncStatusHtml = `<div class="feedback-banner is-err">${escapeHtml(err?.message || 'Feed import failed.')}</div>`;
  } finally {
    weeklySyncBusy = false;
    renderWeeklySyncModalBody();
  }
});

els.weeklySyncBody.addEventListener('click', async (e) => {
  if (e.target.closest('#ws-download-template')) {
    const csv = generateFloorFeedCsvTemplate(resolveModelVariant);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `samsung-mx-store-${getBestBuyConfig().storeId}-feed-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
    weeklySyncStatusHtml = `<div class="feedback-banner is-ok"><strong>Template Downloaded!</strong> Open it in Google Sheets on your Workspace account, update prices/stock, then click <em>File → Share → Publish to web → CSV</em> and paste that link above.</div>`;
    renderWeeklySyncModalBody();
    return;
  }

  if (e.target.closest('#ws-sync-feed-url')) {
    const input = document.getElementById('ws-feed-url');
    const urlVal = (input?.value || '').trim();
    if (!urlVal) {
      weeklySyncStatusHtml = `<div class="feedback-banner is-err">Paste a Google Sheets published CSV URL or ScrapeHero Cloud JSON/CSV feed URL first.</div>`;
      renderWeeklySyncModalBody();
      return;
    }
    saveFeedUrl(urlVal);
    weeklySyncBusy = true;
    weeklySyncStatusHtml = `<div class="feedback-banner is-ok">Fetching live feed URL...</div>`;
    renderWeeklySyncModalBody();
    try {
      const rawText = await fetchRemoteFeedText(urlVal);
      await ingestFeedTextAndSave(rawText, 'Live Feed URL');
    } catch (err) {
      weeklySyncStatusHtml = `<div class="feedback-banner is-err">${escapeHtml(err?.message || 'Could not fetch remote feed URL.')}</div>`;
    } finally {
      weeklySyncBusy = false;
      renderWeeklySyncModalBody();
    }
    return;
  }

  if (e.target.closest('#ws-copy-prompt')) {
    const prompt = buildAntigravityWeeklyPrompt();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(prompt);
      weeklySyncStatusHtml = `<div class="feedback-banner is-ok"><strong>Copied!</strong> Paste this into Antigravity on Sunday morning (or set a weekly <code>/schedule</code>) to refresh all Best Buy prices automatically, then tap <em>Reload Latest floor-sheet.json</em>.</div>`;
    } catch {
      weeklySyncStatusHtml = `<div class="feedback-banner is-ok">Prompt ready to copy: <code>${escapeHtml(prompt)}</code></div>`;
    }
    renderWeeklySyncModalBody();
    return;
  }

  if (e.target.closest('#ws-reload-sheet')) {
    await initBundledAssets({ forceRemote: true });
    renderAll();
    const meta = getFloorSheetMeta();
    weeklySyncStatusHtml = `<div class="feedback-banner is-ok"><strong>Synced Latest Pricing!</strong> Loaded ${meta.activeSalesCount} active offers (checked <strong>${escapeHtml(meta.checkedDate)}</strong>).</div>`;
    renderWeeklySyncModalBody();
    return;
  }

  if (e.target.closest('#ws-open-board')) {
    closeWeeklySyncModal();
    navigateTo('prices');
    return;
  }

  if (e.target.closest('#ws-open-settings')) {
    closeWeeklySyncModal();
    openBbyModal();
    return;
  }

  if (e.target.closest('#ws-run-api-sync')) {
    await runLiveApiWeeklySync();
  }
});

/* ---------- Store #268 Settings & Backup Modal ---------- */
function openBbyModal() {
  const cfg = getBestBuyConfig();
  els.bbyModalClose.innerHTML = getNavIcon('close');
  els.bbyStoreInput.value = cfg.storeId || '268';
  els.bbyKeyInput.value = cfg.apiKey || '';
  els.bbyKeyInput.type = 'password';
  els.bbyToggleKey.textContent = 'Show';
  els.bbyNewOnly.checked = cfg.newOnly;
  els.bbyModalTitle.textContent = `Store #${cfg.storeId} · ${cfg.storeMeta?.name || 'Concord Mills, NC'}`;
  els.bbyModalFeedback.innerHTML = '';
  els.bbyModal.classList.add('is-open');
}

function closeBbyModal() {
  els.bbyModal.classList.remove('is-open');
}

els.storeStatusBtn.addEventListener('click', openBbyModal);
els.bbyModalClose.addEventListener('click', closeBbyModal);
els.bbyModal.addEventListener('click', (e) => {
  if (e.target === els.bbyModal) closeBbyModal();
});

els.bbyToggleKey.addEventListener('click', () => {
  const isPwd = els.bbyKeyInput.type === 'password';
  els.bbyKeyInput.type = isPwd ? 'text' : 'password';
  els.bbyToggleKey.textContent = isPwd ? 'Hide' : 'Show';
});

els.floorExportBtn.addEventListener('click', () => {
  const json = exportFloorDataJson();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mx-floor-store-${getBestBuyConfig().storeId}-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  els.bbyModalFeedback.innerHTML = `<div class="feedback-banner is-ok">Exported your Store #${escapeHtml(getBestBuyConfig().storeId)} floor sheet backup.</div>`;
});

els.floorImportInput.addEventListener('change', async () => {
  const file = els.floorImportInput.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    await importFloorDataJson(text);
    renderAll();
    els.bbyModalFeedback.innerHTML = `<div class="feedback-banner is-ok">Imported floor sheet promos, SKUs, and photos!</div>`;
  } catch (err) {
    els.bbyModalFeedback.innerHTML = `<div class="feedback-banner is-err">${escapeHtml(err.message)}</div>`;
  } finally {
    els.floorImportInput.value = '';
  }
});

els.bbyClearKey.addEventListener('click', () => {
  saveBestBuyConfig({ apiKey: '', storeId: els.bbyStoreInput.value || '268', newOnly: els.bbyNewOnly.checked });
  state.bbySlots = {};
  els.bbyKeyInput.value = '';
  els.bbyModalFeedback.innerHTML = `<div class="feedback-banner is-ok">API key cleared. Running in Zero-Key Floor Mode.</div>`;
  renderAll();
});

els.bbySettingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const storeId = (els.bbyStoreInput.value || '268').replace(/[^0-9]/g, '') || '268';
  const apiKey = els.bbyKeyInput.value.trim();
  const newOnly = els.bbyNewOnly.checked;

  if (!apiKey) {
    saveBestBuyConfig({ apiKey: '', storeId, newOnly });
    state.bbySlots = {};
    els.bbyModalFeedback.innerHTML = `<div class="feedback-banner is-ok">Saved Store #${escapeHtml(storeId)} in Zero-Key Floor Mode.</div>`;
    renderAll();
    return;
  }

  els.bbySaveTest.disabled = true;
  els.bbySaveTest.textContent = `Verifying Store #${storeId}...`;
  els.bbyModalFeedback.innerHTML = '';

  try {
    const storeMeta = await testStoreConnection(storeId, apiKey);
    saveBestBuyConfig({ apiKey, storeId: storeMeta.storeId, storeMeta, newOnly });
    state.bbySlots = {};
    els.bbyModalTitle.textContent = `Store #${storeMeta.storeId} · ${storeMeta.name}`;
    els.bbyModalFeedback.innerHTML = `
      <div class="feedback-banner is-ok">
        <strong>Verified Store #${escapeHtml(storeMeta.storeId)}:</strong> ${escapeHtml(storeMeta.longName || storeMeta.name)}<br>
        ${escapeHtml(storeMeta.address)}, ${escapeHtml(storeMeta.city)}, ${escapeHtml(storeMeta.region)} ${escapeHtml(storeMeta.postalCode)}
      </div>
    `;
    renderAll();
    const activeCat = findCategory(state.route);
    if (activeCat) preloadCategoryLiveData(activeCat);
  } catch (err) {
    els.bbyModalFeedback.innerHTML = `<div class="feedback-banner is-err">${escapeHtml(err?.message || 'Could not verify API key.')}</div>`;
  } finally {
    els.bbySaveTest.disabled = false;
    els.bbySaveTest.textContent = 'Save Store Settings';
  }
});

/* ---------- Event Delegation ---------- */
document.addEventListener('change', async (event) => {
  if (event.target && event.target.id === 'basket-quick-add') {
    const val = event.target.value;
    if (val) {
      const target = getResolvedModel(val);
      if (target) {
        addMxItemToBasket(target);
        state.basketToast = `Added ${target.resolved.name} (${target.resolved.variantLabel}) to basket.`;
        renderAll();
      }
    }
    return;
  }

  const offerToggle = event.target.closest('[data-basket-offer-toggle]');
  if (offerToggle) {
    toggleBasketOfferManually(offerToggle.dataset.basketOfferToggle);
    renderMainCanvas();
    return;
  }

  const offerAmt = event.target.closest('[data-basket-offer-amount]');
  if (offerAmt) {
    updateBasketOffer(offerAmt.dataset.basketOfferAmount, { amount: offerAmt.value });
    renderMainCanvas();
    return;
  }

  const basketBool = event.target.closest('[data-basket-bool]');
  if (basketBool) {
    updateBasketField({ [basketBool.dataset.basketBool]: basketBool.checked });
    renderMainCanvas();
    return;
  }

  const basketField = event.target.closest('[data-basket-field]');
  if (basketField) {
    updateBasketField({ [basketField.dataset.basketField]: basketField.value });
    renderMainCanvas();
    return;
  }

  if (event.target && event.target.id === 'compare-add-select') {
    const val = event.target.value;
    if (val && !state.compareIds.includes(val) && state.compareIds.length < 3) {
      state.compareIds = [...state.compareIds, val];
      renderCompareTrayPill();
      renderMainCanvas();
    }
    return;
  }

  const pbSale = event.target.closest('[data-pb-sale]');
  if (pbSale) {
    const tierKey = pbSale.dataset.pbSale;
    const res = await saveTierPricing(tierKey, { salePrice: pbSale.value.trim() });
    state.priceBoardToast = res.savedToDisk
      ? 'Saved updated sale price to assets/products/floor-sheet.json'
      : 'Saved updated sale price on this tablet';
    renderMainCanvas();
    return;
  }

  const pbPromo = event.target.closest('[data-pb-promo]');
  if (pbPromo) {
    const tierKey = pbPromo.dataset.pbPromo;
    const res = await saveTierPricing(tierKey, { promoNote: pbPromo.value.trim() });
    state.priceBoardToast = res.savedToDisk
      ? 'Saved promo note to assets/products/floor-sheet.json'
      : 'Saved promo note on this tablet';
    renderMainCanvas();
    return;
  }

  const pbPickup = event.target.closest('[data-pb-pickup]');
  if (pbPickup) {
    const variantKey = pbPickup.dataset.pbPickup;
    const res = await saveVariantStockSku(variantKey, { pickupNote: pbPickup.value.trim() });
    state.priceBoardToast = res.savedToDisk
      ? 'Saved Store #268 pickup note to floor-sheet.json'
      : 'Saved Store #268 pickup note on this tablet';
    renderMainCanvas();
    renderInspector();
    return;
  }

  const uploadInput = event.target.closest('[data-upload-photo]');
  if (uploadInput) {
    const modelId = uploadInput.dataset.uploadPhoto;
    const file = uploadInput.files?.[0];
    if (file) await savePhotoForModel(modelId, { file });
    uploadInput.value = '';
  }
});

document.addEventListener('submit', async (event) => {
  const urlForm = event.target.closest('[data-photo-url-form]');
  if (urlForm) {
    event.preventDefault();
    const modelId = urlForm.dataset.photoUrlForm;
    const input = urlForm.querySelector('input[name="imageUrl"]');
    const val = (input?.value || '').trim();
    if (!val) return;
    await savePhotoForModel(modelId, { imageUrl: val });
  }
});

document.addEventListener('click', async (event) => {
  if (event.target.closest('[data-open-weekly-sync]')) {
    openWeeklySyncModal();
    return;
  }

  const addBasketModel = event.target.closest('[data-basket-add-model]');
  if (addBasketModel) {
    const target = getResolvedModel(addBasketModel.dataset.basketAddModel);
    if (target) {
      addMxItemToBasket(target);
      state.basketToast = `Added ${target.resolved.name} (${target.resolved.variantLabel}) to basket.`;
      renderBasketTopbarPill();
      renderMainCanvas();
      renderInspector();
    }
    return;
  }

  const starterBtn = event.target.closest('[data-basket-starter]');
  if (starterBtn) {
    const ids = starterBtn.dataset.basketStarter.split(',').filter(Boolean);
    for (const id of ids) {
      const target = getResolvedModel(id);
      if (target) addMxItemToBasket(target);
    }
    state.basketToast = 'Loaded starter Galaxy bundle into the basket!';
    renderAll();
    return;
  }

  const addAccBtn = event.target.closest('[data-basket-add-acc]');
  if (addAccBtn) {
    addAccessoryToBasket(addAccBtn.dataset.basketAddAcc);
    state.basketToast = 'Added accessory to customer basket.';
    renderAll();
    return;
  }

  const qtyBtn = event.target.closest('[data-basket-qty]');
  if (qtyBtn) {
    updateBasketItemQty(qtyBtn.dataset.basketQty, Number(qtyBtn.dataset.delta || 0));
    renderAll();
    return;
  }

  const remBasketBtn = event.target.closest('[data-basket-remove]');
  if (remBasketBtn) {
    removeBasketItem(remBasketBtn.dataset.basketRemove);
    renderAll();
    return;
  }

  if (event.target.closest('[data-basket-clear]')) {
    clearBasket();
    state.basketToast = 'Cleared customer basket.';
    renderAll();
    return;
  }

  if (event.target.closest('[data-basket-copy-quote]')) {
    const cfg = getBestBuyConfig();
    const summary = calculateBasketSummary(resolveByModelAndSelection);
    const quoteText = buildBasketTextQuote(summary, cfg.storeId);
    const sharedNatively = shareQuoteNatively(
      `Samsung MX Quote · Best Buy #${cfg.storeId}`,
      quoteText
    );
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(quoteText);
      state.basketToast = sharedNatively
        ? 'Opened Android Share Sheet and copied Concord Mills (#268) quote!'
        : 'Copied full Concord Mills (#268) customer quote to clipboard!';
    } catch {
      state.basketToast = sharedNatively
        ? 'Opened Android Share Sheet with Concord Mills (#268) quote!'
        : 'Quote ready—select and copy from the summary card.';
    }
    renderMainCanvas();
    return;
  }

  const qualCatBtn = event.target.closest('[data-qual-cat]');
  if (qualCatBtn) {
    state.qualifierCategory = qualCatBtn.dataset.qualCat;
    state.qualifierOptionId = null;
    renderMainCanvas();
    return;
  }

  const qualOptBtn = event.target.closest('[data-qual-opt]');
  if (qualOptBtn) {
    state.qualifierOptionId = qualOptBtn.dataset.qualOpt;
    renderMainCanvas();
    return;
  }

  const presetBtn = event.target.closest('[data-compare-preset]');
  if (presetBtn) {
    state.compareIds = presetBtn.dataset.comparePreset.split(',').filter(Boolean).slice(0, 3);
    navigateTo('compare');
    return;
  }

  const cmpToggle = event.target.closest('[data-compare-toggle]');
  if (cmpToggle) {
    toggleCompareModel(cmpToggle.dataset.compareToggle);
    return;
  }

  const cmpRemove = event.target.closest('[data-compare-remove]');
  if (cmpRemove) {
    state.compareIds = state.compareIds.filter((id) => id !== cmpRemove.dataset.compareRemove);
    renderCompareTrayPill();
    renderMainCanvas();
    return;
  }

  if (event.target.closest('[data-compare-clear]')) {
    state.compareIds = [];
    renderCompareTrayPill();
    renderMainCanvas();
    return;
  }

  const priceCatBtn = event.target.closest('[data-price-cat]');
  if (priceCatBtn) {
    state.priceCategoryFilter = priceCatBtn.dataset.priceCat;
    state.confirmResetSales = false;
    renderMainCanvas();
    return;
  }

  const priceSaleToggle = event.target.closest('[data-price-sale-only]');
  if (priceSaleToggle) {
    state.priceOnSaleOnly = !state.priceOnSaleOnly;
    renderMainCanvas();
    return;
  }

  const priceStockBtn = event.target.closest('[data-price-stock-filter]');
  if (priceStockBtn) {
    const nextFilter = priceStockBtn.dataset.priceStockFilter;
    state.priceStockFilter = state.priceStockFilter === nextFilter ? 'all' : nextFilter;
    renderMainCanvas();
    return;
  }

  const bulkInStockBtn = event.target.closest('[data-bulk-mark-instock]');
  if (bulkInStockBtn) {
    const updates = [];
    for (const cat of MX_CATEGORIES) {
      if (state.priceCategoryFilter !== 'all' && state.priceCategoryFilter !== cat.id) continue;
      for (const cls of cat.classes) {
        for (const model of cls.models || []) {
          const resolved = resolveModelVariant(
            model,
            state.modelSelections[model.id],
            cls.sizes ? getActiveSizeForClass(cls) : null
          );
          updates.push({
            variantKey: resolved.variantKey,
            stockStatus: 'in_stock',
            stockQty: resolved.stockQty !== null && resolved.stockQty > 0 ? resolved.stockQty : 4
          });
        }
      }
    }
    const res = await bulkSaveVariantInventory(updates);
    state.priceBoardToast = res.savedToDisk
      ? `Marked ${updates.length} visible items In Stock at Store #${getBestBuyConfig().storeId} (saved to floor-sheet.json).`
      : `Marked ${updates.length} visible items In Stock on this tablet.`;
    renderAll();
    return;
  }

  const catInStockBtn = event.target.closest('[data-cat-instock-only]');
  if (catInStockBtn) {
    state.categoryInStockOnly = !state.categoryInStockOnly;
    renderMainCanvas();
    return;
  }

  const stockQtyBtn = event.target.closest('[data-stock-qty-model]');
  if (stockQtyBtn) {
    event.stopPropagation();
    const target = getResolvedModel(stockQtyBtn.dataset.stockQtyModel);
    if (target) {
      await adjustVariantStockQty(target.resolved.variantKey, Number(stockQtyBtn.dataset.delta || 0));
      renderMainCanvas();
      renderInspector();
    }
    return;
  }

  const clearTierSaleBtn = event.target.closest('[data-clear-tier-sale]');
  if (clearTierSaleBtn) {
    const tierKey = clearTierSaleBtn.dataset.clearTierSale;
    await saveTierPricing(tierKey, { salePrice: '', promoNote: '' });
    state.priceBoardToast = 'Cleared sale price back to MSRP.';
    renderMainCanvas();
    return;
  }

  const resetAllBtn = event.target.closest('[data-reset-all-sales]');
  if (resetAllBtn) {
    if (!state.confirmResetSales) {
      state.confirmResetSales = true;
      renderMainCanvas();
      return;
    }
    state.confirmResetSales = false;
    await clearAllWeeklySales();
    state.priceBoardToast = 'Cleared all weekly sale prices back to MSRP.';
    renderAll();
    return;
  }

  const photoCatBtn = event.target.closest('[data-photo-cat]');
  if (photoCatBtn) {
    state.photoCategoryFilter = photoCatBtn.dataset.photoCat;
    renderMainCanvas();
    return;
  }

  const missingToggle = event.target.closest('[data-photo-missing]');
  if (missingToggle) {
    state.photoMissingOnly = !state.photoMissingOnly;
    renderMainCanvas();
    return;
  }

  const armZone = event.target.closest('[data-arm-photo]');
  if (armZone) {
    state.armedPhotoModelId = armZone.dataset.armPhoto;
    renderMainCanvas();
    return;
  }

  const pasteBtn = event.target.closest('[data-paste-photo]');
  if (pasteBtn) {
    await handleClipboardPasteForModel(pasteBtn.dataset.pastePhoto);
    return;
  }

  const clearPhotoBtn = event.target.closest('[data-clear-photo]');
  if (clearPhotoBtn) {
    const modelId = clearPhotoBtn.dataset.clearPhoto;
    const key = clearPhotoBtn.dataset.clearKey;
    await deleteColorPhotoLocally(key);
    state.photoCardFeedback[modelId] = { ok: true, text: 'Removed photo.' };
    renderMainCanvas();
    renderInspector();
    return;
  }

  const varBtn = event.target.closest('[data-var-model]');
  if (varBtn) {
    setModelVariantChoice(varBtn.dataset.varModel, varBtn.dataset.varField, varBtn.dataset.varValue);
    return;
  }

  const feStockBtn = event.target.closest('[data-fe-stock]');
  if (feStockBtn) {
    state.editStockStatus = feStockBtn.dataset.feStock;
    renderFeStockButtons();
    return;
  }

  const editModelBtn = event.target.closest('[data-edit-model]');
  if (editModelBtn) {
    openFloorEditModal(editModelBtn.dataset.editModel);
    return;
  }

  const cycleBtn = event.target.closest('[data-cycle-model]');
  if (cycleBtn) {
    const target = getResolvedModel(cycleBtn.dataset.cycleModel);
    if (target) {
      await cycleVariantStockStatus(target.resolved.variantKey);
      renderMainCanvas();
      renderInspector();
    }
    return;
  }

  const navBtn = event.target.closest('[data-route]');
  if (navBtn) {
    navigateTo(navBtn.dataset.route);
    return;
  }

  const openCatBtn = event.target.closest('[data-open-category]');
  if (openCatBtn) {
    navigateTo(openCatBtn.dataset.openCategory);
    return;
  }

  const jumpDeal = event.target.closest('[data-jump-deal-model]');
  if (jumpDeal) {
    const {
      jumpDealCat,
      jumpDealClass,
      jumpDealModel,
      jumpDealSize,
      jumpDealStorage,
      jumpDealConn
    } = jumpDeal.dataset;
    const prev = state.modelSelections[jumpDealModel] || {};
    state.modelSelections[jumpDealModel] = {
      ...prev,
      ...(jumpDealSize ? { size: jumpDealSize } : {}),
      ...(jumpDealStorage ? { storage: jumpDealStorage } : {}),
      ...(jumpDealConn ? { connectivity: jumpDealConn } : {})
    };
    if (jumpDealSize) {
      state.selectedSizes[jumpDealClass] = jumpDealSize;
    }
    navigateTo(jumpDealCat, { filter: 'all', selectClassId: jumpDealClass });
    return;
  }

  const jumpChip = event.target.closest('[data-jump-class]');
  if (jumpChip) {
    navigateTo(jumpChip.dataset.jumpCategory, {
      filter: 'all',
      selectClassId: jumpChip.dataset.jumpClass
    });
    return;
  }

  const filterBtn = event.target.closest('[data-filter]');
  if (filterBtn) {
    state.activeFilter = filterBtn.dataset.filter;
    if (state.activeFilter !== 'all') {
      state.selectedClassId = state.activeFilter;
      const match = findClassById(state.selectedClassId);
      if (match) loadBestBuyForClass(match.item.id, getActiveSizeForClass(match.item));
    }
    renderMainCanvas();
    renderInspector();
    return;
  }

  const refreshBtn = event.target.closest('[data-refresh-bby]');
  if (refreshBtn) {
    const match = findClassById(refreshBtn.dataset.refreshBby);
    if (match) loadBestBuyForClass(match.item.id, getActiveSizeForClass(match.item), { force: true });
    return;
  }

  const copyBtn = event.target.closest('[data-copy-sku]');
  if (copyBtn) {
    const sku = copyBtn.dataset.copySku;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(sku).catch(() => {});
    }
    state.copiedSku = sku;
    renderInspector();
    setTimeout(() => {
      if (state.copiedSku === sku) {
        state.copiedSku = null;
        renderInspector();
      }
    }, 1800);
    return;
  }

  const carrierBtn = event.target.closest('[data-carrier-class]');
  if (carrierBtn) {
    event.stopPropagation();
    const classId = carrierBtn.dataset.carrierClass;
    const carrierValue = carrierBtn.dataset.carrierValue;
    state.selectedCarriers[classId] = carrierValue;
    state.selectedClassId = classId;
    const match = findClassById(classId);
    if (match) {
      for (const m of match.item.models || []) {
        if (m.variants?.carriers?.some((c) => c.label === carrierValue)) {
          state.modelSelections[m.id] = { ...(state.modelSelections[m.id] || {}), carrier: carrierValue };
        }
      }
    }
    renderMainCanvas();
    renderInspector();
    return;
  }

  const sizeBtn = event.target.closest('[data-size-class]');
  if (sizeBtn) {
    event.stopPropagation();
    const classId = sizeBtn.dataset.sizeClass;
    const sizeValue = sizeBtn.dataset.sizeValue;
    state.selectedSizes[classId] = sizeValue;
    state.selectedClassId = classId;
    const match = findClassById(classId);
    if (match) {
      for (const m of match.item.models || []) {
        if (m.variants?.sizes?.some((s) => s.label === sizeValue)) {
          state.modelSelections[m.id] = { ...(state.modelSelections[m.id] || {}), size: sizeValue };
        }
      }
    }
    renderMainCanvas();
    renderInspector();
    loadBestBuyForClass(classId, sizeValue);
    return;
  }

  const card = event.target.closest('[data-select-class]');
  if (card) {
    const classId = card.dataset.selectClass;
    const isOpening = state.selectedClassId !== classId;
    state.selectedClassId = isOpening ? classId : null;
    renderMainCanvas();
    renderInspector();
    if (isOpening) {
      const match = findClassById(classId);
      if (match) loadBestBuyForClass(match.item.id, getActiveSizeForClass(match.item));
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (els.weeklySyncModal.classList.contains('is-open')) {
      closeWeeklySyncModal();
    } else if (els.floorEditModal.classList.contains('is-open')) {
      closeFloorEditModal();
    } else if (els.bbyModal.classList.contains('is-open')) {
      closeBbyModal();
    } else if (state.selectedClassId) {
      state.selectedClassId = null;
      renderMainCanvas();
      renderInspector();
    }
  }
});

els.topbarThemeBtn.addEventListener('click', toggleTheme);
els.railThemeBtn.addEventListener('click', toggleTheme);

const closeInspector = () => {
  state.selectedClassId = null;
  renderMainCanvas();
  renderInspector();
};

els.inspectorCloseBtn.addEventListener('click', closeInspector);
els.inspectorBackdrop.addEventListener('click', closeInspector);

window.addEventListener('resize', updateOrientationUI);
window.addEventListener('orientationchange', () => setTimeout(updateOrientationUI, 80));

/* ---------- PWA Install Prompt Support (Galaxy Tab S / Chrome / Samsung Internet) ---------- */
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  state.deferredInstallPrompt = e;
  if (els.pwaInstallBtn) els.pwaInstallBtn.hidden = false;
});

if (els.pwaInstallBtn) {
  els.pwaInstallBtn.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    try {
      await state.deferredInstallPrompt.userChoice;
    } catch {}
    state.deferredInstallPrompt = null;
    els.pwaInstallBtn.hidden = true;
  });
}

/* ---------- Native Android Back Button Handler ---------- */
window.__handleAndroidBack = () => {
  if (els.weeklySyncModal.classList.contains('is-open')) {
    closeWeeklySyncModal();
    return true;
  }
  if (els.floorEditModal.classList.contains('is-open')) {
    closeFloorEditModal();
    return true;
  }
  if (els.bbyModal.classList.contains('is-open')) {
    closeBbyModal();
    return true;
  }
  if (state.selectedClassId) {
    state.selectedClassId = null;
    renderMainCanvas();
    renderInspector();
    return true;
  }
  if (state.route !== 'hub') {
    navigateTo('hub');
    return true;
  }
  return false;
};

/* ---------- PWA Service Worker Registration (Web / PWA Only) ---------- */
if (
  'serviceWorker' in navigator &&
  location.protocol.startsWith('http') &&
  !isAndroidNativeApp() &&
  location.hostname !== 'appassets.androidplatform.net'
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

/* ---------- Boot ---------- */
applyTheme(state.theme);
renderAll();
initBundledAssets().then(() => {
  renderAll();
});
