const https = require('https');

const slug = 'yiquanchaoren';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for description
        const descMatch = data.match(/<[^>]+class="[^"]*comicParticulars[^"]*"[^>]*>.*?<\/[^>]+>/gis);
        if (descMatch) {
            console.log('comicParticulars elements:', descMatch.length);
            descMatch.forEach((d, i) => {
                if (d.includes('簡介') || d.includes('description') || d.includes('介紹') || d.length > 500) {
                    console.log(`\n=== Element ${i} ===`);
                    console.log(d.substring(0, 1000));
                }
            });
        }
        
        // Look for all divs
        const divMatch = data.match(/<div[^>]*>.*?<\/div>/gis);
        if (divMatch) {
            const descDivs = divMatch.filter(d => 
                d.includes('簡介') || d.includes('description') || d.includes('介紹') || 
                (d.includes('comicParticulars') && d.length > 300)
            );
            if (descDivs.length > 0) {
                console.log('\nDescription divs:', descDivs.length);
                descDivs.slice(0, 2).forEach((d, i) => {
                    console.log(`\n=== Desc Div ${i} ===`);
                    console.log(d.substring(0, 1000));
                });
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});