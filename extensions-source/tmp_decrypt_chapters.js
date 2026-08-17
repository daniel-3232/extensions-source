const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'rjXnlxiygY12AfZe95ce559e0870a71fc7178692680d47d39d176a9affa5cfca9aa4a651cd04c46dfa3b09b1a47051ade55cfcba241db531c60e8c35872be80b5aad0d86cbbc1e66e06d2a74b4e322a1700826ed57712f2f66d516f1ac49a0179e6c094595d4caefe5a2c3574e35c284f3198fc2ed63be869828e56630d92846b5d956a1c2c447cf3df6709b9a210420d40cafaeaa4b805ef391c1fbc83977058620080e2a7245349385675e7f2aa6af6a9a4cf240ff2c3ac26e07fe0e5fa49acbdb5050ab3d8281b7a44218be011179acfa854e05aa7135b3d887280bb149834edbc4965f679c7fe95b47a444222efbfb2ae22111920a98aef0b0811968f3bbb1536855a08d54';

// Try to decrypt
// First, check if it's Base64 or Hex
console.log('Is Base64?', /^[A-Za-z0-9+/=]+$/.test(encrypted));
console.log('Is Hex?', /^[0-9a-fA-F]+$/.test(encrypted));

// It looks like Base64
const encryptedBytes = Buffer.from(encrypted, 'base64');
console.log('Decoded length:', encryptedBytes.length);

// Try to decrypt with AES-256-CBC
// Key derivation using EVP_BytesToKey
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
const salt = Buffer.alloc(8);
const { key, iv } = evpBytesToKey(password, salt, 1, 32, 16);

console.log('Key:', key.toString('hex'));
console.log('IV:', iv.toString('hex'));

// Try with IV at start of encrypted data (OpenSSL format)
const ivFromData = encryptedBytes.slice(0, 16);
const actualCiphertext = encryptedBytes.slice(16);

console.log('IV from data:', ivFromData.toString('hex'));

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, ivFromData);
    let decrypted = decipher.update(actualCiphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('Decrypted:', decrypted.toString('utf8'));
} catch (e) {
    console.log('Decrypt error:', e.message);
}