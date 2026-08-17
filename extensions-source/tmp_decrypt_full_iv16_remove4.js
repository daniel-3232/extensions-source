const crypto = require('crypto');
const fs = require('fs');

const keyStr = 'op0zzpvv.nmn.00p';
const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try format: first 16 bytes = IV, rest = ciphertext (with first 4 bytes removed)
const iv = encryptedBytes.slice(0, 16);
const ciphertextWithPrefix = encryptedBytes.slice(16);
const ciphertext = ciphertextWithPrefix.slice(4); // Remove first 4 bytes

console.log('IV:', iv.toString('hex'));
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

// Derive key using EVP_BytesToKey with zero salt
function evpBytesToKey(password, salt, count, keyLen, ivLen) {
    const key = Buffer.alloc(keyLen);
    const iv2 = Buffer.alloc(ivLen);
    let prev = Buffer.alloc(0);
    let i = 0;
    
    while (i < keyLen + ivLen) {
        const md5 = crypto.createHash('md5');
        md5.update(prev);
        md5.update(password);
        md5.update(salt);
        const digest = md5.digest();
        
        for (let j = 0; j < digest.length && i < keyLen + ivLen; j++, i++) {
            if (i < keyLen) {
                key[i] = digest[j];
            } else {
                iv2[i - keyLen] = digest[j];
            }
        }
        
        prev = digest;
    }
    
    return { key, iv: iv2 };
}

const password = Buffer.from(keyStr, 'utf8');
const salt = Buffer.alloc(8);
const { key } = evpBytesToKey(password, salt, 1, 32, 16);

console.log('\nDerived key:', key.toString('hex'));
console.log('Extracted IV:', iv.toString('hex'));

// Try to decrypt
try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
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