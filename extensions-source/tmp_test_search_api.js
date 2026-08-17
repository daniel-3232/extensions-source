const https = require('https');

const query = '一拳超人';
const encoded = encodeURIComponent(query);
const url = `https://www.copy3000.com/api/kb/web/searchci/comics?offset=0&platform=2&limit=12&q=${encoded}&q_type=`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Content-Type:', res.headers['content-type']);
        
        try {
            const parsed = JSON.parse(data);
            console.log('\nSearch results:');
            console.log('Code:', parsed.code);
            console.log('Message:', parsed.message);
            console.log('Total:', parsed.results.total);
            console.log('\nFirst result:');
            console.log(JSON.stringify(parsed.results.list[0], null, 2));
        } catch (e) {
            console.log('Parse error:', e.message);
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});