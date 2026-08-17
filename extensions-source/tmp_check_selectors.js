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
        // Check if .exemptComic-box[list] matches
        const exemptMatch = data.match(/<[^>]*class=["'][^"']*exemptComic-box[^"']*["'][^>]*list=["'][^"']*["'][^>]*>/);
        console.log('.exemptComic-box[list] match:', exemptMatch ? 'Found' : 'Not found');
        
        // Check if [list] matches
        const listMatch = data.match(/<[^>]*list=["'][^"']*["'][^>]*>/);
        console.log('[list] match:', listMatch ? 'Found' : 'Not found');
        
        // Extract the list value
        if (listMatch) {
            const listValueMatch = listMatch[0].match(/list=["']([^"']*)["']/);
            if (listValueMatch) {
                console.log('List value length:', listValueMatch[1].length);
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});