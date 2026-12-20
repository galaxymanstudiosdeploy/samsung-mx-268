/**
 * Structured Side-by-Side Comparison Specs, Guided Customer Qualifier Flows,
 * and Galaxy Ecosystem Pairing Recommendations across all 6 Samsung MX categories.
 */

export const COMPARE_ROW_LABELS = {
  phones: [
    { key: 'display', label: 'Display' },
    { key: 'camera', label: 'Camera System' },
    { key: 'power', label: 'Performance & Battery' },
    { key: 'build', label: 'Build & Special' },
    { key: 'ai', label: 'Galaxy AI & Updates' }
  ],
  tablets: [
    { key: 'display', label: 'Display' },
    { key: 'spen', label: 'S Pen & Creativity' },
    { key: 'power', label: 'Performance & Audio' },
    { key: 'build', label: 'Durability & Storage' },
    { key: 'productivity', label: 'DeX & Multitasking' }
  ],
  galaxybooks: [
    { key: 'display', label: 'Display & Form Factor' },
    { key: 'processor', label: 'Processor & Graphics' },
    { key: 'memory', label: 'Memory & Storage' },
    { key: 'battery', label: 'Battery & Connectivity' },
    { key: 'ecosystem', label: 'Galaxy Continuity & AI' }
  ],
  earbuds: [
    { key: 'fit', label: 'Fit & Comfort Style' },
    { key: 'anc', label: 'Noise Cancellation' },
    { key: 'audio', label: 'Sound Architecture' },
    { key: 'durability', label: 'Water & Dust Rating' },
    { key: 'ai', label: 'Galaxy AI & Ecosystem' }
  ],
  smartwatches: [
    { key: 'display', label: 'Case & Display' },
    { key: 'control', label: 'Navigation & Build' },
    { key: 'health', label: 'Health & Wellness' },
    { key: 'battery', label: 'Endurance & GPS' },
    { key: 'connectivity', label: 'Connectivity' }
  ],
  ring: [
    { key: 'build', label: 'Material & Durability' },
    { key: 'health', label: 'Sensors & Sleep Tracking' },
    { key: 'battery', label: 'Battery & Charging Case' },
    { key: 'sizing', label: 'Sizing & Fit Program' },
    { key: 'ai', label: 'Subscription & Ecosystem' }
  ]
};

