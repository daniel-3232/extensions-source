const https = require('https');

const slug = 'yiquanchaoren';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find the synopsis div
        const synopsisMatch = data.match(/<div[^>]*class="[^"]*comicParticulars-synopsis[^"]*"[^>]*>.*?<\/div>/gis);
        if (synopsisMatch) {
            console.log('Synopsis divs:', synopsisMatch.length);
            synopsisMatch.forEach((s, i) => {
                console.log(`\n=== Synopsis ${i} ===`);
                console.log(s);
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});