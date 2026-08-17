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
        // Look for chapter links
        const matches = data.match(/<a[^>]*href=["']([^"']*\/chapter\/[^"']*)["'][^>]*>/g);
        console.log('Chapter links found:', matches ? matches.length : 0);
        if (matches) {
            matches.slice(0, 5).forEach(m => console.log(m));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});