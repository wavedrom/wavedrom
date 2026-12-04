'use strict';

const tspan = require('tspan');
const charWidth = require('./char-width.json');

const unescapeMap = {
    '&amp;': '&',
    '&quot;': '"',
    '&lt;': '<',
    '&gt;': '>'
};

function measurePlain (str, size) {
    const text = str.replace(/&(amp|quot|lt|gt);/g, m => unescapeMap[m]);
    let width = 0;
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        let w = charWidth.chars[c];
        if (w === undefined) {
            w = charWidth.other;
        }
        width += w;
    }
    return (width * size) / 100; // normalize
}

function spanFontSize (attrs, baseSize) {
    const fs = attrs && attrs['font-size'];
    if (typeof fs === 'string') {
        if (fs.endsWith('em')) {
            return baseSize * parseFloat(fs);
        }
        if (fs.endsWith('%')) {
            return (baseSize * parseFloat(fs)) / 100;
        }
        const parsed = parseFloat(fs);
        if (!Number.isNaN(parsed)) {
            return parsed;
        }
    }
    return baseSize;
}

function measureOnml (node, size) {
    if (typeof node === 'string') {
        return measurePlain(node, size);
    }
    if (!Array.isArray(node)) {
        return 0;
    }
    let start = 0;
    let childSize = size;
    if (typeof node[0] === 'string') {
        start = 1;
        if (node[1] && typeof node[1] === 'object' && !Array.isArray(node[1])) {
            childSize = spanFontSize(node[1], size);
            start = 2;
        }
    }
    let width = 0;
    for (let i = start; i < node.length; i++) {
        width += measureOnml(node[i], childSize);
    }
    return width;
}

/**
    Calculates text string width in pixels.

    @param {String} str text string to be measured
    @param {Number} size font size used
    @return {Number} text string width
*/

module.exports = function (str, size) {
    size = size || 11; // default size 11pt
    return measureOnml(tspan.parse(str), size);
};
