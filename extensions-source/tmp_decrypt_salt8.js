const crypto = require('crypto');
const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:\\Users\\daniel32\\Documents\\Default Project\\extensions-source\\tmp_chapters_response.json', 'utf8'));
const encrypted = data.results;
const password = 'op0zzpvv.nmn.00p';

const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try OpenSSL format: first 8 bytes = salt, rest = ciphertext
const salt = encryptedBytes.slice(0, 8);
const ciphertext = encryptedBytes.slice(8);

console.log('Salt:', salt.toString('hex'));
console.log('Ciphertext length:', ciphertext.length);
console.log('Ciphertext length % 16:', ciphertext.length % 16);

// Derive key and IV using EVP_BytesToKey
function generateKeyAndIV(keyLength, ivLength, iterations, salt, passwordBytes) {
    const digestLength = 16; // MD5 produces 16 bytes
    const requiredLength = Math.ceil((keyLength + ivLength) / digestLength) * digestLength;
    const generatedData = Buffer.alloc(requiredLength);
    let generatedLength = 0;
    
    while (generatedLength < keyLength + ivLength) {
        const md5 = crypto.createHash('md5');
        
        // Digest data (last digest if available, password data, salt if available)
        if (generatedLength > 0) {
            md5.update(generatedData.slice(generatedLength - digestLength, generatedLength));
        }
        md5.update(passwordBytes);
        md5.update(salt);
        const digest = md5.digest();
        
        // Copy to generatedData
        digest.copy(generatedData, generatedLength);
        generatedLength += digestLength;
    }
    
    // Copy key and IV into separate byte arrays
    const key = generatedData.slice(0, keyLength);
    const iv = generatedData.slice(keyLength, keyLength + ivLength);
    
    return { key, iv };
}

const passwordBytes = Buffer.from(password, 'utf8');
const { key, iv } = generateKeyAndIV(32, 16, 1, salt, passwordBytes);

console.log('\nDerived key:', key.toString('hex'));
console.log('Derived IV:', iv.toString('hex'));

// The ciphertext is not a multiple of 16, so we need to adjust
// 26716 % 16 = 12, so we need to remove 12 bytes
// But this doesn't make sense. Let me check if the ciphertext includes padding

// Actually, let me try with the ciphertext as-is (maybe Node.js can handle it)
try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    decipher.setAutoPadding(false);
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