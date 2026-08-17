const https = require('https');

// Test manga detail
const slug = 'yiquanchaoren';
const url = `https://www.copy3000.com/comic/${slug}`;

https.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        
        // Test the selectors from Copy3000.kt
        const titleMatch = data.match(/<[^>]+class="[^"]*(comics-detail__title|h1)[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/);
        if (titleMatch) {
            console.log('\n✅ Title found:', titleMatch[2].trim());
        } else {
            console.log('\n❌ Title not found with class selector');
            // Try meta tag
            const metaTitle = data.match(/<meta[^>]+property="og:title"[^>]+content="([^"]*)"/);
            if (metaTitle) {
                console.log('✅ Title found in meta:', metaTitle[1]);
            }
        }
        
        // Test thumbnail
        const thumbMatch = data.match(/<[^>]+class="[^"]*comics-detail__poster[^"]*"[^>]*>.*?<img[^>]+src="([^"]*)"/s);
        if (thumbMatch) {
            console.log('✅ Thumbnail found:', thumbMatch[1]);
        } else {
            console.log('❌ Thumbnail not found with class selector');
            const metaImg = data.match(/<meta[^>]+property="og:image"[^>]+content="([^"]*)"/);
            if (metaImg) {
                console.log('✅ Thumbnail found in meta:', metaImg[1]);
            }
        }
        
        // Test author
        const authorMatch = data.match(/<[^>]+class="[^"]*(comics-detail__author|author)[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/);
        if (authorMatch) {
            console.log('✅ Author found:', authorMatch[2].trim());
        } else {
            console.log('❌ Author not found');
        }
        
        // Test description
        const descMatch = data.match(/<[^>]+class="[^"]*(comics-detail__desc|description)[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/);
        if (descMatch) {
            console.log('✅ Description found:', descMatch[2].trim().substring(0, 100));
        } else {
            console.log('❌ Description not found');
        }
        
        // Test genre/tags
        const tagMatch = data.match(/<[^>]+class="[^"]*(tag-list|tag|comics-detail__tags)[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/);
        if (tagMatch) {
            console.log('✅ Tags found:', tagMatch[2].substring(0, 100));
        } else {
            console.log('❌ Tags not found');
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});