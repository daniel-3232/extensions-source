const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'rjXnlxiygY12AfZe95ce559e0870a71fc7178692680d47d39d176a9affa5cfca9aa4a651cd04c46dfa3b09b1a47051ade55cfcba241db531c60e8c35872be80b5aad0d86cbbc1e66e06d2a74b4e322a1700826ed57712f2f66d516f1ac49a0179e6c094595d4caefe5a2c3574e35c284f3198fc2ed63be869828e56630d92846b5d956a1c2c447cf3df6709b9a210420d40cafaeaa4b805ef391c1fbc83977058620080e2a7245349385675e7f2aa6af6a9a4cf240ff2c3ac26e07fe0e5fa49acbdb5050ab3d8281b7a44218be011179acfa854e05aa7135b3d887280bb149834edbc4965f679c7fe95b47a444222efbfb2ae22111920a98aef0b0811968f3bbb1536855a08d54';

// Try different IV lengths
for (let ivLen = 16; ivLen <= 24; ivLen += 2) {
    const ivB64 = encrypted.substring(0, ivLen);
    const ciphertextB64 = encrypted.substring(ivLen);
    
    const iv = Buffer.from(ivB64, 'base64');
    const ciphertext = Buffer.from(ciphertextB64, 'base64');
    
    console.log(`\nTrying IV length ${ivLen} Base64 chars (${iv.length} bytes):`);
    console.log('  Ciphertext length:', ciphertext.length);
    console.log('  Ciphertext % 16:', ciphertext.length % 16);
    
    if (iv.length === 16 && ciphertext.length % 16 === 0) {
        const keyBytes = Buffer.from(keyStr, 'utf8');
        const key32 = Buffer.concat([keyBytes, keyBytes]);
        
        try {
            const decipher = crypto.createDecipheriv('aes-256-cbc', key32, iv);
            let decrypted = decipher.update(ciphertext);
            decrypted = Buffer.concat([decrypted, decipher.final()]);
            const result = decrypted.toString('utf8');
            console.log('  ✅ Decrypted:', result.substring(0, 200));
        } catch (e) {
            console.log('  ❌ Decrypt error:', e.message);
        }
    }
}