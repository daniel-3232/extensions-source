const https = require('https');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Re-extract the array with the full 128 entries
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
        
        console.log('Array length:', arr.length);
        
        // Print ALL entries, including ones I might have missed
        // Focus on indices that are relevant to the decryption
        const indicesToCheck = [
            0x38, 0x48, 0x58, 0x68, // 38 (base36) = 194, but what about other meanings
        ];
        
        // Actually, the mangled names in the deobfuscated code map to indices
        // via: decode(name) = number, then lookup(number) = arr[number - 0xd0]
        
        // Let me print all entries that could be relevant
        console.log('\n=== All array entries (index -> value) ===');
        for (let i = 0; i < arr.length; i++) {
            console.log(`  [${i}] (0x${(i + 0xd0).toString(16).toUpperCase()}): "${arr[i]}"`);
        }
        
        // Now check specific lookups
        console.log('\n=== Key lookups ===');
        
        // The code uses: b(4q), b(38), b(4u), b(2j), b(4B), b(4C), etc.
        // 4q = 274, lookup = arr[274-208] = arr[66]
        // 38 = 194, lookup = arr[194-208] = arr[-14] INVALID
        // 4u = 280, lookup = arr[280-208] = arr[72]  
        // 2j = 143, lookup = arr[143-208] = arr[-65] INVALID
        // 4B = 285, lookup = arr[285-208] = arr[77]
        // 4C = 286, lookup = arr[286-208] = arr[78]
        // 4w = 280, lookup = arr[280-208] = arr[72]
        // 2j = 143, lookup = arr[143-208] = arr[-65] INVALID
        // 0x129 = 297, lookup = arr[297-208] = arr[89] = "check"
        // 0x11e = 286, lookup = arr[286-208] = arr[78]
        // 0x135 = 309, lookup = arr[309-208] = arr[101] = "16"
        // 0x12b = 299, lookup = arr[299-208] = arr[91] = "nav nav-tabs"
        // 0xe4 = 228, lookup = arr[228-208] = arr[20] = "1a"
        // 0xeb = 235, lookup = arr[235-208] = arr[27] = "4w"
        // 0xf9 = 249, lookup = arr[249-208] = arr[41] = "substring"
        // 0xf0 = 240, lookup = arr[240-208] = arr[32] = "/comicdetail/"
        // 0xd1 = 209, lookup = arr[209-208] = arr[1] = "\f\4P=\4Q\f\9>"
        
        // Wait, some of these don't make sense!
        // b(4q) = arr[66] = should be 'substring' but is "code"
        // b(38) = arr[-14] = invalid!
        // b(2j) = arr[-65] = invalid!
        
        // This means either:
        // 1. My array extraction is wrong (missing entries or wrong indices)
        // 2. The decode function is wrong
        // 3. The obfuscated code uses a different encoding
        
        // Let me check: the code uses j, P, N, X as variables
        // j = 0 (set in code: e 1u=j)
        // N = ? (maybe 1?)
        // P = ? (used in b(P) for length, and j=0)
        // X = ?
        
        // From the code: 2k[b(4q)](j,4r)
        // If j=0 and this is substring, it would be response.substring(0, 16)
        // 4r might be 0x10 = 16
        
        // And: 4s=2k[b(4q)](4r,2k[b(P)])
        // If b(P) returns 'length' or similar, this would be response.substring(16, length)
        
        // So b(4q) should be 'substring' but I'm getting 'code'
        // Let me check if 'code' is at a different index
        
        // From my extraction:
        // [65] (0x111): "splice"  
        // [66] (0x112): "code"
        // [67] (0x113): "43"
        // [68] (0x114): "4C"
        // [69] (0x115): ".1v-1e-53"
        
        // But the extraction output from earlier had a different ordering
        // Let me re-examine...
        
        // Actually, I realize my array extraction may have been incorrect
        // because the strings contain escape sequences that might affect parsing
        
        // Let me print the raw entries that I'm getting
        console.log('\n=== Entries around index 66 ===');
        for (let i = 60; i < 75; i++) {
            console.log(`  [${i}]: "${arr[i] || 'UNDEFINED'}"`);
        }
        
        // Check if "substring" is at a different position
        const subIdx = arr.indexOf('substring');
        console.log('\n"substring" at index:', subIdx, '(lookup 0x' + (subIdx + 0xd0).toString(16) + ')');
        
        // Check what the mangled name for 0xfd (lookup value for 'substring') is
        const targetVal = 253; // 0xfd
        function encode(c) {
            let result = '';
            while (c >= 62) {
                result = encodeHelper(c % 62) + result;
                c = parseInt(c / 62);
            }
            result = encodeHelper(c) + result;
            return result;
        }
        function encodeHelper(c) {
            if (c > 35) return String.fromCharCode(c + 29);
            return c.toString(36);
        }
        console.log('encode(253):', encode(253), '(this should be the mangled name for "substring")');
        
        // So if the code uses b(4q), and 4q -> 274, arr[66] = "code"
        // But we expect b(4q) to give "substring" which would mean 4q -> 253
        // Let me check: encode(274) = "4q" and encode(253) = "45"
        // So "4q" encodes 274, not 253
        // This means either:
        // a) My array is wrong - arr[66] should be "substring" but I have "code"
        // b) The obfuscation is different from what I think
        
        // Let me check what arr[66] actually is by looking at the raw code
        // The array at position 66... let me print entries 60-70
        console.log('\n=== Raw entries 60-70 ===');
        for (let i = 60; i < 70; i++) {
            console.log(`  arr[${i}] = ${JSON.stringify(arr[i])}`);
        }
        
        // Let me also check: the code has 4p=2k[b(4q)](j,4r)
        // If 4q -> 274, lookup -> arr[66] = "code"
        // 2k["code"](0, 4r) - but strings don't have a "code" method (they have charCodeAt)
        
        // UNLESS "code" is not a method but the code is using bracket notation
        // to access a property. But strings don't have a "code" property either.
        
        // Actually, maybe 4r = 16 (0x10) and the call is 2k["substr"](0, 16)?
        // But the lookup returns "code" not "substr"
        
        // Wait - I just realized something. The deobfuscated code I'm looking at
        // is the OUTPUT of the IIFE. But the IIFE might have already converted
        // some mangled names. Let me re-check by looking at the raw code.
        
        // In the raw code: '4p=2k[b(4q)](j,4r)'
        // After IIFE: '4p = 2k[lookup(0x112)](j, 4r)'? No, the IIFE converts the names
        
        // Actually, the IIFE converts mangled variable names to their values
        // So in the raw code, b(4q) becomes b(<value of 4q>) after IIFE
        // But 4q IS the mangled name of the value 274
        // After IIFE replacement, 4q would become its actual value
        
        // Wait no, the IIFE does string replacement. It replaces occurrences of
        // the mangled name (as a word) with the actual string it represents.
        // But 4q in 'b(4q)' is NOT a string literal - it's a variable name!
        // The IIFE replaces string LITERALS, not variable names.
        
        // Actually, I need to re-read the IIFE more carefully.
        // The IIFE replaces all occurrences of mangled names (as word-boundary patterns)
        // with the corresponding k[c] values.
        
        // So if the mangled name "4q" maps to some string in k, it replaces "4q" everywhere
        // But "4q" is used as a variable name in b(4q), not a string literal
        // The regex \b4q\b would match "4q" as an identifier
        
        // So after IIFE replacement, b(4q) would become b(<the value that 4q maps to>)
        // But we see b(4q) in the deobfuscated code, which means either:
        // 1. 4q wasn't replaced (maybe it's not a mangled name)
        // 2. The deobfuscated code I'm looking at is BEFORE IIFE replacement
        
        // Let me look at the raw code again...
        
        // The raw code starts with:
        // (function (p, a, c, k, e, r) { ... }('use strict';e 1g=B;..., ...))
        // 
        // The p parameter is the payload: 'use strict';e 1g=B;...
        // This is ALREADY deobfuscated (has readable code with mangled names like 1g, B)
        // Wait no, this is the IIFE itself, and p is the obfuscated payload
        // The IIFE processes p by replacing mangled names
        
        // So the output of the IIFE would be the code with all mangled names replaced
        // by their actual values
        
        // But the code I've been looking at IS the raw file content
        // which includes the IIFE and its payload
        
        // The IIFE transforms the payload (p) by replacing mangled names
        // The payload is: 'use strict';e 1g=B;(g(3C,3D){...}
        // After transformation, mangled names like 1g, B, 3C, 3D are replaced
        
        // So the code I see (with b(4q), b(38), etc.) is the ORIGINAL payload
        // BEFORE transformation by the IIFE
        // The IIFE transforms it at runtime in the browser
        
        // This means I need to actually RUN the IIFE to get the transformed code!
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});