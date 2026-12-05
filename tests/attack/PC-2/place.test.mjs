import assert from 'node:assert/strict';
import test from 'node:test';
import { placeCard } from '../../../site/passport/place.js';

function place(left, top, vw, vh, width = 10, height = 6) {
  return placeCard({
    trigger: { left, top, width, height },
    card: { width: 20, height: 16 },
    view: { width: vw, height: vh },
    gap: 3,
    margin: 4,
  });
}

test('P4 and P6: the last eighth-pixel at each side is measured before rounding', () => {
  const boundaries = [
    [[33, 20, 70, 56], [33.125, 20, 70, 56], [46, 15, 'right'], [10, 15, 'left']],
    [[27, 20, 46, 56], [26.875, 20, 46, 56], [4, 15, 'left'], [22, 29, 'below']],
    [[18, 27, 46, 56], [18, 27.125, 46, 56], [13, 36, 'below'], [13, 8, 'above']],
    [[18, 23, 46, 44], [18, 22.875, 46, 44], [13, 4, 'above'], [13, 14, 'over']],
  ];
  for (const [exact, past, atEdge, pastEdge] of boundaries) {
    for (const [input, [left, top, side]] of [[exact, atEdge], [past, pastEdge]]) {
      assert.deepEqual(place(...input), { left, top, side }, JSON.stringify(input));
    }
  }
});

test('P3 and P4: both horizontal sides hold the trigger midpoint at either vertical limit', () => {
  for (const [x, left, side] of [[5, 18, 'right'], [65, 42, 'left']]) {
    assert.deepEqual(place(x, 0, 72, 44), { left, top: 4, side });
    assert.deepEqual(place(x, 43, 72, 44), { left, top: 24, side });
  }
});

test('P3 and P4: both vertical sides hold the trigger midpoint at either horizontal limit', () => {
  for (const [y, top, side] of [[20, 29, 'below'], [33, 14, 'above']]) {
    assert.deepEqual(place(0, y, 46, 56, 22), { left: 4, top, side });
    assert.deepEqual(place(25, y, 46, 56, 22), { left: 22, top, side });
  }
});

test('P3 and P5: an empty span resolves to its own margin independently of the other axis', () => {
  assert.deepEqual(place(5, 8, 80, 20), { left: 18, top: 4, side: 'right' });
  assert.deepEqual(place(2, 60, 18, 90, 22), { left: 4, top: 69, side: 'below' });
  assert.deepEqual(place(18, 4, 46, 14), { left: 13, top: 4, side: 'over' });
  assert.deepEqual(place(2, 20, 18, 44, 22), { left: 4, top: 14, side: 'over' });
});

test('P6: positive halves round upward and negative half becomes positive zero on either axis', () => {
  assert.deepEqual(place(18, 22, 47, 45), { left: 14, top: 15, side: 'over' });
  const horizontal = place(-13.5, 13.5, 70, 50);
  assert.equal(horizontal.side, 'right');
  assert.ok(Object.is(horizontal.left, 0));
  assert.equal(horizontal.top, 9);
  const vertical = place(18, -9.5, 46, 50);
  assert.equal(vertical.side, 'below');
  assert.ok(Object.is(vertical.top, 0));
});

test('P1 precedes P2 across records and optional fields', () => {
  const input = { trigger: { left: 2, top: 2, width: -1, height: 6 },
    card: { width: 20, height: 16 }, view: { width: 80, height: 60 } };
  assert.throws(() => placeCard(input), RangeError);
  for (const changes of [{ card: [] }, { view: { width: 80, height: null } }, { gap: Infinity }, { margin: null }]) {
    assert.throws(() => placeCard({ ...input, ...changes }), TypeError);
  }
  const valid = { ...input, trigger: { ...input.trigger, width: 0 } };
  assert.deepEqual(placeCard({ ...valid, margin: undefined, gap: undefined }), placeCard(valid));
});
