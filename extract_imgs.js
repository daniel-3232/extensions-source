const fs = require('fs');
const h = fs.readFileSync('tmp_hipmh_reader_final2.html', 'utf8');

// Find all type="module" with src
const modRe = /<script type="module"[^>]*src="([^"]*)"/gi;
let m;
const modules = [];
while ((m = modRe.exec(h)) !== null) {
    modules.push(m[1]);
}
console.log('Module scripts with src:');
modules.forEach(s => console.log(s));

// Find ALL script tags
const allScriptRe = /<script[^>]*>/gi;
let m2;
const scripts = [];
while ((m2 = allScriptRe.exec(h)) !== null) {
    scripts.push(m2[0]);
}
console.log('\nAll script tags:');
scripts.forEach(s => console.log(s));

// Try API endpoints for chapter images
const hid = "YzoxMTc5Ng-NDg2MDoyNzAuMDA";

// Print the last 3000 chars
console.log('\n=== LAST 3000 CHARS ===');
console.log(h.substring(h.length - 3000));
