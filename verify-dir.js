const fs = require('fs');
const h = fs.readFileSync('E:/WebProjects/fetch-app/directory.html', 'utf8');

// Check key elements
console.log('Logo icon:', h.match(/class="logo-icon">[^<]*/)?.[0]);
console.log('Title:', h.match(/<title>[^<]+/)?.[0]);
console.log('View toggle:', h.match(/btnListView[^>]*>[^<]*/)?.[0]);
console.log('Trail filter:', h.match(/data-cat="trail">[^<]*/)?.[0]);
console.log('Breadcrumb span:', h.match(/<span>.[^<]*<\/span>/)?.[0]);
console.log('?? count in full file:', (h.match(/\?\?/g)||[]).length);
// Check what the filter buttons actually contain
const fb = h.match(/<button class="filter-btn"[^>]*>[^<]*/g);
console.log('Filter buttons:', fb);
