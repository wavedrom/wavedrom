'use strict';

const evaSource = require('./eva-source.js');

function eva (id) {
    const TheTextBox = document.getElementById(id);
    const text = (TheTextBox.type && TheTextBox.type === 'textarea')
        ? TheTextBox.value
        : TheTextBox.innerHTML;
    return evaSource(text);
}

module.exports = eva;

/* eslint-env browser */
