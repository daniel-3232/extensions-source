const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-datetime_created&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find the list attribute
        const listMatch = data.match(/list="(\[[\s\S]*?\])"/);
        if (listMatch) {
            let listJson = listMatch[1];
            listJson = listJson.replace(/&#x27;/g, '"');
            listJson = listJson.replace(/&quot;/g, '"');
            
            try {
                const parsed = JSON.parse(listJson);
                console.log('Latest updates - Parsed successfully!');
                console.log('Number of items:', parsed.length);
                console.log('\nFirst item:');
                console.log(JSON.stringify(parsed[0], null, 2));
            } catch (e) {
                console.log('Parse error:', e.message);
            }
        } else {
            console.log('No list attribute found');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});