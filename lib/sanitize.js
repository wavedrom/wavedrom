'use strict';

// Remove script-capable constructs from an onml tree produced from
// untrusted WaveJSON (user rich-text arrays reach the output as-is).
// Returns a sanitized copy; input is not modified.

const blockedTags = new Set([
    'script', 'foreignobject', 'iframe', 'object', 'embed', 'handler', 'listener',
    'set', 'animate', 'animatemotion', 'animatetransform', 'discard'
]);

const urlAttrs = new Set(['href', 'xlink:href', 'src', 'action', 'formaction']);

const nameRe = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;

// eslint-disable-next-line no-control-regex
const ctrlRe = /[\u0000-\u0020\u007f-\u009f]/g;

const isDangerousUrl = val => /^(javascript|vbscript|data):/i.test(String(val).replace(ctrlRe, ''));

const isObject = o => o && Object.prototype.toString.call(o) === '[object Object]';

function sanitizeAttrs (attrs) {
    const res = {};
    Object.keys(attrs).forEach(key => {
        const lkey = key.toLowerCase();
        if (!nameRe.test(key) || lkey.startsWith('on')) {
            return;
        }
        const val = attrs[key];
        if (urlAttrs.has(lkey) && isDangerousUrl(val)) {
            return;
        }
        res[key] = val;
    });
    return res;
}

function sanitize (node) {
    if (!Array.isArray(node)) {
        return node;
    }
    const tag = node[0];
    if (typeof tag !== 'string' || !nameRe.test(tag) || blockedTags.has(tag.toLowerCase())) {
        return undefined;
    }
    const res = [tag];
    for (let i = 1; i < node.length; i++) {
        const e = node[i];
        if (i === 1 && isObject(e)) {
            res.push(sanitizeAttrs(e));
        } else if (Array.isArray(e)) {
            const s = sanitize(e);
            if (s !== undefined) {
                res.push(s);
            }
        } else if (typeof e === 'string' || typeof e === 'number' || typeof e === 'boolean') {
            res.push(e);
        }
    }
    return res;
}

module.exports = sanitize;
