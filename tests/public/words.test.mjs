import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { passportMarkup, passportWords } from '../../site/passport/words.js';
import { members } from '../../site/data/members.js';

// SPEC.md sections 2 and 3.
const BASE = 'https://app.joinhans.io';
const ada = () => ({
  name: 'ada', hansian: '0003', image: '/hansians/previews/0003-50bc662af2b3.webp', level: 3,
  residency: 'permanent', status: 'founder', testNetwork: false,
  badges: [{ id: 'factory-top-3', tier: 1 }, { id: 'top-marks', tier: 3 }, { id: 'builder', tier: 2 }],
});
const otto = () => ({
  name: 'otto99', hansian: null, image: null, level: 0, residency: 'visitor', status: 'visitor', testNetwork: true,
  badges: [],
});
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"'
  + ' stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-6 6"/>'
  + '<path d="M10 20H4v-6M4 20l6-6"/></svg>';
const head = (name) => '<div class="ppc-head"><img class="ppc-mark" src="art/hans-mark.svg" alt="">'
  + '<span class="ppc-society">HANS SOCIETY</span>'
  + `<button class="ppc-full" type="button" tabindex="-1" aria-label="Full profile of @${name}">${ICON}</button></div>`;

test('W1, W2, W3: the words for a founder with three badges', () => {
  assert.deepEqual(passportWords(ada()), {
    handle: '@ada',
    hansian: 'Hansian #0003',
    portraitAlt: 'Hansian #0003',
    level: 'Level 3',
    residency: 'Founder',
    residencyIcon: 'founder',
    badges: [{ id: 'factory-top-3', tier: 1, label: 'Factory top 3 I' },
      { id: 'top-marks', tier: 3, label: 'Top marks III' }],
    more: 1,
    full: 'Full profile of @ada',
    testNetwork: null,
  });
});

test('W1: a new member with no Hansian, no badge, on the test network', () => {
  assert.deepEqual(passportWords(otto()), {
    handle: '@otto99', hansian: 'Your story starts here', portraitAlt: 'Anonymous Hansian', level: 'Level 0',
    residency: 'Visitor', residencyIcon: 'visitor', badges: [], more: 0, full: 'Full profile of @otto99',
    testNetwork: 'Test network',
  });
});

test('W2: status decides first, then residency', () => {
  const cases = [['founder', 'visitor', 'Founder', 'founder'], ['citizen', 'temp', 'Citizen', 'citizen'],
    ['resident', 'temp', 'Temp Resident', 'temp'], ['resident', 'permanent', 'Permanent Resident', 'permanent'],
    ['visitor', 'visitor', 'Visitor', 'visitor']];
  for (const [status, residency, words, icon] of cases) {
    const w = passportWords({ ...otto(), status, residency });
    assert.deepEqual([w.residency, w.residencyIcon], [words, icon], `${status} and ${residency}`);
  }
});

test('W3: badge labels and how many more', () => {
  const badges = [{ id: 'first-task', tier: 0 }, { id: 'hub-voice', tier: 2 }, { id: 'pioneer', tier: 0 }];
  const w = passportWords({ ...otto(), badges });
  assert.deepEqual(w.badges, [{ id: 'first-task', tier: 0, label: 'First task' },
    { id: 'hub-voice', tier: 2, label: 'Hub voice II' }]);
  assert.equal(w.more, 1);
  assert.equal(passportWords({ ...otto(), badges: badges.slice(0, 1) }).more, 0);
});

test('R1, R2: a wrong type is a TypeError', () => {
  const bad = [null, [], 'ada', { ...ada(), name: 7 }, { ...ada(), hansian: 3 }, { ...ada(), level: '3' },
    { ...ada(), level: Number.NaN }, { ...ada(), badges: {} }, { ...ada(), badges: [null] },
    { ...ada(), badges: [{ id: 'builder', tier: '2' }] }, { ...ada(), testNetwork: 'no' }];
  const missing = ada();
  delete missing.testNetwork;
  for (const member of [...bad, missing]) assert.throws(() => passportWords(member), TypeError, JSON.stringify(member));
});

test('R3: a refused value is a RangeError', () => {
  const plain = ['first-task', 'first-bug', 'all-rounder', 'pioneer'];
  const tiered = ['top-marks', 'builder', 'bug-hunter', 'guardian', 'on-a-roll', 'factory-top-3',
    'society-top-3', 'hub-voice'];
  const thirteen = [...plain.map((id) => ({ id, tier: 0 })), ...tiered.map((id) => ({ id, tier: 1 }))];
  const bad = [{ name: 'Ada' }, { name: 'ab' }, { name: 'a'.repeat(21) }, { hansian: '3' },
    { image: '/hansians/previews/0004-50bc662af2b3.webp' }, { hansian: null }, { level: 4 }, { level: 2.5 },
    { residency: 'resident' }, { status: 'temp' }, { badges: [{ id: 'gold', tier: 0 }] },
    { badges: [{ id: 'builder', tier: 0 }] }, { badges: [{ id: 'pioneer', tier: 1 }] },
    { badges: [{ id: 'builder', tier: 1 }, { id: 'builder', tier: 2 }] }, { badges: [...thirteen, thirteen[0]] }];
  for (const change of bad) {
    assert.throws(() => passportWords({ ...ada(), ...change }), RangeError, JSON.stringify(change));
  }
});

