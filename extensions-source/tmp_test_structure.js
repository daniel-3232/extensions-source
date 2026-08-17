const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Look for the manga list container
        const listMatch = data.match(/<div[^>]*class="[^"]*comics[^"]*"[^>]*>.*?<\/div>/gis);
        if (listMatch) {
            console.log('Comics containers:', listMatch.length);
            listMatch.forEach((container, i) => {
                console.log(`\n=== Container ${i} (${container.length} chars) ===`);
                console.log(container.substring(0, 1000));
            });
        } else {
            // Look for swiper containers
            const swiperMatch = data.match(/<div[^>]*class="[^"]*swiper[^"]*"[^>]*>.*?<\/div>/gis);
            if (swiperMatch) {
                console.log('Swiper containers:', swiperMatch.length);
                swiperMatch.slice(0, 2).forEach((swiper, i) => {
                    console.log(`\n=== Swiper ${i} (${swiper.length} chars) ===`);
                    console.log(swiper.substring(0, 1500));
                });
            }
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});