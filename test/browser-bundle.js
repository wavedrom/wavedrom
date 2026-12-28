'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {mkdtempSync, readFileSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const pkg = require('../package.json');

describe('browser bundles', () => {
    it('retains the package version in the Node entry point', () => {
        assert.equal(require('../lib').version, pkg.version);
    });

    for (const [name, args, getExports] of [
        ['wavedrom.unpkg.js', [], context => context.wavedrom],
        ['wavedrom.unpkg.min.js', ['--minify'], context => context.wavedrom],
        ['wavedrom.js', ['--standalone'], context => context.window.WaveDrom],
        ['wavedrom.min.js', ['--standalone', '--minify'], context => context.window.WaveDrom]
    ]) {
        it('includes the version without package scripts in ' + name, () => {
            const cwd = mkdtempSync(join(tmpdir(), 'wavedrom-bundle-'));
            try {
                execFileSync(process.execPath, [require.resolve('../bin/bundle.js'), ...args], {cwd});
                const source = readFileSync(join(cwd, name), 'utf8');
                assert.ok(!source.includes(pkg.scripts.test));
                const context = {window: {}};
                runInNewContext(source, context);
                assert.equal(getExports(context).version, pkg.version);
            } finally {
                rmSync(cwd, {recursive: true, force: true});
            }
        });
    }
});
