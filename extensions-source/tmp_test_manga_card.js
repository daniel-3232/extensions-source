const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find the first manga card
        const firstComic = data.match(/<a[^>]*href="\/comic\/[^"]*"[^>]*>.*?<\/a>/s);
        if (firstComic) {
            console.log('First manga card:');
            console.log(firstComic[0].substring(0, 1000));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});