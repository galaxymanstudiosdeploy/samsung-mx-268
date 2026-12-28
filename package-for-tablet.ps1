<#
.SYNOPSIS
  Packages Galaxy MX Sales Studio (including all saved BestBuy.com photos in assets/products/
  and your current floor-sheet.json weekly prices) into a standalone offline-ready PWA bundle
  for your Samsung Galaxy S Tablet.
#>

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Dist = Join-Path $Root 'dist-tablet'
$ZipPath = Join-Path $Root 'mx-sales-studio-tablet.zip'

if (Test-Path $Dist) {
  Remove-Item -Path $Dist -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $Dist | Out-Null

# Copy app files
Copy-Item (Join-Path $Root 'index.html') $Dist
Copy-Item (Join-Path $Root 'manifest.webmanifest') $Dist
if (Test-Path (Join-Path $Root '.nojekyll')) {
  Copy-Item (Join-Path $Root '.nojekyll') $Dist
}
Copy-Item (Join-Path $Root 'styles') (Join-Path $Dist 'styles') -Recurse
Copy-Item (Join-Path $Root 'src') (Join-Path $Dist 'src') -Recurse
Copy-Item (Join-Path $Root 'assets') (Join-Path $Dist 'assets') -Recurse

# Collect every saved product photo + manifests so Galaxy Tab S caches 100% offline on install
$ProductFiles = @()
$ProductsDir = Join-Path $Dist 'assets\products'
if (Test-Path $ProductsDir) {
  $ProductFiles = Get-ChildItem -Path $ProductsDir -File | ForEach-Object {
    "./assets/products/$($_.Name)"
  }
}

$BuildId = (Get-Date).ToString('yyyyMMdd-HHmmss')
$BasePrecache = @(
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './styles/tokens.css',
  './styles/layout.css',
  './styles/components.css',
  './src/data/catalog.js',
  './src/data/sellingData.js',
  './src/components/icons.js',
  './src/services/nativeBridge.js',
  './src/services/feedImporter.js',
  './src/services/bestbuy.js',
  './src/services/floorStore.js',
  './src/services/basketStore.js',
  './src/views/compareView.js',
  './src/views/qualifierView.js',
  './src/views/basketView.js',
  './src/app.js'
)
$AllPrecache = @($BasePrecache + $ProductFiles)
$PrecacheJs = ($AllPrecache | ForEach-Object { "  '$_'" }) -join ",`n"

$SwContent = @"
const CACHE_NAME = 'mx-sales-studio-tablet-$BuildId';
const PRECACHE_URLS = [
$PrecacheJs
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) return;

  if (
    url.pathname.endsWith('/assets/products/manifest.json') ||
    url.pathname.endsWith('/assets/products/floor-sheet.json')
  ) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
"@

[System.IO.File]::WriteAllText((Join-Path $Dist 'sw.js'), $SwContent, [System.Text.Encoding]::UTF8)

if (Test-Path $ZipPath) {
  Remove-Item -Path $ZipPath -Force
}
Compress-Archive -Path "$Dist\*" -DestinationPath $ZipPath -Force

$PhotoCount = ($ProductFiles | Where-Object { $_ -notmatch '\.json$' }).Count
Write-Host ""
Write-Host "Galaxy Tab S Offline Package Ready!" -ForegroundColor Green
Write-Host "  Folder : $Dist" -ForegroundColor Cyan
Write-Host "  Archive: $ZipPath" -ForegroundColor Cyan
Write-Host "  Bundled: $PhotoCount product photos + floor-sheet.json + full offline SW cache" -ForegroundColor White
Write-Host ""
Write-Host "Easiest way to install on your Galaxy S Tablet:" -ForegroundColor Yellow
Write-Host "  1. Drag the 'dist-tablet' folder onto https://app.netlify.com/drop (free HTTPS URL)"
Write-Host "     (or deploy 'dist-tablet' to GitHub Pages / Cloudflare Pages / Firebase Hosting)."
Write-Host "  2. Open that HTTPS URL on your Galaxy S Tablet in Samsung Internet or Chrome."
Write-Host "  3. Tap the install icon / Menu -> 'Add page to Home screen' (or 'Install app')."
Write-Host "  4. Launches full-screen from your Home Screen and works 100% offline on the sales floor!"
