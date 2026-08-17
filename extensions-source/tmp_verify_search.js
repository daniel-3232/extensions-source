const https = require('https');

// Test search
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
        
        try {
            const parsed = JSON.parse(data);
            console.log('\n✅ Successfully parsed search response');
            console.log('Code:', parsed.code);
            console.log('Message:', parsed.message);
            console.log('Total results:', parsed.results?.total || 0);
            
            if (parsed.results?.list) {
                console.log('\nFirst 3 results:');
                parsed.results.list.slice(0, 3).forEach((m, i) => {
                    console.log(`${i+1}. ${m.name} (${m.path_word})`);
                });
            }
        } catch (e) {
            console.log('\n❌ Parse error:', e.message);
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});