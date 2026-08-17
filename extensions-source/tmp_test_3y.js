const https = require('https');

// Test chapter list endpoint for a known manga
// Using the slug from the earlier analysis: woduzishenji
https.get('https://www.copy3000.com/3y/woduzishenji', {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Content-Type:', res.headers['content-type']);
        console.log('\nBody length:', data.length);
        console.log('\nFirst 500 chars:');
        console.log(data.substring(0, 500));
        
        if (data.length > 16) {
            console.log('\nFirst 16 chars (IV):', data.substring(0, 16));
            console.log('Rest (ciphertext):', data.substring(16, 50));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});