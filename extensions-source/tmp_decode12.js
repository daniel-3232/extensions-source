// The decoded mangled variable values
// Let me map them to lookup function results (lookup(x) = arr[x - 0xd0])

const lookups = {
    '38': 194, // 0xc2
    '4u': 278, // 0x116
    '4q': 274, // 0x112
    '2j': 143, // 0x8f
    '33': 189, // 0xbd
    '39': 195, // 0xc3
    '4w': 280, // 0x118
    '4B': 285, // 0x11d
    '4C': 286, // 0x11e
    '4d': 261, // 0x105
    '3c': 198, // 0xc6
    '3f': 201, // 0xc9
    '3Q': 238, // 0xee
    '3F': 227, // 0xe3
    '2P': 175, // 0xaf
    '2R': 177, // 0xb1
    '4D': 287, // 0x11f
    '4E': 288, // 0x120
    '3o': 210, // 0xd2
    '2S': 178, // 0xb2
    '4n': 271, // 0x10f
    '2m': 146, // 0x92
    '2i': 142, // 0x8e
    '4r': 275, // 0x113
    '2S': 178,
    '4h': 265,
};

// The lookup function: lookup(x) = arr[x - 0xd0]
// arr[0] = "35", arr[17] = "Base64", arr[28] = "Hex", etc.

// Let me reconstruct the array properly
// From my earlier extraction (index -> value):
const arr = [
    "35", // 0 (0xd0)
    "\\f\\4P=\\4Q\\f\\9>", // 1
    "1v-1e-53", // 2 (0xd2)  
    "readyState", // 3
    "</a></h>", // 4
    "1v-1e-1V", // 5
    "POST", // 6
    "4m", // 7
    "<10>更新內容：</10><a\\A=\\f/3y/", // 8
    "3t-4T\\4U", // 9
    "1Y", // 10 (0xda)
    "GET", // 11
    "iterator", // 12
    "#dnt", // 13
    "1v-1e", // 14
    "2B", // 15
    "3914vsNPUk", // 16
    "Base64", // 17 (0xe1)
    "<h\\k=\\1w-V\\f><a\\k=\\1w-3z\\f\\9\\3A-3B=\\1T\\f\\A=\\f#", // 18
    "3j", // 19
    "1a", // 20
    "split", // 21 (0xeb) - this is important!
    "tabpanel", // 22
    "defineProperty", // 23
    "</h></a>", // 24
    "12926770wtkspD", // 25 -- looks like a mangled name
    "<h\\k=\\1w-V\\f><a\\k=\\1w-3z\\3u\\f\\9\\3A-3B=\\1T\\f\\A=\\f#", // 26
    "4w", // 27 (0xeb) -- wait, this is also a mangled name
    "Hex", // 28 (0xec)
    "symbol", // 29
    "AES", // 30 (0xee)
    "Module", // 31
    "/comicdetail/", // 32 (0xf0)
    "4b", // 33
    "/4O/", // 34 (0xf2)
    "3r", // 35
    "application/x-www-form-urlencoded;charset=UTF-8", // 36
    "11IiGLYx", // 37
    "49", // 38 (0xfa)
    "/54", // 39
    "stringify", // 40 (0xfc)
    "substring", // 41 (0xfd)
    "1e", // 42
    "</10>", // 43
    "1388LzsYNL", // 44
    "4L", // 45
    "tablist", // 46
    "3k", // 47
    "587439pnsMjX", // 48
    ".4c", // 49
    "55", // 50
    "1332919wpwIQd", // 51
    "origin", // 52
    "removeChild", // 53
    "6dcOxKE", // 54
    "status", // 55
    "toStringTag", // 56 (0x108)
    "send", // 57
    "37", // 58
    "pathname", // 59
    "open", // 60 (0x10c)
    "10", // 61
    "constructor", // 62
    "33", // 63 (0x10f)
    ".47", // 64 (0x110)
    "splice", // 65
    "code", // 66
    "43", // 67
    "4C", // 68 (0x114)
    ".1v-1e-53", // 69
    "2A", // 70
    "54", // 71
    "4k", // 72
    "\f><h>", // 73
    "4g", // 74 (0x11a)
    "querySelectorAll", // 75
    "create", // 76 (0x11c)
    "/3y/", // 77 (0x11d)
    "I", // 78 (0x11e)
    "datetime_created", // 79 (0x11f)
    "location", // 80 (0x120)
    "2020168ewZdtJ", // 81
    "\f\\4R=\\1T\\f>", // 82
    "4X", // 83 (0x123)
    "39", // 84 (0x124) -- hmm, this is also "39" which is a mangled name
    "2a", // 85
    "321moYeMC", // 86
    "4B", // 87 (0x127)
    "g", // 88 (0x128)
    "check", // 89
    "data", // 90 (0x12a)
    "nav\\x20nav-tabs", // 91
    "3552912qcKPzj", // 92
    "response", // 93 (0x12d)
    "CBC", // 94 (0x12e)
    "withCredentials", // 95 (0x12f)
    "slice", // 96 (0x130)
    "</a><10>更新時間：</10><10>", // 97
    "forEach", // 98 (0x132)
    "Pkcs7", // 99 (0x133)
    "<a\\A=\\f/3y/", // 100
    "16", // 101 (0x135)
    "2N", // 102 (0x136)
    "4J", // 103 (0x137)
    "role", // 104 (0x138)
    "章節加載中，請稍等", // 105
    "setAttribute", // 106 (0x13a)
    "host", // 107 (0x13b)
    "pad", // 108 (0x13c)
    "2q", // 109
    "remove", // 110 (0x13e)
    "4I", // 111 (0x13f)
    "apply", // 112 (0x140)
];

