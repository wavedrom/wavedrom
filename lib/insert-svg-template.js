'use strict';

const tt = require('onml/tt.js');

const w3 = require('./w3.js');
const skinBg = require('./skin-bg.js');

function insertSVGTemplate (index, source, lane, waveSkin, content, lanes, groups, notFirstSignal) {
    const waveSkinNames = Object.keys(waveSkin);

    let skinName = waveSkin.default ? 'default' : waveSkinNames[0];

    if (source && source.config && source.config.skin && waveSkin[source.config.skin]) {
        skinName = source.config.skin;
    }

    const skin = waveSkin[skinName];

    const e = notFirstSignal
        ? ['svg', {id: 'svg', xmlns: w3.svg, 'xmlns:xlink': w3.xlink}, ['g']]
        : [skin[0], Object.assign({}, skin[1])].concat(skin.slice(2, -1), [['g']]);

    const width = (lane.xg + (lane.xs * (lane.xmax + 1)));
    const height = (content.length * lane.yo + lane.yh0 + lane.yh1 + lane.yf0 + lane.yf1);
    const bgFill = skinBg(source, waveSkin);

    const body = e[e.length - 1];

    body[1] = {id: 'waves_'  + index};

    body[2] = ['rect', {width: width, height: height, style: 'stroke:none;fill:' + bgFill}];

    body[3] = ['g', tt(
        lane.xg + 0.5,
        lane.yh0 + lane.yh1 + 0.5,
        {id: 'lanes_'  + index}
    )].concat(lanes);

    body[4] = ['g', {
        id: 'groups_' + index
    }, groups];

    const head = e[1];

    head.id = 'svgcontent_' + index;
    head.xmlns = w3.svg;
    head['xmlns:xlink'] = w3.xlink;
    head.height = height;
    head.width = width;
    head.viewBox = '0 0 ' + width + ' ' + height;
    head.overflow = 'hidden';

    return e;
}

module.exports = insertSVGTemplate;
