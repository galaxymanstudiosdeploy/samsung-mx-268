import { MX_CATEGORIES } from '../data/catalog.js';
import {
  CONCORD_NC_TAX,
  FLOOR_ACCESSORIES,
  BUNDLE_OFFER_PRESETS,
  getBasketState,
  calculateBasketSummary
} from '../services/basketStore.js';
import { getNavIcon, getDeviceSilhouette, getSamsungWordmark, getBestBuyLogo } from '../components/icons.js';
import { formatMoney } from '../services/bestbuy.js';
import { getStockMeta, formatMonthly } from '../services/floorStore.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAllMxOptionsGrouped() {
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

export function renderBasketView({
  resolveByModelAndSelection,
  cfg,
  renderSubnav,
  basketToast
}) {
  const b = getBasketState();
  const summary = calculateBasketSummary(resolveByModelAndSelection);
  const grouped = getAllMxOptionsGrouped();
  const isConcordDefault = Math.abs(summary.taxRate - CONCORD_NC_TAX.rate) < 0.001;

  return `
    ${renderSubnav()}

    <section class="photo-progress-card" aria-label="Customer Basket Builder Header">
      <div class="photo-progress-top">
        <div>
          <h2 class="section-title" style="margin-bottom: 2px;">Customer Basket Builder · Store #${escapeHtml(cfg.storeId)}</h2>
          <p class="section-sub" style="margin: 0;">
            Build a complete Galaxy solution with automatic weekly Best Buy deals, Ecosystem bundle promos, trade-in credits, and <strong>Concord, NC (${summary.taxRate.toFixed(2)}%)</strong> sales tax.
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <select class="oneui-input" id="basket-quick-add" aria-label="Quick add Samsung Galaxy device to basket" style="height: 40px; min-width: 220px; font-size: 0.8rem;">
            <option value="">+ Add Galaxy Device to Basket...</option>
            ${grouped.map((g) => `
              <optgroup label="${escapeHtml(g.catName)}">
                ${g.models
                  .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.classLabel)})</option>`)
                  .join('')}
              </optgroup>
            `).join('')}
          </select>
          ${summary.lines.length > 0 ? `
            <button type="button" class="secondary-pill-btn" data-basket-clear="true" style="min-height: 40px;">Clear Basket</button>
          ` : ''}
        </div>
      </div>

      ${basketToast ? `<div class="photo-card-msg is-ok">${escapeHtml(basketToast)}</div>` : ''}
    </section>

    <div class="basket-layout">
      <!-- Left Column: Selected Items, Accessories & Bundles/Offers -->
      <div class="basket-left-col">
        <section class="sys-card" aria-label="Selected Basket Items">
          <div class="bby-section-head" style="margin-bottom: 0; flex-wrap: wrap; gap: 10px;">
            <div style="flex: 1 1 220px; min-width: 0;">
              <h3 class="category-card-title" style="font-size: var(--text-lg);">Selected Devices (${summary.itemCount})</h3>
              <p class="category-card-desc">Add from any category, Comparison, or Find Match—or use the picker above.</p>
            </div>
            <input
              class="oneui-input"
              type="text"
              value="${escapeHtml(b.customerLabel || '')}"
              placeholder="Customer name (optional)"
              data-basket-field="customerLabel"
              aria-label="Customer name or quote title"
              style="flex: 0 1 210px; min-width: 175px; height: 38px; font-size: 0.78rem;"
            />
          </div>

          ${summary.lines.length === 0 ? `
            <div class="bby-setup-card" style="text-align: center; align-items: center; padding: 28px 18px;">
              <h4 class="bby-setup-title">Your customer's basket is empty</h4>
              <p class="bby-setup-desc" style="max-width: 44ch;">
                Pick a device from the dropdown above, tap <strong>+ Basket</strong> on any Phone, Tablet, Earbuds, or Watch card, or try a popular Concord Mills starter bundle below:
              </p>
              <div class="bby-btn-row" style="justify-content: center;">
                <button type="button" class="primary-pill-btn" data-basket-starter="galaxy-s26-ultra,galaxy-buds4-pro,galaxy-watch8-classic">
                  S26 Ultra + Buds4 Pro + Watch Classic
                </button>
                <button type="button" class="secondary-pill-btn" data-basket-starter="galaxy-tab-s10-fe,galaxy-buds4">
                  Student Tab S10 FE + Buds4
                </button>
              </div>
            </div>
          ` : `
            <div class="bby-product-list">
              ${summary.lines.map((line) => {
                const stockMeta = line.stockStatus
                  ? getStockMeta(line.stockStatus, cfg.storeId, line.stockQty, line.pickupNote)
                  : null;
                return `
                  <article class="basket-line-card" style="--tier-color: var(${line.colorVar}); --tier-soft: var(${line.softVar});">
                    <div class="bby-product-thumb" style="width: 66px; height: 66px; color: var(${line.colorVar});">
                      ${line.imageUrl
                        ? `<img src="${escapeHtml(line.imageUrl)}" alt="${escapeHtml(line.name)}" loading="lazy" />`
                        : line.silhouette
                          ? getDeviceSilhouette(line.silhouette)
                          : getNavIcon('tag')}
                    </div>

                    <div class="bby-product-info">
                      <div style="display: flex; justify-content: space-between; gap: 8px; align-items: flex-start;">
                        <div style="min-width: 0;">
                          <h4 class="bby-product-name" style="-webkit-line-clamp: 2;">${escapeHtml(line.name)}</h4>
                          <div class="floor-model-variant">${escapeHtml(line.variantLabel)}</div>
                        </div>
                        <button
                          type="button"
                          class="floor-mini-btn"
                          style="min-height: 28px; padding: 0 8px;"
                          data-basket-remove="${escapeHtml(line.uid)}"
                          aria-label="Remove ${escapeHtml(line.name)}"
                        >×</button>
                      </div>

                      <div class="bby-price-row">
                        <span class="bby-sale-price">${formatMoney(line.lineTotal)}</span>
                        ${line.lineSave > 0
                          ? `<span class="bby-reg-price">${formatMoney(line.unitMsrp * line.qty)}</span>
                             <span class="bby-save-badge">Save ${formatMoney(line.lineSave)}</span>`
                          : ''}
                      </div>

                      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 2px;">
                        <span class="finance-24-pill">
                          <strong>${formatMonthly(line.monthly24)}</strong>
                          <span>for 24 mos</span>
                          <span class="finance-apr-tag">0% APR</span>
                        </span>
                        ${line.isCarrierPlan && line.carrierMonthly ? `
                          <span class="carrier-badge is-${escapeHtml(line.carrierCode || 'att')}">
                            ${escapeHtml(line.carrierLabel)} · ${formatMonthly(line.carrierMonthly)} × ${line.carrierTermMonths}m
                          </span>
                        ` : ''}
                      </div>

                      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 2px;">
                        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                          ${line.promoNote ? `<span class="promo-note-pill" style="padding: 2px 8px; font-size: 0.68rem;">${escapeHtml(line.promoNote)}</span>` : ''}
                          ${stockMeta ? `<span class="stock-pill ${stockMeta.badgeClass}">${escapeHtml(stockMeta.label)}</span>` : ''}
                          ${stockMeta && line.stockStatus !== 'unchecked' ? `<span class="pickup-timing-chip">${escapeHtml(stockMeta.pickupLabel)}</span>` : ''}
                        </div>
                        <div class="qty-stepper" aria-label="Quantity for ${escapeHtml(line.name)}">
                          <button type="button" class="qty-btn" data-basket-qty="${escapeHtml(line.uid)}" data-delta="-1" aria-label="Decrease quantity">−</button>
                          <span class="qty-val">${line.qty}</span>
                          <button type="button" class="qty-btn" data-basket-qty="${escapeHtml(line.uid)}" data-delta="1" aria-label="Increase quantity">+</button>
                        </div>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `}
        </section>

        <!-- Quick Floor Attach Accessories -->
        <section class="sys-card" aria-label="Essential Attach Accessories">
          <div>
            <h3 class="category-card-title" style="font-size: var(--text-lg);">Quick MX Attach Add-Ons</h3>
            <p class="category-card-desc">Tap to include chargers, protection, or SmartTag2 in the customer's total solution.</p>
          </div>
          <div class="quick-class-list">
            ${FLOOR_ACCESSORIES.map((acc) => {
              const price = acc.salePrice !== null ? acc.salePrice : acc.msrp;
              return `
                <button type="button" class="quick-class-chip" data-basket-add-acc="${escapeHtml(acc.id)}">
                  <span>+ ${escapeHtml(acc.name)}</span>
                  <span style="color: var(--accent-primary); font-variant-numeric: tabular-nums;">${formatMoney(price)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <!-- Bundles, Carrier Offers & Trade-In -->
        <section class="sys-card" aria-label="Bundles, Promos and Trade-In Credits">
          <div>
            <h3 class="category-card-title" style="font-size: var(--text-lg);">Bundles, Activation &amp; Trade-In Offers</h3>
            <p class="category-card-desc">Toggle eligible Galaxy bundle savings or customize exact floor promo &amp; trade-in values.</p>
          </div>

          <div class="offer-list">
            ${BUNDLE_OFFER_PRESETS.map((preset) => {
              const entry = b.offers[preset.id] || { enabled: false, amount: preset.defaultAmount };
              const eligible = preset.requires(summary.mxCategories);
              return `
                <div class="offer-row ${entry.enabled ? 'is-enabled' : ''}">
                  <label class="offer-check-label">
                    <input
                      type="checkbox"
                      ${entry.enabled ? 'checked' : ''}
                      data-basket-offer-toggle="${escapeHtml(preset.id)}"
                      style="width: 20px; height: 20px; accent-color: var(--accent-primary); flex-shrink: 0;"
                    />
                    <div style="min-width: 0;">
                      <div style="font-size: 0.84rem; font-weight: 700; color: var(--text-primary);">
                        ${escapeHtml(preset.label)}
                        ${eligible ? `<span class="stock-pill in-stock" style="margin-left: 6px; padding: 2px 7px; font-size: 0.66rem;">Eligible</span>` : ''}
                      </div>
                      <div style="font-size: 0.72rem; color: var(--text-secondary);">${escapeHtml(preset.hint)}</div>
                    </div>
                  </label>
                  <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                    <span style="font-size: 0.8rem; font-weight: 700; color: var(--text-secondary);">-$</span>
                    <input
                      class="price-inline-input"
                      type="number"
                      step="1"
                      min="0"
                      value="${escapeHtml(String(entry.amount))}"
                      data-basket-offer-amount="${escapeHtml(preset.id)}"
                      aria-label="${escapeHtml(preset.label)} dollar amount"
                      style="width: 78px; height: 36px; text-align: right;"
                    />
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="modal-divider"></div>

          <div class="field-row-2">
            <div class="field-group">
              <label class="field-label" for="bk-trade-amt">Trade-In Credit ($)</label>
              <input
                id="bk-trade-amt"
                class="oneui-input"
                type="number"
                step="0.01"
                min="0"
                value="${b.tradeInAmount > 0 ? escapeHtml(String(b.tradeInAmount)) : ''}"
                placeholder="e.g. 400"
                data-basket-field="tradeInAmount"
              />
            </div>
            <div class="field-group">
              <label class="field-label" for="bk-trade-label">Traded Device Note</label>
              <input
                id="bk-trade-label"
                class="oneui-input"
                type="text"
                value="${escapeHtml(b.tradeInLabel || '')}"
                placeholder="e.g. Galaxy S23 Ultra"
                data-basket-field="tradeInLabel"
              />
            </div>
          </div>

          <div class="field-row-2">
            <div class="field-group">
              <label class="field-label" for="bk-member-amt">Extra Promo / Member Offer ($)</label>
              <input
                id="bk-member-amt"
                class="oneui-input"
                type="number"
                step="0.01"
                min="0"
                value="${b.memberCredit > 0 ? escapeHtml(String(b.memberCredit)) : ''}"
                placeholder="e.g. 50"
                data-basket-field="memberCredit"
              />
            </div>
            <div class="field-group">
              <label class="field-label" for="bk-tax-rate">Sales Tax Rate (%)</label>
              <input
                id="bk-tax-rate"
                class="oneui-input"
                type="number"
                step="0.05"
                min="0"
                max="15"
                value="${escapeHtml(String(summary.taxRate))}"
                data-basket-field="taxRate"
              />
            </div>
          </div>

          <label class="toggle-row" for="bk-trade-post-tax">
            <div>
              <div style="font-size: 0.82rem; font-weight: 700;">Apply Trade-In Credit After NC Sales Tax</div>
              <div style="font-size: 0.72rem; color: var(--text-secondary);">Matches Concord Mills Best Buy register when trade-in is issued as a Best Buy gift card</div>
            </div>
            <input
              id="bk-trade-post-tax"
              type="checkbox"
              ${b.tradeInPostTax ? 'checked' : ''}
              data-basket-bool="tradeInPostTax"
              style="width: 22px; height: 22px; accent-color: var(--accent-primary);"
            />
          </label>
        </section>
      </div>

      <!-- Right Column: Customer-Facing Grand Total & Savings Receipt -->
      <aside class="basket-summary-col" aria-label="Customer Grand Total and Savings Summary">
        <div class="basket-receipt-card">
          <div class="receipt-brand-header">
            ${getSamsungWordmark({ height: 13 })}
            ${getBestBuyLogo({ height: 17 })}
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <span class="topbar-eyebrow">Official Estimate · Best Buy #${escapeHtml(cfg.storeId)}</span>
            <span class="stock-pill in-stock">${summary.itemCount} ${summary.itemCount === 1 ? 'Item' : 'Items'}</span>
          </div>

          ${summary.totalSavings > 0 ? `
            <div class="savings-celebration-box">
              <div class="savings-cel-label">Total Customer Savings</div>
              <div class="savings-cel-amount">${formatMoney(summary.totalSavings)}</div>
              <div class="savings-cel-sub">${summary.effectiveSavingsPct}% off regular retail pricing</div>
            </div>
          ` : `
            <div class="savings-celebration-box is-neutral">
              <div class="savings-cel-label">Customer Savings Summary</div>
              <div class="savings-cel-amount">$0</div>
              <div class="savings-cel-sub">Add on-sale items, bundles, or trade-in credits to stack savings</div>
            </div>
          `}

          <div class="receipt-ledger">
            <div class="receipt-row">
              <span>Regular Retail (MSRP)</span>
              <span class="receipt-num">${formatMoney(summary.retailSubtotal)}</span>
            </div>

            ${summary.weeklySaleSavings > 0 ? `
              <div class="receipt-row is-saving">
                <span>Best Buy Weekly Sale Savings</span>
                <span class="receipt-num">−${formatMoney(summary.weeklySaleSavings)}</span>
              </div>
            ` : ''}

            ${summary.activeOffers.map((off) => `
              <div class="receipt-row is-saving">
                <span>${escapeHtml(off.label)}</span>
                <span class="receipt-num">−${formatMoney(off.amount)}</span>
              </div>
            `).join('')}

            ${summary.memberCredit > 0 ? `
              <div class="receipt-row is-saving">
                <span>${escapeHtml(b.memberCreditLabel || 'Extra Promo Offer')}</span>
                <span class="receipt-num">−${formatMoney(summary.memberCredit)}</span>
              </div>
            ` : ''}

            ${summary.tradeInAmount > 0 && !summary.tradeInPostTax ? `
              <div class="receipt-row is-saving">
                <span>Trade-In Credit${b.tradeInLabel ? ` (${escapeHtml(b.tradeInLabel)})` : ''}</span>
                <span class="receipt-num">−${formatMoney(summary.tradeInAmount)}</span>
              </div>
            ` : ''}

            <div class="receipt-divider"></div>

            <div class="receipt-row">
              <span>Taxable Subtotal</span>
              <span class="receipt-num">${formatMoney(summary.taxableSubtotal)}</span>
            </div>

            <div class="receipt-row">
              <span>
                ${isConcordDefault ? 'Concord, NC Sales Tax' : 'Sales Tax'} (${summary.taxRate.toFixed(2)}%)
                ${isConcordDefault ? `<small style="display: block; font-size: 0.68rem; color: var(--text-tertiary);">NC 4.75% + Cabarrus County 2.25%</small>` : ''}
              </span>
              <span class="receipt-num">+${formatMoney(summary.taxAmount)}</span>
            </div>

            ${summary.tradeInAmount > 0 && summary.tradeInPostTax ? `
              <div class="receipt-row is-saving">
                <span>Trade-In Credit${b.tradeInLabel ? ` (${escapeHtml(b.tradeInLabel)})` : ''}</span>
                <span class="receipt-num">−${formatMoney(summary.tradeInAmount)}</span>
              </div>
            ` : ''}
          </div>

          <div class="receipt-grand-box">
            <div class="receipt-grand-label">Estimated Out-the-Door Total</div>
            <div class="receipt-grand-total">${formatMoney(summary.grandTotal)}</div>
            ${summary.grandTotal > 0 ? `
              <div class="receipt-finance-row">
                <span>24-mo 0% APR: <strong>${formatMonthly(summary.monthly24)}</strong></span>
                <span>·</span>
                <span>36-mo carrier est: <strong>${formatMonthly(summary.monthly36)}</strong></span>
              </div>
            ` : ''}
          </div>

          <div class="bby-btn-row" style="flex-direction: column; align-items: stretch;">
            <button type="button" class="primary-pill-btn" data-basket-copy-quote="true" ${summary.lines.length === 0 ? 'disabled' : ''}>
              <span>Copy Customer Quote Summary</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  `;
}
