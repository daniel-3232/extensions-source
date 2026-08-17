const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'GivVMRrLnSXe1g67c71e36a0eee480d30e37b672d8bd9b3101551576b1757a340c017042b1fe23b21d88edea3a1570ab1e276efbe3a082dad7a8bbff71a34ff53ea0fc8bb1542a8a0c739656919bf1089a43619bda37b115aa2547d3414b0fd6434cea22386fdf77a62d833e8d9a636459c4aa9f3f7721702d367e383176eca87e58f6e753fbb94cf9daf5e4d4e96cf1031705c8b31445fa8b3e37b75171c82bad3fed686ff23d2e53e2da1560cfce9966ac00f7cb6b28573df46e42f2f33749c3f78c92ddbde0ae58f7dcccd8f9c4182b6f7bf8a6609881184f1002987ec6dbb266559861b299ee0836a2b11302f94e74068952e091d51958bfb385587b072a586b16cba867bff971c13366e2afc89d917c88ee6fed8db7efacfaeb59bb3105cf2ceb861bebe5ffc40778f9651635cdbe59f2a8b86d19c5a59f728f595d6a359a858ee01ca9c5a23d42fbf09f3ec9e22a1da19dd81cc7387676d14aceab108c3f0069040d623a5934a304ce359df1c99dcc4abe1263c2c5e23a16ab6ff670d3512394fb5ad29a893bb5865a6ad4a10e813c209a9ac2a38850b9078e9ea08973cc7f8f2127fb54cb05130f790594763f3487cd9fed0df92ae5fa6e40494eda63bdd972ff545ec0d7120bf03882bf746daf8f380a72e1a782b146f709003039edb566d16aa29e4d87fe3655122f159941084a19eebad952b4cd2de032f53fc081ebf81537ef9d6ddd7ba7efa294884470cf3fe98fed8fac194b8cdec98dfcb2297c5f8c5cb7ba5168fea047a849eeb658c31acfa869b65152b2f7a337bf880b971c762b90e08c627ff73d6c171004fa6ada534118cc0409bba928ad272e2ab69fbaa0af2e5c447ad0c473eb6188341b4bcdd6be03ba6b34b99cf4c26cd22a3845a7132267c902d3b96e6a878bd58ce4ab9e0ffb973d3e70bfff0b4f2cc3cf4ef993572f88ebea874e571ffaf9c28fbf6a9fcecef426ba418aeaf44b1efa030bae50f2a1b44564832ade96feef1587b7d783f0e3e9c10374e4e12abb654656f598d84ba766c929c900bd96beffc344f11edd2b70d7e1d07fa4a527296ffc7ec3197cbde81da1ec43e69758b395d46845fbe91898833a77dee5a3660092d3ba70bb2faf588bb28d555acacd4bbc8b2678fb9eafcb2fb58afff53fe3649db14b2961c5418c2754e94266dcded6b0cb8cf9b70fc21d77dbd0b734d19438642ae40888d812224d18e554f0a73fb318a44ce13f952a27660b55e6dfa710f9484e075f2caf8b679a1263bce6ddddfe7d63d9abe9411bcb8679cbc863c24784aab5ebbca281cd2f047628421c0e725648396fc3811a677451cb4dcd6b1bd8f7775d8a0d7d85d1b09c614517f379028d6b2c1553d01a41ce451f16f62bb532a60b925ddc4cdd8e26334682e76a960a35008ce0cb9de50a2699a64a0bc3571247acf11003cd3984da315a6621c6d0ac01cd798e00a2de9d26db2fb42c63a6acdd15946f126fd56429194c44467cca88d6640c530f194b5dbaa28f62c69a0347cc44202187ae148987e642b7c1838c3da8ad93f92b244cc5109c8239702a011f10df54f93d9b58cabc7e72288054d19da2a21e525d7cd7b6214ad172f188ffc55ce293978ec879e2cf36d1b8b74a9cebdf427e4e47eaf33275fb46948c542ba103fde18e8f4d221594ec73373fe589915736a4b8c00270456801c3ab76153b04df9ff9c9e4d9f515aba9d2f4ee581384b3acaee924be58f844ff9578148ca6c472108f857d1e2c7ba1eae64eaeada95f87ff5f2c36b3f24529413e67c2e2a50c6cef4f25b91057c16fbce6f1cf98d7b147f55f4fd878b2879a2afb7a903e90f018418623e60a52dc0543e7eb942dd85a4f13c0bbd7ed0a237a6b42b80a4b9a85d4674fc1504cec1449648ed67ad00f135107fc03eafc0e0053d48820202bf225b506a76aac5a611ca2be065a9f27cdc6772a3ac75ee0123809dd5bdffd3ef2a4d85315cd20b9fc6e3039f6f9e22f5ec985535ea0ec1b3055b09fcccd9a1ba2e76d9775ec8a449884f8195b92af4d815540a414fa512e57b0da8ff1dc57e774c0b19f229c39ff1591b73cae870ed98eaa444016b79de3cbc040a35da4b79595aa395285cce978ba85d9ae5969e8b75d17c2dbc45f54d6f7bd2547df28784369e127c876ca147c076fcb71dc78755f6c3a0d0f4cb532558f9f0da23290b8664d95e2ca529098fd7064e8cc8deb9eeb7c81c2a141678c940f44a60d623a9128ac854643f71de2f6ad12c30ff5b8c5b51386fc90b3d7964b0e8ff8c494e3017df60918ac94dbce5096e37baf5e72cffd1666ed1cb3c6c15c48739a1c475ced00b667a22f1f8438025467fddef44a31429cb9d121723e5e3585915736a4b8c00270456801c3ab76153b04df9ff9c9e4d9f515aba9d2f4ee581384b3acaee924be58f844ff957814';

const encryptedBytes = Buffer.from(encrypted, 'base64');
console.log('Total length:', encryptedBytes.length);

// Try OpenSSL format: first 8 bytes = "Salted__", next 8 bytes = salt, rest = ciphertext
// But we don't have "Salted__" prefix, so maybe it's just salt (8 bytes) + ciphertext

// Extract salt (first 8 bytes)
const salt = encryptedBytes.slice(0, 8);
const ciphertext = encryptedBytes.slice(8);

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