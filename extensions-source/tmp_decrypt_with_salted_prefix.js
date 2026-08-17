const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'GivVMRrLnSXe1g67c71e36a0eee480d30e37b672d8bd9b3101551576b1757a340c017042b1fe23b21d88edea3a1570ab1e276efbe3a082dad7a8bbff71a34ff53ea0fc8bb1542a8a0c739656919bf1089a43619bda37b115aa2547d3414b0fd6434cea22386fdf77a62d833e8d9a636459c4aa9f3f7721702d367e383176eca87e58f6e753fbb94cf9daf5e4d4e96cf1031705c8b31445fa8b3e37b75171c82bad3fed686ff23d2e53e2da1560cfce9966ac00f7cb6b28573df46e42f2f3374';

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Add "Salted__" prefix
const saltedPrefix = Buffer.from('Salted__', 'ascii');
const opensslFormat = Buffer.concat([saltedPrefix, encryptedBytes]);

console.log('OpenSSL format length:', opensslFormat.length);

// Now extract salt (bytes 8-16) and ciphertext (bytes 16+)
const salt = opensslFormat.slice(8, 16);
const ciphertext = opensslFormat.slice(16);

console.log('Salt:', salt.toString('hex'));
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

// Derive key using EVP_BytesToKey with the extracted salt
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

const password = Buffer.from(keyStr, 'utf8');
const { key, iv } = evpBytesToKey(password, salt, 1, 32, 16);

console.log('\nDerived key:', key.toString('hex'));
console.log('Derived IV:', iv.toString('hex'));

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