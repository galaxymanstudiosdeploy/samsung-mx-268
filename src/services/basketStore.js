/**
 * Customer Basket Builder Store — Best Buy Store #268 (Concord Mills, NC)
 * Concord, NC (ZIP 28027 / Cabarrus County) Sales Tax: 7.00% (NC 4.75% + Cabarrus 2.25%)
 */

const BASKET_STORAGE_KEY = 'mx-studio-customer-basket-v1';

export const CONCORD_NC_TAX = {
  rate: 7.0,
  stateRate: 4.75,
  countyRate: 2.25,
  label: 'Concord, NC (Cabarrus County)'
};

export const FLOOR_ACCESSORIES = [
  {
    id: 'acc-45w-charger',
    name: 'Samsung 45W Super Fast Wall Charger',
    category: 'accessory',
    variantLabel: 'USB-C · Cable Included',
    msrp: 49.99,
    salePrice: null,
    promoNote: 'Essential Fast-Charge Attach'
  },
  {
    id: 'acc-case',
    name: 'Samsung Protective Case',
    category: 'accessory',
    variantLabel: 'Official Galaxy Case',
    msrp: 49.99,
    salePrice: 39.99,
    promoNote: 'Floor Attach Special'
  },
  {
    id: 'acc-screen-protector',
    name: 'Anti-Reflective / Tempered Glass Protector',
    category: 'accessory',
    variantLabel: 'Installed on Floor',
    msrp: 34.99,
    salePrice: 29.99,
    promoNote: 'Day-1 Protection'
  },
  {
    id: 'acc-smarttag2',
    name: 'Samsung Galaxy SmartTag2',
    category: 'accessory',
    variantLabel: 'Keys / Bag Tracker · IP67',
    msrp: 29.99,
    salePrice: 24.99,
    promoNote: 'Ecosystem Add-On'
  },
  {
    id: 'acc-care-plus',
    name: 'Samsung Care+ / Protection Plan',
    category: 'accessory',
    variantLabel: 'Accidental Damage Coverage',
    msrp: 149.0,
    salePrice: null,
    promoNote: 'Peace of Mind'
  }
];

export const BUNDLE_OFFER_PRESETS = [
  {
    id: 'bundle-buds',
    label: 'Galaxy Buds Bundle Savings',
    defaultAmount: 30,
    requires: (cats) => (cats.has('phones') || cats.has('tablets') || cats.has('galaxybooks')) && cats.has('earbuds'),
    hint: 'Phone, Tab, or Galaxy Book + Galaxy Buds'
  },
  {
    id: 'bundle-watch',
    label: 'Galaxy Watch / Ring Bundle Savings',
    defaultAmount: 50,
    requires: (cats) => (cats.has('phones') || cats.has('tablets') || cats.has('galaxybooks')) && (cats.has('smartwatches') || cats.has('ring')),
    hint: 'Phone, Tab, or Book + Watch or Ring'
  },
  {
    id: 'bundle-ecosystem-3',
    label: '3-Piece Galaxy Ecosystem Bonus',
    defaultAmount: 75,
    requires: (cats) => cats.size >= 3,
    hint: '3+ Galaxy categories in basket'
  },
  {
    id: 'offer-carrier',
    label: 'Instant Carrier Activation Credit',
    defaultAmount: 100,
    requires: (cats) => cats.has('phones'),
    hint: 'Verizon / AT&T / T-Mobile activation'
  }
];

function defaultBasketState() {
  return {
    customerLabel: '',
    items: [], // [{ uid, kind: 'mx'|'accessory', modelId, categoryId, classId, selection, accId, qty }]
    offers: {
      'bundle-buds': { enabled: false, amount: 30 },
      'bundle-watch': { enabled: false, amount: 50 },
      'bundle-ecosystem-3': { enabled: false, amount: 75 },
      'offer-carrier': { enabled: false, amount: 100 }
    },
    tradeInAmount: 0,
    tradeInLabel: '',
    tradeInPostTax: true, // NC retail standard: trade-in gift card applies after sales tax
    memberCredit: 0,
    memberCreditLabel: 'My Best Buy / Extra Offer',
    taxRate: CONCORD_NC_TAX.rate
  };
}

let basketState = loadBasketState();

function loadBasketState() {
  try {
    const raw = localStorage.getItem(BASKET_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const base = defaultBasketState();
        return {
          ...base,
          ...parsed,
          offers: { ...base.offers, ...(parsed.offers || {}) },
          items: Array.isArray(parsed.items) ? parsed.items : []
        };
      }
    }
  } catch {}
  return defaultBasketState();
}

