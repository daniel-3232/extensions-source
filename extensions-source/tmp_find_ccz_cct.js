const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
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
    });
}).on('error', e => console.error(e));