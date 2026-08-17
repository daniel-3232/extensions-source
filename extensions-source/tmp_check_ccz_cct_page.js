const https = require('https');

const url = 'https://www.copy3000.com/comic/woduzishenji';

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const cczMatch = data.match(/ccz\s*=\s*['"]([^'"]+)['"]/);
        const cctMatch = data.match(/cct\s*=\s*['"]([^'"]+)['"]/);
        console.log('ccz:', cczMatch ? cczMatch[1] : 'Not found');
        console.log('cct:', cctMatch ? cctMatch[1] : 'Not found');
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});