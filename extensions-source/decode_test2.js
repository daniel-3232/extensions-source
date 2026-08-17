const fs = require('fs');
const vm = require('vm');

const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;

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

// Append code to expose the inner function
var instrumentedCode = decoderCode + '\n';
vm.runInContext(instrumentedCode, context, { timeout: 10000 });

// Now try calling r - it's async, but let's try evaluating it sync
try {
    var promise = window.__cimg.r(imagesStr);
    console.log("Type of result:", typeof promise);
    console.log("Is promise:", promise instanceof Promise);
    if (promise && typeof promise.then === 'function') {
        var result = vm.runInContext('undefined', context);
    }
} catch(e) {
    console.log("Error calling r:", e.message);
}

// Try a different approach: modify the JS to make r synchronous
var syncCode = decoderCode.replace(/__cimg\.r\s*=\s*async\s+[^=]*=>\s*[^;]+;/, 'window.__cimg.r = _0x3a151a;');
vm.runInContext(syncCode, context, { timeout: 10000 });

if (window.__cimg && typeof window.__cimg.r === 'function') {
    try {
        var syncResult = window.__cimg.r(imagesStr);
        console.log('\n--- Synchronous call ---');
        console.log('Type of result:', typeof syncResult);
        console.log('Is array:', Array.isArray(syncResult));
        if (Array.isArray(syncResult)) {
            console.log('Decoded count:', syncResult.length);
            console.log('First image:', syncResult[0]);
            console.log('Last image:', syncResult[syncResult.length - 1]);
        }
    } catch(e) {
        console.log('Sync call error:', e.message);
        console.log('Sync call stack:', e.stack);
    }
}
