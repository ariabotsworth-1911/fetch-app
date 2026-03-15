const fs = require('fs');
const path = require('path');

const places = JSON.parse(fs.readFileSync(path.join(__dirname, 'places.json'), 'utf8'));

const CAT_LABELS = { trail:'Trail', dining:'Dining', grooming:'Grooming', park:'Dog Park', beach:'Beach / Lake', hotel:'Pet Hotel', vet:'Veterinary' };
const CAT_BG = { trail:'#E8F5E9', dining:'#FFF3E0', grooming:'#FCE4EC', park:'#E3F2FD', beach:'#F3E5F5', hotel:'#FBE9E7', vet:'#FFFDE7' };

function stars(n) { return '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n)); }

function renderFeatures(features) {
  return (features || []).map(f => `<span class="feature-tag">${f}</span>`).join('');
}

function renderReviews(reviews) {
  return (reviews || []).map(r => `
    <div class="review-card">
      <div class="review-header">
        <div class="reviewer-info">
          <h4>${r.author}</h4>
          <div class="dog-name">🐾 ${r.dog}</div>
        </div>
        <span class="review-stars">${'★'.repeat(r.rating)}</span>
      </div>
      <p class="review-text">${r.text}</p>
      <div class="review-date">${new Date(r.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
    </div>`).join('');
}

function renderRelated(place, allPlaces) {
  const related = allPlaces
    .filter(p => p.id !== place.id && p.category === place.category)
    .slice(0, 3);
  if (related.length < 3) {
    const extras = allPlaces.filter(p => p.id !== place.id && p.category !== place.category).slice(0, 3 - related.length);
    related.push(...extras);
  }
  return related.map(p => `
    <a href="place-detail-${p.id}.html" class="related-card">
      <div class="related-icon" style="background:${CAT_BG[p.category] || '#F5F5F5'}">${p.icon}</div>
      <div class="related-info">
        <h4>${p.name}</h4>
        <p>${CAT_LABELS[p.category] || p.category}</p>
      </div>
      <span class="related-dist">${p.distance}</span>
    </a>`).join('');
}

function renderExtraInfo(place) {
  const extras = [];
  if (place.trailLength) extras.push(`<div class="info-card"><div class="info-label">Trail Length</div><div class="info-value">${place.trailLength}</div></div>`);
  if (place.difficulty) extras.push(`<div class="info-card"><div class="info-label">Difficulty</div><div class="info-value">${place.difficulty}</div></div>`);
  if (place.offLeash !== undefined) extras.push(`<div class="info-card"><div class="info-label">Off-Leash</div><div class="info-value">${place.offLeash ? '✅ Yes' : '🔴 No, leash required'}</div></div>`);
  if (place.fenced !== undefined) extras.push(`<div class="info-card"><div class="info-label">Fenced</div><div class="info-value">${place.fenced ? '✅ Yes' : 'No'}</div></div>`);
  if (place.freeEntry !== undefined) extras.push(`<div class="info-card"><div class="info-label">Entry</div><div class="info-value">${place.freeEntry ? '✅ Free' : place.parkingFee || 'Fee required'}</div></div>`);
  if (place.size) extras.push(`<div class="info-card"><div class="info-label">Park Size</div><div class="info-value">${place.size}</div></div>`);
  if (place.dogTreats !== undefined) extras.push(`<div class="info-card"><div class="info-label">Dog Treats</div><div class="info-value">${place.dogTreats ? '✅ Provided' : 'Not provided'}</div></div>`);
  if (place.patioSeating !== undefined) extras.push(`<div class="info-card"><div class="info-label">Dog Patio</div><div class="info-value">${place.patioSeating ? '✅ Yes' : 'No'}</div></div>`);
  if (place.pricingTier) extras.push(`<div class="info-card"><div class="info-label">Pricing</div><div class="info-value">${place.pricingTier}</div></div>`);
  if (place.emergency24hr !== undefined) extras.push(`<div class="info-card"><div class="info-label">Emergency 24/7</div><div class="info-value">${place.emergency24hr ? '✅ Yes' : 'No — call ahead'}</div></div>`);
  if (place.dogMonths) extras.push(`<div class="info-card"><div class="info-label">Dog Access</div><div class="info-value">${place.dogMonths}</div></div>`);
  if (place.rates) {
    const rateStr = Object.entries(place.rates).map(([k,v]) => `${k}: ${v}`).join('<br>');
    extras.push(`<div class="info-card full"><div class="info-label">Rates</div><div class="info-value">${rateStr}</div></div>`);
  }
  if (place.specialties) extras.push(`<div class="info-card full"><div class="info-label">Specialties</div><div class="info-value">${place.specialties.join(' · ')}</div></div>`);
  return extras.join('\n');
}

function generatePage(place, allPlaces) {
  const catLabel = CAT_LABELS[place.category] || place.category;
  const catBg = CAT_BG[place.category] || '#F5F5F5';
  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(place.address)}`;
  const callUrl = `tel:${place.phone.replace(/\D/g, '')}`;
  const avgRating = place.rating.toFixed(1);
  const reviewCount = (place.reviews || []).length;
  const extraInfo = renderExtraInfo(place);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${place.name} — Fetch</title>
<meta name="description" content="${place.description.slice(0, 155)}">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --green:#1C3A2B; --green-mid:#2D5A3D; --lime:#8BC34A; --orange:#FF6B35; --cream:#FBF7F0; --text:#1A1A1A; --muted:#6B7280; --card-bg:#FFFFFF; --border:#E8E3DC; --touch-min:44px; }
  body { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--cream); color: var(--text); min-height: 100vh; overflow-x: hidden; }
  nav { display: flex; align-items: center; justify-content: space-between; padding: 0 20px; height: 60px; background: var(--green); position: sticky; top: 0; z-index: 200; }
  .logo { display: flex; align-items: center; gap: 8px; text-decoration: none; }
  .logo-icon { width: 34px; height: 34px; background: var(--lime); border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 18px; }
  .logo-text { font-size: 20px; font-weight: 800; color: #fff; letter-spacing: -0.5px; }
  #nav-toggle { display: none; }
  .hamburger { display: flex; flex-direction: column; justify-content: center; gap: 5px; width: var(--touch-min); height: var(--touch-min); cursor: pointer; padding: 8px; border-radius: 8px; transition: background 0.2s; }
  .hamburger:hover { background: rgba(255,255,255,0.1); }
  .hamburger span { display: block; height: 2px; background: #fff; border-radius: 2px; transition: all 0.3s ease; transform-origin: center; }
  #nav-toggle:checked ~ nav .hamburger span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
  #nav-toggle:checked ~ nav .hamburger span:nth-child(2) { opacity: 0; transform: scaleX(0); }
  #nav-toggle:checked ~ nav .hamburger span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
  .nav-drawer { display: none; position: fixed; top: 60px; left: 0; right: 0; background: var(--green); border-top: 1px solid rgba(255,255,255,0.1); padding: 8px 0 16px; z-index: 199; box-shadow: 0 8px 24px rgba(0,0,0,0.3); }
  #nav-toggle:checked ~ .nav-drawer { display: block; }
  .nav-drawer ul { list-style: none; display: flex; flex-direction: column; }
  .nav-drawer ul li a { display: flex; align-items: center; min-height: var(--touch-min); padding: 0 24px; color: rgba(255,255,255,0.8); text-decoration: none; font-size: 15px; font-weight: 500; transition: color 0.2s, background 0.2s; }
  .nav-drawer ul li a:hover { color: #fff; background: rgba(255,255,255,0.06); }
  .nav-drawer .nav-cta-mobile { margin: 12px 24px 0; background: var(--lime); color: var(--green) !important; border-radius: 10px; font-weight: 700 !important; justify-content: center; }
  .nav-links { display: none; gap: 28px; list-style: none; align-items: center; }
  .nav-links a { color: rgba(255,255,255,0.7); text-decoration: none; font-size: 14px; font-weight: 500; transition: color 0.2s; }
  .nav-links a:hover { color: #fff; }
  .nav-cta { background: var(--lime); color: var(--green) !important; padding: 10px 18px; border-radius: 8px; font-weight: 700 !important; min-height: var(--touch-min); display: flex !important; align-items: center; }
  .place-hero { background: var(--green); padding: 28px 20px 32px; }
  .breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 12px; color: rgba(255,255,255,0.5); margin-bottom: 20px; flex-wrap: wrap; }
  .breadcrumb a { color: rgba(255,255,255,0.5); text-decoration: none; transition: color 0.2s; }
  .breadcrumb a:hover { color: var(--lime); }
  .hero-inner { display: flex; gap: 16px; align-items: flex-start; }
  .hero-icon { width: 72px; height: 72px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 36px; flex-shrink: 0; background: ${catBg}; }
  .hero-content { flex: 1; min-width: 0; }
  .hero-tag { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: var(--lime); margin-bottom: 6px; }
  .hero-name { font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.4px; line-height: 1.2; margin-bottom: 10px; }
  .hero-rating { display: flex; align-items: center; gap: 8px; }
  .stars { color: #F59E0B; font-size: 15px; }
  .rating-num { font-size: 18px; font-weight: 800; color: #fff; }
  .rating-count { font-size: 12px; color: rgba(255,255,255,0.5); }
  .info-section { padding: 20px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
  .info-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; }
  .info-card.full { grid-column: 1 / -1; }
  .info-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin-bottom: 4px; }
  .info-value { font-size: 13px; font-weight: 600; color: var(--text); line-height: 1.4; }
  .desc-section { padding: 0 20px 24px; }
  .section-heading { font-size: 17px; font-weight: 700; margin-bottom: 12px; }
  .desc-text { font-size: 14px; color: var(--muted); line-height: 1.7; margin-bottom: 20px; }
  .features-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .feature-tag { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 100px; background: var(--cream); border: 1px solid var(--border); color: var(--text); }
  .cta-section { padding: 0 20px 24px; }
  .cta-buttons { display: flex; flex-direction: column; gap: 10px; }
  .cta-btn { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: var(--touch-min); border-radius: 10px; font-family: inherit; font-size: 14px; font-weight: 700; text-decoration: none; border: none; cursor: pointer; transition: opacity 0.2s, transform 0.15s; }
  .cta-btn:active { transform: scale(0.97); }
  .cta-btn.primary { background: var(--lime); color: var(--green); }
  .cta-btn.secondary { background: var(--card-bg); color: var(--text); border: 1.5px solid var(--border); }
  .cta-btn.tertiary { background: var(--orange); color: #fff; }
  .map-section { padding: 0 20px 24px; }
  .map-embed { width: 100%; height: 180px; border-radius: 12px; border: 1px solid var(--border); overflow: hidden; background: #E0EBE0; display: flex; align-items: center; justify-content: center; }
  .map-placeholder { text-align: center; color: var(--muted); }
  .map-placeholder .emoji { font-size: 36px; margin-bottom: 6px; }
  .map-placeholder p { font-size: 12px; }
  .map-address-link { display: flex; align-items: center; gap: 8px; margin-top: 10px; padding: 12px 16px; background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; text-decoration: none; color: var(--text); font-size: 13px; font-weight: 500; transition: border-color 0.2s; }
  .map-address-link:hover { border-color: var(--lime); }
  .reviews-section { padding: 0 20px 24px; }
  .reviews-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .avg-num { font-size: 36px; font-weight: 800; }
  .avg-stars { font-size: 16px; color: #F59E0B; }
  .review-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 10px; }
  .review-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 8px; }
  .reviewer-info h4 { font-size: 14px; font-weight: 700; }
  .reviewer-info .dog-name { font-size: 11px; color: var(--orange); font-weight: 600; margin-top: 2px; }
  .review-stars { font-size: 13px; color: #F59E0B; }
  .review-text { font-size: 13px; color: var(--muted); line-height: 1.6; }
  .review-date { font-size: 11px; color: var(--muted); margin-top: 8px; }
  .related-section { background: var(--green); padding: 28px 20px; }
  .related-section .section-heading { color: #fff; }
  .related-grid { display: grid; grid-template-columns: 1fr; gap: 10px; margin-top: 14px; }
  .related-card { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 14px; text-decoration: none; color: inherit; display: flex; gap: 12px; align-items: center; transition: background 0.2s; }
  .related-card:hover { background: rgba(255,255,255,0.11); }
  .related-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
  .related-info h4 { font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 3px; }
  .related-info p { font-size: 11px; color: rgba(255,255,255,0.5); }
  .related-dist { font-size: 11px; font-weight: 600; color: var(--orange); margin-left: auto; flex-shrink: 0; }
  footer { background: var(--green); color: rgba(255,255,255,0.6); padding: 32px 20px; border-top: 1px solid rgba(255,255,255,0.08); }
  .footer-logo { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; text-decoration: none; }
  .footer-logo .logo-icon { width: 28px; height: 28px; font-size: 14px; }
  .footer-logo .logo-text { font-size: 17px; color: #fff; }
  footer p { font-size: 12px; line-height: 1.6; }
  .footer-links { display: flex; gap: 16px; flex-wrap: wrap; margin-top: 16px; }
  .footer-links a { font-size: 12px; color: rgba(255,255,255,0.5); text-decoration: none; transition: color 0.2s; }
  .footer-links a:hover { color: var(--lime); }
  @media (min-width: 768px) {
    nav { padding: 0 32px; height: 64px; }
    .hamburger { display: none; }
    .nav-drawer { display: none !important; }
    .nav-links { display: flex; }
    .place-hero { padding: 36px 32px 44px; }
    .hero-icon { width: 88px; height: 88px; font-size: 44px; }
    .hero-name { font-size: 30px; }
    .info-section { padding: 28px 32px; }
    .info-grid { grid-template-columns: repeat(3, 1fr); }
    .desc-section { padding: 0 32px 28px; }
    .cta-section { padding: 0 32px 28px; }
    .cta-buttons { flex-direction: row; }
    .cta-btn { flex: 1; }
    .map-section { padding: 0 32px 28px; }
    .map-embed { height: 240px; }
    .reviews-section { padding: 0 32px 28px; }
    .related-section { padding: 36px 32px; }
    .related-grid { grid-template-columns: repeat(3, 1fr); }
    footer { padding: 40px 32px; }
  }
  @media (min-width: 1024px) {
    nav { padding: 0 48px; }
    .place-hero { padding: 44px 48px 52px; }
    .hero-name { font-size: 36px; }
    .info-section, .desc-section, .cta-section, .map-section, .reviews-section { padding-left: 48px; padding-right: 48px; }
    .info-grid { grid-template-columns: repeat(4, 1fr); }
    .related-section { padding: 44px 48px; }
    footer { padding: 44px 48px; }
  }
  @media (min-width: 1280px) {
    nav, .related-section, footer { padding-left: 64px; padding-right: 64px; }
    .place-hero { padding-left: 64px; padding-right: 64px; }
    .info-section, .desc-section, .cta-section, .map-section, .reviews-section { padding-left: 64px; padding-right: 64px; }
  }
</style>
</head>
<body>
<input type="checkbox" id="nav-toggle" aria-label="Toggle navigation">
<div class="nav-drawer" role="navigation">
  <ul>
    <li><a href="directory.html">Browse All</a></li>
    <li><a href="about.html">How It Works</a></li>
    <li><a href="reviews.html">Reviews</a></li>
    <li><a href="index.html">Home</a></li>
    <li><a href="#" class="nav-cta-mobile">🐾 &nbsp; Download App</a></li>
  </ul>
</div>
<nav>
  <a href="index.html" class="logo"><div class="logo-icon">🐾</div><span class="logo-text">Fetch</span></a>
  <ul class="nav-links">
    <li><a href="directory.html">Browse All</a></li>
    <li><a href="about.html">How It Works</a></li>
    <li><a href="reviews.html">Reviews</a></li>
    <li><a href="index.html">Home</a></li>
    <li><a href="#" class="nav-cta">Download App</a></li>
  </ul>
  <label for="nav-toggle" class="hamburger"><span></span><span></span><span></span></label>
</nav>

<div class="place-hero">
  <div class="breadcrumb">
    <a href="index.html">Home</a> <span>›</span>
    <a href="directory.html">Browse All</a> <span>›</span>
    <span>${catLabel}</span> <span>›</span>
    <span>${place.name}</span>
  </div>
  <div class="hero-inner">
    <div class="hero-icon">${place.icon}</div>
    <div class="hero-content">
      <div class="hero-tag">${catLabel}</div>
      <div class="hero-name">${place.name}</div>
      <div class="hero-rating">
        <span class="stars">${stars(place.rating)}</span>
        <span class="rating-num">${avgRating}</span>
        <span class="rating-count">(${reviewCount} review${reviewCount !== 1 ? 's' : ''})</span>
      </div>
    </div>
  </div>
</div>

<div class="info-section">
  <div class="info-grid">
    <div class="info-card"><div class="info-label">Distance</div><div class="info-value">📍 ${place.distance}</div></div>
    <div class="info-card"><div class="info-label">Hours</div><div class="info-value">🕐 ${place.hours}</div></div>
    <div class="info-card"><div class="info-label">Phone</div><div class="info-value"><a href="tel:${place.phone.replace(/\D/g,'')}" style="color:inherit;text-decoration:none;">${place.phone}</a></div></div>
    <div class="info-card full"><div class="info-label">Address</div><div class="info-value">${place.address}</div></div>
    ${extraInfo}
  </div>
</div>

<div class="desc-section">
  <h2 class="section-heading">About ${place.name}</h2>
  <p class="desc-text">${place.description}</p>
  <h3 class="section-heading" style="font-size:15px;">Features & Amenities</h3>
  <div class="features-list">${renderFeatures(place.features)}</div>
</div>

<div class="cta-section">
  <div class="cta-buttons">
    <a href="${mapsUrl}" class="cta-btn primary" target="_blank" rel="noopener">📍 Open in Maps</a>
    <a href="${callUrl}" class="cta-btn secondary">📞 ${place.phone}</a>
    <a href="${place.website}" class="cta-btn tertiary" target="_blank" rel="noopener">🌐 Website</a>
  </div>
</div>

<div class="map-section">
  <h2 class="section-heading">Location</h2>
  <div class="map-embed">
    <div class="map-placeholder">
      <div class="emoji">🗺️</div>
      <p>Interactive map in app</p>
    </div>
  </div>
  <a href="${mapsUrl}" class="map-address-link" target="_blank" rel="noopener">
    📍 ${place.address} — Get Directions →
  </a>
</div>

<div class="reviews-section">
  <div class="reviews-header">
    <h2 class="section-heading" style="margin-bottom:0;">Community Reviews</h2>
    <div>
      <div style="font-size:36px;font-weight:800;">${avgRating}</div>
      <div style="font-size:16px;color:#F59E0B;">${stars(place.rating)}</div>
    </div>
  </div>
  ${renderReviews(place.reviews)}
</div>

<div class="related-section">
  <h2 class="section-heading">You Might Also Like</h2>
  <div class="related-grid">
    ${renderRelated(place, allPlaces)}
  </div>
</div>

<footer>
  <a href="index.html" class="footer-logo"><div class="logo-icon">🐾</div><span class="logo-text">Fetch</span></a>
  <p>Dog-friendly spots in the Bay Area, curated by the community.</p>
  <div class="footer-links">
    <a href="index.html">Home</a>
    <a href="directory.html">Browse All</a>
    <a href="about.html">How It Works</a>
    <a href="reviews.html">Reviews</a>
  </div>
</footer>
</body>
</html>`;
}

let generated = 0;
places.forEach(place => {
  const html = generatePage(place, places);
  const filename = `place-detail-${place.id}.html`;
  fs.writeFileSync(path.join(__dirname, filename), html, 'utf8');
  console.log(`✅ ${filename}`);
  generated++;
});

console.log(`\n🎉 Generated ${generated} place detail pages`);