// Now decode:
// lookup(x) = arr[x - 0xd0]
// Some entries like "4w", "4b", "33", "4C", "4k", "2N", "4J", "4I", "49", "4L", 
// "4X", "39", "1Y", etc. are ALSO mangled names that need further decoding!

// But first, let me check the decryption code values:
console.log('=== Decoding decryption code ===');

// b(38) = lookup(194) = arr[194 - 208] = arr[-14] -- INVALID!
// b(4u) = lookup(278) = arr[278 - 208] = arr[70] = "2A"
// b(4q) = lookup(274) = arr[274 - 208] = arr[66] = "code"
// b(2j) = lookup(143) = arr[143 - 208] = arr[-65] -- INVALID!
// b(4B) = lookup(285) = arr[285 - 208] = arr[77] = "host"
// b(4C) = lookup(286) = arr[286 - 208] = arr[78] = "/3y/" wait, I only had 77 entries... 

// Hmm wait, let me rebuild the array from the actual extraction
// The issue is I might have the wrong values

// Actually, looking at the earlier extraction output:
// [0] (0xd0): "35"
// [17] (0xe1): "Base64"
// [28] (0xec): "Hex"
// [30] (0xee): "AES"
// [41] (0xfd): "substring"
// [63] (0x10f): "33" (but 33 is also a mangled name!)
// [101] (0x135): "16" 
// [108] (0x13c): "pad"
// [94] (0x12e): "CBC"
// [99] (0x133): "Pkcs7"

// And the lookup values:
// lookup(274) = arr[274 - 208] = arr[66] = "code" -- Hmm, 'code' doesn't make sense for substring
// lookup(194) = arr[194 - 208] = arr[-14] -- INVALID

// Something is wrong with my array. Let me verify by checking if the array I extracted
// has the right number of entries.

console.log('Array length:', arr.length);

// The array I extracted earlier had 128 entries (well, the output showed entries 0 to 127)
// But I only filled in ~112 entries above. Let me check the missing ones.

// Actually, the issue is that some entries in the array are ALSO mangled names!
// Like "4w", "33", "2N", "4J" etc. These are NOT the final string values - 
// they are mangled names that need to be decoded again.

// But wait, the IIFE should have decoded ALL mangled names. So if "4w" appears
// in the array, it means "4w" was a string in the original k array and should
// be used as-is.

// Hmm, but "4w" looks like a mangled name. Let me reconsider.

// Actually, looking at the extraction output more carefully:
// The deobfuscated output showed: [27] (0xeb): "4w"
// But the raw code had: \'4w\'
// After the \x escape decoding, "4w" is just the string "4w"

