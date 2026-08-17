const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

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
            console.log('List JSON length:', listJson.length);
            
            // Replace HTML entities
            listJson = listJson.replace(/&#x27;/g, '"');
            listJson = listJson.replace(/&quot;/g, '"');
            
            // Try to parse it
            try {
                const parsed = JSON.parse(listJson);
                console.log('\nParsed successfully!');
                console.log('Number of items:', parsed.length);
                console.log('\nFirst item:');
                console.log(JSON.stringify(parsed[0], null, 2));
                console.log('\nSecond item:');
                console.log(JSON.stringify(parsed[1], null, 2));
            } catch (e) {
                console.log('\nParse error:', e.message);
                console.log('At position:', e.position);
                console.log('Around error:', listJson.substring(e.position - 20, e.position + 20));
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});