const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'Lz25xiJRNe7VPoU0a48239fb8c10a5d5219acb36c5d717c08229a8f11b4934edfd16c8a3000071e80a36ceeb4c5d52c8a0d120c4c061ed4cdb9e64596036746689416c2d76c8ebe72a762479e720908845702312f903366c3c9daab43d8368d61818a3a5d5e9ad0a21955ef75cffda13d694f7da07c36a0b1b030587427504544ac7c949d60f675cf5ea7916bac8ecb76372c5bac292500';

const encryptedBytes = Buffer.from(encrypted, 'base64');
console.log('Total length:', encryptedBytes.length);
console.log('Total length % 16:', encryptedBytes.length % 16);

// Try removing first 4 bytes
const ciphertext = encryptedBytes.slice(4);
console.log('\nAfter removing 4 bytes:');
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

// Try with zero IV
const keyBytes = Buffer.from(keyStr, 'utf8');
const iv = Buffer.alloc(16);

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBytes, iv);
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('\n✅ Decrypted (first 500 chars):', decrypted.toString('utf8').substring(0, 500));
} catch (e) {
    console.log('\n❌ Decrypt error:', e.message);
}

// Try with first 16 bytes as IV
const iv2 = encryptedBytes.slice(0, 16);
const ciphertext2 = encryptedBytes.slice(16);
console.log('\n\nWith first 16 bytes as IV:');
console.log('Ciphertext length:', ciphertext2.length);
console.log('Ciphertext length % 16:', ciphertext2.length % 16);

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBytes, iv2);
    let decrypted = decipher.update(ciphertext2);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('\n✅ Decrypted (first 500 chars):', decrypted.toString('utf8').substring(0, 500));
} catch (e) {
    console.log('\n❌ Decrypt error:', e.message);
}