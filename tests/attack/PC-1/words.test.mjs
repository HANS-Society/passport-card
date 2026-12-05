import assert from 'node:assert/strict';
import test from 'node:test';
import { passportWords } from '../../../site/passport/words.js';

const member = {
  name: '_0_', hansian: '0019', image: null, level: 0, residency: 'visitor', status: 'visitor',
  badges: [], testNetwork: false,
};

test('each status and residency pairing produces the same words at all four levels', () => {
  const states = ['visitor', 'resident', 'citizen', 'founder'];
  const residencies = [['visitor', 'Visitor'], ['temp', 'Temp Resident'], ['permanent', 'Permanent Resident']];
  for (const status of states) {
    for (const [residency, caption] of residencies) {
      const override = { founder: 'Founder', citizen: 'Citizen' }[status];
      for (const level of [0, 1, 2, 3]) {
        const input = { ...member, status, residency, level, testNetwork: level === 2 };
        assert.deepEqual(passportWords(input), {
          handle: '@_0_', hansian: 'Hansian #0019', portraitAlt: 'Hansian #0019', level: 'Level ' + level,
          residency: override ?? caption, residencyIcon: override ? status : residency, badges: [], more: 0,
          full: 'Full profile of @_0_', testNetwork: level === 2 ? 'Test network' : null,
        });
      }
    }
  }
});

test('moving a badge across the two visible slots preserves server order and hidden counts', () => {
  const list = [
    ['pioneer', 0, 'Pioneer'], ['builder', 3, 'Builder III'], ['first-bug', 0, 'First bug'],
    ['society-top-3', 1, 'Society top 3 I'], ['on-a-roll', 2, 'On a roll II'], ['guardian', 3, 'Guardian III'],
    ['top-marks', 2, 'Top marks II'], ['bug-hunter', 1, 'Bug hunter I'], ['first-task', 0, 'First task'],
    ['hub-voice', 1, 'Hub voice I'], ['all-rounder', 0, 'All-rounder'], ['factory-top-3', 2, 'Factory top 3 II'],
  ];
  for (let pivot = 0; pivot < list.length; pivot++) {
    const order = list.slice(pivot).concat(list.slice(0, pivot));
    for (let size = 0; size <= list.length; size++) {
      const badges = order.slice(0, size).map(([id, tier]) => ({ id, tier }));
      const words = passportWords({ ...member, badges });
      const visible = order.slice(0, Math.min(2, size)).map(([id, tier, label]) => ({ id, tier, label }));
      assert.deepEqual(words.badges, visible);
      assert.equal(words.more, Math.max(0, size - 2));
    }
  }
});

test('ignored record fields and image availability do not change the words or share output state', () => {
  const input = { ...member, badges: [{ id: 'first-task', tier: 0 }, { id: 'guardian', tier: 3 }] };
  const decorated = {
    ...input, image: '/hansians/previews/0019-000000abcdef.webp', display: { honor: true },
    badges: input.badges.map(badge => ({ ...badge, label: 'Old label', stats: [10, 20] })),
  };
  const expected = passportWords(input);
  const before = structuredClone(decorated);
  const result = passportWords(decorated);
  assert.deepEqual(result, expected);
  assert.deepEqual(decorated, before);
  decorated.badges[1].tier = 1;
  decorated.badges.reverse();
  assert.deepEqual(result, expected);
  assert.equal(passportWords(decorated).badges[0].label, 'Guardian I');
});
