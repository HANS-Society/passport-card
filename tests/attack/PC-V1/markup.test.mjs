import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { passportMarkup, passportWords } from '../../../site/passport/words.js';
import { makeStage } from '../../public/fake-dom.mjs';

const site = new URL('../../../site/', import.meta.url);
const base = 'https://app.joinhans.io';
const sample = readFileSync(new URL('passport/sample.html', site), 'utf8');

test('W10: each wrapper group contains every sample member, including the demo button inside Ada’s slot', () => {
  assert.match(sample, /<base href="\.\.\/">/);
  const groups = sample.split(/<h2>[^<]+<\/h2>/).slice(1);
  assert.equal(groups.length, 3);
  const expected = members.slice(0, 5).map(member => {
    const ask = member.name === 'ada';
    const slot = '<div class="ppc-ask" data-slot="ask">';
    const button = '<button class="demo-ask" type="button" tabindex="-1">Introduce us</button>';
    return passportMarkup(member, { base, ask }).replace(slot, slot + button);
  }).sort();
  for (const group of groups) {
    const cards = [...group.matchAll(/<article class="ppc"[\s\S]*?<\/article>/g)].map(match => match[0]);
    assert.deepEqual(cards.sort(), expected);
  }
  assert.doesNotMatch(groups[0], /class="ppc-(?:pop|big)"/);
  const sides = [...groups[1].matchAll(/class="ppc-pop" data-side="([^"]+)">\s*<article/g)].map(m => m[1]);
  assert.deepEqual(sides.sort(), ['above', 'below', 'left', 'over', 'right']);
  const sizes = [...groups[2].matchAll(/class="ppc-big" style="font-size: (\d+)px">\s*<article/g)];
  assert.deepEqual(sizes.map(m => Number(m[1])).sort((a, b) => a - b), [14, 20, 24, 28, 32]);
});

test('B2 and W7: emitted level, residency and badge paths resolve to the bundled 48-unit artwork', () => {
  const paths = new Set();
  const longest = members.find(member => member.badges.length === 12);
  const variants = [...members];
  for (let i = 0; i < longest.badges.length; i += 2) {
    variants.push({ ...longest, badges: longest.badges.slice(i, i + 2) });
  }
  for (const member of variants) {
    const html = passportMarkup(member, { base, ask: false });
    for (const [, path] of html.matchAll(/src="(art\/(?:badges|levels|residency)\/[^"]+)"/g)) paths.add(path);
  }
  for (const [name, count] of [['badges', 12], ['levels', 4], ['residency', 5]]) {
    assert.equal([...paths].filter(path => path.startsWith('art/' + name + '/')).length, count, name);
  }
  for (const path of paths) {
    assert.match(readFileSync(new URL(path, site), 'utf8'), /<svg\b[^>]*\bviewBox="0 0 48 48"/, path);
  }
});

test('R3, W9 and N9: a hidden badge invalidated during hover prevents any write until the record is repaired', () => {
  const { document, window, stage } = makeStage();
  const root = document.body.appendChild(document.createElement('main'));
  const trigger = root.appendChild(document.createElement('button'));
  const good = members.find(member => member.badges.length === 12);
  let record = good;
  trigger.setAttribute('data-passport', good.name);
  const controller = mountPassports({ root, member: () => record, open() {} }, { document, window });
  try {
    stage.pointTo(trigger);
    stage.advance(149);
    record = { ...good, badges: [...good.badges.slice(0, -1), good.badges[0]] };
    assert.throws(() => passportWords(record), RangeError);
    assert.throws(() => passportMarkup(record, { base: '', ask: false }), RangeError);
    stage.advance(1);
    assert.deepEqual(stage.writes, []);
    assert.equal(trigger.hasAttribute('aria-describedby'), false);
    record = good;
    stage.focus(trigger);
    assert.deepEqual(stage.writes, [passportMarkup(good, { base: '', ask: false })]);
    assert.match(stage.writes[0], /<li class="ppc-more">\+10<\/li>/);
  } finally {
    controller.destroy();
  }
});
