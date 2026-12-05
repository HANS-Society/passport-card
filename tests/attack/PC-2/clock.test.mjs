import assert from 'node:assert/strict';
import test from 'node:test';
import { nextIntent, startIntent } from '../../../site/passport/intent.js';

test('a late timer from an earlier member leaves the replacement member on its own clock', () => {
  const enter = (id, at) => ({ type: 'enter', id, at });
  const first = nextIntent(startIntent(), enter('first', 20.25));
  assert.equal(first.wake, 170.25);
  const second = nextIntent(first.state, enter('second', 100.5));
  assert.equal(second.wake, 250.5);
  const stale = nextIntent(second.state, { type: 'tick', at: first.wake });
  assert.equal(stale.show, null);
  assert.equal(stale.wake, 250.5);
  const opened = nextIntent(stale.state, { type: 'tick', at: stale.wake });
  assert.equal(opened.show, 'second');
  const left = nextIntent(opened.state, { type: 'leave', at: 200 });
  assert.equal(left.wake, 500.5);
  const returned = nextIntent(left.state, { type: 'card', at: 499.75 });
  const oldClose = nextIntent(returned.state, { type: 'tick', at: left.wake });
  assert.equal(oldClose.show, 'second');
  assert.equal(oldClose.wake, null);
});

test('state validation precedes event validation even for events that clear or ignore the state', () => {
  const idle = startIntent();
  const inconsistent = [{ ...idle, id: 'member' }, { ...idle, at: 0.25 },
    { ...idle, phase: 'leaving', id: '' }, { ...idle, phase: 'waiting', id: 'a'.repeat(65) }];
  for (const state of inconsistent) {
    for (const type of ['tick', 'press', 'scroll', 'escape']) {
      assert.throws(() => nextIntent(state, { type, at: null }), RangeError);
      assert.throws(() => nextIntent({ ...state, now: Infinity }, { type, at: -1 }), TypeError);
    }
  }
});
