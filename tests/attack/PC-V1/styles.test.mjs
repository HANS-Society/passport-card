import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { placeCard } from '../../../site/passport/place.js';
import { passportMarkup } from '../../../site/passport/words.js';

const css = readFileSync(new URL('../../../site/passport/card.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const baseRules = new Map();
const scopes = [];
for (const [, text, brace] of css.matchAll(/([^{}]*)([{}])/g)) {
  if (brace === '{') {
    scopes.push(text.trim());
    continue;
  }
  const selector = scopes.pop();
  if (scopes.length) continue;
  const properties = Object.fromEntries(
    [...text.matchAll(/([\w-]+)\s*:\s*([^;]+)(?:;|$)/g)].map(([, prop, value]) => [prop, value.trim()])
  );
  for (const name of selector.split(',').map(s => s.trim())) {
    baseRules.set(name, { ...baseRules.get(name), ...properties });
  }
}

test('P4/D2: each placement opens from the edge facing its trigger, including the centered fallback', () => {
  const cases = [
    [900, 700, 48, 60, 'right', 'left center'],
    [900, 700, 800, 60, 'left', 'right center'],
    [320, 720, 100, 15, 'below', 'center top'],
    [320, 720, 100, 650, 'above', 'center bottom'],
    [320, 500, 100, 220, 'over', 'center'],
  ];
  for (const [width, height, left, top, expectedSide, origin] of cases) {
    const { side } = placeCard({
      view: { width, height }, card: { width: 264, height: 400 }, trigger: { left, top, width: 36, height: 36 },
    });
    assert.equal(side, expectedSide);
    const style = { ...baseRules.get('.ppc-pop'), ...baseRules.get(`.ppc-pop[data-side="${side}"]`) };
    assert.equal(style['transform-origin'], origin, side);
  }
});

test('W3/D1: the tiers rendered for real members each paint the corresponding number of pips', () => {
  const seen = new Set();
  for (const member of members) {
    const markup = passportMarkup(member, { base: '', ask: false });
    const tiers = [...markup.matchAll(/<li class="ppc-badge" data-tier="(\d)">/g)].map(m => Number(m[1]));
    assert.deepEqual(tiers, member.badges.slice(0, 2).map(badge => badge.tier));
    for (const tier of tiers) {
      seen.add(tier);
      let pips = 0;
      for (const pseudo of ['before', 'after']) {
        const base = baseRules.get(`.ppc-badge::${pseudo}`);
        const specific = baseRules.get(`.ppc-badge[data-tier="${tier}"]::${pseudo}`);
        const style = { ...base, ...specific };
        if (!style.content || ['none', 'normal'].includes(style.content)) continue;
        pips += 1;
        const shadow = style['box-shadow'];
        if (shadow && shadow !== 'none') pips += shadow.split(/,(?![^()]*\))/).length;
      }
      assert.equal(pips, tier, member.name + ' tier ' + tier);
    }
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3]);
});
