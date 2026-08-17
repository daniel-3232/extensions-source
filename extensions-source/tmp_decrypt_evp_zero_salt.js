const crypto = require('crypto');

const keyStr = 'op0zzpvv.nmn.00p';
const encrypted = 'Lz25xiJRNe7VPoU0a48239fb8c10a5d5219acb36c5d717c08229a8f11b4934edfd16c8a3000071e80a36ceeb4c5d52c8a0d120c4c061ed4cdb9e64596036746689416c2d76c8ebe72a762479e720908845702312f903366c3c9daab43d8368d61818a3a5d5e9ad0a21955ef75cffda13d694f7da07c36a0b1b030587427504544ac7c949d60f675cf5ea7916bac8ecb76372c5bac2925002a0fdd31ecc600b6d86088cadf7a6cb508723cdbe4b4e70f138b248f822401e9279c3f6ef69de656a67f0301ab66058d233acc1a7f8d56681fb3f30bdee7165b37af1e43d769419f45132c06a04969199132f79d6c7b467a043e1f081e9d612b56e151010933ffdf7a28947ea48dd33145c1b1bb747cd7ba3fd4147d54f07e7a0dcb69e51e6a8693cf342d039b875474a3c5979e9ce5d6b570983731b7950b51bda35370c03648b7a9b12ddfcb79f155ab66d3a65b5630131180ce48fee742569111432cf48b562d84002ba45b2c4bb4690f3bfd8912821401d92e92d5494dc081de5f182e5008c4245745d5d7e3dea17193f011e0981ac847295b2b6498bd5b440bd9af9f1377a534b2e404816cef6d8b1fe2ba9d962f031ab41088685bf2d77b6a7d4dcfb810b4c04e777c7ff64759c35cff44f2a5c49f8a5cda3974835a256cd5e0202338ebe6aeb542d7a62471fbef7bd301300caa46020c4ee600b677420faa669f4de637a9a03c05daeac2b025987776cfc807b2f0d90d3982941775c18068e3225e09b3f27d4c3147bebb9c9d620c9406c3338448eb84be7169bbcda6a41f841d54f54df962aadae2472eddb9d1971734ab157a2b6e0d9aced4aa956460f577cee84a35991c315e0c39ae71135aa7a787effb56f6d7b8aea06e130d199947619800eb9d2955af050e145db70f84de0fbac00fb10541dce6db8122100be9439a87bb7abaff7f0ae4a8a28e5667fbfc3a71cfaecbb3a2ea9f034eda4ff6d2f173c60ad4d7f79d1077b3d1b31be24684bc7869aeebbc5babce4512049fa7f21af53216df9f29b3557579eb9944400413683df2ed14006544d0447b2885e282ba7729f5d45fe3a2db68b92507b48979052cfc8fa07ad9aa7179b35622809031ab2d8c6b17f34e456525dcd0ec0d020608ec2446464389da05a51d5110d10857a3e695eec0e02873b3b870cd938938b17482a62e08d2dc9e5ba583d2342a9c5bc0b0420c8901d9e528aaac0c30d0389cae2b467611f56dc3a7f347fb91cbc25bf2063cbf0b4d8190a4ba9f3e1337ed885529f925bcc64067b00b60094965b62254e36681992501b1762fc4be650fecdb7d942096b4f48c2be1d3b4142cfa49dece98f336e18679ce4bf57c11dcbf4a17f3ce883e20ff6126735ec2cde3a123efcc45994e61cfe85dfa63f75479c85c232d36658c2d8d2aac6bf7c0cb0f3951f879393e95224045d92ed5dd325b79ffa679286166556b5ad4de917b9eabc43cbc6c18091c441895e77198ff068dc799914bba98399f351fcb752cbf2ecdeb6aadda2aa938f942a16bdccf83e4479aefde4844f1ac7c97bef172551647f319f7957723f347640c3d33764821f29dbc08acc3357c1ac58e97393b3a2988e4ccccc0a85e7b98a308fcfbdcb8e3d5b2e45a57e40042ee737f247e94959c828e4b69e3d6bcee7b9cce22038e8bc1b0a03dd30099e6731cbede862f460e890576febe5e2f3fb4318985eb5fa7eae5936c21f91e5f60b485b553cfd08dcd456599438e7b8c2c34e02cc1779b5c05583b8dcb61cd37a07815d08d26f209359a753102372b661c8dad41d2c00ef7d6bef3ff8359e5d4da286364e534269248d3279c0ea87d1c1a6171328f8efaafe8de4e062f92fe091442b1a30e32ed95e42390c5aede611d1b91f8e6cb08b541350ba7b8cdff30861d8621cfa04175d2502bdda76fd83faac1385026e64a000507';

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

const password = Buffer.from(keyStr, 'utf8');
const salt = Buffer.alloc(8); // Zero salt as in CryptoAES.kt
const { key, iv } = evpBytesToKey(password, salt, 3, 32, 16);

console.log('Derived key:', key.toString('hex'));
console.log('Derived IV:', iv.toString('hex'));

// Decode the encrypted data
const encryptedBytes = Buffer.from(encrypted, 'base64');

// Try to decrypt
try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encryptedBytes);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log('\n✅ Decrypted (first 500 chars):', decrypted.toString('utf8').substring(0, 500));
} catch (e) {
    console.log('\n❌ Decrypt error:', e.message);
}