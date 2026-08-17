const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Count all comic links
        const allComicLinks = data.match(/href="\/comic\/[^"]*"/g);
        if (allComicLinks) {
            console.log('Total comic links:', allComicLinks.length);
            
            // Get unique links
            const uniqueLinks = [...new Set(allComicLinks)];
            console.log('Unique comic links:', uniqueLinks.length);
            
            uniqueLinks.slice(0, 10).forEach(link => {
                console.log(link);
            });
        }
        
        // Look for a list or grid container
        const listMatch = data.match(/<div[^>]*class="[^"]*(list|grid|row|manga)[^"]*"[^>]*>.*?<\/div>/gis);
        if (listMatch) {
            console.log('\nList/Grid containers:', listMatch.length);
            listMatch.slice(0, 2).forEach((container, i) => {
                console.log(`\n=== Container ${i} ===`);
                console.log(container.substring(0, 1000));
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});