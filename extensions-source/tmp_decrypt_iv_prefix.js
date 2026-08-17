const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'GivVMRrLnSXe1g67c71e36a0eee480d30e37b672d8bd9b3101551576b1757a340c017042b1fe23b21d88edea3a1570ab1e276efbe3a082dad7a8bbff71a34ff53ea0fc8bb1542a8a0c739656919bf1089a43619bda37b115aa2547d3414b0fd6434cea22386fdf77a62d833e8d9a636459c4aa9f3f7721702d367e383176eca87e58f6e753fbb94cf9daf5e4d4e96cf1031705c8b31445fa8b3e37b75171c82bad3fed686ff23d2e53e2da1560cfce9966ac00f7cb6b28573df46e42f2f33749c3f78c92ddbde0ae58f7dcccd8f9c4182b6f7bf8a6609881184f1002987ec6dbb266559861b299ee0836a2b11302f94e74068952e091d51958bfb385587b072a586b16cba867bff971c13366e2afc89d917c88ee6fed8db7efacfaeb59bb3105cf2ceb861bebe5ffc40778f9651635cdbe59f2a8b86d19c5a59f728f595d6a359a858ee01ca9c5a23d42fbf09f3ec9e22a1da19dd81cc7387676d14aceab108c3f0069040d623a5934a304ce359df1c99dcc4abe1263c2c5e23a16ab6ff670d3512394fb5ad29a893bb5865a6ad4a10e813c209a9ac2a38850b9078e9ea08973cc7f8f2127fb54cb05130f790594763f3487cd9fed0df92ae5fa6e40494eda63bdd972ff545ec0d7120bf03882bf746daf8f380a72e1a782b146f709003039edb566d16aa29e4d87fe3655122f159941084a19eebad952b4cd2de032f53fc081ebf81537ef9d6ddd7ba7efa294884470cf3fe98fed8fac194b8cdec98dfcb2297c5f8c5cb7ba5168fea047a849eeb658c31acfa869b65152b2f7a337bf880b971c762b90e08c627ff73d6c171004fa6ada534118cc0409bba928ad272e2ab69fbaa0af2e5c447ad0c473eb6188341b4bcdd6be03ba6b34b99cf4c26cd22a3845a7132267c902d3b96e6a878bd58ce4ab9e0ffb973d3e70bfff0b4f2cc3cf4ef993572f88ebea874e571ffaf9c28fbf6a9fcecef426ba418aeaf44b1efa030bae50f2a1b44564832ade96feef1587b7d783f0e3e9c10374e4e12abb654656f598d84ba766c929c900bd96beffc344f11edd2b70d7e1d07fa4a527296ffc7ec3197cbde81da1ec43e69758b395d46845fbe91898833a77dee5a366';

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try format: first 16 bytes = IV, rest = ciphertext
const iv = encryptedBytes.slice(0, 16);
const ciphertext = encryptedBytes.slice(16);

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