export const MODEL_COMPARE_SPECS = {
  // PHONES (A17, A37, S26, Z8)
  'galaxy-a17-5g': {
    display: '6.7" FHD+ Super AMOLED · 90Hz · Gorilla Glass',
    camera: '50MP OIS Main + 5MP Ultra-Wide + 2MP Macro · 13MP Front',
    power: 'Exynos 1330 · 5,000mAh · 25W Fast Charge',
    build: 'IP54 Dust/Splash · Side Fingerprint · microSD up to 2TB',
    ai: 'Circle to Search · 6 Generations OS & Security Upgrades'
  },
  'galaxy-a37-5g': {
    display: '6.7" FHD+ Super AMOLED · 120Hz · Vision Booster',
    camera: '50MP OIS HDR Main + Ultra-Wide + Macro · 12MP Front',
    power: 'Exynos 1480 · 5,000mAh · 45W Super Fast Charge',
    build: 'Gorilla Glass Victus+ · Flagship IP68 Water & Dust',
    ai: 'Awesome Intelligence · Object Eraser · 6 OS Upgrades'
  },
  'galaxy-s26': {
    display: 'Compact Dynamic AMOLED 2X · 1–120Hz Adaptive',
    camera: 'Pro 50MP Triple Camera + 3x Optical Telephoto',
    power: 'Flagship Silicon · All-Day Battery',
    build: 'Armor Aluminum · IP68 · Pocket-Friendly Flagship',
    ai: 'Full Galaxy AI Suite · Live Translate · 7 OS Upgrades'
  },
  'galaxy-s26-plus': {
    display: 'Large QHD+ Dynamic AMOLED 2X · 1–120Hz',
    camera: 'Pro 50MP Triple Camera + 3x Optical Telephoto',
    power: 'Flagship Silicon · Bigger Battery · 45W Charge',
    build: 'Armor Aluminum · IP68 · Ultra-Slim Bezels',
    ai: 'Full Galaxy AI Suite · ProVisual Engine · 7 OS Upgrades'
  },
  'galaxy-s26-ultra': {
    display: '6.9" QHD+ AMOLED 2X · Anti-Reflective Gorilla Armor',
    camera: '200MP Main + Dual Telephoto (3x & 5x Optical · 100x Space Zoom)',
    power: 'Flagship Elite Silicon · 5,000mAh+ · 45W Fast Charge',
    build: 'Titanium Frame · Built-in S Pen · IP68',
    ai: 'Full Galaxy AI + Sketch to Image + Pro Video Log · 7 OS Upgrades'
  },
  'galaxy-z-flip8': {
    display: 'Foldable 120Hz Inner AMOLED + Expanded FlexWindow Cover',
    camera: '50MP Main + FlexCam Hands-Free Auto-Framing',
    power: 'Flagship Foldable Silicon · All-Day Dual Battery',
    build: 'Ultra-Compact Pocketable Hinge · Armor Aluminum · IP48',
    ai: 'Full Galaxy AI + Dual-Screen Live Interpreter · 7 OS Upgrades'
  },
  'galaxy-z-fold8': {
    display: 'Wide Passport Cover Screen + Expansive 120Hz Tablet AMOLED',
    camera: 'Pro Triple Rear Camera + Under-Display/Cover Selfie',
    power: 'Flagship Multitasking Silicon · Split-Screen 3 Apps',
    build: 'Wide Ergonomic Form Factor · Armor Hinge · IP48',
    ai: 'Full Galaxy AI · Note Assist · Multi-Window Flow · 7 OS Upgrades'
  },
  'galaxy-z-fold8-ultra': {
    display: 'Ultra-Thin Flagship Tall Cover + Cinema-Grade Foldable OLED',
    camera: 'Ultra-Grade Pro Camera System + High-Res Zoom',
    power: 'Peak Flagship Silicon · Heavy Productivity & Gaming',
    build: 'Thinnest Premium Titanium/Armor Hinge · IP48',
    ai: 'Full Galaxy AI Workstation · DeX & Pro Multitasking · 7 OS Upgrades'
  },

  // TABLETS
  'galaxy-tab-s10-lite': {
    display: '10.9" Vivid 90Hz Display · Slim Profile',
    spen: 'S Pen Included in Box (Notes & Sketching)',
    power: 'Smooth Everyday Chipset · Dual Stereo Speakers',
    build: 'Lightweight Travel Build · microSD up to 2TB',
    productivity: 'Split-Screen Notes + Circle to Search'
  },
  'galaxy-tab-a11': {
    display: 'Crisp 90Hz Entertainment Screen',
    spen: 'Touch-First Entertainment (No S Pen)',
    power: 'Everyday Streaming & Browsing · Dolby Atmos',
    build: 'Sleek Metal Body · microSD Expandable',
    productivity: 'Samsung Kids + Side-by-Side Apps'
  },
  'galaxy-tab-a11-plus': {
    display: '11" Full-Size 90Hz Entertainment Canvas',
    spen: 'Touch-First Family Tablet (No S Pen)',
    power: 'Upgraded Multitasking + Quad Dolby Atmos Speakers',
    build: 'Slim Metal Chassis · microSD Expandable',
    productivity: 'Multi-Window Split Screen · Quick Share'
  },
  'galaxy-tab-s10-fe': {
    display: '10.9" 90Hz Vision Booster Outdoor-Bright LCD',
    spen: 'IP68 S Pen Included in Box · Low-Latency Writing',
    power: 'Upper Mid-Tier Performance · All-Day Battery',
    build: 'IP68 Water & Dust Resistant · microSD up to 2TB',
    productivity: 'Samsung DeX · Note Assist · Student Favorite'
  },
  'galaxy-tab-s10-fe-plus': {
    display: '13.1" Expansive 90Hz Split-Screen Canvas',
    spen: 'IP68 S Pen Included in Box · Large Drawing Surface',
    power: 'Upper Mid-Tier Speed · Extra-Large Battery',
    build: 'IP68 Water & Dust Resistant · microSD up to 2TB',
    productivity: 'Spacious Samsung DeX + Book Cover Keyboard Ready'
  },
  'galaxy-tab-s11': {
    display: '11" Dynamic AMOLED 2X · 120Hz Cinema Contrast',
    spen: 'Pro Low-Latency S Pen Included in Box',
    power: 'Flagship Silicon · Quad AKG/Dolby Atmos Speakers',
    build: 'Armor Aluminum · IP68 Water/Dust · microSD',
    productivity: 'Full Samsung DeX + Second Screen + Galaxy AI'
  },
  'galaxy-tab-s11-ultra': {
    display: '14.6" Dynamic AMOLED 2X · 120Hz · Anti-Reflective',
    spen: 'Pro Studio S Pen Included · True Sketchpad Canvas',
    power: 'Peak Flagship Performance · Massive All-Day Battery',
    build: 'Ultra-Thin Armor Aluminum · IP68 Water/Dust',
    productivity: 'Laptop-Class Samsung DeX Workstation + Multi-Control'
  },

  // GALAXY BOOK PCs
  'galaxy-book6': {
    display: '14" or 16" IPS LED Touch Display · Thin Aluminum Body',
    processor: 'Intel Core Ultra 5 / Ultra 7 (Series 3) · Intel Graphics',
    memory: '16GB–32GB RAM · 512GB / 1TB PCIe SSD',
    battery: 'All-Day Unplugged Endurance · USB-C Fast Charge',
    ecosystem: 'Copilot+ PC · Quick Share · Multi Control · Phone Link'
  },
  'galaxy-book6-pro': {
    display: '14" or 16" 3K 120Hz Dynamic AMOLED 2X Touch · Anti-Reflective',
    processor: 'Intel Core Ultra 7 / X7 (Series 3) · Intel Arc GPU',
    memory: '16GB–32GB LPDDR5X · 512GB / 1TB NVMe SSD',
    battery: 'Up to 30-Hr Video Playback · Thunderbolt 4 · Wi-Fi 7',
    ecosystem: 'Copilot+ PC · Second Screen w/ Tab S · Auto Switch Buds'
  },
  'galaxy-book5-pro-360': {
    display: '16" WQXGA+ 120Hz AMOLED 360° Convertible + S Pen Included',
    processor: 'Intel Core Ultra 7 (258V) · Intel Arc Integrated GPU',
    memory: 'Up to 32GB LPDDR5X · 512GB / 1TB NVMe SSD',
    battery: 'All-Day Convertible Stamina · Quad AKG Dolby Atmos',
    ecosystem: 'Copilot+ PC · S Pen Ink & Markup · Multi Control'
  },
  'galaxy-book6-ultra': {
    display: '16" 3K 120Hz Dynamic AMOLED 2X Touch · Creator Color Accuracy',
    processor: 'Intel Core Ultra 7 / X9 + NVIDIA GeForce RTX 5060 / 5070',
    memory: '32GB LPDDR5X · 1TB / 2TB High-Speed NVMe SSD',
    battery: 'Vapor Chamber Cooling · High-Wattage USB-C · Wi-Fi 7',
    ecosystem: 'Copilot+ AI Studio · Pro Video/3D · Full Galaxy Continuity'
  },
  'galaxy-book-edge': {
    display: '14" or 16" 3K Dynamic AMOLED 2X Touch (2880×1800)',
    processor: 'Qualcomm Snapdragon X Elite · Dedicated 45 TOPS NPU',
    memory: '16GB LPDDR5X · 512GB / 1TB UFS Storage',
    battery: 'Whisper-Quiet Efficiency · Instant Wake · Wi-Fi 7',
    ecosystem: 'Copilot+ Native AI · Seamless Phone Link & Quick Share'
  },

  // EARBUDS
  'galaxy-buds4': {
    fit: 'Ergonomic Open-Fit Stem · All-Day Comfort',
    anc: 'Active Noise Cancellation + Ambient Mode',
    audio: '24-bit Hi-Fi Audio · Balanced Daily Tuning',
    durability: 'IP54 Sweat & Splash Resistant',
    ai: 'Auto Switch · Galaxy AI Interpreter · Pinch Controls'
  },
  'galaxy-buds4-pro': {
    fit: 'Precision Canal-Fit Stem · Secure Acoustic Seal',
    anc: 'Flagship Adaptive ANC + Siren & Voice Detect',
    audio: 'Dual-Driver Studio 24-bit Hi-Fi + 360 Audio',
    durability: 'IP57 Enhanced Water & Dust Resistance',
    ai: 'Full Galaxy AI Live Interpreter · Clear Call Mic Array'
  },
  'galaxy-buds3-fe': {
    fit: 'Secure Locked-In In-Ear Ergonomic Fit',
    anc: 'Active Noise Cancellation + Ambient Sound',
    audio: 'Punchy Bass-Forward Dynamic Driver',
    durability: 'Everyday Sweat & Splash Protection',
    ai: 'Easy Galaxy Pairing · Auto Switch · Samsung Find'
  },
  'galaxy-buds-on': {
    fit: 'Pressure-Free Open-Ear Lifestyle Fit (No Ear-Canal Tip)',
    anc: 'Open Natural Awareness (Hear Surroundings Clearly)',
    audio: 'Directional Open Acoustic Driver · Clear Calls',
    durability: 'Lightweight Active-Ready Build',
    ai: 'Seamless Galaxy Ecosystem Pairing & Auto Switch'
  },

  // SMARTWATCHES
  'galaxy-watch9': {
    display: '40mm or 44mm Super AMOLED · Sapphire Crystal',
    control: 'Sleek Touch Bezel · Lightweight Armor Aluminum',
    health: 'Energy Score · Sleep Apnea · ECG · Body Composition',
    battery: 'All-Day Wellness Battery (Larger on 44mm) · Dual-Freq GPS',
    connectivity: 'Choose Wi-Fi / Bluetooth or Standalone LTE'
  },
  'galaxy-watch8-classic': {
    display: '46mm Statement Super AMOLED · Sapphire Crystal',
    control: 'Iconic Physical Rotating Bezel · Stainless Steel Case',
    health: 'Full Samsung Health · Sleep Coaching · ECG · HR Alerts',
    battery: 'Strong All-Day Battery · Precision GPS',
    connectivity: 'Choose Wi-Fi / Bluetooth or Standalone LTE'
  },
  'galaxy-watch-ultra2': {
    display: '47mm High-Brightness AMOLED · 3,000-Nit Outdoor Readability',
    control: 'Titanium Cushion Frame · Programmable Quick Button',
    health: 'Full Samsung Health + Multi-Sport / FTP Cycling Metrics',
    battery: 'Multi-Day Extreme Endurance · 10ATM + MIL-STD-810H · Dual GPS',
    connectivity: 'Built-in Standalone LTE Standard'
  },

  // GALAXY RING
  'galaxy-ring': {
    build: 'Concave Grade 5 Titanium · Featherlight 2.3g–3.0g · 10ATM & IP68',
    health: '24/7 Sleep Staging · Skin Temp · Heart Rate · Energy Score',
    battery: 'Up to 7 Days on 1 Charge + Illuminated Jewel Charging Case',
    sizing: '9 Sizes (Sizes 5–13) via Best Buy Sizing Kit',
    ai: 'ZERO Monthly Subscription Fee · Double-Pinch Camera/Alarm Gesture'
  },
  'galaxy-ring-sizing-kit': {
    build: 'Official Samsung Molded Sample Bands (Sizes 5–13)',
    health: 'Wear 24 Hours Overnight to Verify Snug Sensor Contact',
    battery: 'No Charging Needed — Physical Fit Tester',
    sizing: 'Required First Step if Unsure of Samsung Ring Size',
    ai: '$10 Kit Eligible Toward Galaxy Ring Purchase at Best Buy'
  }
};

