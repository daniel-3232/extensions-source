const https = require('https');

// Test manga detail page - look for chapter list
https.get('https://www.copy3000.com/comic/woduzishenji', {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for chapter links
        const chapterLinks = data.match(/href="\/chapter\/[^"]*"/g);
        if (chapterLinks) {
            console.log('Chapter links found:', chapterLinks.length);
            chapterLinks.slice(0, 5).forEach(link => console.log(link));
        }
        
        // Look for chapter list container
        const listMatch = data.match(/<ul[^>]*class="[^"]*chapter[^"]*"[^>]*>.*?<\/ul>/gis);
        if (listMatch) {
            console.log('\nChapter list containers:', listMatch.length);
            listMatch.forEach((ul, i) => {
                console.log(`\nUL ${i}:`);
                console.log(ul.substring(0, 500));
            });
        }
        
        // Look for any list items
        const liMatch = data.match(/<li[^>]*>.*?<\/li>/gis);
        if (liMatch) {
            console.log('\nLI items found:', liMatch.length);
            liMatch.slice(0, 5).forEach((li, i) => {
                if (li.includes('chapter') || li.includes('話') || li.includes('回')) {
                    console.log(`\nLI ${i} with chapter:`);
                    console.log(li.substring(0, 300));
                }
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});