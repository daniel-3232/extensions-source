// The IIFE uses this encoding:
// e(c) converts a number to its obfuscated representation:
//   if c < 36: return c.toString(36)  (e.g., 0='0', 35='z')
//   if c >= 36: return String.fromCharCode(c + 29)  (e.g., 36=' '+29=32+29=61='='... no that's not right)
//   Actually: c + 29. For c=36: 36+29=65='A', c=37: 37+29=66='B', etc.
//   So 36='A', 37='B', ..., 61='Z', 62='[', ...
//   For multi-digit: recursively calls e: (c < 62 ? '' : e(parseInt(c/62))) + ((c=c%62) > 35 ? String.fromCharCode(c+29) : c.toString(36))

// To decode, I need the REVERSE: given a mangled name, find the original number
function deobfuscate(str) {
    // Base36 digits: 0-9 -> '0'-'9' (48-57), a-z -> 'a'-'z' (97-122)
    // For chars > 35 (i.e., 'A'-'Z', '[', etc.), subtract 29
    // For chars <= 35, parse as base36
    
    let result = 0;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        let val;
        if (c >= 97 && c <= 122) val = c - 83; // 'a'=97 -> 10
        else if (c >= 48 && c <= 57) val = c - 48;
        else if (c > 64) val = c - 29; // 'A'=65 -> 36
        // For base36 single char: 0-9 -> 0-9, a-z -> 10-35
        if (val <= 35) {
            result = result * 36 + val;
        } else {
            // This is a character > 35, need to handle multi-char encoding
            // Actually, this is wrong. Let me think again.
        }
    }
    return result;
}

// Actually, let me implement the reverse properly
function decodeMangled(str) {
    let result = 0;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        if (c >= 48 && c <= 57) {
            // 0-9 -> values 0-9
            result = result * 36 + (c - 48);
        } else if (c >= 97 && c <= 122) {
            // a-z -> values 10-35
            result = result * 36 + (c - 87);
        } else {
            // Other characters: these come from String.fromCharCode(c+29) for c >= 36
            // So original value = c - 29
            const val = c - 29;
            if (val >= 36) {
                result = result * 62 + val;
            } else {
                result = result * 36 + val; // shouldn't happen
            }
        }
    }
    return result;
}

// Test: in the IIFE, the encoding function is:
// e(c) = (c < 62 ? '' : e(parseInt(c/62))) + ((c=c%62) > 35 ? String.fromCharCode(c+29) : c.toString(36))
// So:
// 0-9 -> '0'-'9' (toString36)
// 10-35 -> 'a'-'z' (toString36)  
// 36-61 -> String.fromCharCode(c+29) = 'A'-'Z' (wait, 36+29=65='A')
// 62+ -> e(parseInt(c/62)) + encode(c%62)
// 62 = e(1) + encode(0) = '1' + '0' = '10'
// 63 = e(1) + encode(1) = '1' + '1' = '11'
// ...
// 97 = e(1) + encode(35) = '1' + 'z' = '1z'

// Let me verify: encode(36) should give 'A'
// console.log(String.fromCharCode(36+29)); // = 'A' yes!

// encode(0) should give '0'
// encode(35) should give 'z'
// encode(36) should give 'A'
// encode(61) should give 'Z'

// So for mangled names using this encoding:
// '0'-'9' -> 0-9
// 'a'-'z' -> 10-35
// 'A'-'Z' -> 36-61
// Multi-char: base-62 (digits 0-9=0-9, a-z=10-35, A-Z=36-61)

function decodeMangledV2(str) {
    let result = 0;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        let val;
        if (c >= 48 && c <= 57) val = c - 48; // 0-9
        else if (c >= 97 && c <= 122) val = c - 87; // a-z -> 10-35
        else if (c >= 65 && c <= 90) val = c - 29; // A-Z -> 36-61
        else {
            console.log('Unknown char:', c, str);
            return -1;
        }
        result = result * 62 + val;
    }
    return result;
}

// Test with known values
console.log('=== Testing decode ===');
console.log('decode("0"):', decodeMangledV2('0')); // Should be 0
console.log('decode("9"):', decodeMangledV2('9')); // Should be 9
console.log('decode("a"):', decodeMangledV2('a')); // Should be 10
console.log('decode("z"):', decodeMangledV2('z')); // Should be 35
console.log('decode("A"):', decodeMangledV2('A')); // Should be 36
console.log('decode("Z"):', decodeMangledV2('Z')); // Should be 61
console.log('decode("10"):', decodeMangledV2('10')); // Should be 62
console.log('decode("1a"):', decodeMangledV2('1a')); // Should be 62+10=72

