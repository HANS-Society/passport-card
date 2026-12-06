import assert from 'node:assert/strict';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { makeStage } from '../../public/fake-dom.mjs';

function page(t) {
  const { document, window, stage } = makeStage({ view: { width: 320, height: 720 } });
  const root = document.body.appendChild(document.createElement('main'));
  const buttons = ['ada', 'mira', 'zed'].map(name => {
    const button = root.appendChild(document.createElement('button'));
    button.setAttribute('data-passport', name);
    return button;
  });
  const opened = [];
  const controller = mountPassports({
    root, member: name => members.find(record => record.name === name) ?? null, open: value => opened.push(value),
  }, { document, window });
  t.after(() => controller.destroy());
  return { stage, buttons, opened, popup: () => document.body.querySelector('.ppc-pop') };
}

test('a 320px page picks the settled side before rounding when switching between keyboard targets', t => {
  const { stage, buttons, popup } = page(t);
  const cases = [
    { top: 276, side: 'below', left: 13, y: 308 },
    { top: 276.25, side: 'over', left: 28, y: 160 },
    { top: 424, side: 'above', left: 13, y: 12 },
  ];
  for (const [index, { top, side, left, y }] of cases.entries()) {
    const button = buttons[index];
    stage.box(button, { top, left: 45, width: 200, height: 20 });
    stage.focus(button);
    const pop = popup();
    assert.equal(pop.getAttribute('data-side'), side);
    assert.equal(pop.style.getPropertyValue('left'), left + 'px');
    assert.equal(pop.style.getPropertyValue('top'), y + 'px');
    assert.equal(button.getAttribute('aria-describedby'), pop.getAttribute('id'));
    assert.equal(stage.timerCount(), 0);
  }
});

test('keyboard focus transferred during a keydown after touch opens a full profile from the visible card', t => {
  const { stage, buttons: [first, next], opened, popup } = page(t);
  first.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') stage.focus(next);
  });
  stage.tap(first);
  assert.equal(stage.writes.length, 0);
  stage.key(first, 'ArrowRight');
  const pop = popup();
  const article = pop.querySelector('.ppc');
  assert.equal(article.getAttribute('data-name'), 'mira');
  assert.equal(next.getAttribute('aria-describedby'), pop.getAttribute('id'));
  assert.equal(stage.key(next, ' ').defaultPrevented, true);
  assert.deepEqual(opened, [{ name: 'ada', card: null }, { name: 'mira', card: article }]);
  assert.equal(pop.hidden, true);
  assert.equal(next.hasAttribute('aria-describedby'), false);
  stage.pointTo(first);
  stage.advance(149);
  assert.equal(pop.hidden, true);
  stage.advance(1);
  assert.equal(pop.querySelector('.ppc').getAttribute('data-name'), 'ada');
});

test('scroll during pointer leave grace clears the warm period and the previous description', t => {
  const { stage, buttons: [first, next], popup } = page(t);
  stage.pointTo(first);
  stage.advance(150);
  const pop = popup();
  stage.pointTo(pop.querySelector('.ppc-full'));
  stage.pointTo(null);
  stage.advance(249);
  assert.equal(pop.hidden, false);
  stage.scroll();
  assert.equal(pop.hidden, true);
  assert.equal(first.hasAttribute('aria-describedby'), false);
  assert.equal(stage.timerCount(), 0);
  stage.pointTo(next);
  stage.advance(149);
  assert.equal(pop.hidden, true);
  stage.advance(1);
  assert.equal(pop.hidden, false);
  assert.equal(next.getAttribute('aria-describedby'), pop.getAttribute('id'));
  assert.equal(pop.querySelector('.ppc').getAttribute('data-name'), 'mira');
  assert.equal(stage.timerCount(), 0);
});
