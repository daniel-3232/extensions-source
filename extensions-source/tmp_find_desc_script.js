const https = require('https');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for script tags that might contain description
        const scriptMatch = data.match(/<script[^>]*>.*?<\/script>/gis);
        if (scriptMatch) {
            scriptMatch.forEach((script, i) => {
                if (script.includes('description') || script.includes('synopsis') || script.includes('簡介')) {
                    console.log(`\n=== Script ${i} with description ===`);
                    console.log(script.substring(0, 1000));
                }
            });
        }
        
        // Look for any JSON that might contain description
        const jsonMatch = data.match(/\{[^{}]*\}/g);
        if (jsonMatch) {
            jsonMatch.forEach((json, i) => {
                if (json.includes('description') || json.includes('synopsis') || json.includes('簡介') || json.length > 100) {
                    console.log(`\n=== JSON ${i} with description ===`);
                    console.log(json.substring(0, 500));
                }
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});