// Background Scale Hover Effect -- https://github.com/codrops/BackgroundScaleHoverEffect
// MIT License
// Copyright (c) 2009 - 2020 [Codrops](https://tympanus.net/codrops)
//
// bg-scale-hover: a port of codrops/BackgroundScaleHoverEffect at commit
// 5ec048fcd4d43d7ec80260c2037065e6f77d6011, src/js/navigation.js and
// src/js/screen.js. Hovering a menu link swaps the full-bleed screen behind
// the menu: the old one fades out on top while the new one settles from
// scale 1.07 to 1 underneath. Upstream drives the two tweens with GSAP; here
// they run on the vendored anime.js with the same durations and curve (see
// meta.json deviations). Invariant: showScreen and hideScreen keep upstream's
// z-index order, or the fade happens under the incoming screen and is unseen.
import { animate, utils } from '../../vendor/anime.esm.js';

const DEFAULTS = { duration: 1800 };

export function mount(el, opts = {}) {
  const resting = { update() {}, destroy() {} };
  if (!el || typeof document === 'undefined') return resting;

  const o = Object.assign({}, DEFAULTS, opts);
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // screen.js: one Screen per .screen__item, with its full-bleed layer.
  const links = [...el.querySelectorAll('.fx-bg-scale__link')];
  const screens = [...el.querySelectorAll('.fx-bg-scale__item')].map((item) => ({
    el: item,
    full: item.querySelector('.fx-bg-scale__screen--full'),
  }));
  if (!links.length || !screens.length) return resting;

  let current = 0;

  // navigation.js showScreen(): Power2.easeOut is GSAP's cubic ease-out.
  const showScreen = (screen) => {
    utils.set(screen.el, { opacity: 1, zIndex: 1 });
    if (reduced || !screen.full) return;
    animate(screen.full, { scale: [1.07, 1], duration: o.duration, ease: 'outCubic' });
  };

  // navigation.js hideScreen(): the outgoing screen fades on top, then drops back.
  const hideScreen = (screen) => {
    if (reduced) { utils.set(screen.el, { opacity: 0, zIndex: 1 }); return; }
    utils.set(screen.el, { zIndex: 10 });
    animate(screen.el, {
      opacity: 0,
      duration: 400,
      ease: 'outCubic',
      onComplete: () => utils.set(screen.el, { zIndex: 1 }),
    });
  };

  const onEnter = (ev) => {
    const position = links.indexOf(ev.currentTarget);
    if (position === current || !screens[position]) return;

    const currentScreen = screens[current];
    const nextScreen = screens[position];
    current = position;

    utils.remove([currentScreen.el, nextScreen.el]);
    hideScreen(currentScreen);
    showScreen(nextScreen);
  };

  links.forEach((link) => {
    link.addEventListener('mouseenter', onEnter);
    link.addEventListener('focus', onEnter);
  });
  el.setAttribute('data-fx-live', '');

  return {
    update(next = {}) { Object.assign(o, next); },
    destroy() {
      links.forEach((link) => {
        link.removeEventListener('mouseenter', onEnter);
        link.removeEventListener('focus', onEnter);
      });
      screens.forEach((s) => {
        utils.remove([s.el, s.full]);
        s.el.style.removeProperty('opacity');
        s.el.style.removeProperty('z-index');
        if (s.full) s.full.style.removeProperty('transform');
      });
      el.removeAttribute('data-fx-live');
    },
  };
}

export const meta = {
  name: 'bg-scale-hover',
  kind: 'effect',
  version: '1.0.0',
  category: 'menu',
  needs: ['anime'],
  license: 'MIT',
  options: {
    duration: { type: 'number', default: 1800, min: 400, max: 4000, step: 100, description: "How long the incoming screen takes to settle from scale 1.07 to 1, in milliseconds. Upstream's 1.8 s." },
  },
};
