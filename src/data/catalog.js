/**
 * Samsung MX Sales Studio — Complete 2026 Device Category, Class & Variant Architecture
 * Supports Storage & Colors (Phones/Tablets), Size + Wi-Fi/LTE + Colors (Watches), and Colors (Earbuds).
 */

export const MX_CATEGORIES = [
  {
    id: 'phones',
    name: 'Phones',
    shortName: 'Phones',
    eyebrow: 'Galaxy Smartphones',
    description: 'Three distinct smartphone classes covering everyday essentials, pro flagship power, and foldable innovation.',
    icon: 'phone',
    classes: [
      {
        id: 'phone-a',
        code: 'A',
        name: 'Galaxy A Series',
        shortLabel: 'A Class',
        tierLabel: 'Everyday Value',
        rank: 'Entry → Mid-Tier',
        colorVar: '--tier-a',
        softVar: '--tier-a-soft',
        silhouette: 'phone-a',
        tagline: 'Awesome essentials, vibrant AMOLED displays, and all-day battery at an approachable price.',
        bestFor: [
          'First-time Galaxy buyers & budget-conscious upgraders',
          'Students, families, and reliable everyday communication',
          'Customers wanting big Super AMOLED screens without flagship cost'
        ],
        pillars: ['Value Focus', 'All-Day Battery', 'Super AMOLED'],
        sizes: null,
        models: [
          {
            id: 'galaxy-a16-5g',
            name: 'Galaxy A16 5G',
            msrp: 189.99,
            specs: ['6.7" Super AMOLED 90Hz', '50MP Main Camera', '5,000mAh · microSD'],
            bbyQuery: 'Samsung Galaxy A16 5G',
            variants: {
              storage: [
                { label: '128GB', price: 189.99 },
                { label: '256GB', price: 239.99 }
              ],
              colors: [
                { name: 'Blue Black', hex: '#1E2430' },
                { name: 'Light Gray', hex: '#C7CCD4' },
                { name: 'Light Green', hex: '#A9CBB7' }
              ]
            }
          },
          {
            id: 'galaxy-a36-5g',
            name: 'Galaxy A36 5G',
            msrp: 399.99,
            specs: ['6.7" Super AMOLED 120Hz', '50MP OIS · IP67', 'Awesome Intelligence'],
            bbyQuery: 'Samsung Galaxy A36 5G',
            variants: {
              storage: [
                { label: '128GB', price: 399.99 },
                { label: '256GB', price: 449.99 }
              ],
              colors: [
                { name: 'Awesome Black', hex: '#1D1F24' },
                { name: 'Awesome White', hex: '#F1F3F6' },
                { name: 'Awesome Lavender', hex: '#C4B5E3' },
                { name: 'Awesome Lime', hex: '#C9DF7A' }
              ]
            }
          },
          {
            id: 'galaxy-a56-5g',
            name: 'Galaxy A56 5G',
            msrp: 499.99,
            specs: ['6.7" 120Hz AMOLED', 'Aluminum Frame · IP67', '45W Fast Charge'],
            bbyQuery: 'Samsung Galaxy A56 5G',
            variants: {
              storage: [
                { label: '128GB', price: 499.99 },
                { label: '256GB', price: 549.99 }
              ],
              colors: [
                { name: 'Awesome Graphite', hex: '#383C42' },
                { name: 'Awesome Lightgray', hex: '#D6D9DE' },
                { name: 'Awesome Olive', hex: '#8F9B7D' },
                { name: 'Awesome Pink', hex: '#E8BFD0' }
              ]
            }
          }
        ]
      },
      {
        id: 'phone-s',
        code: 'S',
        name: 'Galaxy S Series',
        shortLabel: 'S Class',
        tierLabel: 'Flagship Performance',
        rank: 'Flagship Tier',
        colorVar: '--tier-s',
        softVar: '--tier-s-soft',
        silhouette: 'phone-s',
        tagline: 'Pro-grade cameras, peak processing power, and the full Galaxy AI experience.',
        bestFor: [
          'Power users, photographers, and long-term keepers',
          'Switchers coming from competing flagship smartphones',
          'Customers who want the sharpest display, zoom, and fastest performance'
        ],
        pillars: ['Pro Cameras', 'Galaxy AI', 'Flagship Silicon'],
        sizes: null,
        models: [
          {
            id: 'galaxy-s26',
            name: 'Galaxy S26',
            msrp: 999.99,
            specs: ['Compact Flagship AMOLED', 'Full Galaxy AI Suite', 'Pro Triple Camera'],
            bbyQuery: 'Samsung Galaxy S26',
            variants: {
              storage: [
                { label: '256GB', price: 999.99 },
                { label: '512GB', price: 1199.99 }
              ],
              colors: [
                { name: 'Black', hex: '#1B1D22' },
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Cobalt Violet', hex: '#5D54A4' },
                { name: 'Sky Blue', hex: '#8EC1E8' },
                { name: 'Silver Shadow', hex: '#A8B0BA' },
                { name: 'Pink Gold', hex: '#E4C2B8' }
              ]
            }
          },
          {
            id: 'galaxy-s26-plus',
            name: 'Galaxy S26+',
            msrp: 1199.99,
            specs: ['Large QHD+ 120Hz Display', 'Expanded All-Day Battery', '45W Super Fast Charge'],
            bbyQuery: 'Samsung Galaxy S26 Plus',
            variants: {
              storage: [
                { label: '256GB', price: 1199.99 },
                { label: '512GB', price: 1399.99 }
              ],
              colors: [
                { name: 'Black', hex: '#1B1D22' },
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Cobalt Violet', hex: '#5D54A4' },
                { name: 'Sky Blue', hex: '#8EC1E8' },
                { name: 'Silver Shadow', hex: '#A8B0BA' },
                { name: 'Pink Gold', hex: '#E4C2B8' }
              ]
            }
          },
          {
            id: 'galaxy-s26-ultra',
            name: 'Galaxy S26 Ultra',
            msrp: 1399.99,
            specs: ['Built-in S Pen', '200MP Quad Telephoto', 'Titanium · Anti-Reflective'],
            bbyQuery: 'Samsung Galaxy S26 Ultra',
            variants: {
              storage: [
                { label: '256GB', price: 1399.99 },
                { label: '512GB', price: 1599.99 },
                { label: '1TB', price: 1999.99 }
              ],
              colors: [
                { name: 'Black', hex: '#1B1D22' },
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Cobalt Violet', hex: '#5D54A4' },
                { name: 'Sky Blue', hex: '#8EC1E8' },
                { name: 'Silver Shadow', hex: '#A8B0BA' },
                { name: 'Pink Gold', hex: '#E4C2B8' }
              ]
            }
          }
        ]
      },
      {
        id: 'phone-z',
        code: 'Z',
        name: 'Galaxy Z Series',
        shortLabel: 'Z Class',
        tierLabel: 'Foldable Innovation',
        rank: 'Ultra-Premium',
        colorVar: '--tier-z',
        softVar: '--tier-z-soft',
        silhouette: 'phone-z',
        tagline: 'Next-generation foldables built for pocketable style or tablet-sized multitasking.',
        bestFor: [
          'Multitaskers & professionals who want a mini-tablet in their pocket',
          'Style-forward shoppers drawn to ultra-compact pocketable phones',
          'Early adopters ready for FlexMode hands-free capture and split-screen flow'
        ],
        pillars: ['Foldable Display', 'FlexMode', 'Multitasking'],
        sizes: null,
        models: [
          {
            id: 'galaxy-z-flip8',
            name: 'Galaxy Z Flip8',
            msrp: 1199.99,
            specs: ['Pocketable Clamshell', 'FlexWindow Cover Screen', 'Hands-Free FlexCam'],
            bbyQuery: 'Samsung Galaxy Z Flip8',
            variants: {
              storage: [
                { label: '256GB', price: 1199.99 },
                { label: '512GB', price: 1399.99 }
              ],
              colors: [
                { name: 'Graphite', hex: '#373A40' },
                { name: 'Cream', hex: '#EDE6D6' },
                { name: 'Pink', hex: '#E6B7C8' },
                { name: 'Mint', hex: '#A9D6C5' }
              ]
            }
          },
          {
            id: 'galaxy-z-fold8',
            name: 'Galaxy Z Fold8',
            msrp: 1899.99,
            specs: ['Wide Cover + Tablet Screen', 'Multi-Window Powerhouse', 'Galaxy AI Productivity'],
            bbyQuery: 'Samsung Galaxy Z Fold8',
            variants: {
              storage: [
                { label: '256GB', price: 1899.99 },
                { label: '512GB', price: 2019.99 }
              ],
              colors: [
                { name: 'Graphite', hex: '#373A40' },
                { name: 'Cream', hex: '#EDE6D6' },
                { name: 'Lavender', hex: '#B9AAD8' },
                { name: 'Pistachio', hex: '#B4C99E' }
              ]
            }
          },
          {
            id: 'galaxy-z-fold8-ultra',
            name: 'Galaxy Z Fold8 Ultra',
            msrp: 2099.99,
            specs: ['Ultra-Thin Flagship Fold', 'Pro-Grade Camera System', 'Ultimate Multitasking'],
            bbyQuery: 'Samsung Galaxy Z Fold8 Ultra',
            variants: {
              storage: [
                { label: '256GB', price: 2099.99 },
                { label: '512GB', price: 2219.99 },
                { label: '1TB', price: 2459.99 }
              ],
              colors: [
                { name: 'Graphite', hex: '#2D3036' },
                { name: 'Cream', hex: '#EDE6D6' },
                { name: 'Violet Shadow', hex: '#5D537B' },
                { name: 'Green Shadow', hex: '#4B6358' }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'tablets',
    name: 'Tablets',
    shortName: 'Tablets',
    eyebrow: 'Galaxy Tab Lineup',
    description: 'Four tablet classes spanning ultra-portable essentials, family entertainment, Fan Edition value, and pro creation.',
    icon: 'tablet',
    classes: [
      {
        id: 'tab-lite',
        code: 'Lite',
        name: 'Galaxy Tab Lite',
        shortLabel: 'Lite',
        tierLabel: 'Portable Essential',
        rank: 'Compact Entry',
        colorVar: '--tier-lite',
        softVar: '--tier-lite-soft',
        silhouette: 'tab-lite',
        tagline: 'Lightweight, grab-and-go Galaxy tablet built for reading, note-taking, and simple daily tasks.',
        bestFor: [
          'Readers, travelers, and students wanting an easy-to-carry stylus tablet',
          'Entry S-ecosystem shoppers looking for a trusted Samsung experience',
          'Secondary screen for browsing, streaming, and smart-home control'
        ],
        pillars: ['Ultra-Light', 'S Pen Included', 'Accessible'],
        sizes: null,
        models: [
          {
            id: 'galaxy-tab-s10-lite',
            name: 'Galaxy Tab S10 Lite',
            msrp: 399.99,
            specs: ['10.9" 90Hz Display', 'S Pen Included', 'microSD up to 2TB'],
            bbyQuery: 'Samsung Galaxy Tab S10 Lite',
            variants: {
              storage: [
                { label: '128GB', price: 399.99 },
                { label: '256GB', price: 469.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#5C616B' },
                { name: 'Silver', hex: '#CFD4DC' },
                { name: 'Coral Red', hex: '#E1655B' }
              ]
            }
          }
        ]
      },
      {
        id: 'tab-a',
        code: 'A',
        name: 'Galaxy Tab A Series',
        shortLabel: 'A Class',
        tierLabel: 'Everyday Entertainment',
        rank: 'Mainstream Tier',
        colorVar: '--tier-a',
        softVar: '--tier-a-soft',
        silhouette: 'tab-a',
        tagline: 'Family-ready entertainment tablets with immersive displays and multi-speaker sound.',
        bestFor: [
          'Streaming, browsing, and shared family use at home',
          'Samsung Kids setups and everyday homework',
          'Shoppers wanting a full-size display at a mainstream budget'
        ],
        pillars: ['Entertainment', 'Family Ready', 'Great Value'],
        sizes: null,
        models: [
          {
            id: 'galaxy-tab-a11',
            name: 'Galaxy Tab A11',
            msrp: 199.99,
            specs: ['90Hz Vivid Display', 'Dolby Atmos Audio', 'microSD Expandable'],
            bbyQuery: 'Samsung Galaxy Tab A11',
            variants: {
              storage: [
                { label: '64GB', price: 199.99 },
                { label: '128GB', price: 249.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#5C616B' },
                { name: 'Silver', hex: '#CFD4DC' }
              ]
            }
          },
          {
            id: 'galaxy-tab-a11-plus',
            name: 'Galaxy Tab A11+',
            msrp: 279.99,
            specs: ['11" 90Hz Full Canvas', 'Quad Speakers', 'Multi-Window Split Screen'],
            bbyQuery: 'Samsung Galaxy Tab A11 Plus',
            variants: {
              storage: [
                { label: '128GB', price: 279.99 },
                { label: '256GB', price: 379.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#5C616B' },
                { name: 'Silver', hex: '#CFD4DC' }
              ]
            }
          }
        ]
      },
      {
        id: 'tab-fe',
        code: 'FE',
        name: 'Galaxy Tab FE',
        shortLabel: 'FE',
        tierLabel: 'Fan Edition Value',
        rank: 'Upper Mid-Tier',
        colorVar: '--tier-fe',
        softVar: '--tier-fe-soft',
        silhouette: 'tab-fe',
        tagline: 'Fan-favorite flagship features—like S Pen creativity and IP68 durability—at a smarter price.',
        bestFor: [
          'College students & note-takers who want S Pen included without S-flagship pricing',
          'Remote workers needing Samsung DeX and long battery life',
          'Shoppers stepping up from Tab A for stylus and water/dust resistance'
        ],
        pillars: ['S Pen Included', 'IP68 Durable', 'Student Favorite'],
        sizes: null,
        models: [
          {
            id: 'galaxy-tab-s10-fe',
            name: 'Galaxy Tab S10 FE',
            msrp: 499.99,
            specs: ['10.9" 90Hz Vision Booster', 'S Pen Included · IP68', 'Circle to Search & DeX'],
            bbyQuery: 'Samsung Galaxy Tab S10 FE',
            variants: {
              storage: [
                { label: '128GB', price: 499.99 },
                { label: '256GB', price: 569.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#5C616B' },
                { name: 'Silver', hex: '#CFD4DC' },
                { name: 'Dark Sky Blue', hex: '#5A7EA6' }
              ]
            }
          },
          {
            id: 'galaxy-tab-s10-fe-plus',
            name: 'Galaxy Tab S10 FE+',
            msrp: 699.99,
            specs: ['13.1" Expansive Canvas', 'S Pen Included · IP68', 'Laptop-Style Multitasking'],
            bbyQuery: 'Samsung Galaxy Tab S10 FE Plus',
            variants: {
              storage: [
                { label: '128GB', price: 699.99 },
                { label: '256GB', price: 799.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#5C616B' },
                { name: 'Silver', hex: '#CFD4DC' },
                { name: 'Dark Sky Blue', hex: '#5A7EA6' }
              ]
            }
          }
        ]
      },
      {
        id: 'tab-s',
        code: 'S',
        name: 'Galaxy Tab S Series',
        shortLabel: 'S Class',
        tierLabel: 'Pro Flagship',
        rank: 'Flagship Tier',
        colorVar: '--tier-s',
        softVar: '--tier-s-soft',
        silhouette: 'tab-s',
        tagline: 'Dynamic AMOLED 2X displays, laptop-class DeX power, and ultra-low-latency S Pen precision.',
        bestFor: [
          'Creators, illustrators, and professionals replacing a lightweight laptop',
          'Customers wanting cinema-grade OLED screens and top-tier speed',
          'Galaxy S/Z phone owners building a seamless multi-screen workflow'
        ],
        pillars: ['AMOLED 2X', 'Samsung DeX', 'S Pen Pro Flow'],
        sizes: null,
        models: [
          {
            id: 'galaxy-tab-s11',
            name: 'Galaxy Tab S11',
            msrp: 799.99,
            specs: ['11" Dynamic AMOLED 2X 120Hz', 'S Pen Included · IP68', 'Flagship AI Performance'],
            bbyQuery: 'Samsung Galaxy Tab S11',
            variants: {
              storage: [
                { label: '128GB', price: 799.99 },
                { label: '256GB', price: 869.99 },
                { label: '512GB', price: 999.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#575C66' },
                { name: 'Silver', hex: '#CFD4DC' }
              ]
            }
          },
          {
            id: 'galaxy-tab-s11-ultra',
            name: 'Galaxy Tab S11 Ultra',
            msrp: 1199.99,
            specs: ['14.6" Cinema OLED 120Hz', 'Anti-Reflective · IP68', 'Ultimate DeX Workstation'],
            bbyQuery: 'Samsung Galaxy Tab S11 Ultra',
            variants: {
              storage: [
                { label: '256GB', price: 1199.99 },
                { label: '512GB', price: 1499.99 },
                { label: '1TB', price: 1699.99 }
              ],
              colors: [
                { name: 'Gray', hex: '#575C66' },
                { name: 'Silver', hex: '#CFD4DC' }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'earbuds',
    name: 'Earbuds',
    shortName: 'Earbuds',
    eyebrow: 'Galaxy Buds Audio',
    description: 'Four distinct audio types tailored by fit preference, active noise cancellation, and Galaxy ecosystem integration.',
    icon: 'earbuds',
    classes: [
      {
        id: 'buds-regular',
        code: 'Regular',
        name: 'Galaxy Buds (Regular)',
        shortLabel: 'Regular',
        tierLabel: 'Balanced Daily Audio',
        rank: 'Core Lineup',
        colorVar: '--tier-regular',
        softVar: '--tier-regular-soft',
        silhouette: 'buds-regular',
        tagline: 'Crisp 24-bit Galaxy sound, comfortable all-day fit, and seamless Auto Switch across your devices.',
        bestFor: [
          'Everyday listeners taking calls, commuting, and streaming music',
          'Galaxy phone & tablet buyers wanting effortless pairing out of the box',
          'Customers who want refined sound without needing flagship studio specs'
        ],
        pillars: ['Balanced Sound', 'Auto Switch', 'All-Day Comfort'],
        sizes: null,
        models: [
          {
            id: 'galaxy-buds4',
            name: 'Galaxy Buds4',
            msrp: 179.99,
            specs: ['24-bit Hi-Fi Audio', 'Ergonomic Refined Stem', 'Auto Switch & Galaxy AI'],
            bbyQuery: 'Samsung Galaxy Buds4',
            variants: {
              colors: [
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Graphite', hex: '#383C42' },
                { name: 'Silver', hex: '#C3C9D1' }
              ]
            }
          }
        ]
      },
      {
        id: 'buds-pro',
        code: 'Pro',
        name: 'Galaxy Buds Pro',
        shortLabel: 'Pro',
        tierLabel: 'Flagship Hi-Fi & ANC',
        rank: 'Flagship Audio',
        colorVar: '--tier-pro',
        softVar: '--tier-pro-soft',
        silhouette: 'buds-pro',
        tagline: 'Studio-grade dual-driver audio, adaptive active noise cancellation, and intelligent Galaxy AI sound features.',
        bestFor: [
          'Frequent flyers, commuters, and audiophiles demanding top-tier ANC',
          'Galaxy S & Z owners looking for 24-bit Hi-Fi and Interpreter features',
          'Shoppers who want the clearest voice pickup for work calls'
        ],
        pillars: ['Adaptive ANC', 'Dual-Driver Hi-Fi', 'Galaxy AI Audio'],
        sizes: null,
        models: [
          {
            id: 'galaxy-buds4-pro',
            name: 'Galaxy Buds4 Pro',
            msrp: 249.99,
            specs: ['Dual-Driver Studio Sound', 'Adaptive ANC + Voice Detect', 'Live Interpreter · IP57'],
            bbyQuery: 'Samsung Galaxy Buds4 Pro',
            variants: {
              colors: [
                { name: 'Black', hex: '#1C1E24' },
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Silver', hex: '#B8BFC9' }
              ]
            }
          }
        ]
      },
      {
        id: 'buds-fe',
        code: 'FE',
        name: 'Galaxy Buds FE',
        shortLabel: 'FE',
        tierLabel: 'Accessible ANC Value',
        rank: 'Value Tier',
        colorVar: '--tier-fe',
        softVar: '--tier-fe-soft',
        silhouette: 'buds-fe',
        tagline: 'Secure comfort, punchy bass, and real Active Noise Cancellation at an easy everyday price.',
        bestFor: [
          'First-time wireless earbud buyers & Galaxy A-series customers',
          'Active users who want a locked-in, secure in-ear feel',
          'Value shoppers who still want real ANC and Samsung Find'
        ],
        pillars: ['Secure Fit', 'Value ANC', 'Punchy Bass'],
        sizes: null,
        models: [
          {
            id: 'galaxy-buds3-fe',
            name: 'Galaxy Buds FE',
            msrp: 149.99,
            specs: ['Active Noise Cancellation', 'Deep Bass Driver', 'Easy Galaxy Pairing'],
            bbyQuery: 'Samsung Galaxy Buds FE',
            variants: {
              colors: [
                { name: 'Graphite', hex: '#383C42' },
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Gray', hex: '#8A909B' }
              ]
            }
          }
        ]
      },
      {
        id: 'buds-on',
        code: 'On',
        name: 'Galaxy Buds On',
        shortLabel: 'On',
        tierLabel: 'Open-Ear & Awareness',
        rank: 'Lifestyle Fit',
        colorVar: '--tier-on',
        softVar: '--tier-on-soft',
        silhouette: 'buds-on',
        tagline: 'Lightweight, pressure-free listening designed to stay comfortable while keeping you aware of your surroundings.',
        bestFor: [
          'Customers who dislike silicone tips or in-ear canal pressure',
          'Runners, office workers, and parents who need ambient awareness',
          'All-day wearers prioritizing breathability and effortless comfort'
        ],
        pillars: ['Open Comfort', 'Ambient Aware', 'Featherweight'],
        sizes: null,
        models: [
          {
            id: 'galaxy-buds-on',
            name: 'Galaxy Buds On',
            msrp: 149.99,
            specs: ['Pressure-Free Open Design', 'Natural Ambient Awareness', 'All-Day Lightweight Comfort'],
            bbyQuery: 'Samsung Galaxy Buds On',
            variants: {
              colors: [
                { name: 'Graphite', hex: '#383C42' },
                { name: 'White', hex: '#F3F4F6' },
                { name: 'Cream', hex: '#EAE2D2' }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'smartwatches',
    name: 'Smartwatches',
    shortName: 'Watches',
    eyebrow: 'Galaxy Watch Wearables',
    description: 'Three distinct wearable silhouettes—from sleek everyday sizes to timeless Classic craftsmanship and rugged Ultra2 endurance.',
    icon: 'watch',
    classes: [
      {
        id: 'watch-regular',
        code: 'Regular',
        name: 'Galaxy Watch (Regular)',
        shortLabel: 'Regular',
        tierLabel: 'Everyday Wellness',
        rank: 'Core Lineup',
        colorVar: '--tier-regular',
        softVar: '--tier-regular-soft',
        silhouette: 'watch-regular',
        tagline: 'Minimalist, lightweight health and fitness tracking available in 40mm and 44mm sizes with Wi-Fi or LTE.',
        bestFor: [
          'Everyday wellness, sleep coaching, and workout tracking',
          'Shoppers wanting a sleek, low-profile fit that disappears on the wrist',
          'Choosing between a compact 40mm fit or larger 44mm display & battery'
        ],
        pillars: ['40mm & 44mm', 'Wi-Fi or LTE', 'Sleek Profile'],
        sizes: [
          {
            label: '40mm',
            note: 'Compact, featherlight fit ideal for smaller wrists and subtle all-day comfort.'
          },
          {
            label: '44mm',
            note: 'Larger screen canvas for easier glanceability and extended battery capacity.'
          }
        ],
        models: [
          {
            id: 'galaxy-watch9',
            name: 'Galaxy Watch9',
            msrp: 379.99,
            specs: ['Sapphire Crystal Display', 'Energy Score & Sleep Apnea', 'Galaxy AI Health Insights'],
            bbyQuery: 'Samsung Galaxy Watch9',
            variants: {
              sizes: [
                { label: '40mm', priceDelta: 0 },
                { label: '44mm', priceDelta: 30 }
              ],
              connectivity: [
                { label: 'Wi-Fi / BT', priceDelta: 0 },
                { label: 'LTE', priceDelta: 50 }
              ],
              colors: [
                { name: 'Graphite', hex: '#383C42' },
                { name: 'Silver', hex: '#CFD4DC' },
                { name: 'Cream', hex: '#ECE4D3' }
              ]
            }
          }
        ]
      },
      {
        id: 'watch-classic',
        code: 'Classic',
        name: 'Galaxy Watch Classic',
        shortLabel: 'Classic',
        tierLabel: 'Timeless Craftsmanship',
        rank: 'Signature Tier',
        colorVar: '--tier-classic',
        softVar: '--tier-classic-soft',
        silhouette: 'watch-classic',
        tagline: 'Traditional stainless-steel timepiece elegance with the iconic physical rotating bezel in a 46mm case.',
        bestFor: [
          'Customers who love the look and feel of a traditional wristwatch',
          'Professionals transitioning seamlessly from office attire to workouts',
          'Fans of tactile rotating bezel navigation and stainless styling'
        ],
        pillars: ['46mm Case', 'Rotating Bezel', 'Wi-Fi or LTE'],
        sizes: [
          {
            label: '46mm',
            note: 'Refined statement case size balancing classic watch proportions with rich readability.'
          }
        ],
        models: [
          {
            id: 'galaxy-watch8-classic',
            name: 'Galaxy Watch8 Classic',
            msrp: 499.99,
            specs: ['46mm Physical Rotating Bezel', 'Stainless Steel + Sapphire', 'Full Samsung Health Suite'],
            bbyQuery: 'Samsung Galaxy Watch8 Classic',
            variants: {
              sizes: [
                { label: '46mm', priceDelta: 0 }
              ],
              connectivity: [
                { label: 'Wi-Fi / BT', priceDelta: 0 },
                { label: 'LTE', priceDelta: 50 }
              ],
              colors: [
                { name: 'Black', hex: '#1B1D22' },
                { name: 'White', hex: '#F0F2F5' }
              ]
            }
          }
        ]
      },
      {
        id: 'watch-ultra2',
        code: 'Ultra2',
        name: 'Galaxy Watch Ultra2',
        shortLabel: 'Ultra2',
        tierLabel: 'Extreme Endurance',
        rank: 'Ultra Flagship',
        colorVar: '--tier-ultra',
        softVar: '--tier-ultra-soft',
        silhouette: 'watch-ultra2',
        tagline: 'Engineered for adventure with a bold 47mm titanium cushion frame, 10ATM toughness, and built-in LTE.',
        bestFor: [
          'Outdoor athletes, hikers, swimmers, and demanding work environments',
          'Power users who prioritize maximum battery life and titanium toughness',
          'Customers wanting the boldest, highest-capability Galaxy wearable'
        ],
        pillars: ['47mm Titanium', 'Built-in LTE', 'Multi-Day Battery'],
        sizes: [
          {
            label: '47mm',
            note: 'Bold cushion-frame 47mm titanium architecture built for high-visibility outdoor readability.'
          }
        ],
        models: [
          {
            id: 'galaxy-watch-ultra2',
            name: 'Galaxy Watch Ultra2',
            msrp: 699.99,
            specs: ['47mm Titanium + Quick Button', '10ATM + MIL-STD-810H', 'Dual-Frequency GPS · Multi-Day'],
            bbyQuery: 'Samsung Galaxy Watch Ultra2',
            variants: {
              sizes: [
                { label: '47mm', priceDelta: 0 }
              ],
              connectivity: [
                { label: 'LTE', priceDelta: 0 }
              ],
              colors: [
                { name: 'Titanium Gray', hex: '#545963' },
                { name: 'Titanium Silver', hex: '#C6CBD3' },
                { name: 'Titanium White', hex: '#F1F2F4' }
              ]
            }
          }
        ]
      }
    ]
  }
];

export const DESIGN_SYSTEM_SWATCHES = [
  { name: 'Canvas', token: '--bg-canvas', usage: 'App background' },
  { name: 'Surface', token: '--bg-surface', usage: 'One UI cards' },
  { name: 'Subtle', token: '--bg-surface-subtle', usage: 'Chips & rails' },
  { name: 'Galaxy Blue', token: '--accent-primary', usage: 'Primary actions' },
  { name: 'A Series', token: '--tier-a', usage: 'Everyday tier' },
  { name: 'S Series', token: '--tier-s', usage: 'Flagship tier' },
  { name: 'Z Series', token: '--tier-z', usage: 'Foldable tier' },
  { name: 'FE / Regular', token: '--tier-fe', usage: 'Core / Fan Ed.' },
  { name: 'Buds On', token: '--tier-on', usage: 'Open-ear fit' },
  { name: 'Watch Ultra2', token: '--tier-ultra', usage: '47mm Rugged' }
];
