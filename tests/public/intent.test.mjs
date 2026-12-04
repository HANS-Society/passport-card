import test from 'node:test';
import assert from 'node:assert/strict';
import { LEAVE_GRACE, OPEN_AFTER, WARM_FOR, nextIntent, startIntent } from '../../site/passport/intent.js';

// SPEC.md section 5. Times in milliseconds.
const state = (phase, id, at, warmUntil, now) => ({ phase, id, at, warmUntil, now });
const step = (s, type, at, id) => nextIntent(s, id === undefined ? { type, at } : { type, at, id });

test('I1, I2: the three numbers and the state before anything happened', () => {
  assert.deepEqual([OPEN_AFTER, LEAVE_GRACE, WARM_FOR], [150, 250, 300]);
  assert.deepEqual(startIntent(), state('idle', null, 0, 0, 0));
  assert.notEqual(startIntent(), startIntent());
});

test('I6 enter, tick: point, wait, see the card', () => {
  const a = step(startIntent(), 'enter', 1000, 'ada');
  assert.deepEqual(a, { state: state('waiting', 'ada', 1000, 0, 1000), show: null, open: null, wake: 1150 });
  const b = step(a.state, 'tick', 1149);
  assert.deepEqual(b, { state: state('waiting', 'ada', 1000, 0, 1149), show: null, open: null, wake: 1150 });
  const c = step(b.state, 'tick', 1150);
  assert.deepEqual(c, { state: state('shown', 'ada', 1150, 0, 1150), show: 'ada', open: null, wake: null });
});

test('I6 enter while waiting: the same member changes nothing, another starts the wait again', () => {
  const waiting = state('waiting', 'ada', 1000, 0, 1000);
  assert.deepEqual(step(waiting, 'enter', 1100, 'ada').state, state('waiting', 'ada', 1000, 0, 1100));
  const other = step(waiting, 'enter', 1100, 'mira');
  assert.deepEqual([other.state, other.wake], [state('waiting', 'mira', 1100, 0, 1100), 1250]);
});

test('I6 leave and card: the grace, and coming back to the card', () => {
  const left = step(state('waiting', 'ada', 1000, 0, 1000), 'leave', 1050);
  assert.deepEqual(left.state, state('idle', null, 1050, 0, 1050));
  const leaving = step(state('shown', 'ada', 1150, 0, 1200), 'leave', 1300);
  assert.deepEqual(leaving, { state: state('leaving', 'ada', 1300, 0, 1300), show: 'ada', open: null, wake: 1550 });
  assert.deepEqual(step(leaving.state, 'leave', 1400).state, state('leaving', 'ada', 1300, 0, 1400), 'no longer grace');
  const back = step(leaving.state, 'card', 1400);
  assert.deepEqual(back, { state: state('shown', 'ada', 1400, 0, 1400), show: 'ada', open: null, wake: null });
  assert.deepEqual(step(state('shown', 'ada', 0, 0, 10), 'card', 20).state, state('shown', 'ada', 0, 0, 20));
  const gone = step(leaving.state, 'tick', 1550);
  assert.deepEqual(gone, { state: state('idle', null, 1550, 1850, 1550), show: null, open: null, wake: null });
});

test('I6 enter while warm: no wait between neighbours, and the edge of warm', () => {
  const warm = state('idle', null, 1550, 1850, 1550);
  assert.deepEqual(step(warm, 'enter', 1849, 'zed').state, state('shown', 'zed', 1849, 1850, 1849));
  assert.equal(step(warm, 'enter', 1850, 'zed').state.phase, 'waiting');
  const moved = step(state('leaving', 'ada', 0, 0, 100), 'enter', 120, 'zed');
  assert.deepEqual(moved.state, state('shown', 'zed', 120, 0, 120));
  assert.deepEqual(step(state('shown', 'ada', 0, 0, 100), 'enter', 120, 'ada').state, state('shown', 'ada', 0, 0, 120));
});

