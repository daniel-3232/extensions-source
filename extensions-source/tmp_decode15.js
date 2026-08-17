const https = require('https');
const vm = require('vm');
const fs = require('fs');
const os = require('os');
const path = require('path');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // The IIFE transforms the payload by replacing mangled names
        // Let's execute it and capture the transformed code
        
        // The IIFE is: (function(p,a,c,k,e,r){...return p})('payload',...);
        // It returns the transformed payload string
        
        // To capture the return value, we can either:
        // 1. Execute the IIFE and capture the result
        // 2. Modify the IIFE to output the result
        
        // The problem is that the payload might reference $, CryptoJS, etc.
        // But the IIFE itself only does string replacement - it doesn't execute the payload
        // So we just need to run the IIFE function and capture its return value
        
        // Let's wrap it: var result = (IIFE);
        const wrapper = 'var __transformed = ' + data + '; __transformed;';
        
        const sandbox = {
            console: console,
            setTimeout: () => 0,
            setInterval: () => 0,
            clearInterval: () => {},
        };
        
        vm.createContext(sandbox);
        
        try {
            const result = vm.runInContext(wrapper, sandbox, { timeout: 10000 });
            if (typeof result === 'string' && result.length > 100) {
                console.log('Transformed code length:', result.length);
                
                // Save to temp file
                const tmpFile = path.join(os.tmpdir(), 'opencode', 'transformed_code.js');
                fs.writeFileSync(tmpFile, result);
                console.log('Saved to:', tmpFile);
                
                // Print first 3000 chars
                console.log('\n=== First 3000 chars ===');
                console.log(result.substring(0, 3000));
            } else {
                console.log('Result type:', typeof result, 'value:', result);
            }
        } catch (err) {
            console.error('Error:', err.message);
            console.error(err.stack);
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});