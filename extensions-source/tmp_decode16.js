const https = require('https');
const vm = require('vm');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Execute the IIFE and capture the transformed code
        // Wrap to capture the return value
        const wrapper = `
        (function() {
            try {
                return ${data};
            } catch(e) {
                // Ignore runtime errors, we just want the transformed code
                return null;
            }
        })()
        `;
        
        const sandbox = {
            console: console,
            setTimeout: () => 0,
            setInterval: () => 0,
            clearInterval: () => {},
            window: { 
                location: { href: 'https://www.copy3000.com/comic/test' },
                webpackJsonp: [],
                addEventListener: () => {}
            },
            document: {
                querySelector: () => ({ getAttribute: () => null, innerText: '', onclick: null }),
                querySelectorAll: () => [],
                title: 'test',
                createElement: () => ({})
            },
            $: () => ({ ready: () => {} }),
            CryptoJS: { AES: { decrypt: () => ({ toString: () => '' }) }, enc: {}, mode: {}, pad: {} },
            JSON: JSON,
            Array: Array,
            String: String,
            Object: Object,
            parseInt: parseInt,
            parseFloat: parseFloat,
            Math: Math,
            isNaN: isNaN,
            eval: eval,
        };
        
        vm.createContext(sandbox);
        
        try {
            const result = vm.runInContext(wrapper, sandbox, { timeout: 10000 });
            if (typeof result === 'string' && result.length > 1000) {
                console.log('Transformed code length:', result.length);
                
                // Save to file
                require('fs').writeFileSync('/tmp/transformed_code.js', result);
                console.log('Saved to /tmp/transformed_code.js');
                
                // Print the decryption section
                const cczIdx = result.indexOf('ccz');
                if (cczIdx !== -1) {
                    console.log('\n=== Code around ccz (decryption) ===');
                    console.log(result.substring(cczIdx - 500, cczIdx + 1000));
                }
                
                // Also extract the array and lookup function
                const arrayIdx = result.indexOf('_0x404efa');
                if (arrayIdx !== -1) {
                    console.log('\n=== Array definition ===');
                    console.log(result.substring(arrayIdx, arrayIdx + 2000));
                }
            }
        } catch (err) {
            console.error('Error:', err.message);
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});