import { MX_CATEGORIES } from '../data/catalog.js';
import { COMPARE_ROW_LABELS, MODEL_COMPARE_SPECS } from '../data/sellingData.js';
import { getNavIcon, getDeviceSilhouette } from '../components/icons.js';
import { formatMoney } from '../services/bestbuy.js';
import { getStockMeta, getBestBuyVariantUrl, formatMonthly } from '../services/floorStore.js';

export const COMPARE_PRESETS = [
  { label: 'S26 vs S26+ vs Ultra', ids: ['galaxy-s26', 'galaxy-s26-plus', 'galaxy-s26-ultra'] },
  { label: 'A17 vs A37 vs S26', ids: ['galaxy-a17-5g', 'galaxy-a37-5g', 'galaxy-s26'] },
  { label: 'Flip8 vs Fold8 vs Ultra', ids: ['galaxy-z-flip8', 'galaxy-z-fold8', 'galaxy-s26-ultra'] },
  { label: 'Tab A11+ vs FE vs S11', ids: ['galaxy-tab-a11-plus', 'galaxy-tab-s10-fe', 'galaxy-tab-s11'] },
  { label: 'Book6 vs Pro vs Ultra', ids: ['galaxy-book6', 'galaxy-book6-pro', 'galaxy-book6-ultra'] },
  { label: 'Buds4 vs Pro vs On', ids: ['galaxy-buds4', 'galaxy-buds4-pro', 'galaxy-buds-on'] },
  { label: 'Watch9 vs Classic vs Ultra2', ids: ['galaxy-watch9', 'galaxy-watch8-classic', 'galaxy-watch-ultra2'] },
  { label: 'Watch9 vs Galaxy Ring', ids: ['galaxy-watch9', 'galaxy-ring'] }
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAllModelsGrouped() {
  return MX_CATEGORIES.map((cat) => ({
    catName: cat.name,
    models: cat.classes.flatMap((cls) =>
      (cls.models || []).map((m) => ({
        id: m.id,
        name: m.name,
        classLabel: cls.shortLabel
      }))
    )
  }));
}

export function renderCompareView({ compareIds, getResolvedModel, cfg, renderSubnav }) {
  const items = compareIds.map((id) => getResolvedModel(id)).filter(Boolean);
  const grouped = getAllModelsGrouped();

  // Determine best spec row set (if all compared models share a category, use that category's tailored rows)
  const uniqueCats = [...new Set(items.map((x) => x.category.id))];
  const specRows =
    uniqueCats.length === 1 && COMPARE_ROW_LABELS[uniqueCats[0]]
      ? COMPARE_ROW_LABELS[uniqueCats[0]]
      : [
          { key: 'display', label: 'Display / Fit' },
          { key: 'camera', label: 'Headline Feature' },
          { key: 'power', label: 'Power & Audio' },
          { key: 'build', label: 'Build & Rating' },
          { key: 'ai', label: 'Ecosystem & AI' }
        ];

  function pickSpecValue(modelId, key) {
    const sp = MODEL_COMPARE_SPECS[modelId] || {};
    if (sp[key]) return sp[key];
    // Graceful cross-category fallback when mixing categories
    const fallbackMap = {
      display: sp.display || sp.fit || sp.build,
      camera: sp.camera || sp.spen || sp.processor || sp.anc || sp.control || sp.health,
      power: sp.power || sp.memory || sp.audio || sp.battery,
      build: sp.build || sp.durability || sp.sizing || sp.health,
      ai: sp.ai || sp.productivity || sp.ecosystem || sp.connectivity
    };
    return fallbackMap[key] || '—';
  }

  return `
    ${renderSubnav()}

    <section class="photo-progress-card" aria-label="Side-by-Side Comparison Header">
      <div class="photo-progress-top">
        <div>
          <h2 class="section-title" style="margin-bottom: 2px;">Side-by-Side Device Comparison</h2>
          <p class="section-sub" style="margin: 0;">
            Compare up to 3 Galaxy devices live on the floor—switch storage, sizes, Wi-Fi/LTE, and colors inside each column to show exact step-up value.
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          ${items.length < 3 ? `
            <select class="oneui-input" id="compare-add-select" aria-label="Add a Galaxy model to compare" style="height: 40px; min-width: 210px; font-size: 0.8rem;">
              <option value="">+ Add Galaxy Model (${items.length}/3)</option>
              ${grouped.map((g) => `
                <optgroup label="${escapeHtml(g.catName)}">
                  ${g.models
                    .filter((m) => !compareIds.includes(m.id))
                    .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.classLabel)})</option>`)
                    .join('')}
                </optgroup>
              `).join('')}
            </select>
          ` : ''}
          ${items.length > 0 ? `
            <button type="button" class="secondary-pill-btn" data-compare-clear="true" style="min-height: 40px;">Clear All</button>
          ` : ''}
        </div>
      </div>

      <div class="quick-class-list" aria-label="Popular floor comparison presets">
        ${COMPARE_PRESETS.map((preset) => `
          <button
            type="button"
            class="quick-class-chip"
            data-compare-preset="${escapeHtml(preset.ids.join(','))}"
          >
            <span>${escapeHtml(preset.label)}</span>
          </button>
        `).join('')}
      </div>
    </section>

    ${items.length === 0 ? `
      <div class="sys-card" style="text-align: center; padding: 40px 24px;">
        <h3 class="category-card-title">Pick a preset above or tap "+ Compare" on any device</h3>
        <p class="category-card-desc">Great for turning your Galaxy S Tablet toward a customer to show the step-up from A → S, Tab FE → Tab S, or Watch9 → Ultra2.</p>
      </div>
    ` : `
      <section class="compare-grid cols-${items.length}" aria-label="Compared Devices">
        ${items.map(({ cls, resolved }) => {
          const v = resolved.variants || {};
          const sel = resolved.selection;
          const stockMeta = getStockMeta(resolved.stockStatus, cfg.storeId, resolved.stockQty, resolved.pickupNote);
          const bbyUrl = getBestBuyVariantUrl(resolved);

          return `
            <article
              class="compare-col-card"
              style="--tier-color: var(${cls.colorVar}); --tier-soft: var(${cls.softVar});"
            >
              <div class="tier-card-top">
                <span class="tier-badge">${escapeHtml(cls.shortLabel)}</span>
                <button
                  type="button"
                  class="floor-mini-btn"
                  data-compare-remove="${escapeHtml(resolved.id)}"
                  aria-label="Remove ${escapeHtml(resolved.name)} from comparison"
                  style="min-height: 30px; padding: 0 9px;"
                >
                  Remove ×
                </button>
              </div>

              <div class="compare-photo-stage ${resolved.imageUrl ? 'has-photo' : ''}">
                ${resolved.colorHex ? `<span class="thumb-color-dot" style="--swatch-hex: ${escapeHtml(resolved.colorHex)};" aria-hidden="true"></span>` : ''}
                ${resolved.imageUrl
                  ? `<img src="${escapeHtml(resolved.imageUrl)}" alt="${escapeHtml(resolved.name)} ${escapeHtml(resolved.variantLabel)}" loading="lazy" />`
                  : getDeviceSilhouette(cls.silhouette)}
              </div>

              <div>
                <h3 class="compare-model-title">${escapeHtml(resolved.name)}</h3>
                <div class="floor-model-variant">${escapeHtml(resolved.variantLabel)}</div>
              </div>

              <div class="bby-price-row">
                <span class="bby-sale-price" style="font-size: 1.25rem;">${formatMoney(resolved.activePrice)}</span>
                ${resolved.onSale && resolved.msrp
                  ? `<span class="bby-reg-price">${formatMoney(resolved.msrp)}</span>
                     <span class="bby-save-badge">Save ${formatMoney(resolved.savings)}</span>`
                  : `<span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">MSRP</span>`}
              </div>

              <div class="finance-24-pill">
                <strong>${formatMonthly(resolved.monthly24)}</strong>
                <span>for 24 mos</span>
                <span class="finance-apr-tag">0% APR</span>
              </div>

              ${resolved.isCarrierPlan && resolved.carrierMeta ? `
                <div class="carrier-promo-card is-${escapeHtml(resolved.carrierMeta.code)}">
                  <div class="carrier-promo-top">
                    <span class="carrier-badge is-${escapeHtml(resolved.carrierMeta.code)}">${escapeHtml(resolved.carrierMeta.label)} ${resolved.carrierTermMonths}-Mo</span>
                    <span class="carrier-monthly-val">${formatMonthly(resolved.carrierMonthly)}</span>
                  </div>
                  ${resolved.carrierMaxTradeIn > 0 ? `
                    <div class="carrier-trade-line">As low as ${formatMonthly(resolved.carrierAfterTradeMonthly)} w/ up to ${formatMoney(resolved.carrierMaxTradeIn)} trade-in</div>
                  ` : ''}
                  <div class="carrier-plan-note">${escapeHtml(resolved.carrierMeta.promoSummary)}</div>
                </div>
              ` : ''}

              ${resolved.promoNote && (!resolved.isCarrierPlan || resolved.promoNote !== resolved.carrierMeta?.promoSummary) ? `
                <div class="promo-note-pill">
                  ${getNavIcon('tag')}
                  <span>${escapeHtml(resolved.promoNote)}</span>
                </div>
              ` : ''}

              <div class="stock-inventory-row">
                <button
                  type="button"
                  class="stock-cycle-btn ${stockMeta.badgeClass}"
                  data-cycle-model="${escapeHtml(resolved.id)}"
                >
                  ${resolved.stockStatus === 'in_stock' ? getNavIcon('check') : ''}
                  <span>${escapeHtml(stockMeta.label)}</span>
                </button>
                <div class="stock-qty-stepper" aria-label="Adjust Store #${escapeHtml(cfg.storeId)} unit count for ${escapeHtml(resolved.name)}">
                  <button type="button" class="stock-qty-btn" data-stock-qty-model="${escapeHtml(resolved.id)}" data-delta="-1" aria-label="Decrease on-hand quantity">−</button>
                  <span class="stock-qty-num">${resolved.stockQty !== null ? resolved.stockQty : '—'}</span>
                  <button type="button" class="stock-qty-btn" data-stock-qty-model="${escapeHtml(resolved.id)}" data-delta="1" aria-label="Increase on-hand quantity">+</button>
                </div>
                <span class="pickup-timing-chip">${escapeHtml(stockMeta.pickupLabel)}</span>
              </div>

              <div class="variant-panel">
                ${v.carriers?.length ? `
                  <div class="variant-pill-row" role="group" aria-label="${escapeHtml(resolved.name)} Carrier">
                    ${v.carriers.map((cr) => `
                      <button type="button" class="variant-opt-btn carrier-btn is-${escapeHtml(cr.code)} ${sel.carrier === cr.label ? 'is-active' : ''}" data-var-model="${escapeHtml(resolved.id)}" data-var-field="carrier" data-var-value="${escapeHtml(cr.label)}">
                        <span class="carrier-dot is-${escapeHtml(cr.code)}" aria-hidden="true"></span>
                        <span>${escapeHtml(cr.label)}</span>
                      </button>
                    `).join('')}
                  </div>
                ` : ''}
                ${v.sizes?.length ? `
                  <div class="variant-pill-row">
                    ${v.sizes.map((sz) => `
                      <button type="button" class="variant-opt-btn ${sel.size === sz.label ? 'is-active' : ''}" data-var-model="${escapeHtml(resolved.id)}" data-var-field="size" data-var-value="${escapeHtml(sz.label)}">${escapeHtml(sz.label)}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${v.connectivity?.length ? `
                  <div class="variant-pill-row">
                    ${v.connectivity.map((cn) => `
                      <button type="button" class="variant-opt-btn ${sel.connectivity === cn.label ? 'is-active' : ''}" data-var-model="${escapeHtml(resolved.id)}" data-var-field="connectivity" data-var-value="${escapeHtml(cn.label)}">${escapeHtml(cn.label)}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${v.storage?.length ? `
                  <div class="variant-pill-row">
                    ${v.storage.map((st) => `
                      <button type="button" class="variant-opt-btn ${sel.storage === st.label ? 'is-active' : ''}" data-var-model="${escapeHtml(resolved.id)}" data-var-field="storage" data-var-value="${escapeHtml(st.label)}">${escapeHtml(st.label)}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${v.colors?.length ? `
                  <div class="swatch-row">
                    ${v.colors.map((col) => `
                      <button
                        type="button"
                        class="color-swatch-btn ${sel.color === col.name ? 'is-active' : ''}"
                        data-var-model="${escapeHtml(resolved.id)}"
                        data-var-field="color"
                        data-var-value="${escapeHtml(col.name)}"
                        title="${escapeHtml(col.name)}"
                        aria-label="${escapeHtml(col.name)}"
                      >
                        <span class="color-swatch-dot" style="--swatch-hex: ${escapeHtml(col.hex)};"></span>
                      </button>
                    `).join('')}
                  </div>
                ` : ''}
              </div>

              <dl class="compare-spec-list">
                ${specRows.map((row) => `
                  <div class="compare-spec-item">
                    <dt>${escapeHtml(row.label)}</dt>
                    <dd>${escapeHtml(pickSpecValue(resolved.id, row.key))}</dd>
                  </div>
                `).join('')}
              </dl>

              <div class="floor-action-bar" style="margin-top: auto;">
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                  <button type="button" class="floor-mini-btn" data-basket-add-model="${escapeHtml(resolved.id)}">
                    <span>+ Basket</span>
                  </button>
                  <button type="button" class="floor-mini-btn" data-edit-model="${escapeHtml(resolved.id)}">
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
      </section>
    `}
  `;
}
