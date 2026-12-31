param(
  [int]$Port = 4173
)

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProductsDir = Join-Path $Root 'assets\products'
$ManifestPath = Join-Path $ProductsDir 'manifest.json'
$FloorSheetPath = Join-Path $ProductsDir 'floor-sheet.json'

if (-not (Test-Path $ProductsDir)) {
  New-Item -ItemType Directory -Force -Path $ProductsDir | Out-Null
}
if (-not (Test-Path $ManifestPath)) {
  '{}' | Set-Content -Path $ManifestPath -Encoding UTF8
}
if (-not (Test-Path $FloorSheetPath)) {
  '{"version":3,"tierPricing":{},"variantOverrides":{}}' | Set-Content -Path $FloorSheetPath -Encoding UTF8
}

$MimeTypes = @{
  '.html'        = 'text/html; charset=utf-8'
  '.css'         = 'text/css; charset=utf-8'
  '.js'          = 'application/javascript; charset=utf-8'
  '.json'        = 'application/json; charset=utf-8'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.svg'         = 'image/svg+xml'
  '.png'         = 'image/png'
  '.jpg'         = 'image/jpeg'
  '.jpeg'        = 'image/jpeg'
  '.webp'        = 'image/webp'
  '.gif'         = 'image/gif'
  '.avif'        = 'image/avif'
  '.ico'         = 'image/x-icon'
}

function Send-JsonResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$JsonBody
  )
  $Response.StatusCode = $StatusCode
  $Response.ContentType = 'application/json; charset=utf-8'
  $Response.Headers.Add('Cache-Control', 'no-store')
  $Bytes = [System.Text.Encoding]::UTF8.GetBytes($JsonBody)
  $Response.ContentLength64 = $Bytes.Length
  $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
  $Response.Close()
}

function Read-RequestBody {
  param([System.Net.HttpListenerRequest]$Request)
  $Reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
  $Text = $Reader.ReadToEnd()
  $Reader.Close()
  return $Text
}

function Get-PhotoManifestHash {
  $Map = @{}
  if (Test-Path $ManifestPath) {
    try {
      $Raw = Get-Content -Path $ManifestPath -Raw -Encoding UTF8
      if (-not [string]::IsNullOrWhiteSpace($Raw)) {
        $Obj = $Raw | ConvertFrom-Json
        if ($Obj) {
          foreach ($Prop in $Obj.PSObject.Properties) {
            $Map[$Prop.Name] = $Prop.Value
          }
        }
      }
    } catch {}
  }
  return $Map
}

function Save-PhotoManifestHash {
  param([hashtable]$Map)
  $Json = if ($Map.Count -eq 0) { '{}' } else { $Map | ConvertTo-Json -Depth 4 }
  [System.IO.File]::WriteAllText($ManifestPath, $Json, [System.Text.UTF8Encoding]::new($false))
}

