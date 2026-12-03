'use strict';

const chai = require('chai');
const onml = require('onml');
const lib = require('../lib');
const renderAny = require('../lib/render-any.js');
const waveSkin = require('../skins/default.js');

const expect = chai.expect;
const sanitize = lib.sanitize;

describe('sanitize', () => {
    it('drops event handler attributes', () => {
        expect(sanitize(['tspan', {onclick: 'x()', OnLoad: 'y', class: 'a'}, 't']))
            .to.deep.equal(['tspan', {class: 'a'}, 't']);
    });
    it('drops script-capable elements', () => {
        expect(sanitize(['g', ['script', 'alert(1)'], ['foreignObject', ['div']], ['set', {to: 'x'}], ['text', 'ok']]))
            .to.deep.equal(['g', ['text', 'ok']]);
    });
    it('drops dangerous URLs, keeps local and http(s)', () => {
        expect(sanitize(['a', {href: ' java\tscript:alert(1)', 'xlink:href': '#m'}, ['image', {href: 'data:image/svg+xml,x'}], ['a', {href: 'https://wavedrom.com'}]]))
            .to.deep.equal(['a', {'xlink:href': '#m'}, ['image', {}], ['a', {href: 'https://wavedrom.com'}]]);
    });
    it('drops invalid names and non-element children', () => {
        expect(sanitize(['g', {'x"><b': 1}, [5, 'a'], {o: 1}, null, 'txt', 7]))
            .to.deep.equal(['g', {}, 'txt', 7]);
    });
    it('does not modify input', () => {
        const src = ['g', {onclick: 'x'}, ['script']];
        sanitize(src);
        expect(src).to.deep.equal(['g', {onclick: 'x'}, ['script']]);
    });
    it('renderAny output has no handlers from user rich text', () => {
        const res = renderAny(0, {signal: [
            {name: ['tspan', {onclick: 'alert(1)'}, ['tspan', {'font-weight': 'bold'}, 'clk'], ['script', 'alert(2)']], wave: 'p..'}
        ]}, waveSkin);
        const svg = onml.stringify(res);
        expect(svg).to.include('font-weight="bold"');
        expect(svg).to.include('clk');
        expect(svg).to.not.include('onclick');
        expect(svg).to.not.include('<script');
    });
});

describe('evaSource', () => {
    it('evaluates JSON5-like literal', () => {
        expect(lib.evaSource('{signal: [{name: \'a\', wave: \'01\'}]}'))
            .to.deep.equal({signal: [{name: 'a', wave: '01'}]});
    });
    it('evaluates programs (IIFE) with trailing comment', () => {
        const res = lib.evaSource('(function (n) { const s = []; for (let i = 0; i < n; i++) { s.push({name: \'s\' + i}); } return {signal: s}; })(3) // gen');
        expect(res.signal).to.have.length(3);
    });
    it('exposes context bindings', () => {
        const res = lib.evaSource('{signal: range(2).map(i => ({name: \'x\' + i}))}', {range: n => [...Array(n).keys()]});
        expect(res.signal.map(e => e.name)).to.deep.equal(['x0', 'x1']);
    });
    it('returns error diagram on syntax error', () => {
        const res = lib.evaSource('{signal: [');
        expect(res.signal[0].name[1]).to.deep.equal(['tspan', {class: 'error h5'}, 'Error: ']);
    });
    it('returns error diagram on semantic error', () => {
        const res = lib.evaSource('[1, 2]');
        expect(res.signal[0].name[2]).to.match(/root has to be an Object/);
    });
});

/* eslint-env mocha */
