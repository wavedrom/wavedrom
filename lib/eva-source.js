'use strict';

// DOM-free WaveJSON evaluation: `text` is a JavaScript expression
// (JSON5-like literal or a program such as an IIFE).
// Optional `context` object names are exposed as local bindings.
// Returns the source object, or an error diagram (same as eva()).

function erra (e) {
    console.log('Error in WaveJS: ', e) /* eslint no-console: 0 */;
    const msg = ['tspan', ['tspan', {class:'error h5'}, 'Error: '], e.message];
    msg.textWidth = 1000;  // set dummy width because we cannot measure tspans
    return {signal: [{name: msg}]};
}

function check (source) {
    if (Object.prototype.toString.call(source) !== '[object Object]') {
        return erra({ message: '[Semantic]: The root has to be an Object: "{signal:[...]}"'});
    }
    if (source.signal) {
        if (!Array.isArray(source.signal)) {
            return erra({ message: '[Semantic]: "signal" object has to be an Array "signal:[]"'});
        }
    } else if (source.assign) {
        if (!Array.isArray(source.assign)) {
            return erra({ message: '[Semantic]: "assign" object hasto be an Array "assign:[]"'});
        }
    } else if (source.reg) {
        // test register
    } else {
        return erra({ message: '[Semantic]: "signal:[...]" or "assign:[...]" property is missing inside the root Object'});
    }
    return source;
}

function evaSource (text, context) {
    const names = context ? Object.keys(context) : [];
    let source;
    try {
        // eslint-disable-next-line no-new-func
        const fn = new Function(...names, 'return (' + text + '\n);');
        source = fn(...names.map(name => context[name]));
    } catch (e) {
        return erra(e);
    }
    return check(source);
}

evaSource.erra = erra;
evaSource.check = check;

module.exports = evaSource;
