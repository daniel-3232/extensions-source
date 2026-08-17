const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_content_pass202508141534.js', (res) => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
        const cczMatch = d.match(/ccz\s*=\s*['"]([^'"]+)['"]/);
        if (cczMatch) {
            console.log('ccz =', cczMatch[1]);
        } else {
            console.log('ccz not found');
        }
        
        const cctMatch = d.match(/cct\s*=\s*['"]([^'"]+)['"]/);
        if (cctMatch) {
            console.log('cct =', cctMatch[1]);
        } else {
            console.log('cct not found');
        }
        
        // Look for the decryption function
        const decryptMatch = d.match(/function.*?\(_0x[0-9a-f]+\).*?\{[\s\S]*?\}/);
        if (decryptMatch) {
            console.log('\nDecryption function found');
        }
    });
}).on('error', e => console.error(e));