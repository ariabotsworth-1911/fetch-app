# post-deploy.ps1 -- Fetch App Post-Deploy Health Check
# Runs automatically after every deployment to verify the live site
# Usage: powershell -ExecutionPolicy Bypass -File post-deploy.ps1 [-BaseUrl "http://..."]

param(
  [string]$BaseUrl = "http://fetch-app.urbanmicrostreet.com"
)

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss UTC"
Write-Host ""
Write-Host "Fetch App Post-Deploy Health Check" -ForegroundColor Cyan
Write-Host "   Base URL: $BaseUrl" -ForegroundColor Gray
Write-Host "   Time:     $timestamp" -ForegroundColor Gray
Write-Host ""

$results = @()
$passed = 0
$failed = 0

function Test-Url {
  param([string]$Url, [string]$Label, [int]$MinBytes = 1000)
  try {
    $r = Invoke-WebRequest -Uri $Url -TimeoutSec 15 -UseBasicParsing -MaximumRedirection 5
    if ($r.StatusCode -eq 200 -and $r.Content.Length -ge $MinBytes) {
      Write-Host "  [OK] $Label ($($r.Content.Length.ToString('N0')) bytes)" -ForegroundColor Green
      return @{ pass=$true; url=$Url; label=$Label; status=$r.StatusCode; bytes=$r.Content.Length }
    } else {
      Write-Host "  [FAIL] $Label -- HTTP $($r.StatusCode), $($r.Content.Length) bytes (min $MinBytes)" -ForegroundColor Red
      return @{ pass=$false; url=$Url; label=$Label; status=$r.StatusCode; bytes=$r.Content.Length; error="Too small or bad status" }
    }
  } catch {
    Write-Host "  [FAIL] $Label -- $($_.Exception.Message)" -ForegroundColor Red
    return @{ pass=$false; url=$Url; label=$Label; status=0; bytes=0; error=$_.Exception.Message }
  }
}

# Critical pages
Write-Host "  Critical Pages:" -ForegroundColor Yellow
$criticalPages = @(
  @{ path="";               label="Home (root)";    minBytes=10000 },
  @{ path="index.html";     label="index.html";     minBytes=10000 },
  @{ path="directory.html"; label="directory.html"; minBytes=10000 },
  @{ path="about.html";     label="about.html";     minBytes=10000 },
  @{ path="reviews.html";   label="reviews.html";   minBytes=10000 },
  @{ path="places.json";    label="places.json";    minBytes=20000 }
)

foreach ($page in $criticalPages) {
  $url = if ($page.path -eq "") { $BaseUrl } else { "$BaseUrl/$($page.path)" }
  $r = Test-Url -Url $url -Label $page.label -MinBytes $page.minBytes
  $results += $r
  if ($r.pass) { $passed++ } else { $failed++ }
}

# 5 random place pages
Write-Host ""
Write-Host "  Random Place Pages (5 samples):" -ForegroundColor Yellow
$placePages = @(
  "place-detail-alum-rock-canyon-trail.html",
  "place-detail-bay-area-vet-emergency.html",
  "place-detail-bluebird-cafe.html",
  "place-detail-calero-county-park.html",
  "place-detail-camp-bow-wow.html",
  "place-detail-chromatic-coffee.html",
  "place-detail-coyote-lake-reservoir.html",
  "place-detail-doggie-do-good.html",
  "place-detail-emma-prusch-dog-area.html",
  "place-detail-hellyer-county-park.html",
  "place-detail-joseph-grant-county-park.html",
  "place-detail-lexington-reservoir.html",
  "place-detail-los-alamitos-creek-trail.html",
  "place-detail-los-gatos-creek-dog-park.html",
  "place-detail-original-gravity-public-house.html",
  "place-detail-paws-and-claws-spa.html",
  "place-detail-psycho-donuts.html",
  "place-detail-quicksilver-county-park.html",
  "place-detail-reed-street-dog-park.html",
  "place-detail-roys-station-coffee.html",
  "place-detail-ryland-park-dog-park.html",
  "place-detail-sierra-azul-open-space.html",
  "place-detail-sino-restaurant.html",
  "place-detail-stevens-creek-reservoir.html",
  "place-detail-the-bird-dog.html",
  "place-detail-the-grooming-gallery.html",
  "place-detail-the-pampered-pup.html",
  "place-detail-wag-hotel.html",
  "place-detail-willow-glen-vet.html",
  "place-detail-willow-street-coffee.html"
)

$sample = $placePages | Get-Random -Count 5
foreach ($page in $sample) {
  $label = $page -replace "place-detail-", "" -replace ".html", "" -replace "-", " "
  $label = (Get-Culture).TextInfo.ToTitleCase($label)
  $r = Test-Url -Url "$BaseUrl/$page" -Label $label -MinBytes 10000
  $results += $r
  if ($r.pass) { $passed++ } else { $failed++ }
}

# Data check
Write-Host ""
Write-Host "  Data Integrity:" -ForegroundColor Yellow
try {
  $jsonResponse = Invoke-WebRequest -Uri "$BaseUrl/places.json" -TimeoutSec 15 -UseBasicParsing
  $data = $jsonResponse.Content | ConvertFrom-Json
  $placeCount = if ($data -is [array]) { $data.Count } else { ($data | Get-Member -MemberType NoteProperty).Count }
  if ($placeCount -ge 30) {
    Write-Host "  [OK] places.json valid -- $placeCount places" -ForegroundColor Green
    $results += @{ pass=$true; url="$BaseUrl/places.json"; label="Data: $placeCount places"; status=200; bytes=0 }
    $passed++
  } else {
    Write-Host "  [FAIL] places.json has only $placeCount places (expected >=30)" -ForegroundColor Red
    $results += @{ pass=$false; url="$BaseUrl/places.json"; label="Data integrity"; error="Only $placeCount places" }
    $failed++
  }
} catch {
  Write-Host "  [FAIL] Could not validate places.json: $($_.Exception.Message)" -ForegroundColor Red
  $results += @{ pass=$false; label="Data integrity"; error=$_.Exception.Message }
  $failed++
}

# Summary
$total = $passed + $failed
Write-Host ""
Write-Host "-----------------------------------------" -ForegroundColor DarkGray
if ($failed -eq 0) {
  Write-Host "  ALL PASSED: $total/$total checks" -ForegroundColor Green
} else {
  Write-Host "  FAILED: $failed/$total checks failed" -ForegroundColor Red
}
Write-Host ""

# Save results log
$logPath = Join-Path $PSScriptRoot "test-results.json"
$logEntry = @{
  timestamp = (Get-Date -Format "o")
  baseUrl = $BaseUrl
  passed = $passed
  failed = $failed
  total = $total
}

$existingLog = @()
if (Test-Path $logPath) {
  try { $existingLog = (Get-Content $logPath -Raw | ConvertFrom-Json) } catch {}
}

$allLogs = @($logEntry) + @($existingLog) | Select-Object -First 10
$allLogs | ConvertTo-Json -Depth 5 | Set-Content $logPath -Encoding UTF8
Write-Host "  Results saved to: $logPath" -ForegroundColor Gray
Write-Host ""

if ($failed -gt 0) { exit 1 } else { exit 0 }
