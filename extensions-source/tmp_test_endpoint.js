const https = require('https');

// Test popular endpoint
https.get('https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50', {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Headers:', res.headers);
        console.log('\nFirst 1000 chars of body:');
        console.log(data.substring(0, 1000));
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});