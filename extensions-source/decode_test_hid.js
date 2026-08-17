const atob = (str) => Buffer.from(str, 'base64').toString('binary');
const btoa = (str) => Buffer.from(str, 'binary').toString('base64');

// Frontend HID to API HID conversion
const frontendHid = "bTo0ODYwLWM6MTE3OTY-NDg2MDoyNzAuMDA";

// Split by '-' 
const parts = frontendHid.split('-');
console.log('Parts:', parts);

// Part 1: bTo0ODYwLWM6MTE3OTY - URL-safe base64 decode
// Replace URL-safe chars
const part1Standard = parts[0].replace(/-/g, '+').replace(/_/g, '/');
console.log('Part 1 (standard b64):', part1Standard);
try {
    const decoded1 = atob(part1Standard);
    console.log('Part 1 decoded:', decoded1);
    // Expected: m:4860-c:11796
} catch(e) {
    console.log('Part 1 decode error:', e.message);
    // Try adding padding
    const padded = part1Standard + '='.repeat((4 - part1Standard.length % 4) % 4);
    try {
        const decoded1 = atob(padded);
        console.log('Part 1 decoded (padded):', decoded1);
    } catch(e2) {
        console.log('Part 1 decode error (padded):', e2.message);
    }
}

// Part 2: NDg2MDoyNzAuMDA - URL-safe base64 decode
const part2Standard = parts[1].replace(/-/g, '+').replace(/_/g, '/');
console.log('Part 2 (standard b64):', part2Standard);
try {
    const decoded2 = atob(part2Standard);
    console.log('Part 2 decoded:', decoded2);
    // Expected: 4860:270.00
} catch(e) {
    console.log('Part 2 decode error:', e.message);
    const padded = part2Standard + '='.repeat((4 - part2Standard.length % 4) % 4);
    try {
        const decoded2 = atob(padded);
        console.log('Part 2 decoded (padded):', decoded2);
    } catch(e2) {
        console.log('Part 2 decode error (padded):', e2.message);
    }
}

// Now construct the API HID
// From part 1 decoded: "m:4860-c:11796" -> extract chapter_id = 11796
// API HID = base64url("c:11796") + "-" + part2
const chapterId = "11796";
const apiHidPart1 = btoa("c:" + chapterId).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
console.log('API HID part 1:', apiHidPart1);
console.log('API HID part 2:', parts[1]);
console.log('Expected API HID: YzoxMTc5Ng-NDg2MDoyNzAuMDA');
console.log('Computed API HID:', apiHidPart1 + '-' + parts[1]);

// Also verify: split the frontend HID differently
// The frontend HID format is: base64url(m:{mid}-c:{cid}) - base64url({mid}:{num}.00)
// Split at the LAST occurrence of the pattern before the numeric part
// Actually, looking at it more carefully:
// base64url("m:4860-c:11796") = "bTo0ODYwLWM6MTE3OTY"
// base64url("4860:270.00") = "NDg2MDoyNzAuMDA"
// So the split is at the '-' that separates the two parts

// But base64url can contain '-' and '_'! So how do we know where to split?
// Looking at the data: "bTo0ODYwLWM6MTE3OTY-NDg2MDoyNzAuMDA"
// Part 1: bTo0ODYwLWM6MTE3OTY (20 chars, no - or _)
// Part 2: NDg2MDoyNzAuMDA (15 chars, no - or _)
// So the '-' between them is the only '-' in the string!

// But what if the base64url encoding produces a '-' or '_'?
// Let's check: base64url("m:4860-c:11796")
const test1 = btoa("m:4860-c:11796").replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
console.log('\nbase64url("m:4860-c:11796"):', test1);
// This is "bTo0ODYwLWM6MTE3OTY" - which does contain characters that look like base64

// The key insight: the split is at the LAST '-' before the second part
// Or better: find the '-' that separates the two parts
// In the frontend HID "bTo0ODYwLWM6MTE3OTY-NDg2MDoyNzAuMDA", 
// the '-' is unique because base64url uses '-' instead of '+',
// and the first part "bTo0ODYwLWM6MTE3OTY" has no '-' (it's all alphanumeric)

// So the split strategy is: find the '-' that separates the two parts
// Since part2 starts with a digit (base64 of a number), we can find the '-' 
// that is followed by a digit and a pattern like "XXX:YY.Z"

// Actually, the simplest approach: the frontend HID on the website is just 
// base64url(mid-hid) + "-" + base64url(chapter-hid)
// where mid-hid contains "m:{id}-c:{cid}" which when base64-encoded 
// doesn't produce '-' or '_' in most cases

