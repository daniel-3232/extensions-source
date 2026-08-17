const CryptoJS = require('crypto-js');

const ccz = 'op0zzpvv.nmn.00p';

// Test: what does the code do with the response?
// From the deobfuscated code analysis:
// 4p = response.substring(0, 0x10)  -- first 16 chars (IV)
// 4s = response.substring(0x10)      -- rest (ciphertext)
// 4t = CryptoJS.enc[???][???](ccz)  -- key from ccz
// 4v = CryptoJS.???[???](4p)         -- IV from first 16 chars
// 4x = function(ct) {
//   4z = CryptoJS.enc[???][???](ct)   -- parse ciphertext
//   4A = CryptoJS[???][???][???](4z)  -- parse again
//   return CryptoJS.AES.decrypt(4A, 4t, {iv: 4v, mode: CBC, padding: Pkcs7})
//          .toString(CryptoJS.enc.Utf8)
// }

// The key question: what are [???] and [???]?
// From my array analysis:
// - 'Base64' at index 17, lookup value 0xE1
// - 'Hex' at index 28, lookup value 0xEC
// - 'Utf8' is NOT in the array!
// - 'enc' is NOT in the array!
// - 'mode' IS in the array at index 108, lookup 0x13C
// - 'CBC' at index 94, lookup 0x12E
// - 'Pkcs7' at index 99, lookup 0x133
// - 'AES' at index 30, lookup 0xEE

// The code uses:
// b(38) = lookup(0x38) - but 0x38 is not in the code, the code uses "38" as a mangled var
// Let me decode the mangled names differently

// In JavaScript obfuscators, mangled variable names like "38", "4u" etc.
// are base-36 encoded values that represent the ORIGINAL hex values
// "38" in base-36 = 3*36+8 = 116 = 0x74
// "4u" in base-36 = 4*36+30 = 174 = 0xAE (where u=30 in base-36)

// Let's test this theory
const base36Decode = (str) => {
    return parseInt(str, 36);
};

// From the code:
// b(38) = lookup(base36Decode("38")) = lookup(116 = 0x74)
// b(4u) = lookup(base36Decode("4u")) = lookup(174 = 0xAE)
// b(4q) = lookup(base36Decode("4q")) = lookup(156 = 0x9C)
// b(2j) = lookup(base36Decode("2j")) = lookup(89 = 0x59)
// b(2j) = lookup(89)... wait let me recalculate
// '2j' in base36: 2*36 + j(19) = 72+19 = 91 = 0x5B
// '4q' in base36: 4*36 + q(26) = 144+26 = 170 = 0xAA
// '4u' in base36: 4*36 + u(30) = 144+30 = 174 = 0xAE
// '38' in base36: 3*36+8 = 108+8 = 116 = 0x74

console.log('=== Decoded mangled variable names ===');
console.log('38 -> 0x' + base36Decode('38').toString(16).toUpperCase(), '=', base36Decode('38'));
console.log('4u -> 0x' + base36Decode('4u').toString(16).toUpperCase(), '=', base36Decode('4u'));
console.log('4q -> 0x' + base36Decode('4q').toString(16).toUpperCase(), '=', base36Decode('4q'));
console.log('2j -> 0x' + base36Decode('2j').toString(16).toUpperCase(), '=', base36Decode('2j'));
console.log('33 -> 0x' + base36Decode('33').toString(16).toUpperCase(), '=', base36Decode('33'));
console.log('39 -> 0x' + base36Decode('39').toString(16).toUpperCase(), '=', base36Decode('39'));
console.log('4w -> 0x' + base36Decode('4w').toString(16).toUpperCase(), '=', base36Decode('4w'));
console.log('4B -> 0x' + base36Decode('4B').toString(16).toUpperCase(), '=', base36Decode('4B'));
console.log('4C -> 0x' + base36Decode('4C').toString(16).toUpperCase(), '=', base36Decode('4C'));
console.log('4d -> 0x' + base36Decode('4d').toString(16).toUpperCase(), '=', base36Decode('4d'));
console.log('3c -> 0x' + base36Decode('3c').toString(16).toUpperCase(), '=', base36Decode('3c'));
console.log('3f -> 0x' + base36Decode('3f').toString(16).toUpperCase(), '=', base36Decode('3f'));
console.log('3Q -> 0x' + base36Decode('3Q').toString(16).toUpperCase(), '=', base36Decode('3Q'));

