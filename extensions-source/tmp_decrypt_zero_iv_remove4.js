const crypto = require('crypto');
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try with zero IV
const keyBytes = Buffer.from('op0zzpvv.nmn.00p', 'utf8');
const iv = Buffer.alloc(16);

console.log('Key:', keyBytes.toString('hex'));
console.log('IV:', iv.toString('hex'));
console.log('Ciphertext length:', encryptedBytes.length);
console.log('Ciphertext length % 16:', encryptedBytes.length % 16);

// Try to decrypt (but ciphertext is not a multiple of 16)
// Let's try removing first 4 bytes
const ciphertext = encryptedBytes.slice(4);
console.log('\nAfter removing 4 bytes:');
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBytes, iv);
    let decrypted = decipher.update(ciphertext);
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