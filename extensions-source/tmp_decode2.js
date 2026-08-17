const strings = [
  '', '', '', '', '', '', '', '', '', 'x20', '', '_0x450d6e', '', '', 'var', '1g=B',
  '', 'x22', 'function', 'li', '', '0x0', 'x20class', '', '', '', '', '', 'x0a', '', '', '',
  'return', 'document', '_0x59f553', '_0x1a2e00', '_0x4d665e', 'x20href', '_0x15ec',
  'for', '_0x17d131', '_0x4f112d', '_0x582c97', '_0x5b3226', '_0x289f04', 'div', '_0x22b415',
  'all', 'x22javascript', 'parseInt', '0x1', '_0x42130b', '0xd0', '_0x2e198a', 'typeof',
  '_0x141c9a', '_0x30b670', '_0x224014', 'item', 'x22page', '0x117', '_0x2b1fbf',
  '0x13a', 'span', 'Symbol', 'Object', '_0x38f8be', '_0x1e1ace', 'appendChild', '_0x5861bf',
  '_0x29a3a4', 'querySelector', '_0x491562', '_0x1d0ab6', '0x130', 'default', '_0x3f8376',
  '_0x569244', '_0x361cc7', '_0x1ba058', '_0x5e3423', '_0x4368c7', '_0x1ebda3', '_0x41ba18',
  'null', 'window', '_0x4ff0cd', '_0x31b5a7', '0xfc', '0xf4', '0xf2', '_0x230d8c',
  'table', 'x22nav', '_0x384236', '_0x21dc', '_0x303955', '_0x4fb521', '_0x672684',
  '_0x57b95b', '_0x497f31', '_0x511cd4', '_0x44e3d7', '_0x4027c3', '_0x28c92b',
  '_0x5d8d61', '_0x43146d', '_0x1ddbb5', '_0x53593a', '_0x3ed1f5', '_0x256e9a',
  '_0x206d8f', '_0x17d47e', '_0x224fc9', '_0x284a27', '_0xd02acc', 'x22tab',
  '_0x28db59', 'box', '0x2', 'else', 'push', '_0x4f965e', '_0x15f6ba', '_0x30eee2',
  '_0x368d03', '_0x59422b', '_0x15e716', '_0x477c6b', '_0x58a48d', '0x10c', '0x124',
  '0x12e', 'value', '_0x467993', '_0x2dd4ec', '_0x464943', '_0x47b51c', '_0x4c94f9',
  '_0x22b5b7', '_0x1898ae', '0xea', '0x14c', '_0x6fcd6', '_0x59dfe4', '0x13c',
  '_0x491efd', '0xdb', '_0xd7d147', 'innerHTML', '_0x553d72', '_0x15ec5f', 'x22prev',
  'x20allIcon', 'x22next', '0x3', '0x4', '0xb', 'break', 'shift', 'prototype',
  '_0x50d650', '_0x4e2db5', '0x105', '0x104', '_0x4f1a98', '_0x42df07', '_0x5bfe96',
  '_0x30b1d8', '_0x50a63f', '_0x52eb37', '_0x12be1c', '__esModule', '_0x55cfab',
  '0xdd', '_0x317ff3', '0x121', '0x10d', 'type', '_0x3dfdcb', '_0x4fe422', '_0x341b6f',
  '_0x4bbfb3', '0x146', '_0xced32b', '0x144', 'JSON', '_0x446a34', 'parse',
  '_0x59d474', 'innerText', '0x100', 'onclick', '0xe1', 'enc', '_0x1a3337',
  '_0x2f1ad3', '0x120', '_0x2a2d7e', '_0x235419', '_0x45aa94', '_0x2a59b9',
  '_0x2cfee5', 'case', 'groups', 'name', '_0x3de8ac', '_0x976b64', '_0x329de5',
  '0xfa', '', '0xf7', 'className', '_0x4756b2', 'tab', 'x20active', '_0x2173d1',
  '_0x4c641d', '_0x2e7523', 'comic', 'link', 'x20data', 'toggle', '_0x165d50',
  '_0x3549a0', '_0x4da5f1', '0x6', '0x8', '0xa', '_typeof', '0xe5', '0x12a',
  '_0x33e269', '_0x2c3351', '0x11c', 'call', '_0x31d59c', 'exports', '_0x5f5276',
  '_0x871e53', 'enumerable', '0x145', '0x137', '_0x4657de', 'bind', '_0x55a1fe',
  '_0x3e9137', '_0x5ee5c3', 'webpackJsonp', '_0x217316', 'length', '_0x16c449',
  '_0x5d01cd', '_0x2233cc', 'wargin', '_0x95ac03', 'getAttribute', '_0x1f2060',
  'undefined', 'upLoop', '0x13e', '_0x31418e', '_0x948724', 'setRequestHeader',
  '0x118', '0xc8', '_0xb45893', 'headers', 'url', 'success', '0x147', '_0x44b7f1',
  '_0x473d99', '0x136', '0x10', '_0x3fa608', '_0x4d87e2', '0x128', '_0x37db36',
  'Utf8', '_0xa4abdb', '_0x40e155', '_0x25617d', '_0x1e72bc', 'mode', 'toString',
  '_0x2a311d', '0x14d', 'void', '_0x3851d7', '_0x410a57', 'path_word', 'last_chapter',
  '_0x32b26c', 'createElement', '0xf5', '', 'chapter', 'x20target', 'x22_blank',
  'x20role', '0x111', 'pane', 'x20fade', '0xdf', 'clearInterval', 'error', '_0x458b68',
  '_0x3995a3', '_0x21dc45', '_0x5df1fc', '_0x404efa', 'title', 'chapters', 'input',
  'total', 'x2010px', 'page'
];

// But wait - the strings 'Hex', 'Base64', 'AES', 'CBC', 'Pkcs7' are in the code string itself
// not in the array! The code string is the first argument to eval()
// These are directly in the code as string literals.

// Let me find them in the raw code
console.log('Looking for key strings in raw array:');
strings.forEach((s, i) => {
    const search = ['Hex', 'Base64', 'AES', 'CBC', 'Pkcs7', 'symbol', '/comicdetail/', '/3y/', '/4O/', 'Module', 'symbol', '49', '54', '33', '3914vsNPUk', '3552912qcKPzj', '321moYeMC', '11IiGLYx', '12926770wtkspD', '1388LzsYNL'];
    if (search.includes(s)) {
        console.log(`strings[${i}]: "${s}"`);
    }
});
