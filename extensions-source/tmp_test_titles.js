const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find all manga entries - look for the pattern
        // The structure seems to be: <a> with img, then maybe a title nearby
        const entries = data.match(/<a[^>]*href="\/comic\/[^"]*"[^>]*>.*?<\/a>.*?(<h3[^>]*>.*?<\/h3>|<[^>]+class="[^"]*title[^"]*"[^>]*>.*?<\/[^>]+>)/gis);
        if (entries) {
            console.log('Entries with titles:', entries.length);
            entries.slice(0, 3).forEach(e => {
                console.log('\n--- Entry ---');
                console.log(e.substring(0, 500));
            });
        } else {
            // Try a different approach - find all h3 tags
            const h3Tags = data.match(/<h3[^>]*>.*?<\/h3>/g);
            if (h3Tags) {
                console.log('h3 tags:', h3Tags.length);
                h3Tags.slice(0, 5).forEach(h => console.log(h));
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});