/**
 * Fetch App Test Suite
 * Browser-based automated tests for fetch-app.urbanmicrostreet.com
 * 
 * Usage: Load test-runner.html in a browser, or call runAllTests() manually.
 * Reports are saved to localStorage and displayed in the UI.
 */

const BASE_URL = 'http://fetch-app.urbanmicrostreet.com';

// ─── Test Registry ────────────────────────────────────────────────────────────

const tests = [];

function addTest(category, name, fn) {
  tests.push({ category, name, fn });
}

// ─── Utilities ────────────────────────────────────────────────────────────────

async function fetchPage(path, opts = {}) {
  const url = path.startsWith('http') ? path : `${BASE_URL}/${path}`;
  try {
    const r = await fetch(url, { cache: 'no-store', ...opts });
    const text = await r.text();
    return { ok: true, status: r.status, size: text.length, text, headers: r.headers, url };
  } catch (e) {
    return { ok: false, error: e.message, status: 0, size: 0, text: '', url };
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── 1. Page Load Tests ───────────────────────────────────────────────────────

const allPages = [
  { path: 'index.html',        title: 'Home',                    minBytes: 10000 },
  { path: 'directory.html',    title: 'Browse All',              minBytes: 10000 },
  { path: 'about.html',        title: 'How It Works',            minBytes: 10000 },
  { path: 'reviews.html',      title: 'Reviews',                 minBytes: 10000 },
  { path: 'place-detail.html', title: 'Place Detail Template',   minBytes: 8000  },
  { path: 'place-detail-alum-rock-canyon-trail.html',          title: 'Alum Rock Canyon Trail',        minBytes: 10000 },
  { path: 'place-detail-bay-area-vet-emergency.html',          title: 'Bay Area Vet Emergency',        minBytes: 10000 },
  { path: 'place-detail-bluebird-cafe.html',                   title: 'Bluebird Cafe',                 minBytes: 10000 },
  { path: 'place-detail-calero-county-park.html',              title: 'Calero County Park',            minBytes: 10000 },
  { path: 'place-detail-camp-bow-wow.html',                    title: 'Camp Bow Wow',                  minBytes: 10000 },
  { path: 'place-detail-chromatic-coffee.html',                title: 'Chromatic Coffee',              minBytes: 10000 },
  { path: 'place-detail-coyote-lake-reservoir.html',           title: 'Coyote Lake Reservoir',         minBytes: 10000 },
  { path: 'place-detail-doggie-do-good.html',                  title: 'Doggie Do Good',                minBytes: 10000 },
  { path: 'place-detail-emma-prusch-dog-area.html',            title: 'Emma Prusch Dog Area',          minBytes: 10000 },
  { path: 'place-detail-hellyer-county-park.html',             title: 'Hellyer County Park',           minBytes: 10000 },
  { path: 'place-detail-joseph-grant-county-park.html',        title: 'Joseph Grant County Park',      minBytes: 10000 },
  { path: 'place-detail-lexington-reservoir.html',             title: 'Lexington Reservoir',           minBytes: 10000 },
  { path: 'place-detail-los-alamitos-creek-trail.html',        title: 'Los Alamitos Creek Trail',      minBytes: 10000 },
  { path: 'place-detail-los-gatos-creek-dog-park.html',        title: 'Los Gatos Creek Dog Park',      minBytes: 10000 },
  { path: 'place-detail-original-gravity-public-house.html',   title: 'Original Gravity Public House', minBytes: 10000 },
  { path: 'place-detail-paws-and-claws-spa.html',              title: 'Paws and Claws Spa',            minBytes: 10000 },
  { path: 'place-detail-psycho-donuts.html',                   title: 'Psycho Donuts',                 minBytes: 10000 },
  { path: 'place-detail-quicksilver-county-park.html',         title: 'Quicksilver County Park',       minBytes: 10000 },
  { path: 'place-detail-reed-street-dog-park.html',            title: 'Reed Street Dog Park',          minBytes: 10000 },
  { path: 'place-detail-roys-station-coffee.html',             title: "Roy's Station Coffee",          minBytes: 10000 },
  { path: 'place-detail-ryland-park-dog-park.html',            title: 'Ryland Park Dog Park',          minBytes: 10000 },
  { path: 'place-detail-sierra-azul-open-space.html',          title: 'Sierra Azul Open Space',        minBytes: 10000 },
  { path: 'place-detail-sino-restaurant.html',                 title: 'Sino Restaurant',               minBytes: 10000 },
  { path: 'place-detail-stevens-creek-reservoir.html',         title: 'Stevens Creek Reservoir',       minBytes: 10000 },
  { path: 'place-detail-the-bird-dog.html',                    title: 'The Bird Dog',                  minBytes: 10000 },
  { path: 'place-detail-the-grooming-gallery.html',            title: 'The Grooming Gallery',          minBytes: 10000 },
  { path: 'place-detail-the-pampered-pup.html',                title: 'The Pampered Pup',              minBytes: 10000 },
  { path: 'place-detail-wag-hotel.html',                       title: 'Wag Hotel',                     minBytes: 10000 },
  { path: 'place-detail-willow-glen-vet.html',                 title: 'Willow Glen Vet',               minBytes: 10000 },
  { path: 'place-detail-willow-street-coffee.html',            title: 'Willow Street Coffee',          minBytes: 10000 },
];

addTest('Page Load', 'All pages return HTTP 200', async () => {
  const results = [];
  let passed = 0, failed = 0;

  for (const page of allPages) {
    const r = await fetchPage(page.path);
    if (r.status === 200 && r.size >= page.minBytes) {
      passed++;
      results.push({ pass: true, label: page.title, detail: `${r.status} (${r.size.toLocaleString()} bytes)` });
    } else {
      failed++;
      results.push({ pass: false, label: page.title, detail: r.error || `${r.status} (${r.size} bytes, expected ≥${page.minBytes})` });
    }
  }

  if (failed > 0) {
    const failList = results.filter(r => !r.pass).map(r => r.label).join(', ');
    throw new Error(`${failed} page(s) failed: ${failList}`);
  }

  return `${passed}/${allPages.length} pages load (HTTP 200)`;
});

addTest('Page Load', 'Root URL serves index.html', async () => {
  const r = await fetchPage('');
  assert(r.status === 200, `Root returned ${r.status}`);
  assert(r.size > 10000, `Root page too small: ${r.size} bytes`);
  assert(r.text.includes('Fetch'), 'Root page missing app name');
  return `Root serves ${r.size.toLocaleString()} bytes`;
});

addTest('Page Load', 'No pages return 404', async () => {
  const sample = shuffle(allPages).slice(0, 8);
  const results = await Promise.all(sample.map(p => fetchPage(p.path)));
  const notFounds = results.filter(r => r.status === 404);
  assert(notFounds.length === 0, `${notFounds.length} page(s) returned 404`);
  return `Tested ${sample.length} pages — no 404s`;
});

// ─── 2. Link Integrity ────────────────────────────────────────────────────────

addTest('Link Integrity', 'Internal navigation links all valid', async () => {
  const navPages = ['index.html', 'directory.html', 'about.html', 'reviews.html'];
  const expectedLinks = new Set(navPages);
  let broken = [];
  let checkedCount = 0;

  for (const p of navPages) {
    const r = await fetchPage(p);
    assert(r.status === 200, `Could not fetch ${p}`);

    const parser = new DOMParser();
    const doc = parser.parseFromString(r.text, 'text/html');
    const links = [...doc.querySelectorAll('a[href]')]
      .map(a => a.getAttribute('href'))
      .filter(h => h && !h.startsWith('#') && !h.startsWith('http') && !h.startsWith('mailto') && !h.startsWith('tel'));

    for (const link of links) {
      if (expectedLinks.has(link) || link.startsWith('place-detail')) {
        checkedCount++;
        const lr = await fetchPage(link);
        if (lr.status !== 200) broken.push({ from: p, link, status: lr.status });
      }
    }
  }

  if (broken.length > 0) {
    const msgs = broken.map(b => `${b.from} → ${b.link} (${b.status})`).join('\n');
    throw new Error(`${broken.length} broken link(s):\n${msgs}`);
  }
  return `All ${checkedCount} internal links valid (0 broken)`;
});

addTest('Link Integrity', 'places.json loads and parses', async () => {
  const r = await fetchPage('places.json');
  assert(r.status === 200, `places.json returned ${r.status}`);
  const data = JSON.parse(r.text);
  const places = Array.isArray(data) ? data : Object.values(data);
  assert(places.length >= 30, `Expected ≥30 places, got ${places.length}`);
  return `places.json valid — ${places.length} places loaded`;
});

addTest('Link Integrity', 'No place detail pages are orphaned', async () => {
  const placePages = allPages.filter(p => p.path.startsWith('place-detail-'));
  const r = await fetchPage('places.json');
  const data = JSON.parse(r.text);
  const places = Array.isArray(data) ? data : Object.values(data);
  const placeIds = new Set(places.map(p => p.id));

  const orphaned = [];
  for (const page of placePages) {
    const id = page.path.replace('place-detail-', '').replace('.html', '');
    if (!placeIds.has(id)) {
      orphaned.push({ page: page.path, id });
    }
  }

  if (orphaned.length > 0) {
    throw new Error(`${orphaned.length} orphaned detail page(s) (no matching place in data): ${orphaned.map(o => o.id).join(', ')}`);
  }
  return `All ${placePages.length} place detail pages matched to data`;
});

// ─── 3. Data Integrity ────────────────────────────────────────────────────────

addTest('Data Integrity', '30 places have required fields', async () => {
  const r = await fetchPage('places.json');
  assert(r.status === 200, `places.json returned ${r.status}`);

  const data = JSON.parse(r.text);
  const places = Array.isArray(data) ? data : Object.values(data);
  assert(places.length >= 30, `Expected ≥30 places, got ${places.length}`);

  const requiredFields = ['id', 'name', 'category', 'description', 'distance', 'rating', 'address'];
  const invalid = [];

  for (const place of places) {
    const missing = requiredFields.filter(f => !place[f] && place[f] !== 0);
    if (missing.length > 0) {
      invalid.push(`${place.name || place.id}: missing ${missing.join(', ')}`);
    }
    if (typeof place.rating === 'number') {
      if (place.rating < 0 || place.rating > 5) {
        invalid.push(`${place.name}: invalid rating ${place.rating}`);
      }
    }
  }

  if (invalid.length > 0) {
    throw new Error(`${invalid.length} data issue(s):\n${invalid.slice(0, 5).join('\n')}`);
  }
  return `All ${places.length} places have valid required fields`;
});

addTest('Data Integrity', 'Each place has a corresponding detail page', async () => {
  const r = await fetchPage('places.json');
  const data = JSON.parse(r.text);
  const places = Array.isArray(data) ? data : Object.values(data);

  const missingPages = [];
  for (const place of places) {
    const pageUrl = `place-detail-${place.id}.html`;
    const pr = await fetchPage(pageUrl);
    if (pr.status !== 200) {
      missingPages.push({ place: place.name, url: pageUrl, status: pr.status });
    }
  }

  if (missingPages.length > 0) {
    const list = missingPages.map(m => `${m.place} → ${m.url} (${m.status})`).join('\n');
    throw new Error(`${missingPages.length} place(s) missing detail page:\n${list}`);
  }
  return `All ${places.length} places have live detail pages`;
});

addTest('Data Integrity', 'places.json is valid JSON with correct structure', async () => {
  const r = await fetchPage('places.json');
  assert(r.status === 200, `places.json returned ${r.status}`);

  let data;
  try {
    data = JSON.parse(r.text);
  } catch (e) {
    throw new Error(`places.json is invalid JSON: ${e.message}`);
  }

  const places = Array.isArray(data) ? data : Object.values(data);
  assert(places.length > 0, 'places.json has no places');

  const categories = new Set(places.map(p => p.category).filter(Boolean));
  return `Valid JSON — ${places.length} places across ${categories.size} categories: ${[...categories].join(', ')}`;
});

// ─── 4. HTML Structure ────────────────────────────────────────────────────────

addTest('HTML Structure', 'All pages have valid title tags', async () => {
  const htmlPages = allPages.filter(p => !p.path.endsWith('.json'));
  let passed = 0, failed = [];

  for (const page of htmlPages) {
    const r = await fetchPage(page.path);
    if (r.status !== 200) { failed.push(`${page.title}: fetch failed`); continue; }
    const parser = new DOMParser();
    const doc = parser.parseFromString(r.text, 'text/html');
    const title = doc.querySelector('title');
    if (!title || !title.textContent.trim()) {
      failed.push(`${page.title}: missing or empty <title>`);
    } else {
      passed++;
    }
  }

  if (failed.length > 0) throw new Error(failed.join('; '));
  return `All ${passed} HTML pages have valid <title> tags`;
});

addTest('HTML Structure', 'All pages have meta viewport tag', async () => {
  const htmlPages = allPages.filter(p => !p.path.endsWith('.json'));
  let passed = 0, failed = [];

  for (const page of htmlPages) {
    const r = await fetchPage(page.path);
    if (r.status !== 200) continue;
    if (!r.text.includes('name="viewport"') && !r.text.includes("name='viewport'")) {
      failed.push(page.title);
    } else {
      passed++;
    }
  }

  if (failed.length > 0) throw new Error(`Missing viewport meta on: ${failed.join(', ')}`);
  return `All ${passed} pages have meta viewport`;
});

addTest('HTML Structure', 'Navigation links consistent across core pages', async () => {
  const navPages = ['index.html', 'directory.html', 'about.html', 'reviews.html'];
  const navLinkSets = [];

  for (const p of navPages) {
    const r = await fetchPage(p);
    if (r.status !== 200) continue;
    const parser = new DOMParser();
    const doc = parser.parseFromString(r.text, 'text/html');
    const navLinks = [...doc.querySelectorAll('nav a[href], header a[href]')]
      .map(a => a.getAttribute('href'))
      .filter(h => h && !h.startsWith('http') && !h.startsWith('#'))
      .sort();
    navLinkSets.push({ page: p, links: navLinks });
  }

  // Check all nav pages have similar core navigation
  const firstLinks = new Set(navLinkSets[0]?.links || []);
  let inconsistencies = [];
  for (const { page, links } of navLinkSets.slice(1)) {
    const missing = [...firstLinks].filter(l => !links.includes(l));
    if (missing.length > 2) { // Allow some variation (active states, etc.)
      inconsistencies.push(`${page} missing: ${missing.join(', ')}`);
    }
  }

  if (inconsistencies.length > 0) {
    throw new Error(`Nav inconsistencies: ${inconsistencies.join('; ')}`);
  }
  return `Navigation consistent across ${navLinkSets.length} core pages`;
});

// ─── 5. Post-Deploy Health Check ─────────────────────────────────────────────

addTest('Health Check', 'Quick health: root + directory + 5 random places', async () => {
  const critical = ['index.html', 'directory.html', 'about.html', 'places.json'];
  const placePages = allPages.filter(p => p.path.startsWith('place-detail-'));
  const samplePlaces = shuffle(placePages).slice(0, 5);
  const toCheck = [...critical.map(p => ({ path: p, title: p })), ...samplePlaces];

  let passed = 0, failed = [];
  for (const page of toCheck) {
    const r = await fetchPage(page.path);
    if (r.status === 200 && r.size > 1000) {
      passed++;
    } else {
      failed.push(`${page.path} (${r.status}, ${r.size}b)`);
    }
  }

  if (failed.length > 0) {
    throw new Error(`Health check failed: ${failed.join(', ')}`);
  }
  return `Health check passed: ${passed}/${toCheck.length} URLs healthy`;
});

// ─── Test Runner ──────────────────────────────────────────────────────────────

async function runTest(t) {
  const start = Date.now();
  try {
    const result = await t.fn();
    return { ...t, pass: true, result, duration: Date.now() - start };
  } catch (e) {
    return { ...t, pass: false, error: e.message, duration: Date.now() - start };
  }
}

async function runAllTests(onProgress = null) {
  const results = [];
  for (const t of tests) {
    if (onProgress) onProgress({ type: 'start', test: t });
    const r = await runTest(t);
    results.push(r);
    if (onProgress) onProgress({ type: 'done', result: r });
  }
  return results;
}

async function runHealthCheck(onProgress = null) {
  const healthTests = tests.filter(t => t.category === 'Health Check');
  const results = [];
  for (const t of healthTests) {
    if (onProgress) onProgress({ type: 'start', test: t });
    const r = await runTest(t);
    results.push(r);
    if (onProgress) onProgress({ type: 'done', result: r });
  }
  return results;
}

function printReport(results) {
  const passed = results.filter(r => r.pass).length;
  const failed = results.filter(r => !r.pass).length;
  const totalMs = results.reduce((s, r) => s + r.duration, 0);

  console.group('%c🐾 Fetch App Test Report', 'font-size:16px;font-weight:bold;color:#E53E3E');
  console.log(`${passed}/${results.length} tests passed in ${(totalMs/1000).toFixed(1)}s`);

  const categories = [...new Set(results.map(r => r.category))];
  for (const cat of categories) {
    const catResults = results.filter(r => r.category === cat);
    const catPassed = catResults.filter(r => r.pass).length;
    console.group(`%c${catPassed === catResults.length ? '✅' : '❌'} ${cat} (${catPassed}/${catResults.length})`, 'font-weight:bold');
    for (const r of catResults) {
      if (r.pass) {
        console.log(`%c  ✅ ${r.name}`, 'color:green', `— ${r.result}`);
      } else {
        console.error(`  ❌ ${r.name}`, r.error);
      }
    }
    console.groupEnd();
  }

  console.groupEnd();

  if (failed > 0) {
    console.warn(`%c⚠️  ${failed} test(s) failed`, 'color:orange;font-weight:bold');
  } else {
    console.log('%c✅ All tests passed!', 'color:green;font-weight:bold');
  }

  return { passed, failed, total: results.length, results };
}

// Auto-run in Node.js context (post-deploy hook)
if (typeof module !== 'undefined' && require.main === module) {
  (async () => {
    console.log('\n🐾 Fetch App Post-Deploy Health Check\n');
    const results = await runAllTests();
    const report = printReport(results);
    
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      passed: report.passed,
      failed: report.failed,
      total: report.total,
      results: report.results.map(r => ({
        category: r.category,
        name: r.name,
        pass: r.pass,
        result: r.result || null,
        error: r.error || null,
        duration: r.duration
      }))
    };
    
    const logPath = require('path').join(__dirname, '..', '.deploy-hooks', 'test-results.json');
    const existing = (() => { try { return JSON.parse(require('fs').readFileSync(logPath, 'utf8')); } catch { return []; } })();
    existing.unshift(logEntry);
    require('fs').writeFileSync(logPath, JSON.stringify(existing.slice(0, 10), null, 2));
    console.log(`\nResults saved to: ${logPath}`);
    
    process.exit(report.failed > 0 ? 1 : 0);
  })();
}

// Export for browser use
if (typeof window !== 'undefined') {
  window.FetchAppTests = { runAllTests, runHealthCheck, printReport, tests, BASE_URL };
}
