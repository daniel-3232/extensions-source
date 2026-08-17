const jsdom = require('jsdom');
const { JSDOM } = jsdom;

// Test if Jsoup decodes HTML entities in attributes
const html = '<div class="exemptComic-box" list="[{&#x27;path_word&#x27;: &#x27;test&#x27;}]"></div>';

const dom = new JSDOM(html);
const div = dom.window.document.querySelector('.exemptComic-box');
const listAttr = div.getAttribute('list');

console.log('Original HTML:', html);
console.log('list attribute value:', listAttr);
console.log('Contains &#x27;?', listAttr.includes('&#x27;'));
console.log('Contains single quote?', listAttr.includes("'"));
