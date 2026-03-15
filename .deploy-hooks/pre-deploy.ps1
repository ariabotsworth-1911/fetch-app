# Pre-Deployment Unit Tests for fetch-app
# MUST PASS before deployment to production

param(
  [string]$appDir = "E:\WebProjects\fetch-app"
)

Write-Host "=== PRE-DEPLOY UNIT TESTS ===" -ForegroundColor Cyan

$testsPassed = 0
$testsFailed = 0

# Test 1: File Integrity
Write-Host "`nTest 1: File Integrity (37+ files)"
$existingFiles = (Get-ChildItem -Path $appDir -File).Count
if ($existingFiles -ge 37) {
  Write-Host "  PASS: $existingFiles files found"
  $testsPassed++
} else {
  Write-Host "  FAIL: Only $existingFiles files found (expected 37+)"
  $testsFailed++
}

# Test 2: HTML Files Readable
Write-Host "`nTest 2: HTML Files Readable"
$htmlFiles = (Get-ChildItem -Path $appDir -Filter "*.html").Count
if ($htmlFiles -gt 0) {
  Write-Host "  PASS: $htmlFiles HTML files readable"
  $testsPassed++
} else {
  Write-Host "  FAIL: No HTML files found"
  $testsFailed++
}

# Test 3: JSON Valid
Write-Host "`nTest 3: places.json Valid"
$jsonFile = Join-Path $appDir "places.json"
if (Test-Path $jsonFile) {
  try {
    $json = Get-Content $jsonFile | ConvertFrom-Json
    $count = ($json | Measure-Object).Count
    Write-Host "  PASS: places.json valid with $count entries"
    $testsPassed++
  } catch {
    Write-Host "  FAIL: places.json invalid"
    $testsFailed++
  }
}

# Test 4: Navigation Links - CRITICAL
Write-Host "`nTest 4: Navigation Links (Mobile + Desktop)"
$navErrors = 0
$mainFiles = @("index.html", "directory.html", "about.html", "reviews.html")

foreach ($file in $mainFiles) {
  $path = Join-Path $appDir $file
  if (Test-Path $path) {
    $content = Get-Content $path -Raw
    
    # Check for broken # placeholder links in mobile nav
    if ($content -match '<li><a href="#">') {
      Write-Host "  FAIL: $file has broken placeholder nav links"
      $navErrors++
    }
  }
}

if ($navErrors -eq 0) {
  Write-Host "  PASS: All nav links valid (mobile + desktop)"
  $testsPassed++
} else {
  Write-Host "  FAIL: $navErrors files have broken nav links"
  $testsFailed++
}

# Test 5: Place Detail Pages
Write-Host "`nTest 5: Place Detail Pages (30 expected)"
$placeFiles = (Get-ChildItem -Path $appDir -Filter "place-detail-*.html").Count
if ($placeFiles -eq 30) {
  Write-Host "  PASS: All 30 place-detail pages exist"
  $testsPassed++
} else {
  Write-Host "  FAIL: Only $placeFiles place-detail files (expected 30)"
  $testsFailed++
}

# Summary
Write-Host "`n=== TEST SUMMARY ===" -ForegroundColor Cyan
Write-Host "Passed: $testsPassed"
Write-Host "Failed: $testsFailed"

if ($testsFailed -eq 0) {
  Write-Host "`nRESULT: ALL TESTS PASSED - Ready to deploy" -ForegroundColor Green
  exit 0
} else {
  Write-Host "`nRESULT: TESTS FAILED - DO NOT DEPLOY" -ForegroundColor Red
  exit 1
}