function Convert-KeyToSlug {
  param([string]$Key)
  $Slug = ($Key.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
  if ([string]::IsNullOrWhiteSpace($Slug)) { $Slug = 'product-' + [Guid]::NewGuid().ToString('N').Substring(0, 8) }
  if ($Slug.Length -gt 80) { $Slug = $Slug.Substring(0, 80).Trim('-') }
  return $Slug
}

function Get-ExtFromMime {
  param([string]$Mime)
  $m = ($Mime -split ';')[0].Trim().ToLowerInvariant()
  switch ($m) {
    'image/png'  { return '.png' }
    'image/webp' { return '.webp' }
    'image/gif'  { return '.gif' }
    'image/avif' { return '.avif' }
    default      { return '.jpg' }
  }
}

function Handle-FloorApi {
  param(
    [System.Net.HttpListenerContext]$Context,
    [string]$SubPath
  )

  if ($SubPath -eq 'get' -and $Context.Request.HttpMethod -eq 'GET') {
    $Raw = if (Test-Path $FloorSheetPath) {
      Get-Content -Path $FloorSheetPath -Raw -Encoding UTF8
    } else {
      '{"version":3,"tierPricing":{},"variantOverrides":{}}'
    }
    Send-JsonResponse -Response $Context.Response -StatusCode 200 -JsonBody $Raw
    return
  }

  if ($SubPath -eq 'save' -and $Context.Request.HttpMethod -eq 'POST') {
    try {
      $BodyText = Read-RequestBody -Request $Context.Request
      $Parsed = $BodyText | ConvertFrom-Json
      if (-not $Parsed) {
        Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Invalid JSON"}'
        return
      }
      $Pretty = $Parsed | ConvertTo-Json -Depth 10
      [System.IO.File]::WriteAllText($FloorSheetPath, $Pretty, [System.Text.UTF8Encoding]::new($false))
      Send-JsonResponse -Response $Context.Response -StatusCode 200 -JsonBody '{"ok":true,"path":"./assets/products/floor-sheet.json"}'
    } catch {
      Send-JsonResponse -Response $Context.Response -StatusCode 500 -JsonBody ('{"ok":false,"error":"' + ($_.Exception.Message -replace '"', "'") + '"}')
    }
    return
  }

  Send-JsonResponse -Response $Context.Response -StatusCode 404 -JsonBody '{"ok":false,"error":"Unknown floor route"}'
}

function Handle-PhotosApi {
  param(
    [System.Net.HttpListenerContext]$Context,
    [string]$SubPath
  )

  if ($SubPath -eq 'list' -and $Context.Request.HttpMethod -eq 'GET') {
    $Map = Get-PhotoManifestHash
    $Payload = @{ ok = $true; photos = $Map } | ConvertTo-Json -Depth 5 -Compress
    Send-JsonResponse -Response $Context.Response -StatusCode 200 -JsonBody $Payload
    return
  }

  if ($SubPath -eq 'save' -and $Context.Request.HttpMethod -eq 'POST') {
    try {
      $BodyText = Read-RequestBody -Request $Context.Request
      $Req = $BodyText | ConvertFrom-Json
      $Key = [string]$Req.colorPhotoKey
      if ([string]::IsNullOrWhiteSpace($Key)) {
        Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Missing colorPhotoKey"}'
        return
      }

      $Slug = Convert-KeyToSlug -Key $Key
      $ImgBytes = $null
      $Ext = '.webp'

      if (-not [string]::IsNullOrWhiteSpace([string]$Req.dataUrl)) {
        $DataUrl = [string]$Req.dataUrl
        if ($DataUrl -match '^data:(image/[a-zA-Z0-9.+-]+);base64,(.+)$') {
          $Mime = $Matches[1]
          $Base64 = $Matches[2]
          $Ext = Get-ExtFromMime -Mime $Mime
          $ImgBytes = [Convert]::FromBase64String($Base64)
        } else {
          Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Invalid image data URL"}'
          return
        }
      } elseif (-not [string]::IsNullOrWhiteSpace([string]$Req.imageUrl)) {
        $ImgUrl = ([string]$Req.imageUrl).Trim()
        if ($ImgUrl -notmatch '^https?://') {
          Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Image URL must start with http:// or https://"}'
          return
        }
        $WebReq = [System.Net.HttpWebRequest]::Create($ImgUrl)
        $WebReq.Method = 'GET'
        $WebReq.Timeout = 15000
        $WebReq.UserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
        $WebReq.Accept = 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
        try {
          $WebRes = $WebReq.GetResponse()
          try {
            $ContentType = [string]$WebRes.ContentType
            if (-not $ContentType.ToLowerInvariant().StartsWith('image/')) {
              Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"That link did not return an image. Right-click the photo itself and choose Copy image address (or Copy image)."}'
              return
            }
            $Ext = Get-ExtFromMime -Mime $ContentType
            $MemStream = New-Object System.IO.MemoryStream
            $WebRes.GetResponseStream().CopyTo($MemStream)
            $ImgBytes = $MemStream.ToArray()
            $MemStream.Close()
          } finally {
            $WebRes.Close()
          }
        } catch {
          Send-JsonResponse -Response $Context.Response -StatusCode 502 -JsonBody ('{"ok":false,"error":"Could not download that image URL (' + ($_.Exception.Message -replace '"', "'") + '). Try right-click Copy image + Ctrl+V instead."}')
          return
        }
      } else {
        Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Provide an imageUrl or dataUrl"}'
        return
      }

      if (-not $ImgBytes -or $ImgBytes.Length -eq 0) {
        Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Empty image payload"}'
        return
      }
      if ($ImgBytes.Length -gt 10485760) {
        Send-JsonResponse -Response $Context.Response -StatusCode 413 -JsonBody '{"ok":false,"error":"Image exceeds 10MB limit"}'
        return
      }

      # Clean any previous extension for this slug
      Get-ChildItem -Path $ProductsDir -Filter "$Slug.*" -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

      $FileName = "$Slug$Ext"
      $TargetFile = Join-Path $ProductsDir $FileName
      [System.IO.File]::WriteAllBytes($TargetFile, $ImgBytes)

      $RelPath = "./assets/products/$FileName"
      $Map = Get-PhotoManifestHash
      $Map[$Key] = $RelPath
      Save-PhotoManifestHash -Map $Map

      $Payload = @{
        ok            = $true
        colorPhotoKey = $Key
        localPath     = $RelPath
        bytes         = $ImgBytes.Length
      } | ConvertTo-Json -Depth 4 -Compress
      Send-JsonResponse -Response $Context.Response -StatusCode 200 -JsonBody $Payload
    } catch {
      Send-JsonResponse -Response $Context.Response -StatusCode 500 -JsonBody ('{"ok":false,"error":"' + ($_.Exception.Message -replace '"', "'") + '"}')
    }
    return
  }

  if ($SubPath -eq 'delete' -and $Context.Request.HttpMethod -eq 'POST') {
    try {
      $BodyText = Read-RequestBody -Request $Context.Request
      $Req = $BodyText | ConvertFrom-Json
      $Key = [string]$Req.colorPhotoKey
      if ([string]::IsNullOrWhiteSpace($Key)) {
        Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"ok":false,"error":"Missing colorPhotoKey"}'
        return
      }
      $Slug = Convert-KeyToSlug -Key $Key
      Get-ChildItem -Path $ProductsDir -Filter "$Slug.*" -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue
      $Map = Get-PhotoManifestHash
      if ($Map.ContainsKey($Key)) { $Map.Remove($Key) }
      Save-PhotoManifestHash -Map $Map
      Send-JsonResponse -Response $Context.Response -StatusCode 200 -JsonBody '{"ok":true}'
    } catch {
      Send-JsonResponse -Response $Context.Response -StatusCode 500 -JsonBody ('{"ok":false,"error":"' + ($_.Exception.Message -replace '"', "'") + '"}')
    }
    return
  }

  Send-JsonResponse -Response $Context.Response -StatusCode 404 -JsonBody '{"ok":false,"error":"Unknown photos route"}'
}

