const https = require('https');

const mangaUrl = 'https://www.copy3000.com/comic/yiquanchaoren';

https.get(mangaUrl, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for chapter links
        const chapterLinks = data.match(/href="\/comic\/[^\/]+\/chapter\/[^"]+"/g);
        if (chapterLinks) {
            console.log('Chapter links:', chapterLinks.length);
            chapterLinks.slice(0, 10).forEach(link => console.log(link));
        }
        
        // Look for chapter list in JSON
        const jsonMatch = data.match(/\{[^{}]*\}/g);
        if (jsonMatch) {
            jsonMatch.forEach(json => {
                if (json.includes('chapter') || json.includes('chapters')) {
                    console.log('\nJSON with chapters:');
                    console.log(json.substring(0, 1000));
                }
            });
        }
        
        // Look for script tags with chapter data
        const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
        let match;
        while ((match = scriptRegex.exec(data)) !== null) {
            const scriptContent = match[1];
            if (scriptContent.includes('chapter') || scriptContent.includes('chapters')) {
                console.log('\nScript with chapter data:');
                console.log(scriptContent.substring(0, 1000));
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});