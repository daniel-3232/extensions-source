const https = require('https');

// Simulate what the extension does for getPopularManga
const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

console.log('Testing getPopularManga flow...\n');

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('1. Request status:', res.statusCode);
        
        // Step 2: Extract list attribute from .exemptComic-box[list]
        const exemptComicBox = data.match(/<div[^>]*class="[^"]*exemptComic-box[^"]*"[^>]*list="([^"]*)"[^>]*>/);
        if (exemptComicBox) {
            console.log('2. ✅ Found .exemptComic-box with list attribute');
            const listJson = exemptComicBox[1];
            console.log('   List JSON length:', listJson.length);
            
            // Step 3: Replace HTML entities
            const cleanJson = listJson.replace(/&#x27;/g, '"').replace(/&quot;/g, '"');
            console.log('3. ✅ Replaced HTML entities');
            
            // Step 4: Parse JSON
            try {
                const parsed = JSON.parse(cleanJson);
                console.log('4. ✅ Parsed JSON successfully');
                console.log('   Number of items:', parsed.length);
                
                // Step 5: Create manga objects
                const mangas = parsed.map(m => ({
                    title: m.name,
                    thumbnail_url: m.cover,
                    url: `/comic/${m.path_word}`,
                    author: m.author?.map(a => a.name).join(', ')
                }));
                console.log('5. ✅ Created manga objects');
                console.log('   First manga:', mangas[0]);
                
                console.log('\n✅ All steps completed successfully!');
            } catch (e) {
                console.log('4. ❌ Parse error:', e.message);
                console.log('   Around position:', e.position);
                console.log('   Context:', cleanJson.substring(Math.max(0, e.position - 50), e.position + 50));
            }
        } else {
            console.log('2. ❌ .exemptComic-box with list attribute not found');
            
            // Try without class filter
            const anyList = data.match(/list="([^"]*)"/);
            if (anyList) {
                console.log('   But found list attribute on other element');
                console.log('   List JSON length:', anyList[1].length);
            } else {
                console.log('   No list attribute found at all');
            }
        }
    });
}).on('error', (e) => {
    console.error('1. ❌ Request error:', e.message);
});