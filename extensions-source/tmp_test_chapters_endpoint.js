const https = require('https');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}/chapters`;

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
        console.log('Body length:', data.length);
        console.log('\nFull body:');
        console.log(data);
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});