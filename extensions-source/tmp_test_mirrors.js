const https = require('https');

const mirrors = [
    'https://www.copy3000.com',
    'https://copy3000.com',
    'https://www.copy2000.site',
    'https://copy2000.site',
    'https://www.2025copy.com',
    'https://2025copy.com',
    'https://www.2026copy.com',
    'https://2026copy.com',
    'https://www.copy-manga.com',
    'https://copy-manga.com',
    'https://www.copymanga.tv',
    'https://copymanga.tv',
    'https://www.mangacopy.com',
    'https://mangacopy.com'
];

const slug = 'yiquanchaoren';

async function testMirror(mirror) {
    return new Promise((resolve) => {
        const url = `${mirror}/3y/${slug}`;
        https.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200 && !data.includes('服務器升級中') && !data.includes('搬遷維護中')) {
                    console.log(`✅ ${mirror}/3y/${slug} - Status: ${res.statusCode}, Length: ${data.length}`);
                    console.log('First 100 chars:', data.substring(0, 100));
                } else {
                    console.log(`❌ ${mirror}/3y/${slug} - Status: ${res.statusCode}, Maintenance page`);
                }
                resolve();
            });
        }).on('error', (e) => {
            console.log(`⚠️  ${mirror}/3y/${slug} - Error: ${e.message}`);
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