export const QUALIFIER_STEPS = {
  phones: {
    question: 'What matters most to this phone customer?',
    options: [
      {
        id: 'phone-budget',
        title: 'Best Value & Everyday 5G Reliability',
        desc: 'Super AMOLED screen, 50MP OIS camera, approachable budget ($245–$450)',
        primary: 'galaxy-a37-5g',
        stepUp: 'galaxy-s26',
        budgetAlt: 'galaxy-a17-5g',
        pitch: 'Galaxy A17 5G covers every essential at $244.99 with 50MP OIS and microSD; step up to Galaxy A37 5G for 120Hz AMOLED, 45W charging, and flagship IP68 water resistance!',
        ecosystem: ['galaxy-buds3-fe', 'galaxy-watch9']
      },
      {
        id: 'phone-camera-pro',
        title: 'Pro Cameras, Zoom & Built-in S Pen',
        desc: 'Maximum zoom, anti-reflective screen, longest-lasting flagship',
        primary: 'galaxy-s26-ultra',
        stepUp: 'galaxy-s26-plus',
        pitch: 'Galaxy S26 Ultra is an incredible holiday standout right now—$402.50 off ($997.49 for 256GB!) with 200MP quad telephoto, anti-reflective glass, and built-in S Pen.',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-ring']
      },
      {
        id: 'phone-balanced-flagship',
        title: 'Sleek Flagship Speed & Galaxy AI',
        desc: 'Compact or large flagship feel without needing an S Pen',
        primary: 'galaxy-s26',
        stepUp: 'galaxy-s26-plus',
        pitch: 'Galaxy S26 delivers full flagship performance and Galaxy AI in a pocketable frame ($150 off right now); step up to S26+ for the QHD+ display and bigger battery.',
        ecosystem: ['galaxy-buds4', 'galaxy-watch9']
      },
      {
        id: 'phone-style-compact',
        title: 'Pocketable Style & Hands-Free Photos',
        desc: 'Folds in half for small pockets, FlexWindow selfies & vlogging',
        primary: 'galaxy-z-flip8',
        stepUp: 'galaxy-z-fold8',
        pitch: 'Galaxy Z Flip8 turns heads with its pocketable flip form factor and hands-free FlexCam—demo FlexMode right on the floor display!',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-ring']
      },
      {
        id: 'phone-multitask-fold',
        title: 'Pocket Mini-Tablet & Heavy Multitasking',
        desc: 'Spreadsheets, split-screen apps, and cinema viewing anywhere',
        primary: 'galaxy-z-fold8',
        stepUp: 'galaxy-z-fold8-ultra',
        pitch: 'Galaxy Z Fold8 gives a comfortable wide cover screen plus a tablet canvas inside; step up to Z Fold8 Ultra for the thinnest flagship fold and pro camera array.',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-watch8-classic']
      }
    ]
  },
  tablets: {
    question: 'How will they mainly use this Galaxy Tab?',
    options: [
      {
        id: 'tab-family',
        title: 'Streaming, Kids & Everyday Family Use',
        desc: 'Movies, browsing, games, and great value under $300',
        primary: 'galaxy-tab-a11-plus',
        stepUp: 'galaxy-tab-s10-lite',
        budgetAlt: 'galaxy-tab-a11',
        pitch: 'Galaxy Tab A11+ gives an 11" 90Hz screen and quad speakers ($199.99 holiday deal); step up to Tab S10 Lite or Tab S10 FE if they want an S Pen included.',
        ecosystem: ['galaxy-buds3-fe']
      },
      {
        id: 'tab-student',
        title: 'College Notes, S Pen & Smart Value',
        desc: 'Note-taking, PDF markup, durability, and Samsung DeX under $500',
        primary: 'galaxy-tab-s10-fe',
        stepUp: 'galaxy-tab-s10-fe-plus',
        pitch: 'Galaxy Tab S10 FE is the #1 student favorite—S Pen included in the box, IP68 durability, and $150 off right now ($349.99). Step up to FE+ for the 13.1" split-screen canvas.',
        ecosystem: ['galaxy-buds4', 'galaxy-book6']
      },
      {
        id: 'tab-pro-laptop',
        title: 'Pro Creation, OLED Cinema & Laptop Replacement',
        desc: 'Illustrators, editors, DeX workstation, flagship 120Hz OLED',
        primary: 'galaxy-tab-s11',
        stepUp: 'galaxy-tab-s11-ultra',
        pitch: 'Galaxy Tab S11 brings Dynamic AMOLED 2X and flagship AI speed; step up to Tab S11 Ultra (14.6" OLED, 512GB currently $400 off!) for a true laptop replacement.',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-book6-pro']
      },
      {
        id: 'tab-portable-pen',
        title: 'Light Travel Tablet With S Pen',
        desc: 'Grab-and-go reading, travel streaming, and quick S Pen notes',
        primary: 'galaxy-tab-s10-lite',
        stepUp: 'galaxy-tab-s10-fe',
        pitch: 'Galaxy Tab S10 Lite keeps weight down with an included S Pen—and point out Tab S10 FE on sale at $349.99 for IP68 and faster speed at a lower price!',
        ecosystem: ['galaxy-buds-on']
      }
    ]
  },
  galaxybooks: {
    question: 'What kind of Windows PC workflow do they need?',
    options: [
      {
        id: 'book-everyday',
        title: 'Everyday Work, School & Great Value',
        desc: 'Thin aluminum Copilot+ PC for Office, browsing, and classes',
        primary: 'galaxy-book6',
        stepUp: 'galaxy-book6-pro',
        budgetAlt: 'galaxy-book-edge',
        pitch: 'Galaxy Book6 delivers Intel Core Ultra Series 3 speed and instant Galaxy phone sync; check the Galaxy Book Edge clearance deal ($869.99, Save $580!) for a 3K AMOLED Copilot+ steal.',
        ecosystem: ['galaxy-buds4', 'galaxy-tab-s10-fe']
      },
      {
        id: 'book-pro-amoled',
        title: 'Ultra-Thin Flagship 3K AMOLED & Max Battery',
        desc: 'Executives, travelers & multitaskers wanting the best screen & stamina',
        primary: 'galaxy-book6-pro',
        stepUp: 'galaxy-book5-pro-360',
        pitch: 'Galaxy Book6 Pro (14" 512GB) is $500 off right now at $1,299.99—3K 120Hz AMOLED Touch, Intel Core Ultra 7, and up to 30-hour endurance!',
        ecosystem: ['galaxy-s26-ultra', 'galaxy-buds4-pro']
      },
      {
        id: 'book-2in1',
        title: '2-in-1 Convertible Touchscreen + S Pen',
        desc: 'Flip into tablet mode for notes, drawing, signing PDFs, and demos',
        primary: 'galaxy-book5-pro-360',
        stepUp: 'galaxy-book6-pro',
        pitch: 'Galaxy Book5 Pro 360 includes the S Pen in the box on a 16" WQXGA+ 360° AMOLED canvas—ideal for creatives and note-takers who want full Windows.',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-s26']
      },
      {
        id: 'book-creator',
        title: '4K Video Editing, 3D Design & RTX Gaming',
        desc: 'Dedicated NVIDIA GeForce RTX 50-Series graphics + 32GB RAM',
        primary: 'galaxy-book6-ultra',
        stepUp: 'galaxy-book6-pro',
        pitch: 'Galaxy Book6 Ultra packs discrete NVIDIA RTX 50-Series graphics and 32GB RAM into a sleek 16" 3K 120Hz AMOLED chassis—built to rival MacBook Pro 16".',
        ecosystem: ['galaxy-tab-s11-ultra', 'galaxy-buds4-pro']
      }
    ]
  },
  earbuds: {
    question: 'What is their top priority for earbuds?',
    options: [
      {
        id: 'buds-flagship-anc',
        title: 'Best Noise Cancellation & Studio Sound',
        desc: 'Flights, loud commutes, work calls, and Galaxy AI Live Interpreter',
        primary: 'galaxy-buds4-pro',
        stepUp: 'galaxy-buds4',
        pitch: 'Galaxy Buds4 Pro leads with dual-driver Hi-Fi audio, Adaptive ANC, and IP57 durability—currently marked down to $209.99.',
        ecosystem: ['galaxy-s26-ultra', 'galaxy-watch9']
      },
      {
        id: 'buds-daily',
        title: 'Balanced All-Day Sound & Comfort',
        desc: 'Everyday music, podcasts, calls, and seamless Auto Switch',
        primary: 'galaxy-buds4',
        stepUp: 'galaxy-buds4-pro',
        pitch: 'Galaxy Buds4 delivers crisp 24-bit audio and a super comfortable open-fit stem for $179.99—only $30 more right now steps up to Buds4 Pro!',
        ecosystem: ['galaxy-s26', 'galaxy-tab-s10-fe']
      },
      {
        id: 'buds-value-anc',
        title: 'Secure Fit & Real ANC on a Budget',
        desc: 'Workouts, first wireless buds, strong bass at an easy price',
        primary: 'galaxy-buds3-fe',
        stepUp: 'galaxy-buds4',
        pitch: 'Galaxy Buds FE gives locked-in comfort, punchy bass, and genuine ANC at an approachable price—an easy attach with any Galaxy A17 or A37.',
        ecosystem: ['galaxy-a37-5g', 'galaxy-tab-a11-plus']
      },
      {
        id: 'buds-open-comfort',
        title: 'No In-Ear Tips · Stay Aware of Surroundings',
        desc: 'Hate silicone ear tips; want breathable comfort for running/office',
        primary: 'galaxy-buds-on',
        stepUp: 'galaxy-buds4',
        pitch: 'Galaxy Buds On solves ear-canal fatigue completely with a pressure-free open design that keeps customers aware of traffic, coworkers, or kids.',
        ecosystem: ['galaxy-watch9', 'galaxy-ring']
      }
    ]
  },
  smartwatches: {
    question: 'What style and lifestyle fits their wrist best?',
    options: [
      {
        id: 'watch-everyday',
        title: 'Sleek Everyday Health, Sleep & Fitness',
        desc: 'Lightweight aluminum in 40mm (compact) or 44mm (larger screen)',
        primary: 'galaxy-watch9',
        stepUp: 'galaxy-watch8-classic',
        pitch: 'Galaxy Watch9 disappears on the wrist for 24/7 sleep & Energy Score tracking—match 40mm to smaller wrists and 44mm for a bigger display & battery, plus LTE if they run phone-free.',
        ecosystem: ['galaxy-buds4', 'galaxy-ring']
      },
      {
        id: 'watch-classic',
        title: 'Traditional Dress Watch & Rotating Bezel',
        desc: 'Stainless steel 46mm statement look with tactile physical bezel',
        primary: 'galaxy-watch8-classic',
        stepUp: 'galaxy-watch-ultra2',
        pitch: 'Galaxy Watch8 Classic brings the fan-favorite physical rotating bezel and stainless steel build—and at $349.99 ($150 off!) it is an incredible floor value right now.',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-z-fold8']
      },
      {
        id: 'watch-adventure',
        title: 'Rugged Outdoor Endurance & Max Battery',
        desc: '47mm titanium toughness, 10ATM swim/hike, multi-day battery, built-in LTE',
        primary: 'galaxy-watch-ultra2',
        stepUp: 'galaxy-watch8-classic',
        pitch: 'Galaxy Watch Ultra2 (47mm Titanium) is built for extreme conditions with 3,000-nit outdoor visibility, programmable Quick Button, dual-frequency GPS, and built-in LTE.',
        ecosystem: ['galaxy-buds4-pro', 'galaxy-s26-ultra']
      }
    ]
  },
  ring: {
    question: 'How is the customer planning to wear Galaxy Ring?',
    options: [
      {
        id: 'ring-sleep-health',
        title: '24/7 Sleep & Health Without Wearing a Watch',
        desc: 'Zero monthly subscription, 7-day battery, Grade 5 titanium comfort',
        primary: 'galaxy-ring',
        stepUp: 'galaxy-ring-sizing-kit',
        pitch: 'Galaxy Ring wins every Oura comparison immediately: Grade 5 titanium, up to 7-day battery, and ZERO monthly subscription fees—if they don’t know their exact Samsung size yet, start with the $10 Sizing Kit!',
        ecosystem: ['galaxy-s26-ultra', 'galaxy-buds4-pro']
      },
      {
        id: 'ring-gift-sizing',
        title: 'Unsure of Ring Size or Buying as a Gift',
        desc: 'Use Best Buy’s "Size Before You Buy" test kit covering Sizes 5–13',
        primary: 'galaxy-ring-sizing-kit',
        stepUp: 'galaxy-ring',
        pitch: 'Samsung Ring sizing differs from jewelry sizing—have them try the in-store sizer or grab the $10 Galaxy Ring Sizing Kit (applies toward their Ring purchase) so they test overnight comfort first.',
        ecosystem: ['galaxy-watch9', 'galaxy-buds4']
      }
    ]
  }
};
