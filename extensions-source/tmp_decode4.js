const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Extract the array (same as before)
        const b64Idx = data.indexOf("Base64");
        const arrStart = data.lastIndexOf('[', b64Idx);
        
        const portion = data.substring(arrStart, arrStart + 6000);
        const cleaned = portion.replace(/\\'/g, "'");
        
        let depth = 0;
        let arrEnd = -1;
        for (let i = 0; i < cleaned.length; i++) {
            if (cleaned[i] === '[') depth++;
            if (cleaned[i] === ']') {
                depth--;
                if (depth === 0) {
                    arrEnd = i;
                    break;
                }
            }
        }
        
        const arrStr = cleaned.substring(0, arrEnd + 1);
        const arr = eval(arrStr);
        
        // The lookup function: lookup(x) = arr[x - 0xd0]
        // But x might be in decimal or hex
        
        // From the code:
        // '4t=Y[b(38)][b(4u)][\'33\'](ccz)'
        // Here b(38) means lookup(38) where 38 is hex 0x26
        // Wait, in the deobfuscated JS code, '38' is an octal/hex literal?
        // No, in JS, '38' is decimal. But '0x38' is hex.
        
        // Actually, looking at the raw code: b(38)
        // In JS, 38 is decimal 38
        // But arr[38 - 0xd0] = arr[38 - 208] = arr[-170] which doesn't exist!
        
        // Unless the offset is NOT 0xd0...
        // Let me check: the code says 2s=2s-P
        // What is P?
        
        // From the code: g B(4Y,4Z){e 50=1y();u B=g(2s,_0x4bf76a){2s=2s-P;e 51=50[2s];u 51},B(4Y,4Z)}
        // And: g 1y(){e 52=[...];g 52(1y){...}}
        // The 52 function: g 52(1y) - this creates the lookup function
        // Inside B: 2s=2s-P
        
        // But in the RAW code, P might be 0xd0 or might be something else
        // Let me look at how the function is called
        
        // The code pattern B(4Y,4Z) at the end suggests the function is called with arguments
        // B(X, Y) = function(X, Y) { return function(x, z) { x = x - P; return X[x]; }; }
        
        // The arguments to B() determine the array and offset
        // Let me find B in the raw code
        
        // B is assigned like: var B = (...)
        // Or B is a parameter name
        
        // Actually, looking at the code:
        // 1X v['1a'](F(4E))[F(3o)]='\'\'})}}
        // This is at the end of the code
        
        // Let me look at the code structure more carefully
        // The raw code has the unescape function that transforms the code
        
        // Actually, let me take a completely different approach
        // Let me look for all occurrences of '33' (the literal property '33') in the code
        // The code shows: [\'33\'](ccz) - this is ['33'](ccz) which means property '33'
        
        // In the context of CryptoJS:
        // Y[b(38)][b(4u)]['33'](ccz)
        // This is CryptoJS[lookup(38)][lookup(4u)]['33'](ccz)
        // If lookup(38) = 'enc', and lookup(4u) = ???, then it's CryptoJS.enc[???]['33'](ccz)
        // '33' might be a property like 'parse' or 'create' that got mangled
        
        // Let me check: is '33' hex 0x33 = 51? Or is it decimal 33?
        // In JS, 33 is decimal
        // But ['33'] is a string property access, not a function call
        
        // Wait, ['33'] is using the string '33' as a property name
        // This could be '33' as in the character at position 33 in some string
        // Or it could be a mangler-generated property name
        
        // Actually, in the deobfuscated output, the code shows:
        // _0x4d87e2 = _0x2b1fbf[_0x450d6e(0xe1)][_0x450d6e(0x129)][_0x450d6e(0x135)](ccz)
        // Where 0xe1, 0x129, 0x135 are hex values
        // But the raw code shows: Y[b(38)][b(4u)]['33'](ccz)
        // The 'b(38)' is the RAW form before deobfuscation
        
        // Wait, no - the deobfuscated code uses _0x450d6e(0xe1) format
        // while the raw code uses b(38) format
        // These are DIFFERENT levels of obfuscation
        
        // Let me re-examine: the code I see in the data is ALREADY deobfuscated
        // by the outer IIFE. The b() and G() calls are the second level
        // of the obfuscation (the string array lookup)
        
        // So b(38) = lookup(0x38) = lookup(56) = arr[56 - 0xd0] = arr[56 - 208]
        // But arr only has 128 elements! 56 - 208 = -152 which is invalid!
        
        // Unless the offset is NOT 0xd0
        // Let me calculate what offset would make 38 map correctly
        
        // We know:
        // lookup(0xEC) = arr[28] = 'Hex' (if offset is 0xd0)
        // lookup(0xE1) = arr[17] = 'Base64' (if offset is 0xd0)
        // But what if the offset is different?
        
        // Let me check: if lookup(38) should return 'enc' (which should be in the array)
        // Then arr[38 - offset] = 'enc'
        // 'enc' isn't in my list of key strings. Let me search for it.
        
        // Actually, 'enc' is not in the array I extracted. Maybe it's a mangled property?
        // Or maybe 'enc' is in a DIFFERENT part of the code
        
        // Let me search the array for 'enc' and other CryptoJS properties
        const allEntries = {};
        for (let i = 0; i < arr.length; i++) {
            allEntries[arr[i]] = i;
        }
        
        // Check for CryptoJS-related strings
        const cryptoKeys = ['enc', 'Hex', 'Base64', 'Utf8', 'Latin1', 'AES', 'mode', 
            'pad', 'padding', 'CBC', 'ECB', 'Pkcs7', 'parse', 'toString', 'decrypt', 
            'encrypt', 'create', 'sigBytes', 'words', 'formatter', 'OpenSSL', 
            'Evpi', 'Utf8', 'U8'];
        
        console.log('\nCryptoJS-related entries in array:');
        cryptoKeys.forEach(key => {
            if (allEntries[key] !== undefined) {
                console.log(`  "${key}" at index ${allEntries[key]} -> lookup 0x${(allEntries[key] + 0xd0).toString(16).toUpperCase()}`);
            }
        });
        
        // Also check for numbers that might be offset
        console.log('\nFull array contents:');
        arr.forEach((val, i) => {
            if (val.length > 0 && val.length < 50) {
                console.log(`  [${i}] (0x${(i + 0xd0).toString(16)}): "${val}"`);
            }
        });
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});