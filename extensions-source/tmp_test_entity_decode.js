// Test if Jsoup decodes HTML entities
// In Jsoup, by default, HTML entities in attributes are NOT decoded
// So &#x27; stays as &#x27; in the attribute value

const html = '<div class="exemptComic-box" list="[{&#x27;path_word&#x27;: &#x27;test&#x27;}]"></div>';

// Simulate what Jsoup would return (it does NOT decode entities in attributes by default)
const listAttr = html.match(/list="([^"]*)"/)[1];

console.log('list attribute value:', listAttr);
console.log('Contains &#x27;?', listAttr.includes('&#x27;'));
console.log('Contains single quote?', listAttr.includes("'"));

// So we DO need to replace HTML entities
const cleanJson = listAttr.replace(/&#x27;/g, '"').replace(/&quot;/g, '"');
console.log('\nAfter replacement:', cleanJson);

// Try to parse
try {
    const parsed = JSON.parse(cleanJson);
    console.log('✅ Parsed successfully:', parsed);
} catch (e) {
    console.log('❌ Parse error:', e.message);
}