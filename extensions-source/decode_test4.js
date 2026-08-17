const fs = require('fs');
const vm = require('vm');

const decoderCode = fs.readFileSync('tmp_hipmh_decoder.js', 'utf8');
const apiResponse = JSON.parse(fs.readFileSync('tmp_hipmh_chap_api.json', 'utf8'));
const imagesStr = apiResponse.data.images;

// Test 1: Check what regex patterns we need to strip
// Find the anti-debug functions
const antiDebugRegex = /_0x1903b6\s*=\s*_0x6dbc63\s*\(.*?\);\s*_0x1903b6\s*\(\);\s*/;
const match1 = decoderCode.match(antiDebugRegex);
if (match1) {
    console.log('Found anti-debug pattern at:', decoderCode.indexOf(match1[0]));
    console.log('Pattern length:', match1[0].length);
} else {
    console.log('Anti-debug pattern not found with this regex');
}

// Find the async assignment line
const asyncRegex = /\w+\[\w+\]\s*=\s*async\s+\w+=>\w+\(\w+\)/;
const match2 = decoderCode.match(asyncRegex);
if (match2) {
    console.log('Found async assignment:', match2[0]);
} else {
    console.log('Async assignment pattern not found');
    // Try simpler pattern
    const lines = decoderCode.split(',');
    lines.forEach((line, i) => {
        if (line.includes('window') || line.includes('_0x2470e4')) {
            console.log('Line with window/assignment:', i, line.substring(0, 200));
        }
    });
}

// Try the simple regex that worked before
const modifiedCode = decoderCode.replace(/(=\s*async\s+)(\w+)/, '$1__async_$2');
// Check if it matched
const asyncCount = (modifiedCode.match(/=\s*async\s+_\w+=>/g) || []).length;
console.log('\nAsync count before:', (decoderCode.match(/=\s*async\s+_\w+=>/g) || []).length);
console.log('Async count after:', asyncCount);

// Now also try removing the async
const syncCode = decoderCode.replace(/=\s*async\s+_\w+=>/, '=function(');
// This won't work perfectly, let me try another approach

// Let's just find the exact end of the decoder and replace
const endPattern = /window\[_0x\w+\]\s*=\s*window\[_0x\w+\]\s*\|\|\s*\{\};/;
const match3 = decoderCode.match(endPattern);
if (match3) {
    console.log('Found window assignment:', match3[0]);
} else {
    // Search for the pattern
    const idx = decoderCode.indexOf('window[');
    if (idx >= 0) {
        console.log('window[ found at:', idx);
        console.log('Context:', decoderCode.substring(idx, idx + 200));
    }
}

// Search for the r assignment
const rIdx = decoderCode.indexOf('__cimg');
if (rIdx >= 0) {
    console.log('\n__cimg found at:', rIdx);
    console.log('Context:', decoderCode.substring(Math.max(0, rIdx - 100), rIdx + 200));
}
