const https = require('https');

// Test chapter page
const chapterUrl = 'https://www.copy3000.com/comic/yiquanchaoren/chapter/2c814b6a-4f03-11e9-8b1c-024352452ce0';

console.log('Testing URL:', chapterUrl);

https.get(chapterUrl, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Content-Type:', res.headers['content-type']);
        console.log('Body length:', data.length);
        
        // Look for contentKey
        const contentKeyMatch = data.match(/contentKey\s*=\s*['"]([^'"]+)['"]/);
        if (contentKeyMatch) {
            console.log('\ncontentKey found:', contentKeyMatch[1]);
            console.log('Length:', contentKeyMatch[1].length);
        }
        
        // Look for image data
        const imageMatch = data.match(/var\s+images\s*=\s*(\[[^\]]*\])/);
        if (imageMatch) {
            console.log('\nImages array found:', imageMatch[1].substring(0, 500));
        }
        
        // Look for all script tags
        const scripts = data.match(/<script[^>]*>.*?<\/script>/gis);
        if (scripts) {
            console.log('\nScript tags:', scripts.length);
            scripts.forEach((script, i) => {
                if (script.includes('contentKey') || script.includes('images') || script.includes('chapter')) {
                    console.log(`\n--- Script ${i} ---`);
                    console.log(script.substring(0, 1000));
                }
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});