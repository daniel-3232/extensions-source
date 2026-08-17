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
            const listJson = listMatch[1];
            console.log('List JSON length:', listJson.length);
            console.log('\nFirst 2000 chars:');
            console.log(listJson.substring(0, 2000));
            
            // Try to parse it
            try {
                // The JSON uses single quotes, so we need to convert to double quotes
                const validJson = listJson.replace(/'/g, '"');
                const parsed = JSON.parse(validJson);
                console.log('\nParsed successfully!');
                console.log('Number of items:', parsed.length);
                console.log('\nFirst item:');
                console.log(JSON.stringify(parsed[0], null, 2));
            } catch (e) {
                console.log('\nParse error:', e.message);
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});