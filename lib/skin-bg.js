'use strict';

// background color of the skin selected by source.config.skin
function skinBg (source, waveSkin) {
    const names = Object.keys(waveSkin || {});
    let skinName = (waveSkin && waveSkin.default) ? 'default' : names[0];
    if (source && source.config && source.config.skin && waveSkin && waveSkin[source.config.skin]) {
        skinName = source.config.skin;
    }
    return (skinName === 'dark') ? '#1f1f1f' : 'white';
}

module.exports = skinBg;
