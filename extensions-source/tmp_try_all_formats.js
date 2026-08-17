// This is a Node.js script that simulates what CryptoAES.decrypt does
// Let's try all possible formats

const crypto = require('crypto');
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;
const password = 'op0zzpvv.nmn.00p';

const encryptedBytes = Buffer.from(encrypted, 'base64');

console.log('=== Trying different formats ===\n');

// Format 1: OpenSSL format (Salted__ + salt + ciphertext)
// But without the "Salted__" prefix
console.log('Format 1: salt (8 bytes) + ciphertext');
const salt1 = encryptedBytes.slice(0, 8);
const ciphertext1 = encryptedBytes.slice(8);
console.log('  Salt:', salt1.toString('hex'));
console.log('  Ciphertext length:', ciphertext1.length);
console.log('  Ciphertext % 16:', ciphertext1.length % 16);

// Format 2: IV (16 bytes) + ciphertext
console.log('\nFormat 2: IV (16 bytes) + ciphertext');
const iv2 = encryptedBytes.slice(0, 16);
const ciphertext2 = encryptedBytes.slice(16);
console.log('  IV:', iv2.toString('hex'));
console.log('  Ciphertext length:', ciphertext2.length);
console.log('  Ciphertext % 16:', ciphertext2.length % 16);

// Format 3: IV (16 bytes) + ciphertext, but ciphertext has 4-byte prefix
console.log('\nFormat 3: IV (16 bytes) + 4-byte prefix + ciphertext');
const iv3 = encryptedBytes.slice(0, 16);
const ciphertext3 = encryptedBytes.slice(20); // Skip 16 + 4
console.log('  IV:', iv3.toString('hex'));
console.log('  Ciphertext length:', ciphertext3.length);
console.log('  Ciphertext % 16:', ciphertext3.length % 16);

// Format 4: Just ciphertext (no IV or salt)
console.log('\nFormat 4: Just ciphertext (remove first 4 bytes)');
const ciphertext4 = encryptedBytes.slice(4);
console.log('  Ciphertext length:', ciphertext4.length);
console.log('  Ciphertext % 16:', ciphertext4.length % 16);

// Derive key using EVP_BytesToKey
function evpBytesToKey(password, salt, count, keyLen, ivLen) {
    const key = Buffer.alloc(keyLen);
    const iv = Buffer.alloc(ivLen);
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
                iv[i - keyLen] = digest[j];
            }
        }
        
        prev = digest;
    }
    
    return { key, iv };
}

const passwordBytes = Buffer.from(password, 'utf8');

// Try Format 1 with zero salt
console.log('\n=== Testing Format 1 with zero salt ===');
const { key: key1, iv: iv1 } = evpBytesToKey(passwordBytes, Buffer.alloc(8), 1, 32, 16);
console.log('Key:', key1.toString('hex'));
console.log('IV:', iv1.toString('hex'));

// But ciphertext1 is not a multiple of 16, so we need to adjust
// Let's try with ciphertext1.slice(4) to make it a multiple of 16
const ciphertext1_adj = ciphertext1.slice(4);
console.log('Adjusted ciphertext length:', ciphertext1_adj.length);
console.log('Adjusted ciphertext % 16:', ciphertext1_adj.length % 16);

if (ciphertext1_adj.length % 16 === 0) {
    try {
        const decipher = crypto.createDecipheriv('aes-256-cbc', key1, iv1);
        let decrypted = decipher.update(ciphertext1_adj);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        const result = decrypted.toString('utf8');
        console.log('✅ Decrypted (first 200 chars):', result.substring(0, 200));
    } catch (e) {
        console.log('❌ Decrypt error:', e.message);
    }
}