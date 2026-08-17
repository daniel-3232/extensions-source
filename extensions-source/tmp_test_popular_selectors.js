const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for manga card elements
        const cardMatch = data.match(/<a[^>]*class="[^"]*comics-card[^"]*"[^>]*>/g);
        if (cardMatch) {
            console.log('comics-card a tags:', cardMatch.length);
            cardMatch.slice(0, 3).forEach(c => console.log(c));
        }
        
        // Look for comics-card__poster
        const posterMatch = data.match(/<a[^>]*class="[^"]*comics-card__poster[^"]*"[^>]*>/g);
        if (posterMatch) {
            console.log('\ncomics-card__poster a tags:', posterMatch.length);
            posterMatch.slice(0, 3).forEach(p => console.log(p));
        }
        
        // Look for h3 tags
        const h3Match = data.match(/<h3[^>]*>.*?<\/h3>/g);
        if (h3Match) {
            console.log('\nh3 tags:', h3Match.length);
            h3Match.slice(0, 5).forEach(h => console.log(h));
        }
        
        // Look for img tags
        const imgMatch = data.match(/<img[^>]+>/g);
        if (imgMatch) {
            console.log('\nimg tags:', imgMatch.length);
            imgMatch.slice(0, 5).forEach(i => console.log(i));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});