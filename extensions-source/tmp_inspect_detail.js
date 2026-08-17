const https = require('https');

const slug = 'yiquanchaoren';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find all h1 tags
        const h1Match = data.match(/<h1[^>]*>.*?<\/h1>/g);
        if (h1Match) {
            console.log('h1 tags:', h1Match.length);
            h1Match.forEach(h => console.log(h));
        }
        
        // Find all meta tags
        const metaMatch = data.match(/<meta[^>]+>/g);
        if (metaMatch) {
            console.log('\nMeta tags:', metaMatch.length);
            metaMatch.slice(0, 5).forEach(m => console.log(m));
        }
        
        // Find all img tags
        const imgMatch = data.match(/<img[^>]+>/g);
        if (imgMatch) {
            console.log('\nImg tags:', imgMatch.length);
            imgMatch.slice(0, 5).forEach(i => console.log(i));
        }
        
        // Look for the main content
        const mainMatch = data.match(/<main[^>]*>.*?<\/main>/gis);
        if (mainMatch) {
            console.log('\nMain content found:', mainMatch.length);
            console.log(mainMatch[0].substring(0, 2000));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});