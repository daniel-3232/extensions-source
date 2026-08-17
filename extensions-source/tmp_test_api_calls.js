const https = require('https');

const mangaUrl = 'https://www.copy3000.com/comic/yiquanchaoren';

https.get(mangaUrl, {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for fetch/XHR calls
        const fetchMatch = data.match(/fetch\([^)]+\)/g);
        if (fetchMatch) {
            console.log('Fetch calls:', fetchMatch.length);
            fetchMatch.forEach(f => console.log(f));
        }
        
        // Look for axios calls
        const axiosMatch = data.match(/axios\.[^;]+/g);
        if (axiosMatch) {
            console.log('\nAxios calls:', axiosMatch.length);
            axiosMatch.forEach(a => console.log(a));
        }
        
        // Look for /3y/ URLs
        const url3yMatch = data.match(/\/3y\/[^\s'"\)]+/g);
        if (url3yMatch) {
            console.log('\n/3y/ URLs:', url3yMatch.length);
            url3yMatch.forEach(u => console.log(u));
        }
        
        // Look for any JSON API calls
        const apiMatch = data.match(/https:\/\/[^\s'"\)]+\.json[^\s'"\)]*/g);
        if (apiMatch) {
            console.log('\nJSON API calls:', apiMatch.length);
            apiMatch.forEach(a => console.log(a));
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});