// Now decode the mangled names from the code
console.log('\n=== Decoded mangled variable names ===');
const names = ['38', '4u', '4q', '2j', '33', '39', '4w', '4B', '4C', '4d', '3c', '3f', '3Q', '3F', '2P', '2R', '4D', '4E', '3o', '2S', '4n', '2m', '2i', '4r', 'Z', 'N', 'X', '2R', '2P', '4h'];
names.forEach(name => {
    const val = decodeMangledV2(name);
    console.log(`  ${name} -> ${val} (0x${val.toString(16)})`);
});

// Now let's map these to the lookup function values
// lookup(x) = arr[x - 0xd0]
// For the IV: b(4q) should be 'substring', which is at array index 41
// lookup(170) = arr[170-208] = arr[-38] which is INVALID
// So something is wrong with my decoding

// Let me check what values the array needs
const arr = ['35', 'readyState', 'POST', 'GET', 'iterator', 'split', 
    'stringify', 'substring', 'readyState', 'send', 'open', 'withCredentials',
    'response', 'status', 'CBC', 'Pkcs7', 'Hex', 'Base64', 'AES', 'Module',
    '/comicdetail/', '/3y/', 'datetime_created', 'comic_path_word', 
    'path_word', 'last_chapter', 'uuid', 'name', 'hasOwnProperty', 
    'querySelector', 'appendChild', 'innerHTML', 'className', 'onclick',
    'setRequestHeader', 'application/x-www-form-urlencoded', 'build',
    'encrypt', 'decrypt', 'toString', 'parse', 'create', 
    'setRequestHeader', 'mode', 'padding', 'iv', 'key'];

// Actually, let me look at this differently. The IIFE replaces mangled names
// with their values. The mangled names ARE the replacement values, not the keys.
// So '38' in the deobfuscated code is not a variable that holds a number -
// it IS the number 0x38 = 56

// Wait, but 56 - 208 = -152, which is out of bounds for the array!

// Unless... the lookup function is called with the mangled names which
// are already the hex values, not the decoded values

// Let me re-read the IIFE more carefully
// The IIFE replaces all occurrences of mangled names in the code with their values
// So if '38' is in the code, it gets replaced with whatever '38' was in the k array
// 
// But wait, the code I'm looking at IS the OUTPUT after the IIFE runs
// So '38' in the code is what remains after replacement
// 
// This means '38' is NOT a mangled name that needs decoding - it's the actual
// value that was substituted!
// 
// But then '38' should be a valid lookup value for the array
// lookup(0x38) = arr[0x38 - 0xd0] = arr[56 - 208] = arr[-152]
// That's still invalid!
//
// Unless the offset is different. Let me check the actual B function definition

// Let me try: what if the offset P is not 0xd0 but something else?
// I can figure out P by looking at what b() calls should return

// For example: b(D(0x129)) - this is lookup(0x129) = lookup(297)
// In the code: 4z=Y['39'][D(0x129)][D(2j)](4y)
// '39' is a literal string (not called through b())
// And D(0x129) should return something like 'Hex' or 'Base64'
// 'Hex' is at arr index 28, lookup value 0xEC = 236
// So lookup(0x129) should return 'Hex' if P = 0x129 - 28 = 0x10D = 269
// But that means lookup(0xd0) = arr[0xd0 - 0x10d] = arr[-0x3d] = invalid!

// Hmm, let me check: lookup(0xE1) for 'Base64'
// arr index 17, so 0xE1 - P = 17 => P = 0xE1 - 17 = 224 - 17 = 207 = 0xCF
// And lookup(0xEC) for 'Hex': 0xEC - 0xCF = 0x1D = 29... but 'Hex' is at index 28!
// That doesn't match!

// Wait, let me recount. From the array I printed:
// [0] (0xd0): "35"
// [17] (0xe1): "Base64"
// [28] (0xec): "Hex"
// So offset 0xd0 makes lookup(0xe1) = arr[17] = "Base64" ✓
// And lookup(0xec) = arr[28] = "Hex" ✓

// So the offset IS 0xd0
// Then b(38) with 38 = 0x38 = 56 would be arr[56-208] = arr[-152] which is invalid!

// This means '38' in the code is NOT the hex value 0x38
// It must be a mangled variable name that was NOT decoded by the IIFE
// OR it's a variable that holds a value

// Let me look at this differently
// In the raw code, the function B is:
// g B(4Y,4Z){e 50=1y();u B=g(2s,_0x4bf76a){2s=2s-P;e 51=50[2s];u 51},B(4Y,4Z)}
// This creates a function B(x) that returns 50[x - P]
// where 50 is the 1y() array and P is a variable

// The variable P is defined somewhere - let me find it
console.log('\n=== Looking for P definition ===');
// P could be defined as: var P=0xd0 or P=0x... 
// Let me search for P in the raw code

// Actually, let me look at this from a completely different angle
// Let me just extract the entire IIFE payload and decode it properly
