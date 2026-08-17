const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'o0by3hNWXsHaCl5Qb32df6be6a7359a22900303a5449d10a8b409c6b3ac94014a902fd701058552b7b29f3e4fb9797e6c209c957e561e0de9977c0e2102baa6ce66be0aa4321ea0ef080283b0851706461469c2ed723663fcfb4e065282ecfbffb04f1101200117fb160b765571d7ca8fd682b45beef9a77883c85f8b56b84ffa6f381849cc92bf0fd5bbeb2f49e7b07a78b844a7aced0aa1d29d1160fe50f3a55a55e1becfc771eaa7edb492dfbc827dba493f5ea7db2545b72892ce681c49cb9b11a5e3e630c91ae5ba9bd4250e236af65809af520d7bf7f9e8846111c3c254ac1dcd50df3b53b5d61ccf7b1920571af2eb8da45cea82daef9ea907466515eb556fc83e94523d5';

// Decode from Base64
const encryptedBytes = Buffer.from(encrypted, 'base64');
console.log('Total length:', encryptedBytes.length); // Should be 320

// Try with first 16 bytes as IV
const iv = encryptedBytes.slice(0, 16);
const ciphertext = encryptedBytes.slice(16);

console.log('IV length:', iv.length);
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext % 16:', ciphertext.length % 16);

// Key as UTF-8 bytes (16 bytes)
const keyBytes = Buffer.from(keyStr, 'utf8');
console.log('Key length:', keyBytes.length);

// Try AES-128-CBC
try {
    const decipher = crypto.createDecipheriv('aes-128-cbc', keyBytes, iv);
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    const result = decrypted.toString('utf8');
    console.log('\n✅ AES-128-CBC Decrypted:', result.substring(0, 500));
} catch (e) {
    console.log('\n❌ AES-128-CBC error:', e.message);
}

// Try AES-256-CBC with padded key
const key32 = Buffer.concat([keyBytes, keyBytes]);
try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key32, iv);
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    const result = decrypted.toString('utf8');
    console.log('\n✅ AES-256-CBC Decrypted:', result.substring(0, 500));
} catch (e) {
    console.log('\n❌ AES-256-CBC error:', e.message);
}