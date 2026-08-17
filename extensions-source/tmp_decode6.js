const https = require('https');
const vm = require('vm');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Instead of running the entire obfuscated code, let me extract
        // and decode just the important parts.
        
        // The code uses an unescape pattern. Let me find the main code
        // and decode it using the lookup function.
        
        // First, find the IIFE that processes the code
        // The pattern is: (function(_0xNNN) { ... })(webpack_modules)
        // Inside, it uses an unescape function to decode strings
        
        // Let me find the actual code by looking for the decryption section
        // I saw: '4t=Y[b(38)][b(4u)]['33'](ccz)'
        // This is already partially decoded. Let me decode it fully.
        
        // From my earlier analysis:
        // - b = G = _0x31b5a7 (first lookup function)
        // - The lookup function subtracts an offset from the argument
        // - The array has 128 entries starting at index 0xd0 (208)
        
        // Let me find what the offset 'P' is
        // From code: 2s=2s-P
        // P must be defined earlier in the code
        
        // Search for where P is assigned
        // In the obfuscated code, P might be _0xXXXX or a single char
        
        // Let me find the exact pattern
        // The function B is defined as:
        // g B(4Y,4Z){e 50=1y();u B=g(2s,_0x4bf76a){2s=2s-P;e 51=50[2s];u 51},B(4Y,4Z)}
        
        // But this is the OUTPUT of the unescape process
        // The RAW code would have different variable names
        
        // Let me search in the raw data for patterns
        // Search for the raw lookup function that returns from the array
        
        // The raw code should have something like:
        // _0x31b5a7 = function(_0x552439) { return _0x31f54b[_0x552439 - 0xd0]; };
        
        // Let me search for '_0x31f54b'
        const arrVarIdx = data.indexOf('_0x31f54b');
        if (arrVarIdx !== -1) {
            console.log('_0x31f54b found at:', arrVarIdx);
            console.log('Context:', data.substring(arrVarIdx - 100, arrVarIdx + 400));
        }
        
        // Search for the function that does the lookup
        const funcDefIdx = data.indexOf('_0x31b5a7');
        if (funcDefIdx !== -1) {
            console.log('\n_0x31b5a7 found at:', funcDefIdx);
            console.log('Context:', data.substring(funcDefIdx - 200, funcDefIdx + 200));
        }
        
        // Let me also check for G or g pattern
        // The code uses G(36) and G(0x12d) etc.
        // G is the first lookup function
        
        // Search for 'G=' or 'g='
        const gEqualsIdx = data.indexOf('G=');
        console.log('\nG= found at:', gEqualsIdx);
        
        // Actually, the raw code has the unscrambled version that uses the
        // actual array. Let me look for the array variable name
        // Search for patterns like '_0x31f54b=['
        const arrAssignIdx = data.indexOf('_0x31f54b=');
        console.log('Array assignment:', arrAssignIdx);
        
        if (arrAssignIdx !== -1) {
            console.log('Context:', data.substring(arrAssignIdx - 50, arrAssignIdx + 200));
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});