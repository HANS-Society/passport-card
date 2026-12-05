import assert from 'node:assert/strict';
import { test } from 'node:test';
import { passportWords, passportMarkup } from '../../../site/passport/words.js';

const card = {
  name: 'member_01', hansian: null, image: null, level: 2, residency: 'temp', status: 'resident',
  badges: [], testNetwork: false,
};
const options = { base: '', ask: false };
const tiered = ['top-marks', 'builder', 'bug-hunter', 'guardian', 'on-a-roll', 'factory-top-3', 'society-top-3',
  'hub-voice'];
const untiered = ['first-task', 'first-bug', 'all-rounder', 'pioneer'];
const all = [...tiered.map((id, i) => ({ id, tier: 1 + i % 3 })), ...untiered.map(id => ({ id, tier: 0 }))];

function rejects(changes, error) {
  const member = { ...card, ...changes };
  assert.throws(() => passportWords(member), error);
  assert.throws(() => passportMarkup(member, options), error);
}

test('R2: a wrong or missing type wins even when another member value is already out of range', () => {
  const wrong = { name: false, hansian: 7, image: 7, level: NaN, residency: [], status: 1, badges: {}, testNetwork: 1 };
  for (const [key, value] of Object.entries(wrong)) {
    const member = { ...card, name: 'ab', level: 5, [key]: value };
    for (const input of [member, Object.fromEntries(Object.entries(member).filter(([k]) => k !== key))]) {
      assert.throws(() => passportWords(input), TypeError, key);
      assert.throws(() => passportMarkup(input, options), TypeError, key);
    }
  }
});

test('R2/R3: over-capacity lists are still type-checked through their last entry', () => {
  const full = { ...card, badges: all };
  assert.equal(passportWords(full).more, 10);
  for (const last of [null, [], { tier: 0 }, { id: 'pioneer' }, { id: 'builder', tier: Infinity }]) {
    rejects({ badges: [...all, last] }, TypeError);
  }
  for (const last of [all[0], { id: 'new-badge', tier: 1 }, { id: 'pioneer', tier: 1 }]) {
    rejects({ badges: [...all, last] }, RangeError);
  }
});

test('R3: tier legality is checked for each badge even in the twelfth position', () => {
  for (const badge of all) {
    const others = all.filter(other => other.id !== badge.id);
    const legal = tiered.includes(badge.id) ? [1, 2, 3] : [0];
    for (const tier of [-1, 0, 0.5, 1, 2, 3, 4]) {
      const badges = [...others, { id: badge.id, tier }];
      if (legal.includes(tier)) assert.equal(passportWords({ ...card, badges }).more, 10);
      else rejects({ badges }, RangeError);
    }
  }
});

test('R3: the four portrait digits must agree across decimal rollovers', () => {
  const numbers = ['0000', '0001', '0009', '0010', '0099', '0100', '0999', '1000', '9999'];
  for (const hansian of numbers) {
    const image = '/hansians/previews/' + hansian + '-000000000001.webp';
    const member = { ...card, hansian, image };
    const alt = 'Hansian #' + hansian;
    assert.equal(passportWords(member).portraitAlt, alt);
    assert.ok(passportMarkup(member, options).includes('src="' + image + '" alt="' + alt + '"'));
    assert.ok(passportMarkup({ ...member, image: null }, options).includes('src="art/silhouette.svg" alt="' + alt));
    for (const different of [null, ...numbers.filter(other => other !== hansian)]) {
      rejects({ image, hansian: different }, RangeError);
    }
  }
});
