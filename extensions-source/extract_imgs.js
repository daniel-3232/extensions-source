const fs = require('fs');
const h = fs.readFileSync('tmp_hipmh_home.html', 'utf8');

// Find the first manga-card-link with its full content
const cardIdx = h.indexOf('manga-card-link');
if (cardIdx > -1) {
    const before = h.substring(cardIdx - 50, cardIdx);
    const after = h.substring(cardIdx, cardIdx + 1000);
    console.log('Before card:', before);
    console.log('\nCard start:', after.substring(0, 500));
}

// Also find all unique section types
const sections = new Set();
const sectionRe = /data-astro-cid-\w{8}/g;
h.match(sectionRe)?.forEach(m => sections.add(m));
console.log('\nSection IDs:', [...sections]);

// Check for section headers
const headerRe = /manga-section-header.*?>(.*?)<\//gi;
let m;
const headers = [];
while ((m = headerRe.exec(h)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, '').trim();
    if (text) headers.push(text);
}
console.log('\nSection headers:', headers);
