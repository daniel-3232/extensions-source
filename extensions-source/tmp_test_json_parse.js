const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Extract list attribute
        const listMatch = data.match(/list="([^"]*)"/);
        if (listMatch) {
            const listJson = listMatch[1];
            console.log('Raw list JSON (first 200 chars):');
            console.log(listJson.substring(0, 200));
            
            // Check for HTML entities
            if (listJson.includes('&#x27;') || listJson.includes('&quot;')) {
                console.log('\n✅ Contains HTML entities that need replacement');
            } else {
                console.log('\n⚠️  No HTML entities found');
            }
            
            // Try to parse directly
            try {
                const parsed = JSON.parse(listJson);
                console.log('\n✅ Parsed without replacement');
                console.log('Items:', parsed.length);
            } catch (e) {
                console.log('\n❌ Parse failed without replacement:', e.message);
                
                // Try with replacement
                const cleanJson = listJson.replace(/&#x27;/g, '"').replace(/&quot;/g, '"');
                try {
                    const parsed = JSON.parse(cleanJson);
                    console.log('\n✅ Parsed with replacement');
                    console.log('Items:', parsed.length);
                } catch (e2) {
                    console.log('\n❌ Parse failed with replacement:', e2.message);
                }
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});