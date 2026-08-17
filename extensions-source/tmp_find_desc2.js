const https = require('https');

// Try a different manga
const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find the synopsis div
        const synopsisMatch = data.match(/<div[^>]*class="[^"]*theBoxModel-comic-detail-content[^"]*"[^>]*>.*?<\/div>/s);
        if (synopsisMatch) {
            console.log('Synopsis content divs:', synopsisMatch.length);
            synopsisMatch.forEach((s, i) => {
                const content = s.replace(/<[^>]+>/g, '').trim();
                if (content.length > 0) {
                    console.log(`\n=== Synopsis ${i} (${content.length} chars) ===`);
                    console.log(content.substring(0, 500));
                }
            });
        } else {
            console.log('No synopsis content div found');
        }
        
        // Look for any text that might be description
        const textMatch = data.match(/內容簡介[\s\S]*?(<div[^>]*class="[^"]*theBoxModel-comic-detail-content[^"]*"[^>]*>[\s\S]*?<\/div>)/s);
        if (textMatch) {
            console.log('\nFound description section');
            console.log(textMatch[1].substring(0, 1000));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});