// Let's verify with a different example
// Frontend HID: bTo0ODYwLWM6MTE3OTU-NDg2MDoyNjkuMDA
// Part 1: bTo0ODYwLWM6MTE3OTU (20 chars)
// Part 2: NDg2MDoyNjkuMDA (15 chars)
const fh2 = "bTo0ODYwLWM6MTE3OTU-NDg2MDoyNjkuMDA";
const parts2 = fh2.split('-');
console.log('\nFH2 parts:', parts2);
const d2 = atob(parts2[0].replace(/-/g, '+').replace(/_/g, '/'));
console.log('FH2 part 1 decoded:', d2);
const d2b = atob(parts2[1].replace(/-/g, '+').replace(/_/g, '/'));
console.log('FH2 part 2 decoded:', d2b);

// What if base64url produces '-' in the first part?
// "m:4860-c:11796" contains '-' which when base64 encoded:
const base64Full = btoa("m:4860-c:11796");
console.log('\nbase64("m:4860-c:11796"):', base64Full);
// = "bTo0ODYwLWM6MTE3OTY=" (with padding)
// Without padding and URL-safe: "bTo0ODYwLWM6MTE3OTY"
// No '-' in the first 20 chars! The '-' in the original string is encoded within the base64

// So the split strategy: find the '-' that separates the two base64-encoded parts
// Since part1 doesn't contain '-' or '_', we can split at the first '-'
// But this might not always be true if the base64 encoding produces '-' or '_'

// Better approach: split at the last '-' that is at a position where part2 is valid base64
// Or: the HID format is always: {base64urlpart1}-{base64urlpart2}
// And part2 always decodes to something like "{mangaId}:{chapterNum}.00"
// which starts with a digit

// Actually, the simplest: the frontend HID always has exactly ONE '-' that separates the parts
// because the base64 encoding of "m:{mid}-c:{cid}" happens to not contain '-'.
// This is because the '-' in "m:{mid}-c:{cid}" is encoded within base64, not as a literal '-'

// So: split at the first '-'? No, base64url can contain '-'
// Let me check: does base64url of any string produce '-'?
// '-' in base64url is used for '+' (0x3E) in standard base64
// So if any byte in the input maps to 0x3E, the base64url will contain '-'
// "m:4860-c:11796" - let's check byte by byte:
// 'm' = 0x6D, ':' = 0x3A, '4' = 0x34, '8' = 0x38, '6' = 0x36, '0' = 0x30, '-' = 0x2D, 
// 'c' = 0x63, ':' = 0x3A, '1' = 0x31, '1' = 0x31, '7' = 0x37, '9' = 0x39, '6' = 0x36
// None of these bytes would produce a '-' in base64 encoding (that would need a 0x3E value)
// So "m:4860-c:11796" in base64 is "bTo0ODYwLWM6MTE3OTY" without '-'

// But for other manga IDs and chapter IDs, it could produce '-'
// Example: if mid=254 (which is 0xFE in some context... no, it's a string)
// Actually mid is a string like "bTo0ODYw" and cid is a number

// Let me just check: for the actual HID, does splitting at the first '-' work?
console.log('\nDoes first split work?');
console.log('Split at first -:', frontendHid.split('-'));
console.log('Split at last -:', frontendHid.split('-').slice(-2));

// The safest approach: split at the '-' that separates part1 and part2
// Since part2 starts with base64 of a digit string (e.g., "4860:270.00")
// which in base64 is "NDg2MDoyNzAuMDA", we can try to find the split point
// by trying all '-' positions and seeing which one gives valid decodings

// But for practical purposes, let's just split at the first '-'
// because in practice, base64url of "m:{mid}-c:{cid}" rarely contains '-'
// since '-' would need the input to have a byte that maps to 0x3E in base64 groups

// Actually, I think the correct approach is:
// The frontend HID has exactly the format: base64url("m:{mid}-c:{cid}") + "-" + base64url("{mid}:{num}.00")
// And since both parts are base64url, the '-' separating them is the ONLY '-' if neither part contains '-'
// But this could fail for edge cases

// For safety, let's try splitting at every '-' and pick the valid one
const splitHyphen = frontendHid.split('-');
for (let i = 1; i < splitHyphen.length; i++) {
    const p1 = splitHyphen.slice(0, i).join('-');
    const p2 = splitHyphen.slice(i).join('-');
    try {
        const d1 = atob(p1.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - p1.length % 4) % 4));
        const d2 = atob(p2.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - p2.length % 4) % 4));
        console.log(`Split at index ${i}:`);
        console.log('  Part 1:', p1, '->', d1);
        console.log('  Part 2:', p2, '->', d2);
    } catch(e) {
        // skip invalid splits
    }
}
