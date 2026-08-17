const https = require('https');

// Test search API
const query = '一拳超人';
const encoded = encodeURIComponent(query);
const url = `https://www.copy3000.com/api/kb/web/searchci/comics?offset=0&platform=2&limit=12&q=${encoded}&q_type=`;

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
        console.log('\nBody:');
        console.log(data);
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});