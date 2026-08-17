const fs = require('fs');
const vm = require('vm');

const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;

const modifiedCode = decoderCode.replace(
    /=async\s+(\w+)=>(\w+)\((\w+)\)/,
    '=function($1){return $2($3)}'
);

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

// Append debug code
var debugCode = modifiedCode;

vm.runInContext(debugCode, context, { timeout: 10000 });

// Check what _0x3d0e72 and _0x342e2a are by evaluating the decoder with debug
// Let's check if the input starts with 'Vx' or not
console.log('Images starts with V:', imagesStr[0] === 'V');
console.log('Images starts with q:', imagesStr[0] === 'q');

// The decoder works, so let's verify the decoded output
var result = window.__cimg.r(imagesStr);
console.log('Result type:', typeof result);
console.log('Is array:', Array.isArray(result));
console.log('Length:', result.length);

// Check if the result looks like image paths
var allPaths = true;
for (var i = 0; i < Math.min(10, result.length); i++) {
    if (typeof result[i] !== 'string' || !result[i].startsWith('/')) {
        allPaths = false;
        console.log('Unexpected item at', i, ':', result[i]);
    }
}
console.log('All items are string paths:', allPaths);

// Now test the polyfill approach (without Node.js built-in atob/TextDecoder)
console.log('\n--- Testing with polyfilled atob/TextDecoder ---');

var decoderCode2 = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
var modifiedCode2 = decoderCode2.replace(
    /=async\s+(\w+)=>(\w+)\((\w+)\)/,
    '=function($1){return $2($3)}'
);

var polyfill = `
var atob = function(str) {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    var result = '';
    var i = 0;
    str = str.replace(/[^A-Za-z0-9+/=]/g, '');
    while (i < str.length) {
        var b1 = chars.indexOf(str.charAt(i++));
        var b2 = chars.indexOf(str.charAt(i++));
        var b3 = chars.indexOf(str.charAt(i++));
        var b4 = chars.indexOf(str.charAt(i++));
        if (b1 !== -1) {
            result += String.fromCharCode((b1 << 2) | (b2 >> 4));
            if (b3 !== 64 && b3 !== -1) {
                result += String.fromCharCode(((b2 & 15) << 4) | (b3 >> 2));
                if (b4 !== 64 && b4 !== -1) {
                    result += String.fromCharCode(((b3 & 3) << 6) | b4);
                }
            }
        }
    }
    return result;
};
var TextDecoder = function() {
    this.decode = function(bytes) {
        var result = '';
        var i = 0;
        while (i < bytes.length) {
            var b1 = bytes[i++] & 0xFF;
            if (b1 < 0x80) {
                result += String.fromCharCode(b1);
            } else if (b1 >= 0xC0 && b1 < 0xE0) {
                var b2 = bytes[i++] & 0xFF;
                result += String.fromCharCode(((b1 & 0x1F) << 6) | (b2 & 0x3F));
            } else if (b1 >= 0xE0 && b1 < 0xF0) {
                var b2 = bytes[i++] & 0xFF;
                var b3 = bytes[i++] & 0xFF;
                result += String.fromCharCode(((b1 & 0x0F) << 12) | ((b2 & 0x3F) << 6) | (b3 & 0x3F));
            } else if (b1 >= 0xF0) {
                var b2 = bytes[i++] & 0xFF;
                var b3 = bytes[i++] & 0xFF;
                var b4 = bytes[i++] & 0xFF;
                var code = ((b1 & 0x07) << 18) | ((b2 & 0x3F) << 12) | ((b3 & 0x3F) << 6) | (b4 & 0x3F);
                result += String.fromCharCode(code);
            }
        }
        return result;
    };
};
var document = { createElement: function() { return { onload: null, onerror: null }; }, head: { appendChild: function() {} } };
var navigator = { sendBeacon: function() {} };
`;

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
    Buffer: undefined,  // Remove Buffer to simulate QuickJS
    TextDecoder: undefined,  // Use polyfill
    Uint8Array: Uint8Array,  // Keep Uint8Array
    btoa: undefined,  // Use polyfill
    atob: undefined,  // Use polyfill
    globalThis: { console: console }
});

var fullCode = polyfill + modifiedCode2;

try {
    vm.runInContext(fullCode, context2, { timeout: 10000 });
    var result2 = window2.__cimg.r(imagesStr);
    console.log('Polyfill result type:', typeof result2);
    console.log('Is array:', Array.isArray(result2));
    console.log('Length:', result2.length);
    if (Array.isArray(result2) && result2.length > 0) {
        console.log('First:', result2[0]);
        console.log('Last:', result2[result2.length - 1]);
        console.log('Match with native:', JSON.stringify(result) === JSON.stringify(result2));
    }
} catch(e) {
    console.log('Error with polyfill:', e.message);
    console.log('Stack:', e.stack ? e.stack.substring(0, 500) : 'no stack');
}
