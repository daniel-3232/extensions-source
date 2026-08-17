const https = require('https');

// Try different domains
const domains = [
    'https://www.copy3000.com',
    'https://copy3000.com',
    'https://www.mangacopy.com',
    'https://mangacopy.com'
];

const slug = 'woduzishenji';

async function testDomain(domain) {
    return new Promise((resolve) => {
        const url = `${domain}/3y/${slug}`;
        https.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200 && !data.startsWith('<')) {
                    console.log(`✅ ${domain}/3y/${slug} - Status: ${res.statusCode}, Length: ${data.length}`);
                    console.log(`   First 100 chars: ${data.substring(0, 100)}`);
                } else {
                    console.log(`❌ ${domain}/3y/${slug} - Status: ${res.statusCode}`);
                }
                resolve();
            });
        }).on('error', (e) => {
            console.log(`⚠️  ${domain}/3y/${slug} - Error: ${e.message}`);
            resolve();
        });
    });
}

async function testAll() {
    for (const domain of domains) {
        await testDomain(domain);
    }
}

testAll();