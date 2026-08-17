const https = require('https');

const slug = 'yiquanchaorenmaoer';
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
        
        if (data.length > 16) {
            console.log('\nFirst 16 chars:', data.substring(0, 16));
            console.log('Char 16-32:', data.substring(16, 32));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});