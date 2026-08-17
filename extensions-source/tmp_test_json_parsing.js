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
        // Extract list value
        const listMatch = data.match(/list=["']([^"']*)["']/);
        if (listMatch) {
            const listJson = listMatch[1];
            
            // Clean JSON (same as in the code)
            const cleanJson = listJson
                .replace(/&#x27;/g, '"')
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, '"');
            
            console.log('Original length:', listJson.length);
            console.log('Cleaned length:', cleanJson.length);
            
            try {
                const parsed = JSON.parse(cleanJson);
                console.log('✅ Valid JSON');
                console.log('Number of mangas:', parsed.length);
                console.log('First manga:', JSON.stringify(parsed[0], null, 2));
            } catch (e) {
                console.log('❌ JSON parse error:', e.message);
                console.log('First 500 chars of cleaned JSON:', cleanJson.substring(0, 500));
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});