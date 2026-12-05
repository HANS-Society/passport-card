import assert from 'node:assert/strict';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { makeStage } from '../../public/fake-dom.mjs';

function fixture(t) {
  const { document, window, stage } = makeStage();
  const root = document.body.appendChild(document.createElement('main'));
  const triggers = ['ada', 'mira', 'ada'].map(name => {
    const trigger = root.appendChild(document.createElement('button'));
    trigger.setAttribute('data-passport', name);
    trigger.appendChild(document.createElement('span'));
    return trigger;
  });
  const member = name => members.find(record => record.name === name) ?? null;
  const handle = mountPassports({ root, member, open() {} }, { document, window });
  t.after(() => handle.destroy());
  return { stage, triggers, pop: () => document.body.querySelector('.ppc-pop') };
}

function expectOwner({ triggers, pop }, expected) {
  const card = pop();
  assert.ok(card && !card.hidden);
  const id = card.getAttribute('id');
  assert.ok(id);
  assert.equal(card.querySelector('.ppc').getAttribute('data-name'), expected.getAttribute('data-passport'));
  for (const trigger of triggers) {
    const ids = (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/);
    assert.equal(ids.includes(id), trigger === expected);
  }
}

test('N5 and N7: moving to a new member just before the hover deadline cancels the original opening', t => {
  const ui = fixture(t);
  const [ada, mira] = ui.triggers;
  ui.stage.pointTo(ada.children[0]);
  ui.stage.advance(149);
  ui.stage.pointTo(mira.children[0]);
  ui.stage.advance(1);
  assert.equal(ui.pop(), null);
  assert.equal(ui.stage.timerCount(), 1);
  ui.stage.advance(148);
  assert.equal(ui.stage.writes.length, 0);
  ui.stage.advance(1);
  expectOwner(ui, mira);
  assert.equal(ui.stage.timerCount(), 0);
});

test('N5 and N6: keyboard focus during pointer leave grace replaces the member and cancels the old hide', t => {
  const ui = fixture(t);
  const [ada, mira] = ui.triggers;
  ui.stage.pointTo(ada);
  ui.stage.advance(150);
  expectOwner(ui, ada);
  ui.stage.pointTo(null);
  ui.stage.advance(249);
  ui.stage.focus(mira);
  expectOwner(ui, mira);
  ui.stage.advance(1000);
  assert.equal(ui.stage.writes.length, 2);
  expectOwner(ui, mira);
});

test('N5c and N6: re-entering through the card and a second trigger keeps one card and transfers its owner', t => {
  const ui = fixture(t);
  const [first, , second] = ui.triggers;
  ui.stage.pointTo(first);
  ui.stage.advance(150);
  const article = ui.pop().querySelector('.ppc');
  ui.stage.pointTo(null);
  ui.stage.advance(249);
  ui.stage.pointTo(article.querySelector('.ppc-full'));
  ui.stage.advance(500);
  expectOwner(ui, first);
  ui.stage.pointTo(second.children[0]);
  expectOwner(ui, second);
  assert.equal(ui.pop().querySelector('.ppc'), article);
  assert.equal(ui.stage.writes.length, 1);
  ui.stage.pointTo(null);
  ui.stage.advance(250);
  assert.ok(ui.pop().hidden);
  assert.ok(!second.hasAttribute('aria-describedby'));
});
