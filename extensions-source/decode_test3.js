const fs = require('fs');
const vm = require('vm');

const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;

// Modify decoder to make r synchronous by removing 'async' keyword on the r assignment
// The last line is: _0x2470e4[_0x2050b0]=async _0x3c9aa=>_0x3a151a(_0x3c9aa);})());
const modifiedCode = decoderCode.replace(/(window|_0x\w+)\[_\w+\]\s*=\s*async\s+_\w+/, (match) => {
    return match.replace('async ', '');
});

const window = { __cimg: null };
const document = {
    createElement: function() { return { onload: null, onerror: null }; },
    head: { appendChild: function() {} }
};

const context = vm.createContext({
    window: window,
    document: document,
    navigator: { sendBeacon: function() {} },
    console: console,
    Buffer: Buffer,
    TextDecoder: TextDecoder,
    Uint8Array: Uint8Array,
    btoa: function(str) { return Buffer.from(str, 'binary').toString('base64'); },
    atob: function(str) { return Buffer.from(str, 'base64').toString('binary'); },
    globalThis: { console: console }
});

// Check if the replacement worked
const asyncCount = (decoderCode.match(/=\s*async\s+_\w+=>/g) || []).length;
const modifiedAsyncCount = (modifiedCode.match(/=\s*async\s+_\w+=>/g) || []).length;
console.log('Original async assignments:', asyncCount);
console.log('Modified async assignments:', modifiedAsyncCount);

if (modifiedAsyncCount > 0 && asyncCount === modifiedAsyncCount) {
    console.log('WARNING: regex did not match!');
}

vm.runInContext(modifiedCode, context, { timeout: 10000 });

if (window.__cimg && typeof window.__cimg.r === 'function') {
    try {
        var result = window.__cimg.r(imagesStr);
        console.log('Type of result:', typeof result);
        console.log('Is array:', Array.isArray(result));
        if (Array.isArray(result)) {
            console.log('Decoded count:', result.length);
            console.log('First image:', result[0]);
            console.log('Last image:', result[result.length - 1]);
        }
    } catch(e) {
        console.log('Error:', e.message);
        console.log('Stack:', e.stack);
    }
} else {
    console.log('window.__cimg.r not found or not a function');
    console.log('window.__cimg:', window.__cimg);
}
