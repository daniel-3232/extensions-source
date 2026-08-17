const https = require('https');

// Test the popular endpoint with the new parsing logic
const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        
        // Extract list attribute
        const listMatch = data.match(/list="(\[[\s\S]*?\])"/);
        if (listMatch) {
            let listJson = listMatch[1];
            listJson = listJson.replace(/&#x27;/g, '"').replace(/&quot;/g, '"');
            
            try {
                const parsed = JSON.parse(listJson);
                console.log('\n✅ Successfully extracted and parsed JSON');
                console.log('Number of mangas:', parsed.length);
                console.log('\nFirst 3 mangas:');
                parsed.slice(0, 3).forEach((m, i) => {
                    console.log(`${i+1}. ${m.name} (${m.path_word})`);
                });
            } catch (e) {
                console.log('\n❌ Parse error:', e.message);
            }
        } else {
            console.log('\n❌ No list attribute found');
            // Try to find any list attribute
            const anyList = data.match(/list="[^"]*"/);
            if (anyList) {
                console.log('Found list attribute but no JSON array');
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});