function saveBasketState() {
  try {
    localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basketState));
  } catch {}
}

export function getBasketState() {
  return basketState;
}

export function getBasketItemCount() {
  return basketState.items.reduce((sum, it) => sum + (it.qty || 1), 0);
}

export function isVariantInBasket(variantKey) {
  return basketState.items.some((it) => it.uid === variantKey);
}

export function addMxItemToBasket({ category, cls, resolved }) {
  const uid = resolved.variantKey;
  const existing = basketState.items.find((it) => it.uid === uid);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    basketState.items.push({
      uid,
      kind: 'mx',
      modelId: resolved.id,
      categoryId: category.id,
      classId: cls.id,
      selection: { ...resolved.selection },
      qty: 1
    });
  }
  autoEnableEligibleBundles();
  saveBasketState();
  return basketState;
}

export function addAccessoryToBasket(accId) {
  const acc = FLOOR_ACCESSORIES.find((a) => a.id === accId);
  if (!acc) return basketState;
  const uid = `acc::${acc.id}`;
  const existing = basketState.items.find((it) => it.uid === uid);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    basketState.items.push({
      uid,
      kind: 'accessory',
      accId: acc.id,
      categoryId: 'accessory',
      qty: 1
    });
  }
  saveBasketState();
  return basketState;
}

export function updateBasketItemQty(uid, delta) {
  const idx = basketState.items.findIndex((it) => it.uid === uid);
  if (idx === -1) return basketState;
  const nextQty = (basketState.items[idx].qty || 1) + delta;
  if (nextQty <= 0) {
    basketState.items.splice(idx, 1);
  } else {
    basketState.items[idx].qty = nextQty;
  }
  saveBasketState();
  return basketState;
}

export function removeBasketItem(uid) {
  basketState.items = basketState.items.filter((it) => it.uid !== uid);
  saveBasketState();
  return basketState;
}

export function clearBasket() {
  basketState = defaultBasketState();
  saveBasketState();
  return basketState;
}

export function updateBasketOffer(offerId, { enabled, amount }) {
  const prev = basketState.offers[offerId] || { enabled: false, amount: 0 };
  basketState.offers[offerId] = {
    enabled: enabled !== undefined ? Boolean(enabled) : prev.enabled,
    amount:
      amount !== undefined
        ? Math.max(0, Number(amount) || 0)
        : prev.amount
  };
  saveBasketState();
  return basketState;
}

export function updateBasketField(patch) {
  basketState = { ...basketState, ...patch };
  if (basketState.taxRate !== undefined) {
    const r = Number(basketState.taxRate);
    basketState.taxRate = Number.isNaN(r) || r < 0 ? CONCORD_NC_TAX.rate : +r.toFixed(3);
  }
  if (basketState.tradeInAmount !== undefined) {
    basketState.tradeInAmount = Math.max(0, Number(basketState.tradeInAmount) || 0);
  }
  if (basketState.memberCredit !== undefined) {
    basketState.memberCredit = Math.max(0, Number(basketState.memberCredit) || 0);
  }
  saveBasketState();
  return basketState;
}

function getMxCategoriesInBasket() {
  const set = new Set();
  for (const it of basketState.items) {
    if (it.kind === 'mx' && it.categoryId) set.add(it.categoryId);
  }
  return set;
}

function autoEnableEligibleBundles() {
  const cats = getMxCategoriesInBasket();
  // Auto-suggest Buds/Watch/Ring bundle once qualifying categories enter the basket
  if ((cats.has('phones') || cats.has('tablets') || cats.has('galaxybooks')) && cats.has('earbuds')) {
    if (!basketState.offers['bundle-buds']?.userTouched) {
      basketState.offers['bundle-buds'] = {
        ...basketState.offers['bundle-buds'],
        enabled: true
      };
    }
  }
  if ((cats.has('phones') || cats.has('tablets') || cats.has('galaxybooks')) && (cats.has('smartwatches') || cats.has('ring'))) {
    if (!basketState.offers['bundle-watch']?.userTouched) {
      basketState.offers['bundle-watch'] = {
        ...basketState.offers['bundle-watch'],
        enabled: true
      };
    }
  }
}

export function toggleBasketOfferManually(offerId) {
  const prev = basketState.offers[offerId] || { enabled: false, amount: 0 };
  basketState.offers[offerId] = {
    ...prev,
    enabled: !prev.enabled,
    userTouched: true
  };
  saveBasketState();
  return basketState;
}

/**
 * Resolve every line item against live catalog/floor pricing and compute
 * full Concord, NC (7.00%) tax & savings breakdown.
 */
