/* global WAVEDROM_VERSION */
'use strict';

module.exports = typeof WAVEDROM_VERSION === 'undefined'
    ? require('../package.json').version
    : WAVEDROM_VERSION;
