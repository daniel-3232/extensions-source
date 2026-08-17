const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const exemptMatch = data.match(/<div[^>]*class=["']exemptComic-box["'][^>]*>/);
        console.log('exemptComic-box div:', exemptMatch ? 'Found' : 'Not found');
        
        const listMatch = data.match(/list=["']([^"']*)["']/);
        console.log('list attribute:', listMatch ? 'Found' : 'Not found');
        if (listMatch) {
            console.log('List value length:', listMatch[1].length);
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});