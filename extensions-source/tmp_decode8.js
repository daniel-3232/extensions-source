const https = require('https');

const chapterUrl = 'https://www.copy3000.com/comic/woduzishenji/chapter/991d033c-a419-11eb-a88c-024352452ce0';

https.get(chapterUrl, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://www.copy3000.com/comic/woduzishenji',
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Search for contentKey
        const patterns = [
            /contentKey\s*[:=]\s*['"]([^'"]+)['"]/i,
            /contentKey\s*[:=]\s*("[^"]+")/i,
            /var\s+contentKey\s*=([^{]+)/,
        ];
        
        for (const p of patterns) {
            const m = data.match(p);
            if (m) {
                console.log('contentKey found:', m[1]);
                break;
            }
        }
        
        if (!data.match(/contentKey/i)) {
            console.log('contentKey not found');
            
            // Check response status and partial content
            console.log('Response length:', data.length);
            console.log('First 1000 chars:', data.substring(0, 1000));
        }
        
        // Also look for cct
        const cctMatch = data.match(/(?:var\s+)?cct\s*[:=]\s*['"]([^'"]+)['"]/i);
        if (cctMatch) console.log('cct:', cctMatch[1]);
        
        // Look for the JS decryption code
        if (data.includes('comic_content_pass')) {
            console.log('comic_content_pass JS reference found');
        }
        if (data.includes('AES')) {
            console.log('AES found in page');
        }
        if (data.includes('decrypt')) {
            console.log('decrypt found in page');
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});