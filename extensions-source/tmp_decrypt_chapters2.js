const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'rjXnlxiygY12AfZe95ce559e0870a71fc7178692680d47d39d176a9affa5cfca9aa4a651cd04c46dfa3b09b1a47051ade55cfcba241db531c60e8c35872be80b5aad0d86cbbc1e66e06d2a74b4e322a1700826ed57712f2f66d516f1ac49a0179e6c094595d4caefe5a2c3574e35c284f3198fc2ed63be869828e56630d92846b5d956a1c2c447cf3df6709b9a210420d40cafaeaa4b805ef391c1fbc83977058620080e2a7245349385675e7f2aa6af6a9a4cf240ff2c3ac26e07fe0e5fa49acbdb5050ab3d8281b7a44218be011179acfa854e05aa7135b3d887280bb149834edbc4965f679c7fe95b47a444222efbfb2ae22111920a98aef0b0811968f3bbb1536855a08d54';

// The encrypted data is Base64
// Try using CryptoAES.decrypt which expects OpenSSL format
// But our data might not be in OpenSSL format

// Try treating the entire encrypted string as the ciphertext
// and use the password-based decryption

// First, let's try with the CryptoAES approach
// The first method expects: Base64(salt + ciphertext)
// But our data is just the ciphertext in Base64

// Let's try to prepend a salt
const salt = 'Salted__';
const salted = Buffer.concat([Buffer.from(salt), Buffer.from(encrypted, 'base64')]);
const saltedB64 = salted.toString('base64');

console.log('Trying with salted format...');

// Actually, let's just try the simple approach: use the key directly
const keyBytes = Buffer.from(keyStr, 'utf8');
const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try with first 16 bytes as IV
const iv = encryptedBytes.slice(0, 16);
const ciphertext = encryptedBytes.slice(16);

console.log('Key length:', keyBytes.length);
console.log('IV length:', iv.length);
console.log('Ciphertext length:', ciphertext.length);

// AES-128 needs 16-byte key
try {
    const decipher = crypto.createDecipheriv('aes-128-cbc', keyBytes, iv);
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('Decrypted (AES-128):', decrypted.toString('utf8'));
} catch (e) {
    console.log('AES-128 error:', e.message);
}

// Try with key padded to 32 bytes for AES-256
const key32 = Buffer.concat([keyBytes, keyBytes]);
try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key32, iv);
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('Decrypted (AES-256):', decrypted.toString('utf8'));
} catch (e) {
    console.log('AES-256 error:', e.message);
}