const https = require('https');
const vm = require('vm');
const fs = require('fs');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // From the first output: "return p }('\'use strict\';..."
        // So it's "return p }(" not "return p })"
        const returnPIdx = data.indexOf('return p }(');
        if (returnPIdx === -1) {
            console.log('Could not find return p }(');
            console.log('Searching for return p...');
            const idx = data.indexOf('return p');
            if (idx !== -1) {
                console.log('Found at:', idx, 'Context:', data.substring(idx, idx + 30));
            }
            return;
        }
        
        console.log('Found return p }( at:', returnPIdx);
        
        // The function ends at } (before the ()
        const funcEnd = returnPIdx + 'return p '.length; // Position of }
        console.log('Function ends at:', funcEnd, 'char:', data[funcEnd]);
        
        const funcDef = data.substring(0, funcEnd + 1);
        
        // Arguments start at the ( after }
        const argsStart = funcEnd + 2;
        
        // Find the matching ) for the arguments
        let depth = 0;
        let argsEnd = -1;
        for (let i = argsStart; i < data.length; i++) {
            if (data[i] === '(') depth++;
            if (data[i] === ')') {
                depth--;
                if (depth === 0) {
                    argsEnd = i;
                    break;
                }
            }
        }
        
        if (argsEnd === -1) {
            console.log('Could not find args end');
            return;
        }
        
        const argsStr = data.substring(argsStart - 1, argsEnd + 1); // Include the opening (
        
        console.log('Function def length:', funcDef.length);
        console.log('Args length:', argsStr.length);
        
        const sandbox = {
            console: console,
            setTimeout: () => 0,
            setInterval: () => 0,
            clearInterval: () => {},
        };
        
        vm.createContext(sandbox);
        
        try {
            const func = vm.runInContext(funcDef, sandbox);
            const args = vm.runInContext(argsStr, sandbox);
            const result = func.apply(null, args);
            
            console.log('Result type:', typeof result);
            if (typeof result === 'string') {
                console.log('Result length:', result.length);
                fs.writeFileSync('/tmp/transformed_code.js', result);
                console.log('Saved!');
                
                const cczIdx = result.indexOf('ccz');
                if (cczIdx !== -1) {
                    console.log('\n=== Decryption code ===');
                    console.log(result.substring(cczIdx - 300, cczIdx + 800));
                }
            }
        } catch (err) {
            console.error('Error:', err.message);
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});