function Invoke-BestBuyJson {
  param([string]$Url)
  $Req = [System.Net.HttpWebRequest]::Create($Url)
  $Req.Method = 'GET'
  $Req.Timeout = 15000
  $Req.UserAgent = 'Galaxy-MX-Sales-Studio/0.3'
  $Req.Accept = 'application/json'
  try {
    $Res = $Req.GetResponse()
    try {
      $Reader = New-Object System.IO.StreamReader($Res.GetResponseStream(), [System.Text.Encoding]::UTF8)
      $Body = $Reader.ReadToEnd()
      $Reader.Close()
      return @{ Status = [int]$Res.StatusCode; Body = $Body; Ok = $true }
    } finally {
      $Res.Close()
    }
  } catch [System.Net.WebException] {
    $Status = 502
    $ErrBody = '{"error":"Unable to reach api.bestbuy.com"}'
    if ($_.Exception.Response) {
      $ErrRes = $_.Exception.Response
      $Status = [int]$ErrRes.StatusCode
      try {
        $Reader = New-Object System.IO.StreamReader($ErrRes.GetResponseStream(), [System.Text.Encoding]::UTF8)
        $ErrBody = $Reader.ReadToEnd()
        $Reader.Close()
      } catch {}
    }
    return @{ Status = $Status; Body = $ErrBody; Ok = $false }
  }
}

