import assert from 'node:assert/strict';
import test from 'node:test';
import { members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { makeStage } from '../../public/fake-dom.mjs';

test('N5d and N5e: the first keyboard navigation after tapping shows the newly focused member', () => {
  const { document, window, stage } = makeStage();
  const root = document.body.appendChild(document.createElement('main'));
  const [first, next] = ['ada', 'mira'].map(name => {
    const button = root.appendChild(document.createElement('button'));
    button.setAttribute('data-passport', name);
    return button;
  });
  // A list can implement arrow-key navigation by moving focus while handling the key.
  first.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') stage.focus(next);
  });
  const member = name => members.find(record => record.name === name) ?? null;
  const handle = mountPassports({ root, member, open() {} }, { document, window });
  try {
    stage.tap(first);
    assert.equal(stage.writes.length, 0, 'the tap itself should never show a card');
    stage.key(first, 'ArrowDown');
    const pop = document.body.querySelector('.ppc-pop');
    assert.ok(pop && !pop.hidden, 'keyboard focus on mira should show her card immediately');
    assert.equal(pop.querySelector('.ppc').getAttribute('data-name'), 'mira');
    assert.equal(next.getAttribute('aria-describedby'), pop.getAttribute('id'));
  } finally {
    handle.destroy();
  }
});
