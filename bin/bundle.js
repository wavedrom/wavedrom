#!/usr/bin/env node
'use strict';

// Build the browser bundle as UMD so it loads via <script>, AMD (RequireJS,
// Observable's require) and CommonJS. esbuild only emits IIFE, so we wrap its
// global-name output in a UMD shim through banner/footer.

const esbuild = require('esbuild');
const path = require('node:path');
const pkg = require('../package.json');

const name = 'wavedrom';
const minify = process.argv.includes('--minify');
const standalone = process.argv.includes('--standalone');
const watch = process.argv.includes('--watch');

const t = new Date();
const header = [
    '/*!', pkg.name, pkg.version,
    [t.getFullYear(), t.getMonth() + 1, t.getDate()].join('-'),
    'PDT', '*/'
].join(' ');

const umdBanner =
    '(function(root,factory){' +
        'if(typeof exports==="object"&&typeof module!=="undefined"){module.exports=factory();}' +
        'else if(typeof define==="function"&&define.amd){define([],factory);}' +
        'else{(typeof globalThis!=="undefined"?globalThis:root||self)["' + name + '"]=factory();}' +
    '}(this,function(){';

const umdFooter = 'return ' + name + ';}));';

const options = {
    entryPoints: [
        path.join(__dirname, '..', 'lib', standalone ? 'wave-drom.js' : 'index.js')
    ],
    bundle: true,
    format: 'iife',
    define: { WAVEDROM_VERSION: JSON.stringify(pkg.version) },
    minify,
    outfile: name + (standalone ? '' : '.unpkg') + (minify ? '.min.js' : '.js')
};

if (!standalone) {
    options.globalName = name;
    options.banner = {js: header + '\n' + umdBanner};
    options.footer = {js: umdFooter};
} else if (minify) {
    options.banner = {js: header};
}

if (watch) {
    esbuild.context(options).then(context => context.watch()).catch(error => {
        process.stderr.write(String(error) + '\n');
        process.exitCode = 1;
    });
} else {
    esbuild.buildSync(options);
}