// Now let's map the code to actual strings
// lookup(x) = arr[x - 0xd0]
// arr[0] = "35", arr[17] = "Base64", arr[28] = "Hex", arr[30] = "AES", etc.

// From the array:
const arr = ['35', '\\f\\4P=\\4Q\\f\\9>', '1v-1e-53', 'readyState', '</a></h>', '1v-1e-1V', 'POST', '4m', '<10>更新內容：</10><a\\A=\\f/3y/', '3t-4T\\4U', '1Y', 'GET', 'iterator', '#dnt', '1v-1e', '2B', '3914vsNPUk', 'Base64', '<h\\k=\\1w-V\\f><a\\k=\\1w-3z\\f\\9\\3A-3B=\\1T\\f\\A=\\f#', '3j', '1a', 'split', 'tabpanel', 'defineProperty', '</h></a>', '12926770wtkspD', '<h\\k=\\1w-V\\f><a\\k=\\1w-3z\\3u\\f\\9\\3A-3B=\\1T\\f\\A=\\f#', '4w', 'Hex', 'symbol', 'AES', 'Module', '/comicdetail/', '4b', '/4O/', '3r', 'application/x-www-form-urlencoded;charset=UTF-8', '11IiGLYx', '49', '/54', 'stringify', 'substring', '1e', '</10>', '1388LzsYNL', '4L', 'tablist', '3k', '587439pnsMjX', '.4c', '55', '1332919wpwIQd', 'origin', 'removeChild', '6dcOxKE', 'status', 'toStringTag', 'send', '37', 'pathname', 'open', '10', 'constructor', '33', '.47', 'splice', 'code', '43', '4C', '.1v-1e-53', '2A', '54', '4k', '\\f><h>', '4g', 'querySelectorAll', 'create', '/3y/', 'I', 'datetime_created', 'location', '2020168ewZdtJ', '\\f\\4R=\\1T\\f>', '4X', '39', '2a', '321moYeMC', '4B', 'g', 'check', 'data', 'nav\\x20nav-tabs', '3552912qcKPzj', 'response', 'CBC', 'withCredentials', 'slice', '</a><10>更新時間：</10><10>', 'forEach', 'Pkcs7', '<a\\A=\\f/3y/', '16', '2N', '4J', 'role', '章節加載中，請稍等', 'setAttribute', 'host', 'pad', '2q', 'remove', '4I', 'apply', '<h\\k=\\2t-K\\f><a\\A=\\L:;\\f>\\q\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9<I\\k=\\2t-K-1V\\2u\\f></I>\\q\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9</a></h>\\q\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9\\9', '4L'];

// Wait, the array I extracted earlier had 128 entries (indices 0-127)
// And the lookup function subtracts 0xd0 = 208
// So lookup(0xd0) = arr[0] = "35"
// lookup(0xe1) = arr[17] = "Base64"
// lookup(0xec) = arr[28] = "Hex"
// lookup(0xee) = arr[30] = "AES"

// Let me create a proper lookup function
function lookup(hexVal) {
    const idx = hexVal - 0xd0;
    if (idx >= 0 && idx < arr.length) return arr[idx];
    return '<unknown>';
}

console.log('\n=== Decoding the decryption code ===');

// b(38) = lookup(0x74) = arr[0x74 - 0xd0] = arr[116 - 208] = arr[-92]... invalid!
// Hmm, 0x74 = 116, 116 - 208 = -92, that's not valid

// Wait, let me reconsider. Maybe the offset isn't 0xd0.
// Or maybe the mangled names don't decode to the values I think.

// Let me check: what does lookup(0xE1) give us?
console.log('lookup(0xE1):', lookup(0xE1)); // Should be "Base64"
console.log('lookup(0xEC):', lookup(0xEC)); // Should be "Hex"
console.log('lookup(0xEE):', lookup(0xEE)); // Should be "AES"
console.log('lookup(0x12E):', lookup(0x12E)); // Should be "CBC"
console.log('lookup(0x133):', lookup(0x133)); // Should be "Pkcs7"

// OK, so the offset IS 0xd0. But then '38' in base36 = 0x74 = 116
// lookup(0x74) = arr[116 - 208] = arr[-92] which is invalid

