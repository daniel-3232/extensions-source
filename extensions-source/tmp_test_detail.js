const https = require('https');

// Test manga detail page
https.get('https://www.copy3000.com/comic/woduzishenji', {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('\nBody length:', data.length);
        
        // Look for chapter-related content
        const chapterMatch = data.match(/chapters[^<]*|chapter[^<]*/gi);
        if (chapterMatch) {
            console.log('\nChapter-related matches:', chapterMatch.slice(0, 10));
        }
        
        // Look for script tags with data
        const scriptMatch = data.match(/<script[^>]*>.*?<\/script>/gis);
        if (scriptMatch) {
            console.log('\nScript tags found:', scriptMatch.length);
            scriptMatch.slice(0, 3).forEach((script, i) => {
                if (script.includes('chapter') || script.includes('contentKey')) {
                    console.log(`\nScript ${i} with chapter/contentKey:`);
                    console.log(script.substring(0, 500));
                }
            });
        }
        
        // Look for JSON data
        const jsonMatch = data.match(/\{[^{}]*\}/g);
        if (jsonMatch) {
            console.log('\nJSON-like strings found:', jsonMatch.length);
            jsonMatch.slice(0, 5).forEach((json, i) => {
                if (json.length > 50) {
                    console.log(`\nJSON ${i}:`);
                    console.log(json.substring(0, 300));
                }
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});