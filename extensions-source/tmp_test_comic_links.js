const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for all a tags with href containing /comic/
        const comicLinks = data.match(/<a[^>]*href="\/comic\/[^"]*"[^>]*>/g);
        if (comicLinks) {
            console.log('Comic links:', comicLinks.length);
            comicLinks.slice(0, 5).forEach(link => {
                console.log('\nLink:');
                console.log(link);
                
                // Extract title if available
                const titleMatch = link.match(/title="([^"]*)"/);
                if (titleMatch) {
                    console.log('Title:', titleMatch[1]);
                }
                
                // Extract img src
                const imgMatch = link.match(/src="([^"]*)"/);
                if (imgMatch) {
                    console.log('Img src:', imgMatch[1]);
                }
                
                // Extract data-src
                const dataSrcMatch = link.match(/data-src="([^"]*)"/);
                if (dataSrcMatch) {
                    console.log('Data-src:', dataSrcMatch[1]);
                }
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});