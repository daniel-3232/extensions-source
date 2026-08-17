const crypto = require('crypto');
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;

const encryptedBytes = Buffer.from(encrypted, 'base64');

// New format: first 4 bytes = unknown, next 16 bytes = IV, rest = ciphertext
const iv = encryptedBytes.slice(4, 20);
const ciphertext = encryptedBytes.slice(20);

console.log('IV:', iv.toString('hex'));
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

// Pad key to 32 bytes (AES-256)
const keyStr = 'op0zzpvv.nmn.00p';
const keyBytes = Buffer.alloc(32);
Buffer.from(keyStr, 'utf8').copy(keyBytes);
for (let i = keyStr.length; i < 32; i++) {
    keyBytes[i] = keyBytes[i % keyStr.length];
}

console.log('Key:', keyBytes.toString('hex'));

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBytes, iv);
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    const result = decrypted.toString('utf8');
    console.log('\n✅ Decrypted (first 1000 chars):', result.substring(0, 1000));
    
    try {
        const json = JSON.parse(result);
        console.log('\n✅ Valid JSON! Keys:', Object.keys(json));
        if (json.chapters) {
            console.log('Number of chapters:', json.chapters.length);
            console.log('First chapter:', JSON.stringify(json.chapters[0], null, 2));
        }
    } catch (e) {
        console.log('\n❌ Not valid JSON:', e.message);
    }
} catch (e) {
    console.log('\n❌ Decrypt error:', e.message);
}