export function calculateBasketSummary(resolveByModelAndSelection) {
  const resolvedLines = [];
  const mxCats = new Set();

  let retailSubtotal = 0;
  let saleSubtotal = 0;
  let weeklySaleSavings = 0;

  for (const raw of basketState.items) {
    const qty = Math.max(1, raw.qty || 1);

    if (raw.kind === 'mx') {
      const target = resolveByModelAndSelection(raw.modelId, raw.selection);
      if (!target) continue;
      const { category, cls, resolved } = target;
      mxCats.add(category.id);

      const unitMsrp = resolved.msrp || resolved.activePrice || 0;
      const unitSale = resolved.activePrice || unitMsrp;
      const unitSave = Math.max(0, +(unitMsrp - unitSale).toFixed(2));

      retailSubtotal += unitMsrp * qty;
      saleSubtotal += unitSale * qty;
      weeklySaleSavings += unitSave * qty;

      resolvedLines.push({
        uid: raw.uid,
        kind: 'mx',
        qty,
        name: resolved.name,
        categoryName: category.name,
        classLabel: cls.shortLabel,
        variantLabel: resolved.variantLabel,
        silhouette: cls.silhouette,
        colorVar: cls.colorVar,
        softVar: cls.softVar,
        imageUrl: resolved.imageUrl,
        unitMsrp,
        unitSale,
        unitSave,
        lineTotal: +(unitSale * qty).toFixed(2),
        lineSave: +(unitSave * qty).toFixed(2),
        monthly24: +((unitSale * qty) / 24).toFixed(2),
        isCarrierPlan: Boolean(resolved.isCarrierPlan),
        carrierLabel: resolved.selection?.carrier || null,
        carrierCode: resolved.carrierMeta?.code || null,
        carrierTermMonths: resolved.carrierTermMonths || 36,
        carrierMonthly: resolved.isCarrierPlan ? +((unitSale * qty) / (resolved.carrierTermMonths || 36)).toFixed(2) : null,
        carrierMaxTradeIn: resolved.carrierMaxTradeIn || 0,
        promoNote: resolved.promoNote,
        sku: resolved.sku,
        stockStatus: resolved.stockStatus,
        stockQty: resolved.stockQty,
        pickupNote: resolved.pickupNote,
        modelId: resolved.id,
        categoryId: category.id,
        classId: cls.id
      });
    } else if (raw.kind === 'accessory') {
      const acc = FLOOR_ACCESSORIES.find((a) => a.id === raw.accId);
      if (!acc) continue;
      const unitMsrp = acc.msrp;
      const unitSale = acc.salePrice !== null ? acc.salePrice : acc.msrp;
      const unitSave = Math.max(0, +(unitMsrp - unitSale).toFixed(2));

      retailSubtotal += unitMsrp * qty;
      saleSubtotal += unitSale * qty;
      weeklySaleSavings += unitSave * qty;

      resolvedLines.push({
        uid: raw.uid,
        kind: 'accessory',
        qty,
        name: acc.name,
        categoryName: 'Accessory',
        classLabel: 'Attach',
        variantLabel: acc.variantLabel,
        silhouette: null,
        colorVar: '--accent-primary',
        softVar: '--accent-primary-soft',
        imageUrl: '',
        unitMsrp,
        unitSale,
        unitSave,
        lineTotal: +(unitSale * qty).toFixed(2),
        lineSave: +(unitSave * qty).toFixed(2),
        monthly24: +((unitSale * qty) / 24).toFixed(2),
        isCarrierPlan: false,
        carrierLabel: null,
        carrierCode: null,
        carrierTermMonths: null,
        carrierMonthly: null,
        carrierMaxTradeIn: 0,
        promoNote: acc.promoNote,
        sku: '',
        stockStatus: null,
        stockQty: null,
        pickupNote: ''
      });
    }
  }

  // Evaluate active bundle & carrier offers
  let bundleAndOfferSavings = 0;
  const activeOffers = [];
  for (const preset of BUNDLE_OFFER_PRESETS) {
    const entry = basketState.offers[preset.id] || { enabled: false, amount: preset.defaultAmount };
    const eligible = preset.requires(mxCats);
    if (entry.enabled && entry.amount > 0 && resolvedLines.length > 0) {
      bundleAndOfferSavings += entry.amount;
      activeOffers.push({
        id: preset.id,
        label: preset.label,
        amount: entry.amount,
        eligible
      });
    }
  }

  const memberCredit = resolvedLines.length > 0 ? Math.max(0, Number(basketState.memberCredit) || 0) : 0;
  const tradeInAmount = resolvedLines.length > 0 ? Math.max(0, Number(basketState.tradeInAmount) || 0) : 0;

  // Instant discounts (weekly sales + bundle offers + member instant promo) reduce taxable subtotal
  const preTaxExtraDiscounts = bundleAndOfferSavings + memberCredit + (basketState.tradeInPostTax ? 0 : tradeInAmount);
  const taxableSubtotal = Math.max(0, +(saleSubtotal - preTaxExtraDiscounts).toFixed(2));

  const taxRate = typeof basketState.taxRate === 'number' ? basketState.taxRate : CONCORD_NC_TAX.rate;
  const taxAmount = +(taxableSubtotal * (taxRate / 100)).toFixed(2);
  const totalBeforePostTaxTrade = +(taxableSubtotal + taxAmount).toFixed(2);

  const postTaxTradeApplied = basketState.tradeInPostTax
    ? Math.min(totalBeforePostTaxTrade, tradeInAmount)
    : 0;
  const grandTotal = Math.max(0, +(totalBeforePostTaxTrade - postTaxTradeApplied).toFixed(2));

  const totalSavings = +(
    weeklySaleSavings +
    bundleAndOfferSavings +
    memberCredit +
    tradeInAmount
  ).toFixed(2);

  const effectiveSavingsPct =
    retailSubtotal > 0 ? Math.min(100, Math.round((totalSavings / retailSubtotal) * 100)) : 0;

  return {
    lines: resolvedLines,
    itemCount: resolvedLines.reduce((s, l) => s + l.qty, 0),
    mxCategories: mxCats,
    retailSubtotal: +retailSubtotal.toFixed(2),
    saleSubtotal: +saleSubtotal.toFixed(2),
    weeklySaleSavings: +weeklySaleSavings.toFixed(2),
    bundleAndOfferSavings: +bundleAndOfferSavings.toFixed(2),
    activeOffers,
    memberCredit: +memberCredit.toFixed(2),
    tradeInAmount: +tradeInAmount.toFixed(2),
    tradeInPostTax: Boolean(basketState.tradeInPostTax),
    taxableSubtotal,
    taxRate,
    taxAmount,
    grandTotal,
    totalSavings,
    effectiveSavingsPct,
    monthly24: +(grandTotal / 24).toFixed(2),
    monthly36: +(grandTotal / 36).toFixed(2)
  };
}