test('I6 focus and blur: a keyboard does not wait, and blur warms only after a card', () => {
  const f = step(startIntent(), 'focus', 50, 'kenji_m');
  assert.deepEqual(f, { state: state('shown', 'kenji_m', 50, 0, 50), show: 'kenji_m', open: null, wake: null });
  assert.deepEqual(step(f.state, 'blur', 90).state, state('idle', null, 90, 390, 90));
  assert.deepEqual(step(state('waiting', 'ada', 10, 77, 20), 'blur', 30).state, state('idle', null, 30, 77, 30));
  assert.deepEqual(step(state('leaving', 'ada', 10, 0, 20), 'blur', 30).state.warmUntil, 330);
});

test('I6 escape, scroll, press: the card goes and must not pop back', () => {
  for (const type of ['escape', 'scroll']) {
    const r = step(state('shown', 'ada', 0, 900, 10), type, 20);
    assert.deepEqual(r, { state: state('idle', null, 20, 0, 20), show: null, open: null, wake: null }, type);
  }
  const p = step(state('shown', 'ada', 0, 900, 10), 'press', 20, 'ada');
  assert.deepEqual(p, { state: state('idle', null, 20, 0, 20), show: null, open: 'ada', wake: null });
  assert.equal(step(startIntent(), 'press', 5, 'mira').open, 'mira', 'a tap presses with no card shown');
});

test('I5: an event from the past counts as now', () => {
  const r = step(state('waiting', 'ada', 1000, 0, 1100), 'tick', 900);
  assert.deepEqual(r.state, state('waiting', 'ada', 1000, 0, 1100));
  assert.deepEqual(step(state('waiting', 'ada', 1000, 0, 1200), 'tick', 0).state.phase, 'shown');
});

test('I3, I4: a wrong type is a TypeError, a refused value a RangeError, the state before the event', () => {
  const ok = startIntent();
  const typeErrors = [[null, { type: 'tick', at: 0 }], [{ ...ok, phase: 1 }, { type: 'tick', at: 0 }],
    [{ ...ok, now: Number.NaN }, { type: 'tick', at: 0 }], [ok, []], [ok, { type: 'tick', at: '5' }],
    [ok, { type: 'enter', at: 5 }], [ok, { type: 'press', at: 5, id: 7 }]];
  for (const [s, e] of typeErrors) assert.throws(() => nextIntent(s, e), TypeError, JSON.stringify([s, e]));
  const rangeErrors = [[{ ...ok, phase: 'open' }, { type: 'tick', at: 0 }],
    [{ ...ok, id: 'ada' }, { type: 'tick', at: 0 }],
    [state('shown', null, 0, 0, 0), { type: 'tick', at: 0 }], [state('shown', 'ada', 9, 0, 5), { type: 'tick', at: 9 }],
    [ok, { type: 'hover', at: 0 }], [ok, { type: 'enter', at: 0, id: '' }],
    [ok, { type: 'focus', at: 0, id: 'a'.repeat(65) }],
    [ok, { type: 'tick', at: -1 }]];
  for (const [s, e] of rangeErrors) assert.throws(() => nextIntent(s, e), RangeError, JSON.stringify([s, e]));
  const first = 'the state is checked first';
  assert.throws(() => nextIntent({ ...ok, phase: 'open' }, { type: 3, at: 0 }), RangeError, first);
  assert.throws(() => nextIntent(ok, { type: 'hover', at: 'x' }), TypeError, 'types before values');
  const only = 'an id is read only for enter, focus and press';
  assert.doesNotThrow(() => nextIntent(ok, { type: 'tick', at: 0, id: 5 }), only);
});

test('I8: the given state is never changed', () => {
  const s = Object.freeze(state('leaving', 'ada', 100, 0, 120));
  const r = nextIntent(s, Object.freeze({ type: 'tick', at: 400 }));
  assert.notEqual(r.state, s);
  assert.deepEqual(s, state('leaving', 'ada', 100, 0, 120));
  assert.deepEqual(Object.keys(r).sort(), ['open', 'show', 'state', 'wake']);
});
