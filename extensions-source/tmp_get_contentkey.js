const https = require('https');

// Get the chapter page for woduzishenji
// First, we need a chapter UUID. Let me use the one from earlier
const chapterUuid = '2c814b6a-4f03-11e9-8b1c-024352452ce0';
const url = `https://www.copy3000.com/comic/woduzishenji/chapter/${chapterUuid}`;

console.log('Testing URL:', url);

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for contentKey
        const contentKeyMatch = data.match(/contentKey\s*=\s*['"]([^'"]+)['"]/);
        if (contentKeyMatch) {
            const contentKey = contentKeyMatch[1];
            console.log('contentKey length:', contentKey.length);
            console.log('contentKey (first 100 chars):', contentKey.substring(0, 100));
            
            // Check if it's Base64 or Hex
            console.log('Is Base64?', /^[A-Za-z0-9+/=]+$/.test(contentKey));
            console.log('Is Hex?', /^[0-9a-fA-F]+$/.test(contentKey));
        } else {
            console.log('contentKey not found');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});