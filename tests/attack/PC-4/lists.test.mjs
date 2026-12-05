import test from 'node:test';
import assert from 'node:assert/strict';
import { board, chat, members } from '../../../site/data/members.js';
import { mountPassports } from '../../../site/passport/mount.js';
import { passportMarkup } from '../../../site/passport/words.js';
import { makeStage } from '../../public/fake-dom.mjs';

test('both lists reuse one popup, write exact markup, and skip the unknown member at 320px', () => {
  const { document, window, stage } = makeStage({ view: { width: 320, height: 720 } });
  const root = document.createElement('main');
  document.body.appendChild(root);
  const records = new Map(members.map(record => [record.name, record]));
  const base = 'https://app.joinhans.io';
  const controller = mountPassports({
    root, base, member: name => records.get(name), open() {},
    ask: record => record.badges.length ? document.createElement('button') : null,
  }, { document, window });
  const expectedWrites = [];
  let original;
  for (const rows of [board, chat]) {
    const list = document.createElement('ul');
    root.appendChild(list);
    for (const { name } of rows) {
      const trigger = document.createElement('button');
      trigger.setAttribute('data-passport', name);
      list.appendChild(trigger);
      stage.box(trigger, { left: 50, top: 75, width: 170, height: 30 });
      stage.focus(trigger);
      const record = records.get(name);
      const popup = document.body.querySelector('.ppc-pop');
      if (record) {
        original ??= popup;
        assert.equal(popup, original);
        assert.equal(popup.hidden, false, name);
        assert.equal(popup.querySelector('.ppc').getAttribute('data-name'), name);
        assert.equal(trigger.getAttribute('aria-describedby'), popup.getAttribute('id'));
        assert.equal(popup.getAttribute('data-side'), 'below');
        const rect = popup.getBoundingClientRect();
        assert.ok(rect.left >= 12 && rect.left + rect.width <= window.innerWidth - 12);
        expectedWrites.push(passportMarkup(record, { base, ask: record.badges.length > 0 }));
      } else {
        assert.equal(popup.hidden, true);
        assert.equal(trigger.hasAttribute('aria-describedby'), false);
      }
      assert.deepEqual(stage.writes, expectedWrites);
      stage.focus(null);
      assert.equal(trigger.hasAttribute('aria-describedby'), false);
    }
  }
  controller.destroy();
});
