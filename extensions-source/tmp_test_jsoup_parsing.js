const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const html = `<div class="row exemptComic-box" total="54783" list="[{&#x27;path_word&#x27;: &#x27;test&#x27;}]"></div>`;

const dom = new JSDOM(html);
const document = dom.window.document;

const element = document.querySelector('.exemptComic-box[list]');
console.log('Element found:', element ? 'Yes' : 'No');

if (element) {
    const listValue = element.getAttribute('list');
    console.log('List value:', listValue);
    console.log('List value length:', listValue.length);
    
    // Try to parse as JSON
    try {
        const parsed = JSON.parse(listValue);
        console.log('✅ Valid JSON');
        console.log('Parsed:', parsed);
    } catch (e) {
        console.log('❌ JSON parse error:', e.message);
    }
}