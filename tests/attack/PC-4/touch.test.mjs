import assert from 'node:assert/strict';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { makeStage } from '../../public/fake-dom.mjs';

function setup() {
  const { document, window, stage } = makeStage();
  const root = document.body.appendChild(document.createElement('main'));
  const buttons = ['ada', 'mira'].map(name => {
    const button = root.appendChild(document.createElement('button'));
    button.setAttribute('data-passport', name);
    button.appendChild(document.createElement('span'));
    return button;
  });
  const opened = [];
  mountPassports({
    root,
    member: name => members.find(record => record.name === name) ?? null,
    open: ({ name, card }) => opened.push({ name, card, wasVisible: card ? !card.parentElement.hidden : false }),
  }, { document, window });
  return { stage, document, buttons, opened };
}

test('a tap on a previously focused trigger opens its existing card once before hiding it', () => {
  const { document, stage, buttons: [ada], opened } = setup();
  stage.focus(ada);
  const pop = document.body.querySelector('.ppc-pop');
  const card = pop.querySelector('.ppc');
  assert.equal(stage.tap(ada.children[0]).defaultPrevented, true);
  assert.deepEqual(opened, [{ name: 'ada', card, wasVisible: true }]);
  assert.equal(pop.hidden, true);
  assert.equal(ada.hasAttribute('aria-describedby'), false);
  stage.advance(1000);
  assert.equal(stage.writes.length, 1);
  assert.equal(stage.timerCount(), 0);
});

test('a tap on another name cancels pending mouse hover and does not borrow the hovered card', () => {
  const { stage, buttons: [ada, mira], opened } = setup();
  stage.pointTo(ada.children[0]);
  stage.advance(149);
  assert.equal(stage.timerCount(), 1);
  assert.equal(stage.tap(mira.children[0]).defaultPrevented, true);
  stage.advance(1000);
  assert.deepEqual(opened, [{ name: 'mira', card: null, wasVisible: false }]);
  assert.equal(stage.writes.length, 0);
  assert.equal(stage.timerCount(), 0);
});

test('a touch outside the root leaves keyboard focus enabled inside the root', () => {
  const { document, stage, buttons: [ada], opened } = setup();
  const outside = document.body.appendChild(document.createElement('button'));
  assert.equal(stage.tap(outside).defaultPrevented, false);
  stage.focus(ada);
  assert.equal(document.body.querySelector('.ppc').getAttribute('data-name'), 'ada');
  assert.equal(stage.writes.length, 1);
  assert.deepEqual(opened, []);
});
