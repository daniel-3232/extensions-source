const https = require('https');

// Test /3y/ endpoint with a known slug
const slug = 'woduzishenji';
const url = `https://www.copy3000.com/3y/${slug}`;

console.log('Testing URL:', url);

https.get(url, {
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
        console.log('\nFirst 200 chars:');
        console.log(data.substring(0, 200));
        
        // Check if it's encrypted data or HTML
        if (data.length > 16 && !data.startsWith('<')) {
            console.log('\n✅ Looks like encrypted data!');
            console.log('First 16 chars (IV):', data.substring(0, 16));
            console.log('Rest (ciphertext):', data.substring(16, 50));
        } else if (data.includes('服務器升級中') || data.includes('搬遷維護中')) {
            console.log('\n❌ Maintenance page');
        } else {
            console.log('\n⚠️  Unknown response type');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});