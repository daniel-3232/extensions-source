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
        // Check for h6 (title)
        const h6Match = data.match(/<h6[^>]*>([^<]*)<\/h6>/);
        console.log('h6 title:', h6Match ? h6Match[1] : 'Not found');
        
        // Check for comicParticulars
        const authorMatch = data.match(/作者：[^<]*<span[^>]*>([^<]*)<\/span>/);
        console.log('Author:', authorMatch ? authorMatch[1] : 'Not found');
        
        // Check for chapter links
        const chapterMatches = data.match(/<a[^>]*href=["']([^"']*\/chapter\/[^"']*)["'][^>]*>/g);
        console.log('Chapter links:', chapterMatches ? chapterMatches.length : 0);
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});