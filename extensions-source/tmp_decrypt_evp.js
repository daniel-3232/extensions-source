const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'o0by3hNWXsHaCl5Qb32df6be6a7359a22900303a5449d10a8b409c6b3ac94014a902fd701058552b7b29f3e4fb9797e6c209c957e561e0de9977c0e2102baa6ce66be0aa4321ea0ef080283b0851706461469c2ed723663fcfb4e065282ecfbffb04f1101200117fb160b765571d7ca8fd682b45beef9a77883c85f8b56b84ffa6f381849cc92bf0fd5bbeb2f49e7b07a78b844a7aced0aa1d29d1160fe50f3a55a55e1becfc771eaa7edb492dfbc827dba493f5ea7db2545b72892ce681c49cb9b11a5e3e630c91ae5ba9bd4250e236af65809af520d7bf7f9e8846111c3c254ac1dcd50df3b53b5d61ccf7b1920571af2eb8da45cea82daef9ea907466515eb556fc83e94523d5';

// Try using the CryptoAES approach: EVP_BytesToKey
// The first method expects: Base64(salt + ciphertext)
// But our data might be just the ciphertext

// Let's try to use the password-based decryption
// This uses EVP_BytesToKey internally

// First, decode from Base64
const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try with empty salt (common default)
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
const salt = Buffer.alloc(8); // Empty salt
const { key, iv } = evpBytesToKey(password, salt, 1, 32, 16);

console.log('Derived key:', key.toString('hex'));
console.log('Derived IV:', iv.toString('hex'));

// Try to decrypt
try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encryptedBytes);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('Decrypted:', decrypted.toString('utf8'));
} catch (e) {
    console.log('Decrypt error:', e.message);
}