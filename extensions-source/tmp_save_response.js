const https = require('https');
const fs = require('fs');

const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}/chapters`;

https.get(url, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const json = JSON.parse(data);
        fs.writeFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', JSON.stringify(json, null, 2));
        console.log('Response saved to file');
        console.log('Results field length:', json.results.length);
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});