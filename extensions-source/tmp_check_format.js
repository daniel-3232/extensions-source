const encrypted = 'o0by3hNWXsHaCl5Qb32df6be6a7359a22900303a5449d10a8b409c6b3ac94014a902fd701058552b7b29f3e4fb9797e6c209c957e561e0de9977c0e2102baa6ce66be0aa4321ea0ef080283b0851706461469c2ed723663fcfb4e065282ecfbffb04f1101200117fb160b765571d7ca8fd682b45beef9a77883c85f8b56b84ffa6f381849cc92bf0fd5bbeb2f49e7b07a78b844a7aced0aa1d29d1160fe50f3a55a55e1becfc771eaa7edb492dfbc827dba493f5ea7db2545b72892ce681c49cb9b11a5e3e630c91ae5ba9bd4250e236af65809af520d7bf7f9e8846111c3c254ac1dcd50df3b53b5d61ccf7b1920571af2eb8da45cea82daef9ea907466515eb556fc83e94523d5';

// Check if it's Hex
console.log('Is Hex?', /^[0-9a-fA-F]+$/.test(encrypted));

// Check if it's Base64
console.log('Is Base64?', /^[A-Za-z0-9+/=]+$/.test(encrypted));

// Try to decode as Base64
try {
    const decoded = Buffer.from(encrypted, 'base64');
    console.log('Base64 decoded length:', decoded.length);
    console.log('First 20 bytes as hex:', decoded.slice(0, 20).toString('hex'));
} catch (e) {
    console.log('Base64 decode error:', e.message);
}