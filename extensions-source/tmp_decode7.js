const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find the code around the decryption
        // Search for 'ccz)' to find where ccz is used
        const cczIdx = data.indexOf('ccz)');
        if (cczIdx !== -1) {
            console.log('=== Raw code around ccz usage ===');
            const start = Math.max(0, cczIdx - 800);
            const end = Math.min(data.length, cczIdx + 800);
            console.log(data.substring(start, end));
        }
        
        // Also find '4u' definition
        console.log('\n=== Searching for "4u" definitions ===');
        let searchIdx = 0;
        while ((searchIdx = data.indexOf('4u', searchIdx)) !== -1) {
            const context = data.substring(Math.max(0, searchIdx - 5), searchIdx + 30);
            console.log(`  At ${searchIdx}: "${context}"`);
            searchIdx++;
        }
        
        // Find '33'
        console.log('\n=== Searching for "33" in code (not in strings) ===');
        const parts = data.split(/[ \t\n]/);
        parts.forEach((part, i) => {
            if (part.includes('33')) {
                const origIdx = data.indexOf(part);
                const ctx = data.substring(Math.max(0, origIdx - 30), origIdx + 50);
                if (ctx.includes('33')) {
                    console.log(`  At ${origIdx}: "${ctx}"`);
                }
            }
        });
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});