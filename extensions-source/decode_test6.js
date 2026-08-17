const fs = require('fs');
const vm = require('vm');

const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;
const orderId = apiResponse.data.order_id;
const sid = apiResponse.data.sid;

console.log('order_id:', orderId, 'sid:', sid);

// Decode images
const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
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

vm.runInContext(modifiedCode, context, { timeout: 10000 });

const decodedImages = window.__cimg.r(imagesStr);
console.log('Decoded images count:', decodedImages.length);

// Apply H shuffle
const D = (40503 << 16 | 31153) >>> 0;
const R = (34283 << 16 | 51819) >>> 0;
console.log('D:', D, 'R:', R);

function q(t) {
    if (t == null) return null;
    const l = Number(t);
    return !Number.isFinite(l) || l < 0 || l > 4294967295 ? null : Math.floor(l) >>> 0;
}

function H(t, l, u) {
    if (!Array.isArray(t) || t.length <= 0) return t;
    const d = t.length;
    const m = q(l);
    const g = q(u);
    if (m === null || g === null) return t;
    try {
        const L = BigInt(g) * BigInt(D);
        const v = BigInt(d) * BigInt(R);
        let b = Number((L ^ v) % BigInt(d));
        b < 0 && (b += d);
        const h = Number(BigInt(m) ^ BigInt(b));
        if (h < 0 || h >= d) return t;
        const c = [...t];
        c.splice(h, 1);
        return c;
    } catch { return t }
}

const shuffled = H(decodedImages, orderId, sid);
console.log('Shuffled count:', shuffled.length);
console.log('First image:', shuffled[0]);
console.log('Last image:', shuffled[shuffled.length - 1]);

// Verify: the decoded images are 319, after shuffle they should be 318 (one removed)
console.log('Removed count:', decodedImages.length - shuffled.length);
