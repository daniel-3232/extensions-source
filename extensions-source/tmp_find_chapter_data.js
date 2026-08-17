const https = require('https');

// Get the full manga detail page and look for chapter data
const slug = 'woduzishenji';
const url = `https://www.copy3000.com/comic/${slug}`;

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
        console.log('Body length:', data.length);
        
        // Look for any JSON arrays that might contain chapters
        const jsonArrays = data.match(/\[[^\]]*\]/g);
        if (jsonArrays) {
            console.log('\nJSON arrays found:', jsonArrays.length);
            jsonArrays.forEach((arr, i) => {
                if (arr.length > 50) {
                    console.log(`\nArray ${i} (${arr.length} chars):`);
                    console.log(arr.substring(0, 500));
                }
            });
        }
        
        // Look for chapter-related data attributes
        const chapterData = data.match(/data-chapters="[^"]*"/g);
        if (chapterData) {
            console.log('\nChapter data attributes:', chapterData.length);
            chapterData.forEach(d => console.log(d));
        }
        
        // Look for any data attribute that might contain chapter list
        const dataAttrs = data.match(/data-[^=]+="[^"]*"/g);
        if (dataAttrs) {
            console.log('\nData attributes:', dataAttrs.length);
            dataAttrs.slice(0, 10).forEach(d => {
                if (d.includes('chapter') || d.includes('list') || d.length > 100) {
                    console.log(d.substring(0, 200));
                }
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});