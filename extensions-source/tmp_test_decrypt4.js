const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const contentKey = 'jUPuylrQOnVbXsdad218884a8e22458b08db52479816ff1cf1d4237ad4ee9ebd9e899b41e301aac164d31ca6c32fa63ccf8ad6902014beda8159a431c1da98ebb494908ecd05c6e4b4f8875e9b04a13f677dc5450d0ccb5b003061af84dedf23c2551527fc0343978344cd4c51d16bc6bc9b553435da840eab0a86e6531c83d61f71d8d415f55716b7aac4aed3f6f364855216577aff10f33e667e376b8f0fb46550e6fcd100bce6f2f0fcc84f8e46bc25eb60937be461125d3a1df0134346f8cc163f8843500b75a5810e8bf1ca29fe526ef545ed959565e89ab47f4943f12b218f96b719ccffea813c8368c4a53830a1e787450d0df3eb01dfce534c6e88f973f1f9b644194fc340b85121663d57c7a94d6e2bfb83a1da37f323147a368cd0010666f85e49cdd4c70daf2e6e3194c6eed7d7a3dd85b5994e863f4f69c4a5d25522423877f92e47323d0173b1dc9333336091601ba803c96f6c0f4214a20a38c0b3a46518ddaa5b5aa1d561d644be9806495c7157db95879a8e9e62cff08d40341fb0bee5d0673d59ca39207226e726b1c80958f95334cf9f209fd7ac9422cf08d6e85a0b8fd9116fab5ee7c3c5ad72bf5ee5589817683adb5c2d35a5dfb3a93deff2738421fb73565f4d5f10d5c755278e217ba4ddcbe84302';

// EVP_BytesToKey implementation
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

// Decode ciphertext from Base64
const allData = Buffer.from(contentKey, 'base64');
const password = Buffer.from(keyStr, 'utf8');

// Try with IV at start of ciphertext (OpenSSL format)
const ivFromData = allData.slice(0, 16);
const actualCiphertext = allData.slice(16);

// Derive key using EVP_BytesToKey with empty salt
const salt = Buffer.alloc(8);
const { key } = evpBytesToKey(password, salt, 1, 32, 16);

console.log('Derived key:', key.toString('hex'));
console.log('IV from data:', ivFromData.toString('hex'));

const decipher = crypto.createDecipheriv('aes-256-cbc', key, ivFromData);
let decrypted = decipher.update(actualCiphertext);
decrypted = Buffer.concat([decrypted, decipher.final()]);
console.log('Decrypted:', decrypted.toString('utf8'));
