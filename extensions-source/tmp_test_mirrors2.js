const https = require('https');

const mirrors = [
    'https://www.2025copy.com',
    'https://2025copy.com',
    'https://copy-manga.com'
];

const slug = 'yiquanchaoren';

async function testMirror(mirror) {
    return new Promise((resolve) => {
        const url = `${mirror}/comic/${slug}`;
        https.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200 && data.length > 1000) {
                    console.log(`✅ ${mirror}/comic/${slug} - Status: ${res.statusCode}, Length: ${data.length}`);
                    // Check if it has chapter links
                    const chapterLinks = data.match(/href="\/comic\/[^\/]+\/chapter\/[^"]+"/g);
                    if (chapterLinks) {
                        console.log('  Chapter links:', chapterLinks.length);
                    }
                } else {
                    console.log(`❌ ${mirror}/comic/${slug} - Status: ${res.statusCode}, Length: ${data.length}`);
                }
                resolve();
            });
        }).on('error', (e) => {
            console.log(`⚠️  ${mirror}/comic/${slug} - Error: ${e.message}`);
            resolve();
        });
    });
}

async function testAll() {
    for (const mirror of mirrors) {
        await testMirror(mirror);
    }
}

testAll();