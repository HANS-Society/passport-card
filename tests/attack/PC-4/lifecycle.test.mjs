import assert from 'node:assert/strict';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { makeStage } from '../../public/fake-dom.mjs';

function list() {
  const { document, window, stage } = makeStage();
  const root = document.body.appendChild(document.createElement('main'));
  const buttons = members.slice(0, 2).map(({ name }) => {
    const button = root.appendChild(document.createElement('button'));
    button.setAttribute('data-passport', name);
    return button;
  });
  const options = { root, member: name => members.find(m => m.name === name) ?? null, open() {} };
  const mount = overrides => mountPassports({ ...options, ...overrides }, { document, window });
  return { document, stage, buttons, mount, pop: () => document.body.querySelector('.ppc-pop') };
}

test('N6: a profile callback may move focus to another member before the original press finishes', () => {
  const { stage, buttons: [first, second], mount, pop } = list();
  const opened = [];
  const handle = mount({ open: ({ name, card }) => {
    opened.push({ name, card, visible: !pop().hidden });
    stage.focus(second);
  } });
  stage.pointTo(first);
  stage.advance(150);
  const original = pop().querySelector('.ppc');
  assert.equal(stage.click(pop().querySelector('.ppc-full')).defaultPrevented, true);
  assert.deepEqual(opened, [{ name: first.getAttribute('data-passport'), card: original, visible: true }]);
  assert.equal(pop().hidden, false);
  assert.equal(pop().querySelector('.ppc').getAttribute('data-name'), second.getAttribute('data-passport'));
  assert.equal(second.getAttribute('aria-describedby'), pop().getAttribute('id'));
  assert.equal(first.hasAttribute('aria-describedby'), false);
  handle.destroy();
});

test('N7/N11: destroying from the page’s ask callback at the hover deadline leaves no pending work', () => {
  const { stage, buttons: [first, second], mount, pop } = list();
  let asks = 0;
  const handle = mount({ ask: () => {
    asks += 1;
    handle.destroy();
    return null;
  } });
  stage.pointTo(first);
  stage.advance(149);
  assert.equal(stage.timerCount(), 1);
  stage.advance(1);
  assert.equal(asks, 1);
  assert.equal(stage.listenerCount(), 0);
  assert.equal(stage.timerCount(), 0);
  assert.equal(stage.click(second).defaultPrevented, false);
  stage.focus(second);
  stage.advance(1000);
  assert.equal(stage.writes.length, 0);
  assert.equal(pop(), null);
  handle.destroy();
});

test('N5f/N10: a click inside the page’s ask button belongs to the page and keeps the visible profile', () => {
  const { document, stage, buttons: [trigger], mount, pop } = list();
  const action = document.createElement('button');
  const caption = action.appendChild(document.createElement('span'));
  const opened = [];
  const handle = mount({ ask: () => action, open: event => opened.push(event) });
  stage.focus(trigger);
  const wrapper = pop();
  stage.focus(action);
  assert.equal(stage.click(caption).defaultPrevented, false);
  assert.deepEqual(opened, []);
  assert.equal(wrapper.hidden, false);
  assert.equal(trigger.getAttribute('aria-describedby'), wrapper.getAttribute('id'));
  const article = wrapper.querySelector('.ppc');
  assert.equal(stage.click(wrapper.querySelector('.ppc-full')).defaultPrevented, true);
  assert.deepEqual(opened, [{ name: trigger.getAttribute('data-passport'), card: article }]);
  assert.equal(wrapper.hidden, true);
  assert.equal(trigger.hasAttribute('aria-describedby'), false);
  handle.destroy();
});
