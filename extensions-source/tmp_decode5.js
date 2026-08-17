const https = require('https');
const vm = require('vm');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log('JS length:', data.length);
        
        let capturedUrl = '';
        let capturedDecryption = null;
        
        const sandbox = {
            document: {
                querySelector: (sel) => {
                    console.log('  querySelector:', sel);
                    return { 
                        getAttribute: (attr) => 'test-value',
                        innerText: '',
                        onclick: null,
                    };
                },
                querySelectorAll: () => [],
                title: 'woduzishenji',
                createElement: (tag) => {
                    console.log('  createElement:', tag);
                    return { 
                        className: '',
                        getAttribute: () => null,
                        setAttribute: () => {},
                        appendChild: () => {},
                        innerHTML: '',
                    };
                },
            },
            window: {
                location: { href: 'https://www.copy3000.com/comic/woduzishenji' },
                addEventListener: () => {},
                webpackJsonp: [],
            },
            XMLHttpRequest: function() {
                this.open = (method, url, async) => { 
                    capturedUrl = url;
                    console.log('XHR.open:', method, url);
                };
                this.setRequestHeader = (key, val) => {};
                this.withCredentials = true;
                this.send = (data) => {};
            },
            console: console,
            setTimeout: () => 1,
            setInterval: () => 1,
            clearInterval: () => {},
            $: (selector) => ({
                length: 1,
                attr: () => null,
                addClass: () => {},
                removeClass: () => {},
                append: () => {},
                appendChild: () => {},
                find: () => ({ length: 0 }),
                ready: (fn) => { console.log('jQuery.ready called'); fn(); },
                clickpage: () => {},
                activeLink: () => {},
            }),
            CryptoJS: {
                enc: {
                    Hex: { parse: (s) => { console.log('Hex.parse called with:', s); return { toString: () => 'HEX_KEY' }; } },
                    Base64: { parse: (s) => { console.log('Base64.parse called with:', s); return { toString: () => 'B64_IV' }; } },
                    Utf8: { parse: (s) => { console.log('Utf8.parse called'); return { toString: () => 'UTF8' }; } },
                },
                AES: {
                    decrypt: (ct, key, opts) => ({
                        toString: (enc) => { 
                            console.log('AES.toString called with enc:', enc);
                            return '{ "results": { "chapters": [] } }';
                        }
                    })
                },
                mode: { CBC: 'CBC', ECB: 'ECB' },
                pad: { Pkcs7: 'Pkcs7' },
            },
            ccz: 'op0zzpvv.nmn.00p',
        };
        
        vm.createContext(sandbox);
        try {
            vm.runInContext(data, sandbox, { timeout: 5000 });
        } catch (err) {
            console.error('VM Error:', err.message);
        }
        
        console.log('\nCaptured URL:', capturedUrl);
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});