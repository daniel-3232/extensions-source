const https = require('https');

// Test /3y/ endpoint with a known slug
const slug = 'yiquanchaoren';
const url = `https://www.copy3000.com/3y/${slug}`;

console.log('Testing URL:', url);

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Content-Type:', res.headers['content-type']);
        console.log('\nBody length:', data.length);
        console.log('\nBody:');
        console.log(data);
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});