function Handle-BestBuyApi {
  param(
    [System.Net.HttpListenerContext]$Context,
    [string]$SubPath
  )
  $Query = $Context.Request.QueryString
  $ApiKey = $Context.Request.Headers['X-BBY-API-Key']
  if ([string]::IsNullOrWhiteSpace($ApiKey)) { $ApiKey = $env:BESTBUY_API_KEY }
  if ([string]::IsNullOrWhiteSpace($ApiKey)) {
    Send-JsonResponse -Response $Context.Response -StatusCode 401 -JsonBody '{"error":"Missing Best Buy API key."}'
    return
  }

  $SafeKey = [System.Uri]::EscapeDataString($ApiKey.Trim())
  $StoreId = if ([string]::IsNullOrWhiteSpace($Query['storeId'])) { '268' } else { ($Query['storeId'] -replace '[^0-9]', '') }
  if ([string]::IsNullOrWhiteSpace($StoreId)) { $StoreId = '268' }

  if ($SubPath -eq 'store') {
    $StoreUrl = "https://api.bestbuy.com/v1/stores(storeId=$StoreId)?format=json&show=storeId,name,longName,address,city,region,postalCode,phone,hours,hoursAmPm&apiKey=$SafeKey"
    $Res = Invoke-BestBuyJson -Url $StoreUrl
    Send-JsonResponse -Response $Context.Response -StatusCode $Res.Status -JsonBody $Res.Body
    return
  }

  if ($SubPath -eq 'products') {
    $FilterExpr = $Query['filter']
    $PageSize = if ([string]::IsNullOrWhiteSpace($Query['pageSize'])) { '25' } else { ($Query['pageSize'] -replace '[^0-9]', '') }
    if ([string]::IsNullOrWhiteSpace($PageSize)) { $PageSize = '25' }
    if ([string]::IsNullOrWhiteSpace($FilterExpr)) {
      Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"error":"Missing filter expression."}'
      return
    }

    $ShowFields = 'sku,name,modelNumber,manufacturer,color,regularPrice,salePrice,onSale,dollarSavings,percentSavings,image,largeImage,largeFrontImage,thumbnailImage,url,mobileUrl,onlineAvailability,inStoreAvailability,inStorePickup,condition,customerReviewAverage,customerReviewCount,categoryPath.id,categoryPath.name'
    $EncodedFilter = [System.Uri]::EscapeUriString($FilterExpr)
    $ProductsUrl = "https://api.bestbuy.com/v1/products($EncodedFilter)?format=json&pageSize=$PageSize&sort=bestSellingRank.asc&show=$ShowFields&apiKey=$SafeKey"
    $ProdRes = Invoke-BestBuyJson -Url $ProductsUrl

    if (-not $ProdRes.Ok) {
      Send-JsonResponse -Response $Context.Response -StatusCode $ProdRes.Status -JsonBody $ProdRes.Body
      return
    }

    try {
      $Parsed = $ProdRes.Body | ConvertFrom-Json
      $Products = @($Parsed.products)
      $SkuList = @($Products | ForEach-Object { $_.sku } | Where-Object { $_ } | Select-Object -Unique)

      $InStockSkuSet = @{}
      $StoreMeta = $null
      $AvailabilityChecked = $false

      if ($SkuList.Count -gt 0) {
        $SkuCsv = ($SkuList -join ',')
        $AvailUrl = "https://api.bestbuy.com/v1/stores(storeId=$StoreId)+products(sku%20in($SkuCsv))?format=json&show=storeId,name,city,region,products.sku,products.salePrice,products.regularPrice&apiKey=$SafeKey"
        $AvailRes = Invoke-BestBuyJson -Url $AvailUrl
        if ($AvailRes.Ok) {
          $AvailabilityChecked = $true
          $AvailJson = $AvailRes.Body | ConvertFrom-Json
          if ($AvailJson.stores -and $AvailJson.stores.Count -gt 0) {
            $StoreNode = $AvailJson.stores[0]
            $StoreMeta = @{
              storeId = $StoreNode.storeId
              name    = $StoreNode.name
              city    = $StoreNode.city
              region  = $StoreNode.region
            }
            foreach ($p in @($StoreNode.products)) {
              if ($p.sku) { $InStockSkuSet["$($p.sku)"] = $true }
            }
          }
        }
      }

      $Enriched = @()
      foreach ($p in $Products) {
        $skuStr = "$($p.sku)"
        $inStoreNow = $InStockSkuSet.ContainsKey($skuStr)
        $p | Add-Member -NotePropertyName 'storeId' -NotePropertyValue ([int]$StoreId) -Force
        $p | Add-Member -NotePropertyName 'inStockAtStore' -NotePropertyValue $inStoreNow -Force
        $p | Add-Member -NotePropertyName 'storeAvailabilityChecked' -NotePropertyValue $AvailabilityChecked -Force
        $Enriched += $p
      }

      $Payload = @{
        storeId             = [int]$StoreId
        store               = $StoreMeta
        availabilityChecked = $AvailabilityChecked
        fetchedAt           = (Get-Date).ToUniversalTime().ToString('o')
        total               = $Parsed.total
        products            = $Enriched
      } | ConvertTo-Json -Depth 10 -Compress

      Send-JsonResponse -Response $Context.Response -StatusCode 200 -JsonBody $Payload
    } catch {
      Send-JsonResponse -Response $Context.Response -StatusCode 500 -JsonBody ('{"error":"Failed to enrich store availability: ' + ($_.Exception.Message -replace '"', "'") + '"}')
    }
    return
  }

  Send-JsonResponse -Response $Context.Response -StatusCode 404 -JsonBody '{"error":"Unknown Best Buy proxy route"}'
}

