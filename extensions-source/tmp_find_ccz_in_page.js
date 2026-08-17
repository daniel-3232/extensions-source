const https = require('https');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for ccz definition
        const cczMatch = data.match(/ccz\s*=\s*['"]([^'"]+)['"]/);
        if (cczMatch) {
            console.log('ccz =', cczMatch[1]);
        } else {
            console.log('ccz not found in manga detail page');
        }
        
        // Look for cct definition
        const cctMatch = data.match(/cct\s*=\s*['"]([^'"]+)['"]/);
        if (cctMatch) {
            console.log('cct =', cctMatch[1]);
        } else {
            console.log('cct not found in manga detail page');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});