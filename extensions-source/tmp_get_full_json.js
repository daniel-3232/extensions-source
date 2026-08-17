const https = require('https');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}/chapters`;

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const json = JSON.parse(data);
        console.log('All keys in response:', Object.keys(json));
        console.log('\nFull response:');
        console.log(JSON.stringify(json, null, 2));
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});