const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // The code string is the first argument to eval(function(p,...){...}('CODE_STRING',...))
        // Let's find the code string
        // It starts after eval(function(p,a,c,k,e,r){...}('
        // and the code string is delimited by single quotes
        
        // Find the start of the code string
        const evalStart = data.indexOf("eval(function");
        // Find the opening quote of the code string (after the function definition)
        const codeStart = data.indexOf("('", evalStart);
        if (codeStart === -1) {
            console.log('Cannot find code start');
            return;
        }
        
        // The code string is single-quoted, so we need to find the matching close quote
        // But it might contain escaped quotes. Let's use a simpler approach.
        // The string array is at the end: 'strings'.split('|'), 0, {}))
        // So the code string ends just before ",[], count, '..."
        
        const stringArrayStart = data.lastIndexOf("'", data.lastIndexOf("'.split('|')"));
        const codeEnd = data.lastIndexOf("',", stringArrayStart);
        
        // Get the code part
        const codeStr = data.substring(codeStart + 2, codeEnd);
        console.log('Code string length:', codeStr.length);
        
        // Now let's search for the URL construction within the code
        // We're looking for patterns like: G(0x12d) or similar
        // But first, let's look at the deobfuscated code by finding key patterns
        
        // Search for the AJAX URL construction
        const urlIdx = codeStr.indexOf("4l");
        if (urlIdx !== -1) {
            const start = Math.max(0, urlIdx - 50);
            const end = Math.min(codeStr.length, urlIdx + 200);
            console.log('\nURL construction context:');
            console.log(codeStr.substring(start, end));
        }
        
        // Search for ccz usage
        const cczIdx = codeStr.indexOf('ccz');
        if (cczIdx !== -1) {
            const start = Math.max(0, cczIdx - 100);
            const end = Math.min(codeStr.length, cczIdx + 300);
            console.log('\nccz usage context:');
            console.log(codeStr.substring(start, end));
        }
        
        // Search for the decryption callback
        const decryptIdx = codeStr.indexOf("'decrypt'");
        if (decryptIdx !== -1) {
            const start = Math.max(0, decryptIdx - 200);
            const end = Math.min(codeStr.length, decryptIdx + 300);
            console.log('\nDecrypt context:');
            console.log(codeStr.substring(start, end));
        }
        
        // Search for the chapter construction
        const chapterIdx = codeStr.indexOf("/comic/");
        if (chapterIdx !== -1) {
            const start = Math.max(0, chapterIdx - 200);
            const end = Math.min(codeStr.length, chapterIdx + 200);
            console.log('\nChapter URL context:');
            console.log(codeStr.substring(start, end));
        }
        
        // Search for 'comicdetail'
        const cdIdx = codeStr.indexOf("comicdetail");
        if (cdIdx !== -1) {
            const start = Math.max(0, cdIdx - 200);
            const end = Math.min(codeStr.length, cdIdx + 200);
            console.log('\ncomicdetail context:');
            console.log(codeStr.substring(start, end));
        }
        
        // Search for /3y/
        const tyIdx = codeStr.indexOf("/3y/");
        if (tyIdx !== -1) {
            const start = Math.max(0, tyIdx - 200);
            const end = Math.min(codeStr.length, tyIdx + 200);
            console.log('\n/3y/ context:');
            console.log(codeStr.substring(start, end));
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});