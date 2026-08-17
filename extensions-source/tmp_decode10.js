const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // The JS code is heavily obfuscated. Let me try to find where mangled variables are defined.
        // In JavaScript obfuscator, mangled names are typically assigned in patterns like:
        // var X = 0xNNN, Y = 0xMMM, Z = 0xPP;
        // or as function parameters
        
        // Search for patterns where variables like 38, 4u, 4q, etc. are defined
        // These are short strings, so search for them as standalone identifiers
        
        // First, let's look at the code structure more carefully
        // The code starts with an IIFE
        const startIdx = data.indexOf("(function");
        if (startIdx !== -1) {
            console.log('IIFE starts at:', startIdx);
            console.log('First 500 chars:', data.substring(startIdx, startIdx + 500));
        }
        
        // Search for assignment patterns like "38=" or "4u="
        // These would be like: var 38=0xNN
        const searchTerms = ['38=', '4u=', '4q=', '2j=', '33=', '4w=', '39=', '4B=', '4C=', '4d=', '3c=', '3f='];
        searchTerms.forEach(term => {
            const idx = data.indexOf(term);
            if (idx !== -1) {
                console.log(`\n"${term}" found at ${idx}`);
                console.log('Context:', data.substring(idx - 30, idx + 100));
            }
        });
        
        // Try looking for hex values near these terms
        // Pattern: term followed by = 0xN
        searchTerms.forEach(term => {
            // Search for pattern: term=0x
            const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*=\\s*0x([0-9a-fA-F]+)');
            const match = data.match(pattern);
            if (match) {
                console.log(`\n${term} = 0x${match[1]}`);
            }
        });
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});