const crypto = require('crypto');
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try AES-ECB (no IV)
const keyStr = 'op0zzpvv.nmn.00p';
const keyBytes = Buffer.alloc(32);
Buffer.from(keyStr, 'utf8').copy(keyBytes);
for (let i = keyStr.length; i < 32; i++) {
    keyBytes[i] = keyBytes[i % keyStr.length];
}

// Remove first 4 bytes to make it a multiple of 16
const ciphertext = encryptedBytes.slice(4);

console.log('Key:', keyBytes.toString('hex'));
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

try {
    const decipher = crypto.createDecipheriv('aes-256-ecb', keyBytes, Buffer.alloc(0));
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    const result = decrypted.toString('utf8');
    console.log('\n✅ Decrypted (first 1000 chars):', result.substring(0, 1000));
    
    try {
        const json = JSON.parse(result);
        console.log('\n✅ Valid JSON! Keys:', Object.keys(json));
    } catch (e) {
        console.log('\n❌ Not valid JSON:', e.message);
    }
} catch (e) {
    console.log('\n❌ Decrypt error:', e.message);
}