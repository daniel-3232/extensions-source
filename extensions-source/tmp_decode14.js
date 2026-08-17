const https = require('https');
const vm = require('vm');

https.get('https://s3.mangafunb.fun/static/websitefree/js20190704/comic_detail_pass202508141558.js', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        // The IIFE structure is:
        // (function (p, a, c, k, e, r) { ... return p })('payload', array, count, k, e_func, r);
        
        // Find 'return p' and the function body
        const returnPIndex = data.indexOf('return p');
        if (returnPIndex === -1) {
            console.log('return p not found');
            return;
        }
        
        // The function body is between the IIFE start and 'return p }'
        // Let's find the closing }) that calls the function
        // The format is: }){'payload',...};
        
        // After 'return p' there should be a closing } and then )
        const afterReturn = data.substring(returnPIndex);
        console.log('After return:', afterReturn.substring(0, 100));
        
        // Find the IIFE opening
        const iifeStart = data.indexOf('(function (p, a, c, k, e, r)');
        if (iifeStart === -1) {
            console.log('IIFE start not found');
            return;
        }
        console.log('IIFE starts at:', iifeStart);
        
        // The function body ends just before the opening paren of the arguments
        // Format: }(args)
        // Let's find '})(' after return p
        
        const closingPattern = data.substring(returnPIndex, returnPIndex + 100);
        console.log('Closing pattern:', JSON.stringify(closingPattern));
        
        // Find the closing }) followed by (
        const closingIdx = data.indexOf('})(', returnPIndex);
        if (closingIdx === -1) {
            console.log('No closing }) found');
            return;
        }
        
        console.log('Closing }) at:', closingIdx);
        
        // Extract the function definition (IIFE)
        const funcDef = data.substring(iifeStart, closingIdx + 2); // includes })
        console.log('Function def length:', funcDef.length);
        
        // Extract the arguments
        const argsStr = data.substring(closingIdx + 2);
        // Remove trailing semicolon or other chars
        console.log('Args start:', argsStr.substring(0, 100));
        
        // Now execute just the function with its arguments
        const sandbox = {
            console: console,
            setTimeout: () => 0,
            setInterval: () => 0,
            clearInterval: () => {},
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
            // Evaluate the function
            const func = vm.runInContext(funcDef, sandbox);
            // Evaluate the arguments
            const args = vm.runInContext(argsStr, sandbox);
            
            // Call the function with the arguments
            const transformedCode = vm.runInContext(
                'funcDef(argsStr)', 
                { ...sandbox, funcDef, argsStr }
            );
            
            console.log('\nTransformed code length:', transformedCode ? transformedCode.length : 'null');
            if (transformedCode && typeof transformedCode === 'string') {
                // Wait, the function should return the string, not call itself
                // Let me try a different approach
            }
        } catch (err) {
            console.error('Error:', err.message);
        }
        
        // Let me try directly evaluating the entire IIFE
        try {
            const result = vm.runInContext(data, sandbox, { timeout: 5000 });
            console.log('\nDirect execution result type:', typeof result);
        } catch (err) {
            console.error('Direct execution error:', err.message);
            // Expected error since $ and CryptoJS are not defined
            
            // Let me try a different approach: modify the code to just return the transformed code
            // by replacing the execution part with console.log
            
            // Find the point where the IIFE output is used (the jQuery ready callback)
            // and replace everything after the IIFE with nothing
            
            // The IIFE ends at closingIdx + args end
            // We need to find the end of the arguments
            let depth = 0;
            let argEnd = -1;
            for (let i = closingIdx + 2; i < data.length; i++) {
                if (data[i] === '(') depth++;
                if (data[i] === ')') {
                    depth--;
                    if (depth === 0) {
                        argEnd = i;
                        break;
                    }
                }
            }
            
            console.log('Args end at:', argEnd);
            
            // Extract the full IIFE
            const fullIIFE = data.substring(iifeStart, argEnd + 1);
            console.log('Full IIFE length:', fullIIFE.length);
            
            // Add console.log(result) to capture the return value
            const modified = fullIIFE.replace(/return p/g, 'return p');
            
            // Execute and capture
            sandbox.__result = null;
            const evalSandbox = { ...sandbox, console: { log: (...args) => { sandbox.__result = args[0]; } } };
            vm.createContext(evalSandbox);
            
            try {
                vm.runInContext(fullIIFE + ';console.log(__result)', evalSandbox, { timeout: 5000 });
            } catch(err) {
                // The IIFE might reference global objects
            }
            
            // Actually, let me modify the IIFE to return the code
            const evalSandbox2 = {
                console: console,
                setTimeout: () => 0,
                setInterval: () => 0,
                clearInterval: () => {},
                JSON: JSON,
                Array: Array,
                String: String,
                Object: Object,
                parseInt: parseInt,
                parseFloat: parseFloat,
                Math: Math,
                isNaN: isNaN,
                eval: eval,
                $: () => ({ ready: () => {} }),
                CryptoJS: { AES: {}, enc: {}, mode: {}, pad: {} },
                document: { title: 'test' },
                window: { location: { href: '' } },
            };
            vm.createContext(evalSandbox2);
            
            // Execute the IIFE
            try {
                const result = vm.runInContext(fullIIFE, evalSandbox2, { timeout: 5000 });
                if (result && typeof result === 'string') {
                    console.log('\n=== TRANSFORMED CODE (first 3000 chars) ===');
                    console.log(result.substring(0, 3000));
                }
            } catch(err) {
                console.error('Execution error:', err.message);
                
                // Try to extract just the transformed string by modifying the return
                const modifiedIIFE = fullIIFE.replace(
                    /return p/g,
                    'return p'
                );
                
                // The IIFE returns p, which is the transformed string
                // Let's try running it with a wrapper
                const wrapper = `
                (function() {
                    ${fullIIFE.substring(0, fullIIFE.indexOf('{') + 1)}
                    return arguments[0][0]; // this won't work...
                })()
                `;
            }
        }
    });
}).on('error', (e) => {
    console.error('Error: ' + e.message);
});