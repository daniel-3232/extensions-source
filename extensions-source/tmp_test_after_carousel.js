const https = require('https');

const url = 'https://www.copy3000.com/comics?ordering=-popular&offset=0&limit=50';

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Find the position of the carousel
        const carouselEnd = data.indexOf('</div>', data.indexOf('carousel-inner'));
        if (carouselEnd !== -1) {
            const afterCarousel = data.substring(carouselEnd + 6);
            
            // Look for manga items after the carousel
            const itemsAfter = afterCarousel.match(/<div[^>]*class="[^"]*col[^"]*"[^>]*>.*?<\/div>/gis);
            if (itemsAfter) {
                console.log('Items after carousel:', itemsAfter.length);
                itemsAfter.slice(0, 5).forEach((item, i) => {
                    console.log(`\n=== Item ${i} ===`);
                    console.log(item.substring(0, 500));
                });
            }
        }
        
        // Look for all divs with class containing "col"
        const colDivs = data.match(/<div[^>]*class="[^"]*col[^"]*"[^>]*>.*?<\/div>/gis);
        if (colDivs) {
            console.log('\nTotal col divs:', colDivs.length);
            
            // Find divs with comic links
            const comicColDivs = colDivs.filter(d => d.includes('/comic/'));
            console.log('Col divs with comic links:', comicColDivs.length);
            comicColDivs.slice(0, 5).forEach((div, i) => {
                console.log(`\n=== Comic Col Div ${i} ===`);
                console.log(div.substring(0, 800));
            });
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});