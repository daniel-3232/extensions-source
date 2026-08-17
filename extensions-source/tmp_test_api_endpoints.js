const https = require('https');

// Try API endpoints
const endpoints = [
    '/api/comic/chapters/woduzishenji',
    '/api/v1/comic/chapters/woduzishenji',
    '/api/v2/comic/chapters/woduzishenji',
    '/api/kb/web/comic/chapters/woduzishenji',
    '/comic/woduzishenji/chapters',
    '/comic/woduzishenji/chapter/list'
];

const baseUrl = 'https://www.copy3000.com';

async function testEndpoint(endpoint) {
    return new Promise((resolve) => {
        const url = `${baseUrl}${endpoint}`;
        https.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200 && !data.startsWith('<')) {
                    console.log(`✅ ${endpoint} - Status: ${res.statusCode}, Length: ${data.length}`);
                    console.log(`   First 100 chars: ${data.substring(0, 100)}`);
                } else {
                    console.log(`❌ ${endpoint} - Status: ${res.statusCode}`);
                }
                resolve();
            });
        }).on('error', (e) => {
            console.log(`⚠️  ${endpoint} - Error: ${e.message}`);
            resolve();
        });
    });
}

async function testAll() {
    for (const endpoint of endpoints) {
        await testEndpoint(endpoint);
    }
}

testAll();