import test from 'node:test';
import assert from 'node:assert/strict';
import { placeCard } from '../../site/passport/place.js';

// SPEC.md section 4. Sizes in pixels of the window.
const CARD = { width: 264, height: 400 };
const at = (left, top, width, height) => ({ left, top, width, height });
const put = (trigger, view, more = {}) => placeCard({ trigger, card: CARD, view, ...more });
const want = (left, top, side) => ({ left, top, side });

test('P4: right of the trigger when it fits, its middle level with the trigger\'s', () => {
  const view = { width: 1280, height: 800 };
  assert.deepEqual(put(at(100, 200, 40, 40), view), want(152, 20, 'right'));
  assert.deepEqual(put(at(100, 500, 40, 40), view), want(152, 320, 'right'));
});

test('P4, P3: the top is held inside the margins', () => {
  const view = { width: 1280, height: 800 };
  assert.deepEqual(put(at(100, 5, 40, 20), view), want(152, 12, 'right'));
  assert.deepEqual(put(at(100, 780, 40, 20), view), want(152, 388, 'right'));
});

test('P4: left when right does not fit', () => {
  const view = { width: 1280, height: 800 };
  assert.deepEqual(put(at(1200, 300, 40, 40), view), want(924, 120, 'left'));
});

test('P4: below, then above, in a narrow window', () => {
  const view = { width: 320, height: 640 };
  assert.deepEqual(put(at(20, 100, 200, 20), view), want(12, 132, 'below'));
  assert.deepEqual(put(at(20, 560, 200, 20), view), want(12, 148, 'above'));
});

test('P5: over, centred, when no side fits', () => {
  const view = { width: 320, height: 480 };
  assert.deepEqual(put(at(20, 200, 200, 20), view), want(28, 40, 'over'));
});

test('P3: an empty range gives the margin', () => {
  const view = { width: 1280, height: 300 };
  assert.deepEqual(put(at(100, 100, 40, 40), view), want(152, 12, 'right'));
});

test('P1: gap and margin are 12 when missing or undefined, as given otherwise', () => {
  const view = { width: 1280, height: 800 };
  const trigger = at(100, 200, 40, 40);
  assert.deepEqual(put(trigger, view, { gap: undefined, margin: undefined }), put(trigger, view));
  assert.deepEqual(put(trigger, view, { gap: 0, margin: 30 }), want(140, 30, 'right'));
});

test('P6: rounded, and never -0', () => {
  const view = { width: 1280, height: 800 };
  const card = { width: 264.5, height: 400.9 };
  assert.deepEqual(placeCard({ trigger: at(10.4, 200.2, 40.3, 40), card, view, margin: 0 }), want(63, 20, 'right'));
  const zero = placeCard({ trigger: at(-52.4, 0, 40, 0), card: { width: 10, height: 1 }, view, gap: 12, margin: 0 });
  assert.ok(Object.is(zero.left, 0), `left is ${Object.is(zero.left, -0) ? '-0' : zero.left}`);
});

test('P1, P2: a wrong type is a TypeError, a refused value a RangeError, types first', () => {
  const ok = { trigger: at(0, 0, 10, 10), card: CARD, view: { width: 800, height: 600 } };
  for (const input of [null, [], { ...ok, trigger: null }, { ...ok, card: { width: 1 } },
    { ...ok, view: { width: '9', height: 9 } }, { ...ok, trigger: at(0, Number.NaN, 10, 10) }, { ...ok, gap: null },
    { ...ok, margin: '12' }]) {
    assert.throws(() => placeCard(input), TypeError, JSON.stringify(input));
  }
  for (const input of [{ ...ok, trigger: at(0, 0, -1, 10) }, { ...ok, card: { width: 0, height: 9 } },
    { ...ok, view: { width: 9, height: -9 } }, { ...ok, gap: -1 }, { ...ok, margin: -0.5 }]) {
    assert.throws(() => placeCard(input), RangeError, JSON.stringify(input));
  }
  assert.throws(() => placeCard({ ...ok, card: { width: 0, height: 9 }, gap: 'x' }), TypeError);
});

test('B7c: the input is left as it was', () => {
  const input = Object.freeze({ trigger: Object.freeze(at(1, 2, 3, 4)), card: Object.freeze({ ...CARD }),
    view: Object.freeze({ width: 900, height: 700 }) });
  const a = placeCard(input);
  assert.deepEqual(placeCard(input), a);
  assert.deepEqual(Object.keys(a).sort(), ['left', 'side', 'top']);
});