// This means '38' is NOT base36 decoded to 0x74
// Maybe '38' is the decimal number 0x38 = 56
// lookup(56) = arr[56 - 208] = arr[-152] also invalid

// Or maybe '38' is a mangled name for a hex value, and I need to find
// what hex value it represents

// Actually, in JavaScript obfuscator, the variable names are:
// 0, 1, 2, ..., 9, a, b, c, ..., z, 0a, 0b, ..., 0z, 1a, ...
// This is base-36 encoding but starting from 0
// '38' = base36("38") = 116
// But lookup(116) = arr[116-208] = arr[-92] = invalid!

// Let me try: maybe the names are 1-indexed? Or use a different encoding?
// Let me check the raw code for the function definition

// The raw code has:
// 4p=2k[b(4q)](j,4r)
// where j and 4r are variables
// j is likely 0 and 4r is 0x10

// Let me look at the code again more carefully
// The key line is:
// 4t=Y[b(38)][b(4u)]['33'](ccz)
// 
// Here, b is the lookup function, and:
// b(38) returns the name of a CryptoJS.enc property like 'Hex' or 'Base64'
// b(4u) returns another property name
// ['33'] is a property accessor

// But if lookup(0x74) is invalid, maybe my base36 decoding is wrong

// Let me try: in the JS obfuscator, the variable names might be
// encoded differently. Let me check if '38' maps to a specific value
// by looking at how it's used in context

// In the code: 2k[b(4q)](j,4r)
// This looks like: 2k[lookup(4q)](0, 0x10)
// If 2k is the response string, then lookup(4q) should return 'substring'
// substring is at arr index 41, lookup value 0xF9 = 249
// base36('4q') = 4*36 + 26 = 170 = 0xAA
// lookup(0xAA) = arr[0xAA - 0xd0] = arr[170 - 208] = arr[-38] = invalid!

// This doesn't work either. Let me try another interpretation.
// Maybe the mangled names need to be interpreted as hex AFTER conversion
// Or maybe the lookup offset is different

// Actually, let me look at this from the other direction.
// I know what the code SHOULD do:
// - b(4q) = 'substring' -> lookup value for 'substring'
// - 'substring' is at arr index 41 -> lookup value 0xF9 = 249

// So b(4q) should return 249
// If 4q is base36: 4*36 + 26 = 170... that's not 249
// But 249 in base36 = '6r' (6*36+27=243, close but not exact)
// Actually 249 = 6*36 + 33, and 33 in base36 is 'x'
// So 249 = '6x' in base36

// Let me check: what value gives 'substring' (index 41, lookup 0xF9=249)?
// If '4q' is the mangled name, and lookup('4q') should return 0xF9...
// 
// In JS obfuscator, the mangled names map to indices in a sequence
// The name '4q' might be at position X in the mangled name sequence
// and the lookup function maps X to a hex value

// This is getting very complex. Let me try a completely different approach.
// Let me just check what values the mangled names decode to by looking
// at other places where the same value is used.

// For example, 'P' is used in the code: j=0, P=???
// The code 1o[b(Z)][b(0xf8)] uses b(Z) which maps to something
// And b(0x142) which uses a hex literal 0x142 directly

// Actually, I just realized: in the deobfuscated code output,
// some values use hex (0x136, 0xd1, etc.) and some use mangled names (38, 4u, etc.)
// The hex values are LITERALS in the original code
// The mangled names are VARIABLES that hold hex values

// So I need to find what the variable '38' holds
// Let me search for where variables are defined

console.log('\n=== Trying direct XOR of ccz with domain ===');
const domain = 'www.copy3000.com';
const encoded = 'op0zzpvv.nmn.00p';

// Try XOR
let result = '';
for (let i = 0; i < Math.min(domain.length, encoded.length); i++) {
    const x = domain.charCodeAt(i) ^ encoded.charCodeAt(i);
    result += String.fromCharCode(x);
}
console.log('XOR result:', result);
console.log('XOR hex:', Buffer.from(result, 'latin1').toString('hex'));

// Maybe ccz is a simple shift cipher on the domain
for (let shift = -128; shift < 128; shift++) {
    let decoded = '';
    for (let i = 0; i < encoded.length; i++) {
        decoded += String.fromCharCode(encoded.charCodeAt(i) + shift);
    }
    if (decoded.includes('copy') || decoded.includes('www')) {
        console.log('Shift', shift, ':', decoded);
    }
}
