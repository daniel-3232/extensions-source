const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
        const urlMatch = d.match(/https?:\/\/[^\s'"\\]+/g);
        if (urlMatch) {
            console.log('URLs found:', urlMatch.length);
            urlMatch.slice(0, 20).forEach(u => console.log(u));
        }
    });
}).on('error', e => console.error(e));