test('B7a: every type rule comes before every value rule', () => {
  assert.throws(() => passportWords({ ...ada(), name: 'NOT OK', testNetwork: 1 }), TypeError);
  assert.throws(() => passportWords({ ...ada(), level: 9, badges: [{ id: 'builder' }] }), TypeError);
});

test('W6, W7, W8: the markup of a founder, with a place for the button', () => {
  const want = '<article class="ppc" data-name="ada" data-level="3" data-residency="founder">'
    + head('ada')
    + '<div class="ppc-portrait"><img src="https://app.joinhans.io/hansians/previews/0003-50bc662af2b3.webp"'
    + ' alt="Hansian #0003"></div>'
    + '<strong class="ppc-name">@ada</strong><span class="ppc-hansian">Hansian #0003</span>'
    + '<ul class="ppc-facts"><li class="ppc-level"><img src="art/levels/level-3.svg" alt=""><span>Level 3</span></li>'
    + '<li class="ppc-residency"><img src="art/residency/founder.svg" alt=""><span>Founder</span></li></ul>'
    + '<ul class="ppc-badges"><li class="ppc-badge" data-tier="1"><img src="art/badges/factory-top-3.svg"'
    + ' alt="Factory top 3 I" title="Factory top 3 I"></li>'
    + '<li class="ppc-badge" data-tier="3"><img src="art/badges/top-marks.svg" alt="Top marks III"'
    + ' title="Top marks III"></li>'
    + '<li class="ppc-more">+1</li></ul>'
    + '<div class="ppc-ask" data-slot="ask"></div></article>';
  assert.equal(passportMarkup(ada(), { base: BASE, ask: true }), want);
});

test('W6, W7: the markup of a new member: the silhouette, the test network tag, no badges, no place', () => {
  const want = '<article class="ppc" data-name="otto99" data-level="0" data-residency="visitor">'
    + head('otto99')
    + '<div class="ppc-portrait"><img src="art/silhouette.svg" alt="Anonymous Hansian"></div>'
    + '<strong class="ppc-name">@otto99</strong><span class="ppc-hansian">Your story starts here</span>'
    + '<ul class="ppc-facts"><li class="ppc-level"><img src="art/levels/level-0.svg" alt=""><span>Level 0</span></li>'
    + '<li class="ppc-residency"><img src="art/residency/visitor.svg" alt=""><span>Visitor</span></li>'
    + '<li class="ppc-test">Test network</li></ul></article>';
  assert.equal(passportMarkup(otto(), { base: BASE, ask: false }), want);
  assert.equal(passportMarkup(otto(), { base: '', ask: false }), want, 'no image: base changes nothing');
});

test('W7: an empty base leaves the picture\'s own path', () => {
  assert.match(passportMarkup(ada(), { base: '', ask: false }),
    /<div class="ppc-portrait"><img src="\/hansians\/previews\/0003-50bc662af2b3\.webp" alt="Hansian #0003"><\/div>/);
});

test('W5: the member first, then the options', () => {
  assert.throws(() => passportMarkup({ ...ada(), level: 7 }, null), RangeError, 'the member is checked first');
  assert.throws(() => passportMarkup(ada(), null), TypeError);
  assert.throws(() => passportMarkup(ada(), { base: BASE }), TypeError, 'ask is missing');
  assert.throws(() => passportMarkup(ada(), { base: 5, ask: true }), TypeError);
  assert.throws(() => passportMarkup(ada(), { base: 'https://app.joinhans.io/', ask: true }), RangeError);
  assert.throws(() => passportMarkup(ada(), { base: 'x', ask: 'yes' }), TypeError, 'types before values');
});

test('W10: every card in passport/sample.html is passportMarkup of a member', () => {
  const sample = readFileSync(new URL('../../site/passport/sample.html', import.meta.url), 'utf8');
  const cards = [...sample.matchAll(/<article class="ppc"[\s\S]*?<\/article>/g)]
    .map((m) => m[0].replace(/(<div class="ppc-ask" data-slot="ask">)[\s\S]*?(<\/div>)/, '$1$2'));
  assert.equal(cards.length, 15, 'five members, three times each');
  for (const member of members.slice(0, 5)) {
    const want = passportMarkup(member, { base: BASE, ask: member.name === 'ada' });
    assert.equal(cards.filter((c) => c === want).length, 3, `${member.name}'s card is in the sample three times`);
  }
});

test('B7c: the member is left as it was, and the answer is new', () => {
  const member = ada();
  const frozen = Object.freeze({ ...member, badges: Object.freeze(member.badges.map((b) => Object.freeze(b))) });
  const w = passportWords(frozen);
  assert.notEqual(w.badges[0], frozen.badges[0]);
  w.badges[0].tier = 9;
  assert.equal(frozen.badges[0].tier, 1);
  assert.equal(typeof passportMarkup(frozen, Object.freeze({ base: '', ask: false })), 'string');
});