function Handle-FeedApi {
  param(
    [System.Net.HttpListenerContext]$Context,
    [string]$SubPath
  )

  if ($SubPath -ne 'fetch') {
    Send-JsonResponse -Response $Context.Response -StatusCode 404 -JsonBody '{"error":"Unknown feed route"}'
    return
  }

  $TargetUrl = [System.Web.HttpUtility]::ParseQueryString($Context.Request.Url.Query)['url']
  if ([string]::IsNullOrWhiteSpace($TargetUrl)) {
    Send-JsonResponse -Response $Context.Response -StatusCode 400 -JsonBody '{"error":"Missing url parameter"}'
    return
  }

  try {
    $Uri = [System.Uri]$TargetUrl
    $HostLower = $Uri.Host.ToLowerInvariant()
    $Allowed = (
      $Uri.Scheme -eq 'https' -and (
        $HostLower -eq 'docs.google.com' -or
        $HostLower.EndsWith('.googleusercontent.com') -or
        $HostLower -eq 'cloud.scrapehero.com' -or
        $HostLower -eq 'app.scrapehero.com' -or
        $HostLower -eq 'raw.githubusercontent.com' -or
        $HostLower -eq 'galaxymanstudiosdeploy.github.io'
      )
    )
    if (-not $Allowed) {
      Send-JsonResponse -Response $Context.Response -StatusCode 403 -JsonBody '{"error":"Feed host not allowed. Supported: Google Sheets (docs.google.com), ScrapeHero Cloud, GitHub."}'
      return
    }

    $Resp = Invoke-WebRequest -Uri $TargetUrl -UseBasicParsing -MaximumRedirection 5 -TimeoutSec 20 -Headers @{
      'Accept'     = 'text/csv, application/json, text/plain, */*'
      'User-Agent' = 'SamsungMXAdvisory268/1.20'
    }
    $BodyText = [string]$Resp.Content
    $Bytes = [System.Text.Encoding]::UTF8.GetBytes($BodyText)
    $Context.Response.StatusCode = 200
    $Context.Response.ContentType = 'text/plain; charset=utf-8'
    $Context.Response.Headers.Add('Cache-Control', 'no-store')
    $Context.Response.ContentLength64 = $Bytes.Length
    $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Context.Response.Close()
  } catch {
    Send-JsonResponse -Response $Context.Response -StatusCode 502 -JsonBody ('{"error":"Feed fetch failed: ' + ($_.Exception.Message -replace '"', "'") + '"}')
  }
}

$Listener = [System.Net.HttpListener]::new()
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()

Write-Host "Galaxy MX Sales Studio running at http://localhost:$Port/" -ForegroundColor Cyan
Write-Host "Zero-Key Photo Studio saver active at http://localhost:$Port/api/photos/*" -ForegroundColor Green
Write-Host "Best Buy API proxy active at http://localhost:$Port/api/bestbuy/*" -ForegroundColor DarkCyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    try {
      $RawPath = $Context.Request.Url.AbsolutePath

      if ($RawPath -like '/api/floor/*') {
        $SubPath = $RawPath.Substring('/api/floor/'.Length).Trim('/')
        Handle-FloorApi -Context $Context -SubPath $SubPath
        continue
      }

      if ($RawPath -like '/api/photos/*') {
        $SubPath = $RawPath.Substring('/api/photos/'.Length).Trim('/')
        Handle-PhotosApi -Context $Context -SubPath $SubPath
        continue
      }

      if ($RawPath -like '/api/feed/*') {
        $SubPath = $RawPath.Substring('/api/feed/'.Length).Trim('/')
        Handle-FeedApi -Context $Context -SubPath $SubPath
        continue
      }

      if ($RawPath -like '/api/bestbuy/*') {
        $SubPath = $RawPath.Substring('/api/bestbuy/'.Length).Trim('/')
        Handle-BestBuyApi -Context $Context -SubPath $SubPath
        continue
      }

      $ReqPath = $RawPath.TrimStart('/')
      if ([string]::IsNullOrWhiteSpace($ReqPath)) { $ReqPath = 'index.html' }

      $SafePath = Join-Path $Root ($ReqPath -replace '/', '\')
      $FullRoot = [System.IO.Path]::GetFullPath($Root)
      $FullTarget = [System.IO.Path]::GetFullPath($SafePath)

      if (-not $FullTarget.StartsWith($FullRoot, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $FullTarget -PathType Leaf)) {
        $Context.Response.StatusCode = 404
        $Bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        $Context.Response.Close()
        continue
      }

      $Ext = [System.IO.Path]::GetExtension($FullTarget).ToLowerInvariant()
      $Context.Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
      $Context.Response.Headers.Add('Cache-Control', 'no-cache')
      $Bytes = [System.IO.File]::ReadAllBytes($FullTarget)
      $Context.Response.ContentLength64 = $Bytes.Length
      $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
      $Context.Response.Close()
    } catch {
      try { $Context.Response.Abort() } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
