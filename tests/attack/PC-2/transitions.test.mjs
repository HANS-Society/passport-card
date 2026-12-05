import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextIntent, startIntent } from '../../../site/passport/intent.js';

const phases = ['idle', 'waiting', 'shown', 'leaving'];
const began = 10.5;
const warmth = 205.5;

// Each column follows the order in the I6 table. The opening and grace borders are inclusive.
function expectedPhases(time) {
  return {
    enter: [time < warmth ? 'shown' : 'waiting', 'waiting', 'shown', 'shown'],
    leave: ['idle', 'idle', 'leaving', 'leaving'],
    card: ['idle', 'waiting', 'shown', 'shown'],
    focus: ['shown', 'shown', 'shown', 'shown'],
    blur: ['idle', 'idle', 'idle', 'idle'],
    escape: ['idle', 'idle', 'idle', 'idle'],
    scroll: ['idle', 'idle', 'idle', 'idle'],
    press: ['idle', 'idle', 'idle', 'idle'],
    tick: ['idle', time >= 160.5 ? 'shown' : 'waiting', 'shown', time >= 260.5 ? 'idle' : 'leaving'],
  };
}

test('every event in every phase has the specified state, visible card, open target and wake time', () => {
  for (const [column, phase] of phases.entries()) {
    const id = phase === 'idle' ? null : 'ada';
    const state = Object.freeze({ phase, id, at: began, warmUntil: warmth, now: 20.5 });
    for (const at of [0, 160.25, 160.5, 160.75, 205.25, 205.5, 205.75, 260.25, 260.5, 260.75]) {
      const now = Math.max(at, state.now);
      for (const [type, row] of Object.entries(expectedPhases(now))) {
        for (const target of ['ada', 'bea']) {
          const selects = type === 'enter' || type === 'focus';
          const event = Object.freeze({ type, at, id: selects || type === 'press' ? target : null });
          const nextPhase = row[column];
          const nextId = nextPhase === 'idle' ? null : selects ? target : id;
          const start = nextPhase === phase && nextId === id ? began : now;
          let warmUntil = warmth;
          if (['escape', 'scroll', 'press'].includes(type)) warmUntil = 0;
          if (type === 'blur' && (phase === 'shown' || phase === 'leaving')) warmUntil = now + 300;
          if (type === 'tick' && phase === 'leaving' && nextPhase === 'idle') warmUntil = now + 300;
          const answer = nextIntent(state, event);
          assert.deepEqual(answer, {
            state: { phase: nextPhase, id: nextId, at: start, warmUntil, now },
            show: nextPhase === 'shown' || nextPhase === 'leaving' ? nextId : null,
            open: type === 'press' ? target : null,
            wake: nextPhase === 'waiting' ? start + 150 : nextPhase === 'leaving' ? start + 250 : null,
          }, [phase, type, target, at].join(' '));
          assert.notEqual(answer.state, state);
        }
      }
    }
  }
});

test('an obsolete wake can neither show an abandoned member nor dismiss a rescued card', () => {
  const events = [
    ['enter', 20, 'ada', 'waiting', null, 170],
    ['enter', 169, 'bea', 'waiting', null, 319],
    ['tick', 170, null, 'waiting', null, 319],
    ['tick', 319, null, 'shown', 'bea', null],
    ['leave', 320, null, 'leaving', 'bea', 570],
    ['card', 570.25, null, 'shown', 'bea', null],
    ['tick', 570, null, 'shown', 'bea', null],
  ];
  let state = startIntent();
  for (const [type, at, id, phase, show, wake] of events) {
    const answer = nextIntent(state, { type, at, id });
    assert.deepEqual([answer.state.phase, answer.show, answer.wake], [phase, show, wake]);
    state = answer.state;
  }
  assert.equal(state.at, 570.25);
  assert.equal(state.now, 570.25);
});
