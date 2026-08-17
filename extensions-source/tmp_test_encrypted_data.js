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
        // Look for contentKey or similar
        const contentKeyMatch = data.match(/contentKey\s*=\s*['"]([^'"]+)['"]/);
        if (contentKeyMatch) {
            console.log('contentKey found:', contentKeyMatch[1].substring(0, 100));
        }
        
        // Look for any long hex strings
        const hexMatch = data.match(/[0-9a-fA-F]{100,}/g);
        if (hexMatch) {
            console.log('\nLong hex strings:', hexMatch.length);
            hexMatch.slice(0, 3).forEach(h => console.log(h.substring(0, 100)));
        }
        
        // Look for any long base64 strings
        const base64Match = data.match(/[A-Za-z0-9+/=]{100,}/g);
        if (base64Match) {
            console.log('\nLong base64 strings:', base64Match.length);
            base64Match.slice(0, 3).forEach(b => console.log(b.substring(0, 100)));
        }
        
        // Look for script tags with data
        const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
        let match;
        let count = 0;
        while ((match = scriptRegex.exec(data)) !== null) {
            const scriptContent = match[1];
            if (scriptContent.length > 500) {
                console.log(`\n=== Long Script ${count} (${scriptContent.length} chars) ===`);
                console.log(scriptContent.substring(0, 500));
            }
            count++;
        }
    });
}).on('error', (e) => {
    console.error('Error:', e.message);
});