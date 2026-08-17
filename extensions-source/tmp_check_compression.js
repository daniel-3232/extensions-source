const encrypted = 'Lz25xiJRNe7VPoU0a48239fb8c10a5d5219acb36c5d717c08229a8f11b4934edfd16c8a3000071e80a36ceeb4c5d52c8a0d120c4c061ed4cdb9e64596036746689416c2d76c8ebe72a762479e720908845702312f903366c3c9daab43d8368d61818a3a5d5e9ad0a21955ef75cffda13d694f7da07c36a0b1b030587427504544ac7c949d60f675cf5ea7916bac8ecb76372c5bac292500';

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try to parse as UTF-8 string
try {
    const asString = encryptedBytes.toString('utf8');
    console.log('As UTF-8 string (first 200 chars):', asString.substring(0, 200));
    
    // Try to parse as JSON
    const asJson = JSON.parse(asString);
    console.log('✅ Valid JSON!');
    console.log('Keys:', Object.keys(asJson));
} catch (e) {
    console.log('❌ Not valid UTF-8 JSON:', e.message);
}

// Maybe it's gzipped?
const zlib = require('zlib');
try {
    const decompressed = zlib.gunzipSync(encryptedBytes);
    console.log('\n✅ Gzip decompressed (first 200 chars):', decompressed.toString('utf8').substring(0, 200));
} catch (e) {
    console.log('\n❌ Not gzip:', e.message);
}

// Maybe it's deflate?
try {
    const decompressed = zlib.inflateSync(encryptedBytes);
    console.log('\n✅ Deflate decompressed (first 200 chars):', decompressed.toString('utf8').substring(0, 200));
} catch (e) {
    console.log('\n❌ Not deflate:', e.message);
}