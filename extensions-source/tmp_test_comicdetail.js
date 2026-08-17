const https = require('https');

// Try /comicdetail/ endpoint
const slugs = [
    'woduzishenji',
    'yiquanchaoren'
];

async function testSlug(slug) {
    return new Promise((resolve) => {
        const url = `https://www.copy3000.com/comicdetail/${slug}`;
        https.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200 && !data.startsWith('<')) {
                    console.log(`✅ comicdetail/${slug} - Status: ${res.statusCode}, Length: ${data.length}`);
                    console.log(`   First 100 chars: ${data.substring(0, 100)}`);
                } else {
                    console.log(`❌ comicdetail/${slug} - Status: ${res.statusCode}, Body starts with: ${data.substring(0, 50)}`);
                }
                resolve();
            });
        }).on('error', (e) => {
            console.log(`⚠️  comicdetail/${slug} - Error: ${e.message}`);
            resolve();
        });
    });
}

async function testAll() {
    for (const slug of slugs) {
        await testSlug(slug);
    }
}

testAll();