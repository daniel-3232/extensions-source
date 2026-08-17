const https = require('https');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/3y/${slug}`;

console.log('Testing URL:', url);

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', res.headers);
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('\nResponse length:', data.length);
        console.log('First 500 chars:', data.substring(0, 500));
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});