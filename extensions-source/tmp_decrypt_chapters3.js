const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'rjXnlxiygY12AfZe95ce559e0870a71fc7178692680d47d39d176a9affa5cfca9aa4a651cd04c46dfa3b09b1a47051ade55cfcba241db531c60e8c35872be80b5aad0d86cbbc1e66e06d2a74b4e322a1700826ed57712f2f66d516f1ac49a0179e6c094595d4caefe5a2c3574e35c284f3198fc2ed63be869828e56630d92846b5d956a1c2c447cf3df6709b9a210420d40cafaeaa4b805ef391c1fbc83977058620080e2a7245349385675e7f2aa6af6a9a4cf240ff2c3ac26e07fe0e5fa49acbdb5050ab3d8281b7a44218be011179acfa854e05aa7135b3d887280bb149834edbc4965f679c7fe95b47a444222efbfb2ae22111920a98aef0b0811968f3bbb1536855a08d54';

// The encrypted data is Base64, 570 chars = 427 bytes (570 * 3 / 4)
// 427 % 16 = 11, so not a multiple of 16

// Maybe the encrypted data is the full OpenSSL format with salt
// OpenSSL format: Salted__ + 8 byte salt + ciphertext

const encryptedBytes = Buffer.from(encrypted, 'base64');
console.log('Total length:', encryptedBytes.length);

// Check if it starts with "Salted__"
const saltedPrefix = encryptedBytes.slice(0, 8).toString('ascii');
console.log('First 8 bytes:', saltedPrefix);

if (saltedPrefix === 'Salted__') {
    console.log('✅ OpenSSL salted format detected');
    const salt = encryptedBytes.slice(8, 16);
    const ciphertext = encryptedBytes.slice(16);
    console.log('Salt:', salt.toString('hex'));
    console.log('Ciphertext length:', ciphertext.length);
    
    // Use EVP_BytesToKey with the salt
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
    
    console.log('Derived key:', key.toString('hex'));
    console.log('Derived IV:', iv.toString('hex'));
    
    try {
        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        let decrypted = decipher.update(ciphertext);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        console.log('Decrypted:', decrypted.toString('utf8'));
    } catch (e) {
        console.log('Decrypt error:', e.message);
    }
} else {
    console.log('❌ Not OpenSSL salted format');
}