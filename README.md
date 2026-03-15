# Fetch App — Dog-Friendly Places in San Jose

A mobile-first web app listing 30 dog-friendly places in San Jose: parks, trails, cafes, restaurants, and pet services.

**Live site:** http://fetch-app.urbanmicrostreet.com

---

## Project Structure

```
fetch-app/
  index.html              -- Home / landing page
  directory.html          -- Browse all 30 places
  about.html              -- How It Works
  reviews.html            -- User reviews
  place-detail.html       -- Place detail template
  place-detail-*.html     -- 30 individual place pages (auto-generated)
  places.json             -- All place data (30 places)
  generate-pages.js       -- Page generator script

  tests/
    test-runner.html      -- Browser-based test UI
    test-suite.js         -- Automated test suite (all categories)
    test-pages.json       -- Page manifest for tests

  .deploy-hooks/
    pre-deploy.ps1        -- Pre-deploy validation (run before upload)
    post-deploy.ps1       -- Post-deploy health check (run after upload)
    test-results.json     -- Auto-saved test results log
```

---

## Deployment

### 1. Pre-Deploy Validation (local)

Run before uploading to catch issues early:

```powershell
powershell -ExecutionPolicy Bypass -File .deploy-hooks\pre-deploy.ps1 -SourceDir "E:\WebProjects\fetch-app"
```

Checks:
- All required files exist and are non-empty
- All 30 place detail pages present
- places.json is valid JSON with required fields
- No secrets in source files
- All HTML files have meta viewport

### 2. Deploy via FTPS

```powershell
# From workspace root:
node skills/deploy/deploy.js --source E:\WebProjects\fetch-app --site fetch-app

# With HTTP verification:
node skills/deploy/deploy.js --source E:\WebProjects\fetch-app --site fetch-app --verify-url http://fetch-app.urbanmicrostreet.com

# Dry run (no upload):
node skills/deploy/deploy.js --source E:\WebProjects\fetch-app --site fetch-app --dry-run
```

### 3. Post-Deploy Health Check (live)

Run after deployment to verify everything is up:

```powershell
powershell -ExecutionPolicy Bypass -File .deploy-hooks\post-deploy.ps1
```

Checks:
- Root URL, index.html, directory.html, about.html, reviews.html (HTTP 200)
- 5 random place detail pages (HTTP 200, >10KB)
- places.json loads and has 30 places

---

## Testing Framework

### Browser Tests (full suite)

Open in browser: http://fetch-app.urbanmicrostreet.com/tests/test-runner.html

Or open locally: `E:\WebProjects\fetch-app\tests\test-runner.html`

Click **Run All Tests** for the full suite, or **Health Check** for a quick pass.

### Test Categories

| Category | Tests | What It Checks |
|----------|-------|----------------|
| Page Load | 3 | All 35 HTML pages return HTTP 200 with correct size |
| Link Integrity | 3 | Internal links valid, places.json loads, no orphans |
| Data Integrity | 3 | 30 places have required fields, all have detail pages |
| HTML Structure | 3 | Title tags, meta viewport, nav consistency |
| Health Check | 1 | Quick: root + directory + 5 random places |

### Expected Output (all passing)

```
[OK] 35/35 pages load (HTTP 200)
[OK] All internal links valid (0 broken)
[OK] places.json valid -- 30 places
[OK] All 30 places have required fields
[OK] All places have live detail pages
[OK] All 35 HTML pages have valid <title> tags
[OK] All pages have meta viewport
[OK] Navigation consistent across 4 core pages
[OK] Root serves 24,952 bytes
[OK] No pages return 404
[OK] No orphaned place detail pages
[OK] Health check passed: 11/11 URLs healthy
```

---

## Regenerating Place Pages

If places.json changes, regenerate all place detail pages:

```powershell
cd E:\WebProjects\fetch-app
node generate-pages.js
```

Then redeploy and run health check.

---

## Server Info

- **Host:** ftp.movarto.com (FTPS, port 21)
- **Remote path:** /public_html/fetch-app/
- **IP:** 143.95.238.99
- **cPanel:** cpanel.movarto.com
