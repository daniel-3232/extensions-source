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
        // Extract list attribute
        const listMatch = data.match(/list=["']([^"']*)["']/);
        if (listMatch) {
            const listJson = listMatch[1];
            // Replace HTML entities
            const cleanJson = listJson
                .replace(/&#x27;/g, '"')
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, '"');
            
            try {
                const parsed = JSON.parse(cleanJson);
                console.log('✅ Valid JSON');
                console.log('Number of mangas:', parsed.length);
                console.log('First manga:', JSON.stringify(parsed[0], null, 2));
            } catch (e) {
                console.log('❌ JSON parse error:', e.message);
                console.log('First 500 chars:', cleanJson.substring(0, 500));
            }
        } else {
            console.log('❌ No list attribute found');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});