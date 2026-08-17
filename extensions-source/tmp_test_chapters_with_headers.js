const https = require('https');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}/chapters`;

// Try with different headers
const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/javascript, */*; q=0.01',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': `https://www.copy3000.com/comic/${slug}`,
    'X-Requested-With': 'XMLHttpRequest'
};

console.log('Testing URL:', url);
console.log('Headers:', headers);

https.get(url, { headers }, (res) => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', res.headers);
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('\nResponse length:', data.length);
        try {
            const json = JSON.parse(data);
            console.log('Valid JSON');
            console.log('Keys:', Object.keys(json));
            console.log('Results length:', json.results ? json.results.length : 0);
        } catch (e) {
            console.log('Not JSON:', e.message);
            console.log('First 500 chars:', data.substring(0, 500));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});