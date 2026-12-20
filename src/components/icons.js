/**
 * Crisp Samsung x Best Buy Brand Lockups, Navigation Icons & Device Silhouettes
 * Zero external image dependencies — sharp at any Galaxy Tab S DPI or orientation.
 */

export function getSamsungWordmark({ height = 18 } = {}) {
  return `<svg class="brand-svg-samsung" height="${height}" viewBox="0 0 212 34" fill="none" role="img" aria-label="Samsung">
    <text x="0" y="26" fill="currentColor" font-family="'Inter', 'Segoe UI', 'Arial Black', sans-serif" font-weight="900" font-size="27" letter-spacing="3.8">SAMSUNG</text>
  </svg>`;
}

export function getBestBuyLogo({ height = 22 } = {}) {
  return `<svg class="brand-svg-bestbuy" height="${height}" viewBox="0 0 148 36" fill="none" role="img" aria-label="Best Buy">
    <text x="0" y="25" fill="currentColor" font-family="'Inter', 'Segoe UI', 'Arial Black', sans-serif" font-weight="900" font-size="20" letter-spacing="0.8">BEST BUY</text>
    <g transform="translate(106, 4) rotate(-8 18 14)">
      <path d="M2 7L12 1H36V25H12L2 19V7Z" fill="#FFF200" stroke="#0A1220" stroke-width="1.4"/>
      <circle cx="9.5" cy="13" r="2.2" fill="#0A1220"/>
      <rect x="16" y="9" width="14" height="2.6" fill="#0A1220"/>
      <rect x="16" y="14.2" width="10" height="2.6" fill="#0A1220"/>
    </g>
  </svg>`;
}

