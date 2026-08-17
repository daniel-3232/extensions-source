const crypto = require('crypto');
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Pad key to 32 bytes
const keyStr = 'op0zzpvv.nmn.00p';
const keyBytes = Buffer.alloc(32);
Buffer.from(keyStr, 'utf8').copy(keyBytes);
for (let i = keyStr.length; i < 32; i++) {
    keyBytes[i] = keyBytes[i % keyStr.length];
}

// Use first 16 bytes as IV
const iv = encryptedBytes.slice(0, 16);
const ciphertext = encryptedBytes.slice(16);

console.log('Key:', keyBytes.toString('hex'));
console.log('IV:', iv.toString('hex'));
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

// Remove first 4 bytes from ciphertext
const ciphertext2 = ciphertext.slice(4);
console.log('\nAfter removing 4 bytes from ciphertext:');
console.log('Ciphertext length:', ciphertext2.length);
console.log('Ciphertext length % 16:', ciphertext2.length % 16);

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBytes, iv);
    let decrypted = decipher.update(ciphertext2);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    const result = decrypted.toString('utf8');
    console.log('\n✅ Decrypted (first 1000 chars):', result.substring(0, 1000));
    
    // Try to parse as JSON
    try {
        const json = JSON.parse(result);
        console.log('\n✅ Valid JSON! Keys:', Object.keys(json));
    } catch (e) {
        console.log('\n❌ Not valid JSON:', e.message);
    }
} catch (e) {
    console.log('\n❌ Decrypt error:', e.message);
}