// But the IIFE also decodes base36 names! So "4w" should have been decoded
// by the IIFE already. Unless it wasn't...

// Actually, the IIFE's replace function uses word boundaries (\b)
// So it replaces standalone occurrences of mangled names
// But inside the string array, "4w" is in quotes, so \b4w\b wouldn't match
// because the word boundary doesn't work that way with quotes

// Actually, \b matches between a word character and non-word character
// '4w' in \'4w\' would have \b before '4' (between ' and 4)
// and \b after 'w' (between w and ')

// So the IIFE SHOULD have replaced "4w" with its decoded value
// But the output shows "4w" is still in the array

// This means "4w" is NOT a mangled name variable - it's a literal string
// that happens to look like a mangled name

// OK, so the array entries are correct. Let me check my array more carefully.

// For b(4q) = lookup(274):
// 274 - 208 = 66
// arr[66] = "code"
// But the code uses 2k[b(4q)](...) which should be a string method
// "code" doesn't make sense as a string method... unless it's "substr" or "substring"

// Wait, I might have the wrong array index for "code"
// Let me look at the raw extraction output again

// From the output:
// [65] (0x111): "splice"
// [66] (0x112): "code"
// [67] (0x113): "43"

// Actually, looking at the raw output more carefully:
// [66] (0x112): "code"
// But the lookup for '4q' (274) gives arr[66] = "code"
// And in the code: 2k[b(4q)](j,4r) = 2k["code"](...) which doesn't make sense

// Unless "code" is actually a mangled name that I need to decode...
// decodeMangledV2("code") = c*62^3 + o*62^2 + d*62 + e
// Let me check:
// c=99 -> 99-87=12
// o=111 -> 111-87=24  
// d=100 -> 100-87=13
// e=101 -> 101-87=14

// That would give a huge number, which doesn't make sense

// Hmm, maybe the issue is that the array has BOTH real strings and mangled names
// and the mangled names in the array were NOT decoded by the IIFE (because they're
// in quotes)

// So I need to decode them!
// "4w" -> decodeMangledV2("4w") = 4*62 + (w=119, 119-87=32) = 248 + 32 = 280 = 0x118
// "code" -> each letter is not in the base36/base62 scheme
// Actually "code" is not a mangled name, it's the literal string "code"

// Wait, but in the code: 2k[b(4q)](j,4r)
// If b(4q) = lookup(274) = "code", then 2k["code"](j, 4r)
// This would be accessing the "code" property of 2k
// But "code" is not a standard string method

// Let me check: maybe "code" IS a mangled name that needs to be decoded
// Actually, in the JavaScript obfuscator, the function e() converts numbers
// to mangled names, but it's used for the K array, not the A array (string array)
// The string array A might contain BOTH literal strings and mangled names

// Let me just try to figure out what the decryption code does by trying
// different values

// Actually, I think I'm overcomplicating this. Let me just look at the
// original code more carefully.

// From the raw code around ccz:
// 4p=2k[b(4q)](j,4r),4s=2k[b(4q)](4r,2k[b(P)]),
// 4t=Y[b(38)][b(4u)][\'33\'](ccz),
// 4v=Y[\'39\'][\'4w\'][b(2j)](4p),

// Here:
// - 2k is the response string
// - b(4q) = some string method -> "code" doesn't work, let me re-check
// - j = 0 (decimal)
// - 4r = some number (0x10 = 16?)
// - b(P) = some method to get length
// - Y = CryptoJS (since Y=44(3F) and 44 might be a function that returns CryptoJS)

// Actually, wait. Let me look at the code more carefully:
// 4p=2k[b(4q)](j,4r)
// b(4q) = lookup(274) = arr[66] = "code"
// But 2k["code"](0, 4r) doesn't make sense

// UNLESS the array index is wrong. Let me double-check by looking at the
// actual raw code for "split", which should be at index 21 (0xeb)

// From the extraction:
// [21] (0xeb): "split"
// lookup(0xeb) = arr[21] = "split" ✓

// Now, "4q" decodes to 274 = 0x112
// lookup(0x112) = arr[0x112 - 0xd0] = arr[0x42] = arr[66]
// What's at arr[66]?