export function buildBasketTextQuote(summary, storeId = '268') {
  const b = basketState;
  const lines = [
    `Samsung MX Quote — Best Buy Store #${storeId} (Concord Mills, NC)`,
    b.customerLabel ? `Prepared for: ${b.customerLabel}` : null,
    '----------------------------------------',
    ...summary.lines.map(
      (l) =>
        `${l.qty}x ${l.name} (${l.variantLabel}) — $${l.lineTotal.toFixed(2)}${
          l.lineSave > 0 ? ` [Save $${l.lineSave.toFixed(2)}]` : ''
        }`
    ),
    '----------------------------------------',
    `Regular Retail (MSRP): $${summary.retailSubtotal.toFixed(2)}`,
    summary.weeklySaleSavings > 0 ? `Best Buy Weekly Sale Savings: -$${summary.weeklySaleSavings.toFixed(2)}` : null,
    ...summary.activeOffers.map((o) => `${o.label}: -$${o.amount.toFixed(2)}`),
    summary.memberCredit > 0 ? `${b.memberCreditLabel || 'Extra Promo Offer'}: -$${summary.memberCredit.toFixed(2)}` : null,
    `Taxable Subtotal: $${summary.taxableSubtotal.toFixed(2)}`,
    `Concord, NC Sales Tax (${summary.taxRate.toFixed(2)}%): +$${summary.taxAmount.toFixed(2)}`,
    summary.tradeInAmount > 0
      ? `Trade-In Credit${b.tradeInLabel ? ` (${b.tradeInLabel})` : ''}: -$${summary.tradeInAmount.toFixed(2)}`
      : null,
    `ESTIMATED OUT-THE-DOOR TOTAL: $${summary.grandTotal.toFixed(2)}`,
    summary.grandTotal > 0
      ? `24-Month 0% APR Est: $${summary.monthly24.toFixed(2)}/mo`
      : null,
    summary.totalSavings > 0
      ? `TOTAL CUSTOMER SAVINGS: $${summary.totalSavings.toFixed(2)} (${summary.effectiveSavingsPct}% off retail)`
      : null
  ].filter(Boolean);

  return lines.join('\n');
}
