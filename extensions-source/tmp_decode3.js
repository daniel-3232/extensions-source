const https = require('https');
const vm = require('vm');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // Execute the eval'd code in a sandbox
        const sandbox = {
            document: { 
                querySelector: () => null,
                querySelectorAll: () => [],
                title: 'woduzishenji',
            },
            window: {},
            XMLHttpRequest: function() { 
                this.open = () => {};
                this.setRequestHeader = () => {};
                this.send = () => {};
                this.onreadystatechange = null;
                this.readyState = 4;
                this.status = 200;
                this.responseText = '';
            },
            CryptoJS: null, // Will be set below
            atob: (s) => Buffer.from(s, 'base64').toString('binary'),
            btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
            console: console,
            setTimeout: () => {},
            setInterval: () => {},
            clearInterval: () => {},
        };
        
        // Create a mock CryptoJS
        const mockCryptoJS = {
            enc: {
                Hex: { parse: (s) => ({ toString: () => 'hex:' + s }) },
                Base64: { parse: (s) => ({ toString: () => 'b64:' + s }) },
                Utf8: { parse: (s) => ({ toString: () => 'utf8:' + s }) },
            },
            AES: {
                decrypt: (ct, key, opts) => ({
                    toString: (enc) => 'DECRYPTED(' + ct.toString() + ', key=' + key.toString() + ', iv=' + (opts.iv ? opts.iv.toString() : 'none') + ')',
                }),
            },
            mode: { CBC: 'CBC', ECB: 'ECB' },
            pad: { Pkcs7: 'Pkcs7', Iso97971: 'Iso97971' },
        };
        sandbox.CryptoJS = mockCryptoJS;
        
        try {
            vm.createContext(sandbox);
            // Execute the code - but we need to modify it to not break
            // The eval function will try to replace all hex codes with strings
            // Let's just try to execute it
            
            // First, let's deobfuscate the code manually
            // The pattern is: replace all \bHEX_CODE\b in the code string with the corresponding string from the array
            
            // Extract the code string and string array
            const splitIdx = data.lastIndexOf("'.split('|')");
            const stringArrayStart = data.lastIndexOf("'", splitIdx - 1);
            const stringArrayStr = data.substring(stringArrayStart + 1, splitIdx);
            const strings = stringArrayStr.split('|');
            
            // The code string is between ("eval(function..."
            const codeStart = data.indexOf("('", data.indexOf("eval(function"));
            const codeEnd = data.lastIndexOf("',", splitIdx);
            let codeStr = data.substring(codeStart + 2, codeEnd);
            
            // The e function
            const e = function(c) {
                return (c < 62 ? '' : e(parseInt(c / 62))) + ((c = c % 62) > 35 ? String.fromCharCode(c + 29) : c.toString(36));
            };
            
            // Replace all occurrences of e(c) with strings[c]
            for (let i = 0; i < strings.length; i++) {
                if (strings[i]) {
                    const hexCode = e(i);
                    codeStr = codeStr.replace(new RegExp('\\b' + hexCode + '\\b', 'g'), strings[i]);
                }
            }
            
            console.log('=== DEOBFUSCATED CODE (first 3000 chars) ===');
            console.log(codeStr.substring(0, 3000));
            console.log('\n=== DEOBFUSCATED CODE (chars 3000-6000) ===');
            console.log(codeStr.substring(3000, 6000));
            console.log('\n=== DEOBFUSCATED CODE (chars 6000-9000) ===');
            console.log(codeStr.substring(6000, 9000));
            console.log('\n=== DEOBFUSCATED CODE (chars 9000-end) ===');
            console.log(codeStr.substring(9000));
        } catch (err) {
            console.error('Error:', err.message);
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});