const https = require('https');

const chapterUrl = 'https://www.copy3000.com/comic/yiquanchaoren/chapter/2c814b6a-4f03-11e9-8b1c-024352452ce0';

https.get(chapterUrl, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find all script tags
        const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
        let match;
        let scriptCount = 0;
        while ((match = scriptRegex.exec(data)) !== null) {
            const scriptContent = match[1];
            if (scriptContent.includes('contentKey') || scriptContent.includes('images') || scriptContent.includes('chapter')) {
                console.log(`\n=== Script ${scriptCount} ===`);
                console.log(scriptContent.substring(0, 1000));
            }
            scriptCount++;
        }
        
        // Also look for JSON data
        const jsonRegex = /\{[^{}]*\}/g;
        let jsonMatch;
        while ((jsonMatch = jsonRegex.exec(data)) !== null) {
            if (jsonMatch[0].length > 100) {
                console.log('\n=== JSON ===');
                console.log(jsonMatch[0].substring(0, 500));
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});