export function getNavIcon(name) {
  const icons = {
    hub: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/>
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/>
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/>
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2"/>
    </svg>`,
    phone: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="3"/>
      <line x1="10.5" y1="18.2" x2="13.5" y2="18.2"/>
    </svg>`,
    tablet: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="15" rx="2.8"/>
      <circle cx="18.5" cy="12" r="0.8" fill="currentColor" stroke="none"/>
    </svg>`,
    earbuds: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7.5 6.5a3.5 3.5 0 1 0 3 3.46V16a1.5 1.5 0 0 1-3 0v-2.5"/>
      <path d="M16.5 6.5a3.5 3.5 0 1 1-3 3.46V16a1.5 1.5 0 0 0 3 0v-2.5"/>
    </svg>`,
    watch: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="6"/>
      <path d="M9.5 6.5 10 3h4l.5 3.5"/>
      <path d="M9.5 17.5 10 21h4l.5-3.5"/>
      <path d="M12 9.5V12l1.8 1.2"/>
    </svg>`,
    system: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 3a9 9 0 0 0 0 18"/>
      <circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none"/>
      <circle cx="15" cy="10" r="1.2" fill="currentColor" stroke="none"/>
      <circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/>
    </svg>`,
    sun: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
    </svg>`,
    moon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>`,
    chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6"/>
    </svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12"/>
    </svg>`,
    store: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 9l1.5-5h15L21 9"/>
      <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>
      <path d="M5 12v8h14v-8"/>
      <path d="M10 20v-5h4v5"/>
    </svg>`,
    refresh: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-2.64-6.36"/>
      <path d="M21 3v6h-6"/>
    </svg>`,
    external: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M15 3h6v6"/>
      <path d="M10 14 21 3"/>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    </svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 17v5"/>
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1Z"/>
    </svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5"/>
    </svg>`,
    edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 20h9"/>
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
    </svg>`,
    photo: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3"/>
      <circle cx="9" cy="10" r="1.6"/>
      <path d="m21 15-4.5-4.5L7 20"/>
    </svg>`,
    tag: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l6.59-6.59a1 1 0 0 0 0-1.41Z"/>
      <circle cx="7" cy="7" r="1.4" fill="currentColor" stroke="none"/>
    </svg>`,
    price: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2v20"/>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>`,
    compare: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="7.5" height="16" rx="2"/>
      <rect x="13.5" y="4" width="7.5" height="16" rx="2"/>
    </svg>`,
    spark: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"/>
    </svg>`,
    basket: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 8h12l-1 12H7L6 8Z"/>
      <path d="M9 8V6a3 3 0 0 1 6 0v2"/>
    </svg>`,
    laptop: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="4.5" width="16" height="11.5" rx="2"/>
      <path d="M2 18.5h20"/>
    </svg>`,
    ring: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5"/>
      <circle cx="12" cy="12" r="4.2" stroke-opacity="0.55"/>
    </svg>`
  };
  return icons[name] || icons.hub;
}

export function getDeviceSilhouette(type) {
  const svgs = {
    'phone-a': `<svg width="84" height="84" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <rect x="28" y="10" width="40" height="76" rx="9" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.08"/>
      <circle cx="38" cy="23" r="3" fill="currentColor"/>
      <circle cx="38" cy="33" r="3" fill="currentColor"/>
      <circle cx="38" cy="43" r="3" fill="currentColor" fill-opacity="0.6"/>
      <rect x="43" y="76" width="10" height="2.5" rx="1.25" fill="currentColor" fill-opacity="0.5"/>
    </svg>`,
    'phone-s': `<svg width="88" height="84" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <rect x="24" y="10" width="42" height="76" rx="6" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.1"/>
      <circle cx="35" cy="22" r="3.6" fill="currentColor"/>
      <circle cx="35" cy="33" r="3.6" fill="currentColor"/>
      <circle cx="35" cy="44" r="3.6" fill="currentColor"/>
      <circle cx="45" cy="27.5" r="2.2" fill="currentColor" fill-opacity="0.65"/>
      <rect x="72" y="20" width="4.5" height="58" rx="2.2" fill="currentColor" fill-opacity="0.75"/>
    </svg>`,
    'phone-z': `<svg width="96" height="84" viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <path d="M16 16h34a4 4 0 0 1 4 4v56a4 4 0 0 1-4 4H16a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6Z" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.1"/>
      <path d="M58 20a4 4 0 0 1 4-4h34a6 6 0 0 1 6 6v52a6 6 0 0 1-6 6H62a4 4 0 0 1-4-4V20Z" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.06"/>
      <line x1="56" y1="16" x2="56" y2="80" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity="0.65"/>
    </svg>`,
    'tab-lite': `<svg width="96" height="84" viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <rect x="22" y="18" width="68" height="60" rx="8" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.08"/>
      <rect x="30" y="25" width="52" height="46" rx="3" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.35"/>
    </svg>`,
    'tab-a': `<svg width="104" height="84" viewBox="0 0 120 96" fill="none" aria-hidden="true">
      <rect x="14" y="16" width="92" height="64" rx="9" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.09"/>
      <circle cx="60" cy="22" r="2" fill="currentColor" fill-opacity="0.6"/>
      <rect x="24" y="28" width="72" height="42" rx="4" fill="currentColor" fill-opacity="0.09"/>
    </svg>`,
    'tab-fe': `<svg width="108" height="84" viewBox="0 0 124 96" fill="none" aria-hidden="true">
      <rect x="12" y="15" width="92" height="64" rx="9" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.1"/>
      <path d="M74 62 110 26l5 5-36 36-7 2 2-7Z" fill="currentColor" fill-opacity="0.85"/>
    </svg>`,
    'tab-s': `<svg width="112" height="84" viewBox="0 0 128 96" fill="none" aria-hidden="true">
      <rect x="10" y="13" width="104" height="68" rx="8" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.11"/>
      <rect x="18" y="21" width="52" height="52" rx="4" fill="currentColor" fill-opacity="0.12"/>
      <rect x="76" y="21" width="30" height="24" rx="4" fill="currentColor" fill-opacity="0.18"/>
      <rect x="76" y="49" width="30" height="24" rx="4" fill="currentColor" fill-opacity="0.12"/>
      <line x1="20" y1="88" x2="104" y2="88" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>
    </svg>`,
    'buds-regular': `<svg width="96" height="84" viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <rect x="22" y="22" width="68" height="54" rx="18" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.08"/>
      <line x1="22" y1="45" x2="90" y2="45" stroke="currentColor" stroke-width="2" stroke-opacity="0.45"/>
      <circle cx="56" cy="54" r="3" fill="currentColor"/>
    </svg>`,
    'buds-pro': `<svg width="100" height="84" viewBox="0 0 116 96" fill="none" aria-hidden="true">
      <path d="M36 26c-7.7 0-14 6.3-14 14 0 6.5 4.4 11.9 10.4 13.5V72a4.5 4.5 0 0 0 9 0V40c0-7.7-2.2-14-5.4-14Z" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
      <path d="M80 26c7.7 0 14 6.3 14 14 0 6.5-4.4 11.9-10.4 13.5V72a4.5 4.5 0 0 1-9 0V40c0-7.7 2.2-14 5.4-14Z" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
      <line x1="36.5" y1="44" x2="36.5" y2="66" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="79.5" y1="44" x2="79.5" y2="66" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    'buds-fe': `<svg width="96" height="84" viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <circle cx="38" cy="48" r="16" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
      <circle cx="74" cy="48" r="16" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
      <circle cx="38" cy="48" r="5" fill="currentColor" fill-opacity="0.5"/>
      <circle cx="74" cy="48" r="5" fill="currentColor" fill-opacity="0.5"/>
    </svg>`,
    'buds-on': `<svg width="100" height="84" viewBox="0 0 116 96" fill="none" aria-hidden="true">
      <path d="M26 56c0-14 8-28 20-28 6 0 10 4 10 10 0 5-3 9-7 11-5 2.5-8 7-8 13 0 5-3.5 9-7.5 9S26 65 26 56Z" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
      <path d="M90 56c0-14-8-28-20-28-6 0-10 4-10 10 0 5 3 9 7 11 5 2.5 8 7 8 13 0 5 3.5 9 7.5 9S90 65 90 56Z" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
    </svg>`,
    'watch-regular': `<svg width="90" height="84" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M37 22 39 10h18l2 12" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M37 74 39 86h18l2-12" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="48" cy="48" r="24" stroke="currentColor" stroke-width="3.2" fill="currentColor" fill-opacity="0.1"/>
      <path d="M48 36v12l8 5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    'watch-classic': `<svg width="92" height="84" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M36 20 38 9h20l2 11" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M36 76 38 87h20l2-11" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="48" cy="48" r="26" stroke="currentColor" stroke-width="3" stroke-dasharray="5 3" fill="currentColor" fill-opacity="0.08"/>
      <circle cx="48" cy="48" r="19" stroke="currentColor" stroke-width="2.5"/>
      <path d="M48 37v11l7 4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`,
    'watch-ultra2': `<svg width="96" height="84" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M36 18 38 8h20l2 10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M36 78 38 88h20l2-10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <rect x="20" y="20" width="56" height="56" rx="18" stroke="currentColor" stroke-width="3.2" fill="currentColor" fill-opacity="0.12"/>
      <circle cx="48" cy="48" r="19" stroke="currentColor" stroke-width="2.6"/>
      <rect x="76" y="42" width="5" height="12" rx="2.5" fill="currentColor"/>
      <path d="M48 37v11l8 4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    'book-base': `<svg width="112" height="84" viewBox="0 0 128 96" fill="none" aria-hidden="true">
      <rect x="20" y="16" width="88" height="54" rx="6" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.09"/>
      <path d="M10 74h108l-4 7H14l-4-7Z" stroke="currentColor" stroke-width="2.6" fill="currentColor" fill-opacity="0.14"/>
      <rect x="54" y="74" width="20" height="3" rx="1.5" fill="currentColor" fill-opacity="0.5"/>
    </svg>`,
    'book-pro': `<svg width="114" height="84" viewBox="0 0 128 96" fill="none" aria-hidden="true">
      <rect x="18" y="14" width="92" height="56" rx="5" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.12"/>
      <rect x="26" y="22" width="76" height="40" rx="2" fill="currentColor" fill-opacity="0.1"/>
      <path d="M8 74h112l-3 6H11l-3-6Z" stroke="currentColor" stroke-width="2.6" fill="currentColor" fill-opacity="0.18"/>
    </svg>`,
    'book-360': `<svg width="114" height="84" viewBox="0 0 128 96" fill="none" aria-hidden="true">
      <path d="M24 68 62 18l40 50H24Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round" fill="currentColor" fill-opacity="0.1"/>
      <path d="M84 56 112 28l4 4-28 28-6 2 2-6Z" fill="currentColor" fill-opacity="0.85"/>
    </svg>`,
    'book-ultra': `<svg width="116" height="84" viewBox="0 0 128 96" fill="none" aria-hidden="true">
      <rect x="14" y="12" width="100" height="58" rx="6" stroke="currentColor" stroke-width="3.2" fill="currentColor" fill-opacity="0.14"/>
      <path d="M30 48l16-16 14 12 20-20 16 24H30Z" fill="currentColor" fill-opacity="0.22"/>
      <path d="M6 74h116l-4 7H10l-4-7Z" stroke="currentColor" stroke-width="2.8" fill="currentColor" fill-opacity="0.2"/>
    </svg>`,
    'book-edge': `<svg width="114" height="84" viewBox="0 0 128 96" fill="none" aria-hidden="true">
      <rect x="18" y="15" width="92" height="55" rx="6" stroke="currentColor" stroke-width="3" fill="currentColor" fill-opacity="0.1"/>
      <path d="M64 26l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="currentColor" fill-opacity="0.65"/>
      <path d="M10 74h108l-4 6H14l-4-6Z" stroke="currentColor" stroke-width="2.6" fill="currentColor" fill-opacity="0.16"/>
    </svg>`,
    'ring-titanium': `<svg width="92" height="84" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="50" rx="28" ry="20" stroke="currentColor" stroke-width="9" fill="none"/>
      <ellipse cx="48" cy="50" rx="28" ry="20" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2" fill="none"/>
      <circle cx="38" cy="67" r="2.2" fill="currentColor"/>
      <circle cx="48" cy="69" r="2.2" fill="currentColor"/>
      <circle cx="58" cy="67" r="2.2" fill="currentColor"/>
    </svg>`,
    'ring-kit': `<svg width="96" height="84" viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <rect x="16" y="18" width="80" height="60" rx="10" stroke="currentColor" stroke-width="2.8" fill="currentColor" fill-opacity="0.08"/>
      <circle cx="36" cy="40" r="8" stroke="currentColor" stroke-width="2.6"/>
      <circle cx="56" cy="40" r="9.5" stroke="currentColor" stroke-width="2.6"/>
      <circle cx="78" cy="40" r="11" stroke="currentColor" stroke-width="2.6"/>
      <line x1="28" y1="64" x2="84" y2="64" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-opacity="0.55"/>
    </svg>`
  };
  return svgs[type] || svgs['phone-s'];
}
