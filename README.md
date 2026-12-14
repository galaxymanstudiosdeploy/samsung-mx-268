# Galaxy MX Sales Studio — Best Buy Store #268 (Concord Mills, NC)

Installable, offline-capable Progressive Web App (PWA) built for a **Samsung Experience Consultant (SEC)** running on a **Samsung Galaxy S Tablet** (seamless portrait ↔ landscape adaptation).

## Core Sales-Floor Features
- **One UI Adaptive Style System**: Bright Floor Light + AMOLED Dark toggle, fluid typography, 48px+ touch targets, Landscape Left Rail + Split Pane, Portrait Bottom Dock + Bottom Sheet.
- **Full 2026 MX Lineup & Variants**:
  - **Phones (`A`, `S`, `Z`)**: Storage sizes & official colors
  - **Tablets (`Lite`, `A`, `FE`, `S`)**: Storage sizes & official colors
  - **Earbuds (`Regular`, `Pro`, `FE`, `On`)**: Official colors
  - **Smartwatches (`Regular 40mm/44mm`, `Classic 46mm`, `Ultra2 47mm`)**: Case sizes, Wi-Fi / BT vs. LTE, and official colors
- **Side-by-Side Comparison**: Compare up to 3 devices live with interactive variant/color switching, product photos, active deals, Store #268 stock, and structured specs.
- **Find Your Galaxy (Customer Needs Qualifier)**: 2-tap guided selling tool showing `#1 Best Match`, `Smart Step-Up`, floor talking point, and Galaxy Ecosystem attach ideas.
- **Zero-Key Photo Studio**: Copy/paste official BestBuy.com images (`Ctrl+V` or URL) directly into `assets/products/` for 100% offline bundling.
- **Sunday Price & Stock Board + `Sync Weekly Promos`**: Pre-loaded Best Buy pricing in `assets/products/floor-sheet.json`, tier-wide sale pricing across all colors, 1-tap Store #268 stock cycling, and optional Best Buy Developer API live sync.

## Run Locally on PC (Editing Prices & Photos)
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
Open `http://localhost:4173/`.

## Package & Install on Your Galaxy S Tablet (100% Offline)
1. Run the packager after adding photos or updating weekly prices:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\package-for-tablet.ps1
   ```
   This builds `dist-tablet/` (and `mx-sales-studio-tablet.zip`) with every saved photo in `assets/products/` and your current `floor-sheet.json` pre-cached in `sw.js`.
2. Host `dist-tablet/` on any free HTTPS static host—fastest is dragging `dist-tablet/` onto **Netlify Drop** (`https://app.netlify.com/drop`), or pushing to **GitHub Pages**, **Cloudflare Pages**, or **Firebase Hosting**.
3. Open your HTTPS URL on your **Galaxy S Tablet** in **Samsung Internet** or **Chrome**, then tap **Install app** / **Add page to Home screen**.
4. Open the **MX Studio** icon on your Home Screen—it launches full-screen, rotates smoothly between portrait and landscape, and works completely offline on the Best Buy sales floor!
