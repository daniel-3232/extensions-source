const fs = require('fs');
const vm = require('vm');

const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;

// Step 1: Remove async from r assignment
// Original: _0x2470e4[_0x2050b0]=async _0x3c9aa=>_0x3a151a(_0x3c9aa)
// Replace with: _0x2470e4[_0x2050b0]=function(_0x3c9aa){return _0x3a151a(_0x3c9aa)}
// But the regex needs to be more careful with the arrow function syntax

// Find the exact pattern and replace
var modifiedCode = decoderCode.replace(
    /=async\s+(\w+)=>(\w+)\((\w+)\)/,
    function(match, param1, funcName, param2) {
        return '=function(' + param1 + '){return ' + funcName + '(' + param2 + ')}';
    }
);

// Verify the replacement
console.log('Async count:', (modifiedCode.match(/=\s*async\s+_\w+=>/g) || []).length);
console.log('Function count:', (modifiedCode.match(/=function\s*\(/g) || []).length);

// Step 2: Try running with anti-debug code intact
var window = { __cimg: null };
var document = {
    createElement: function() { return { onload: null, onerror: null }; },
    head: { appendChild: function() {} }
};

var context = vm.createContext({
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

try {
    vm.runInContext(modifiedCode, context, { timeout: 10000 });
    console.log('\n--- Without stripping anti-debug ---');
    console.log('window.__cimg:', window.__cimg ? 'exists' : 'null');
    console.log('typeof r:', typeof (window.__cimg && window.__cimg.r));
    
    if (window.__cimg && typeof window.__cimg.r === 'function') {
        var result = window.__cimg.r(imagesStr);
        console.log('Type of result:', typeof result);
        console.log('Is array:', Array.isArray(result));
        if (Array.isArray(result)) {
            console.log('Decoded count:', result.length);
            console.log('First image:', result[0]);
            console.log('Last image:', result[result.length - 1]);
        }
    }
} catch(e) {
    console.log('Error:', e.message);
    console.log('Stack:', e.stack ? e.stack.substring(0, 500) : 'no stack');
}

// Step 3: Try with anti-debug stripped
var antiDebugRegex = /_0x1903b6\s*=\s*_0x6dbc63\s*\(.*?\)\s*;\s*_0x1903b6\s*\(\)\s*;?/;
var strippedCode = modifiedCode.replace(antiDebugRegex, '');

var window2 = { __cimg: null };
var document2 = {
    createElement: function() { return { onload: null, onerror: null }; },
    head: { appendChild: function() {} }
};

var context2 = vm.createContext({
    window: window2,
    document: document2,
    navigator: { sendBeacon: function() {} },
    console: console,
    Buffer: Buffer,
    TextDecoder: TextDecoder,
    Uint8Array: Uint8Array,
    btoa: function(str) { return Buffer.from(str, 'binary').toString('base64'); },
    atob: function(str) { return Buffer.from(str, 'base64').toString('binary'); },
    globalThis: { console: console }
});

console.log('\n--- With anti-debug stripped ---');
console.log('Anti-debug removed:', strippedCode.length < modifiedCode.length);

try {
    vm.runInContext(strippedCode, context2, { timeout: 10000 });
    console.log('window.__cimg:', window2.__cimg ? 'exists' : 'null');
    if (window2.__cimg && typeof window2.__cimg.r === 'function') {
        var result2 = window2.__cimg.r(imagesStr);
        console.log('Type of result:', typeof result2);
        console.log('Is array:', Array.isArray(result2));
        if (Array.isArray(result2)) {
            console.log('Decoded count:', result2.length);
            console.log('First image:', result2[0]);
            console.log('Last image:', result2[result2.length - 1]);
            // Compare results
            if (Array.isArray(result) && Array.isArray(result2)) {
                console.log('\nResults match:', JSON.stringify(result) === JSON.stringify(result2));
            }
        }
    }
} catch(e) {
    console.log('Error:', e.message);
    console.log('Stack:', e.stack ? e.stack.substring(0, 500) : 'no stack');
}
