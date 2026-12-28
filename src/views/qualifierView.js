import { MX_CATEGORIES } from '../data/catalog.js';
import { QUALIFIER_STEPS } from '../data/sellingData.js';
import { getNavIcon, getDeviceSilhouette } from '../components/icons.js';
import { formatMoney } from '../services/bestbuy.js';
import { getStockMeta, getBestBuyVariantUrl, formatMonthly } from '../services/floorStore.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderRecCard(badgeText, badgeStyle, target, cfg) {
  if (!target) return '';
  const { category, cls, resolved } = target;
  const stockMeta = getStockMeta(resolved.stockStatus, cfg.storeId, resolved.stockQty, resolved.pickupNote);
  const bbyUrl = getBestBuyVariantUrl(resolved);

  return `
    <article
      class="qualifier-rec-card"
      style="--tier-color: var(${cls.colorVar}); --tier-soft: var(${cls.softVar});"
    >
      <div class="tier-card-top">
        <span class="tier-badge" style="${badgeStyle}">${escapeHtml(badgeText)}</span>
        <span class="tier-rank">${escapeHtml(cls.shortLabel)}</span>
      </div>

      <div class="floor-model-top">
        <div class="compare-photo-stage ${resolved.imageUrl ? 'has-photo' : ''}" style="width: 96px; height: 96px; flex-shrink: 0; padding: 8px;">
          ${resolved.imageUrl
            ? `<img src="${escapeHtml(resolved.imageUrl)}" alt="${escapeHtml(resolved.name)}" style="max-height: 78px;" loading="lazy" />`
            : getDeviceSilhouette(cls.silhouette)}
        </div>
        <div class="bby-product-info">
          <h4 style="margin: 0; font-size: var(--text-lg); font-weight: 800;">${escapeHtml(resolved.name)}</h4>
          <div class="floor-model-variant">${escapeHtml(resolved.variantLabel)}</div>
          <div class="bby-price-row" style="margin-top: 2px;">
            <span class="bby-sale-price" style="font-size: 1.15rem;">${formatMoney(resolved.activePrice)}</span>
            ${resolved.onSale && resolved.msrp
              ? `<span class="bby-reg-price">${formatMoney(resolved.msrp)}</span>
                 <span class="bby-save-badge">Save ${formatMoney(resolved.savings)}</span>`
              : `<span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">MSRP</span>`}
          </div>
          <div class="finance-24-pill" style="margin-top: 2px;">
            <strong>${formatMonthly(resolved.monthly24)}</strong>
            <span>for 24 mos</span>
            <span class="finance-apr-tag">0% APR</span>
          </div>
          ${resolved.isCarrierPlan && resolved.carrierMeta ? `
            <div class="carrier-promo-card is-${escapeHtml(resolved.carrierMeta.code)}" style="margin-top: 4px;">
              <div class="carrier-promo-top">
                <span class="carrier-badge is-${escapeHtml(resolved.carrierMeta.code)}">${escapeHtml(resolved.carrierMeta.label)} ${resolved.carrierTermMonths}-Mo</span>
                <span class="carrier-monthly-val">${formatMonthly(resolved.carrierMonthly)}</span>
              </div>
              <div class="carrier-plan-note">${escapeHtml(resolved.carrierMeta.promoSummary)}</div>
            </div>
          ` : ''}
          <div class="stock-inventory-row" style="margin-top: 2px;">
            <span class="stock-pill ${stockMeta.badgeClass}">${escapeHtml(stockMeta.label)}</span>
            <span class="pickup-timing-chip">${escapeHtml(stockMeta.pickupLabel)}</span>
          </div>
          ${resolved.promoNote && (!resolved.isCarrierPlan || resolved.promoNote !== resolved.carrierMeta?.promoSummary) ? `<div class="promo-note-pill">${getNavIcon('tag')}<span>${escapeHtml(resolved.promoNote)}</span></div>` : ''}
        </div>
      </div>

      ${Array.isArray(resolved.specs) && resolved.specs.length ? `
        <div class="floor-spec-row">
          ${resolved.specs.map((sp) => `<span class="floor-spec-chip">${escapeHtml(sp)}</span>`).join('')}
        </div>
      ` : ''}

      <div class="floor-action-bar" style="margin-top: auto;">
        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
          <button type="button" class="floor-mini-btn" data-basket-add-model="${escapeHtml(resolved.id)}">
            <span>+ Basket</span>
          </button>
          <button type="button" class="stock-cycle-btn ${stockMeta.badgeClass}" data-cycle-model="${escapeHtml(resolved.id)}">
            ${resolved.stockStatus === 'in_stock' ? getNavIcon('check') : ''}
            <span>${escapeHtml(stockMeta.label)}</span>
          </button>
          <button
            type="button"
            class="floor-mini-btn"
            data-jump-category="${escapeHtml(category.id)}"
            data-jump-class="${escapeHtml(cls.id)}"
          >
            Open in Lineup
          </button>
        </div>
        <a class="floor-mini-btn" href="${escapeHtml(bbyUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-primary);">
          <span>BestBuy.com</span>
          ${getNavIcon('external')}
        </a>
      </div>
    </article>
  `;
}

export function renderQualifierView({
  qualifierCategory,
  qualifierOptionId,
  getResolvedModel,
  cfg,
  renderSubnav
}) {
  const activeCat = qualifierCategory || 'phones';
  const flow = QUALIFIER_STEPS[activeCat] || QUALIFIER_STEPS.phones;
  const selectedOpt =
    flow.options.find((o) => o.id === qualifierOptionId) || flow.options[0];

  const primaryTarget = getResolvedModel(selectedOpt.primary);
  const stepUpTarget = getResolvedModel(selectedOpt.stepUp);
  const budgetTarget = selectedOpt.budgetAlt ? getResolvedModel(selectedOpt.budgetAlt) : null;
  const ecosystemTargets = (selectedOpt.ecosystem || [])
    .map((id) => getResolvedModel(id))
    .filter(Boolean);

  const compareTopIds = [selectedOpt.primary, selectedOpt.stepUp, selectedOpt.budgetAlt]
    .filter(Boolean)
    .slice(0, 3);

  return `
    ${renderSubnav()}

    <section class="photo-progress-card" aria-label="Find Your Galaxy Header">
      <div class="photo-progress-top">
        <div>
          <h2 class="section-title" style="margin-bottom: 2px;">Find Your Galaxy — Customer Needs Qualifier</h2>
          <p class="section-sub" style="margin: 0;">
            Walk through two quick questions with your customer to surface the #1 Best Match, Step-Up story, current Best Buy deals, and Galaxy Ecosystem attach ideas.
          </p>
        </div>
      </div>

      <div class="qualifier-step-label">1. What is the customer shopping for?</div>
      <div class="qualifier-cat-grid" role="tablist" aria-label="Select device category">
        ${MX_CATEGORIES.map((cat) => `
          <button
            type="button"
            role="tab"
            aria-selected="${activeCat === cat.id}"
            class="qualifier-cat-btn ${activeCat === cat.id ? 'is-active' : ''}"
            data-qual-cat="${cat.id}"
          >
            ${getNavIcon(cat.icon)}
            <span>${escapeHtml(cat.name)}</span>
          </button>
        `).join('')}
      </div>

      <div class="qualifier-step-label" style="margin-top: 4px;">2. ${escapeHtml(flow.question)}</div>
      <div class="qualifier-opt-grid">
        ${flow.options.map((opt) => `
          <button
            type="button"
            class="qualifier-opt-card ${selectedOpt.id === opt.id ? 'is-active' : ''}"
            data-qual-opt="${escapeHtml(opt.id)}"
            aria-pressed="${selectedOpt.id === opt.id}"
          >
            <span class="qualifier-opt-title">${escapeHtml(opt.title)}</span>
            <span class="qualifier-opt-desc">${escapeHtml(opt.desc)}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="qualifier-pitch-banner" aria-label="Consultant Pitch">
      <div>
        <div class="topbar-eyebrow" style="margin-bottom: 4px;">SEC Floor Talking Point</div>
        <p style="margin: 0; font-size: var(--text-sm); color: var(--text-primary); font-weight: 600;">
          ${escapeHtml(selectedOpt.pitch)}
        </p>
      </div>
      <button
        type="button"
        class="primary-pill-btn"
        data-compare-preset="${escapeHtml(compareTopIds.join(','))}"
        style="flex-shrink: 0;"
      >
        <span>Compare Top Picks Side-by-Side</span>
        ${getNavIcon('chevronRight')}
      </button>
    </section>

    <section class="qualifier-rec-grid" aria-label="Recommended Galaxy Devices">
      ${renderRecCard('#1 Best Match', 'background: var(--accent-primary); color: #FFFFFF;', primaryTarget, cfg)}
      ${renderRecCard('Smart Step-Up / Alternative', '', stepUpTarget, cfg)}
      ${budgetTarget ? renderRecCard('Budget Entry Option', '', budgetTarget, cfg) : ''}
    </section>

    ${ecosystemTargets.length > 0 ? `
      <section class="sys-card" style="margin-top: var(--space-5);" aria-label="Galaxy Ecosystem Attach">
        <div>
          <h3 class="category-card-title">Complete the Galaxy Ecosystem (Attach Ideas)</h3>
          <p class="category-card-desc">Natural bundle suggestions with Auto Switch, Quick Share, and Samsung Health sync.</p>
        </div>
        <div class="ecosystem-strip">
          ${ecosystemTargets.map(({ category, cls, resolved }) => {
            const ecoStock = getStockMeta(resolved.stockStatus, cfg.storeId, resolved.stockQty, resolved.pickupNote);
            return `
            <button
              type="button"
              class="ecosystem-chip-card"
              data-jump-category="${escapeHtml(category.id)}"
              data-jump-class="${escapeHtml(cls.id)}"
            >
              <div class="bby-product-thumb" style="width: 54px; height: 54px;">
                ${resolved.imageUrl
                  ? `<img src="${escapeHtml(resolved.imageUrl)}" alt="${escapeHtml(resolved.name)}" loading="lazy" />`
                  : getDeviceSilhouette(cls.silhouette)}
              </div>
              <div style="text-align: left; min-width: 0;">
                <div style="font-size: 0.84rem; font-weight: 800; color: var(--text-primary);">${escapeHtml(resolved.name)}</div>
                <div style="font-size: 0.74rem; color: var(--text-secondary);">
                  ${formatMoney(resolved.activePrice)}${resolved.onSale ? ` · Save ${formatMoney(resolved.savings)}` : ''}
                </div>
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 2px;">
                  <span style="font-size: 0.68rem; font-weight: 700; color: var(--accent-primary); font-variant-numeric: tabular-nums;">
                    ${formatMonthly(resolved.monthly24)} · 24 mo 0%
                  </span>
                  <span class="stock-pill ${ecoStock.badgeClass}" style="padding: 1px 6px; font-size: 0.64rem;">${escapeHtml(ecoStock.label)}</span>
                </div>
              </div>
            </button>
          `;
          }).join('')}
        </div>
      </section>
    ` : ''}
  `;
}