// Let me look at the extraction output more carefully for index 66:
// [66] (0x112): "code"
// Hmm, but 0x112 - 0xd0 = 0x42 = 66

// Actually wait, I notice something wrong. The extraction output said:
// [66] (0x112): "code"
// But 0xd0 + 66 = 0x112. That checks out.
// However, the code uses b(4q) which decoded to 274 = 0x112
// lookup(0x112) = arr[0x112 - 0xd0] = arr[0x42] = arr[66]
// And arr[66] = "code" 

// But "code" is not a valid string method! Let me check if maybe
// the array entry is actually different.

// Actually, I just realized: the extraction I did earlier was incomplete!
// I only had 112 entries but the array has 128 entries. And some entries
// might have been truncated. Let me re-extract.

// For now, let me try: maybe "code" should be "substr" or "substring"
// and there's an issue with my array extraction. 

// Actually, let me just look at what makes sense:
// 2k[method](0, 16) -- this gets the first 16 chars (IV)
// 2k[method](16, 2k.length) -- this gets the rest (ciphertext)

// "substring" is at index 41 (0xfd)
// "substr" is not in the visible array

// The code b(4q) should give "substring" if 4q decodes to 249 (0xf9)
// But decodeMangledV2("4q") = 274 (0x112)

// Unless my decoding is wrong!

// Let me re-check: in the JS obfuscator's encoding function:
// e(c) = (c < 62 ? '' : e(parseInt(c/62))) + ((c = c%62) > 35 ? String.fromCharCode(c+29) : c.toString(36))

// For c=249:
// parseInt(249/62) = 4
// e(4) = "4" (toString36)
// 249 % 62 = 249 - 4*62 = 249 - 248 = 1
// 1 > 35? No
// 1.toString(36) = "1"
// So e(249) = "4" + "1" = "41"

// For c=274:
// parseInt(274/62) = 4
// e(4) = "4"
// 274 % 62 = 274 - 248 = 26
// 26 > 35? No
// 26.toString(36) = "q"
// So e(274) = "4" + "q" = "4q"

// And for c=66:
// 66 < 62? No, 66 >= 62
// parseInt(66/62) = 1
// e(1) = "1"
// 66 % 62 = 4
// 4 > 35? No
// 4.toString(36) = "4"
// So e(66) = "1" + "4" = "14"

// Let me verify the encoding function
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

console.log('\n=== Verifying encoding ===');
console.log('encode(249):', encode(249)); // Should be '4q' if 249 maps to 4q
console.log('encode(274):', encode(274)); // Should be '4q'
console.log('encode(66):', encode(66)); // Should be '14'
console.log('encode(0):', encode(0)); // Should be '0'
console.log('encode(35):', encode(35)); // Should be 'z'
console.log('encode(36):', encode(36)); // Should be 'A'
console.log('encode(61):', encode(61)); // Should be 'Z'
console.log('encode(62):', encode(62)); // Should be '10'
console.log('encode(236):', encode(236)); // Should be '4w' if 236 -> 4w

// And the reverse
function decode(str) {
    let result = 0;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        let val;
        if (c >= 48 && c <= 57) val = c - 48; // 0-9
        else if (c >= 97 && c <= 122) val = c - 87; // a-z -> 10-35
        else if (c >= 65 && c <= 90) val = c - 29; // A-Z -> 36-61
        else { console.log('Unknown char:', c); return -1; }
        result = result * 62 + val;
    }
    return result;
}

console.log('\n=== Verifying decoding ===');
console.log('decode("4q"):', decode('4q')); // Should be 274
console.log('decode("4w"):', decode('4w')); // Should be 280
console.log('decode("14"):', decode('14')); // Should be 66
console.log('decode("A"):', decode('A')); // Should be 36
console.log('decode("Z"):', decode('Z')); // Should be 61
console.log('decode("10"):', decode('10')); // Should be 62

// So:
// '4q' -> 274 -> arr[274-208] = arr[66] = "code"
// But "code" is not substring!

// Let me check what value gives "substring"
// "substring" is at arr index 41 (lookup value 0xfd = 253)
// encode(253) = ?
console.log('encode(253):', encode(253));
