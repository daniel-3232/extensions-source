const fs = require('fs');
const vm = require('vm');

const window = { __cimg: null };
const document = {
    createElement: () => ({ onload: null, onerror: null }),
    head: { appendChild: () => {} }
};
const navigator = { sendBeacon: () => {} };

const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');

// Instrument the code to log intermediate values
// We'll modify the code to expose internal functions
const instrumentedCode = `
${decoderCode}

// Expose internal functions for debugging
window.__cimg_internal = {
    decode: typeof _0x3a151a !== 'undefined' ? _0x3a151a : null,
    step22f9f9: typeof _0x22f9f9 !== 'undefined' ? _0x22f9f9 : null,
    step42927d: typeof _0x42927d !== 'undefined' ? _0x42927d : null,
    step2b5337: typeof _0x2b5337 !== 'undefined' ? _0x2b5337 : null,
};
`;

const context = vm.createContext({
    window: window,
    document: document,
    navigator: navigator,
    console: console,
    Buffer: Buffer,
    TextDecoder: TextDecoder,
    Uint8Array: Uint8Array,
    btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
    atob: (str) => Buffer.from(str, 'base64').toString('binary'),
    globalThis: { console: console }
});

vm.runInContext(instrumentedCode, context, { timeout: 10000 });

console.log('window.__cimg:', JSON.stringify(window.__cimg));
console.log('window.__cimg_internal:', JSON.stringify(window.__cimg_internal));

// Let's try to understand the algorithm by instrumenting more aggressively
// First, let's try to extract the _0x22f9f9 function (base64 decode)
// and _0x42927d (character substitution)
// and _0x2b5337 (chunk extraction)

// Since these are defined inside the IIFE, let's re-evaluate with hooks
const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;
console.log('\nImages string length:', imagesStr.length);
console.log('First 50 chars:', imagesStr.substring(0, 50));
console.log('Last 50 chars:', imagesStr.substring(imagesStr.length - 50));

// Try calling r and getting the result
async function test() {
    const result = await window.__cimg.r(imagesStr);
    console.log('\nDecoded images count:', result.length);
    console.log('First image:', result[0]);
    
    // Now let's try to understand the algorithm
    // The images string starts with 'q' and ends with 'z'
    // Let's check if 'Vx' and 'Z7' are prefix/suffix
    console.log('\nStarts with qM:', imagesStr.startsWith('qM'));
    console.log('Ends with z:', imagesStr.endsWith('z'));
    
    // Let's check various potential prefixes
    for (const prefix of ['Vx', 'Z7', 'q', 'zM', 'qS']) {
        console.log(`Contains '${prefix}':`, imagesStr.indexOf(prefix));
    }
    
    // The decoder removes prefix "Vx" (2 chars) and suffix "Z7" (2 chars)
    // Let's check what the string looks like after removing 2 chars from each end
    const trimmed = imagesStr.substring(2, imagesStr.length - 2);
    console.log('\nAfter removing 2 chars from each end:');
    console.log('Length:', trimmed.length);
    console.log('First 50:', trimmed.substring(0, 50));
    console.log('Last 50:', trimmed.substring(trimmed.length - 50));
}

test().catch(e => console.log('Error:', e));
