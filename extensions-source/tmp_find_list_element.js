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
        // Find which element has the list attribute
        const listMatch = data.match(/<([^>]+)[^>]*list=["']([^"']*)["'][^>]*>/);
        if (listMatch) {
            console.log('Element with list attribute:', listMatch[1]);
            console.log('List value length:', listMatch[2].length);
            console.log('List value (first 200 chars):', listMatch[2].substring(0, 200));
        } else {
            console.log('No list attribute found');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});