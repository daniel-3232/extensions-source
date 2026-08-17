const https = require('https');

const mangaUrl = 'https://www.copy3000.com/comic/yiquanchaoren';

console.log('Testing URL:', mangaUrl);

https.get(mangaUrl, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Content-Type:', res.headers['content-type']);
        console.log('Body length:', data.length);
        console.log('\nFirst 500 chars:');
        console.log(data.substring(0, 500));
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});