import test from 'node:test';
import assert from 'node:assert/strict';
import { mountPassports } from '../../site/passport/mount.js';
import { passportMarkup } from '../../site/passport/words.js';
import { members } from '../../site/data/members.js';
import { makeStage } from './fake-dom.mjs';

// SPEC.md section 7, through the stand-in page (tests/public/fake-dom.mjs). The clock starts at 0.
const BASE = 'https://app.joinhans.io';
const byName = new Map(members.map((m) => [m.name, m]));
const bad = { ...members[3], name: 'bad_one', level: 9 }; // a record that fails R3: no card

/** A page with one row per member, plus ghost_7 (no record) and bad_one. Row i sits at top 100 + 48 × i. */
function page({ view, cardSize, ask = true } = {}) {
  const { document, window, stage } = makeStage({ view, cardSize });
  const root = document.createElement('main');
  document.body.appendChild(root);
  const rows = {};
  const names = [...members.map((m) => m.name), 'ghost_7', 'bad_one'];
  names.forEach((name, i) => {
    const row = document.createElement('li');
    const pic = document.createElement('img');
    const label = document.createElement('button');
    pic.setAttribute('data-passport', name);
    label.setAttribute('data-passport', name);
    row.appendChild(pic);
    row.appendChild(label);
    root.appendChild(row);
    stage.box(pic, { left: 100, top: 100 + 48 * i, width: 36, height: 36 });
    stage.box(label, { left: 144, top: 100 + 48 * i, width: 120, height: 36 });
    rows[name] = { pic, label };
  });
  const opened = [];
  const asked = [];
  const options = {
    root,
    member: (name) => (name === 'bad_one' ? bad : byName.get(name) ?? null),
    ask: (member) => {
      if (!ask) return null;
      const button = document.createElement('button');
      button.setAttribute('class', 'demo-ask');
      asked.push({ name: member.name, button });
      return button;
    },
    open: (what) => opened.push(what),
    base: BASE,
  };
  const pop = () => stage.all(document.body, '.ppc-pop')[0] ?? null;
  const shown = () => {
    const card = pop();
    return card && !card.hasAttribute('hidden') ? card.querySelector('.ppc').getAttribute('data-name') : null;
  };
  return { document, window, stage, root, rows, opened, asked, options, env: { document, window }, pop, shown };
}

const markupOf = (name, ask = true) => passportMarkup(byName.get(name), { base: BASE, ask });

test('N3: nothing is added to the page before the first card', () => {
  const p = page();
  const handle = mountPassports(p.options, p.env);
  assert.equal(typeof handle.destroy, 'function');
  assert.equal(p.pop(), null);
  assert.equal(p.stage.writes.length, 0);
});

test('N5a, N6: point, wait, see the card beside its trigger', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(149);
  assert.equal(p.shown(), null, 'no card before 150 ms');
  p.stage.advance(1);
  assert.equal(p.shown(), 'ada');
  const pop = p.pop();
  assert.equal(pop.parentElement, p.document.body);
  assert.deepEqual(p.stage.writes, [markupOf('ada')], 'the only markup written is passportMarkup\'s');
  assert.equal(pop.style.getPropertyValue('left'), '148px');
  assert.equal(pop.style.getPropertyValue('top'), '12px');
  assert.equal(pop.getAttribute('data-side'), 'right');
  assert.match(pop.getAttribute('id'), /^ppc-pop/);
  assert.equal(p.rows.ada.pic.getAttribute('aria-describedby'), pop.getAttribute('id'));
});

test('N3, N10: the page\'s button sits in the card\'s place, out of the tab order', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.focus(p.rows.kenji_m.label);
  assert.equal(p.shown(), 'kenji_m');
  const { button } = p.asked.at(-1);
  assert.equal(button.parentElement, p.pop().querySelector('[data-slot="ask"]'));
  assert.equal(button.getAttribute('tabindex'), '-1');
  assert.equal(p.pop().querySelector('.ppc-full').getAttribute('tabindex'), '-1');
});

test('N3: ask gives null, so the card leaves no place', () => {
  const p = page({ ask: false });
  mountPassports(p.options, p.env);
  p.stage.focus(p.rows.mira.label);
  assert.deepEqual(p.stage.writes, [markupOf('mira', false)]);
  assert.equal(p.pop().querySelector('[data-slot="ask"]'), null);
});

test('N5b, N6: leave, and the card goes after the grace', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.label);
  p.stage.advance(150);
  p.stage.pointTo(null);
  p.stage.advance(249);
  assert.equal(p.shown(), 'ada', 'still there inside the grace');
  p.stage.advance(1);
  assert.equal(p.shown(), null);
  assert.equal(p.pop().hasAttribute('hidden'), true);
  assert.equal(p.rows.ada.label.hasAttribute('aria-describedby'), false);
});

test('N5c: crossing to the card keeps it; leaving the card lets it go', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.zed.pic);
  p.stage.advance(150);
  p.stage.pointTo(p.pop().querySelector('.ppc-name'));
  p.stage.advance(1000);
  assert.equal(p.shown(), 'zed');
  p.stage.pointTo(p.pop().querySelector('.ppc-portrait'));
  p.stage.advance(1000);
  assert.equal(p.shown(), 'zed', 'moving inside the card is not leaving it');
  p.stage.pointTo(null);
  p.stage.advance(250);
  assert.equal(p.shown(), null);
});

test('N5a, N6: along a list the card follows at once, and while warm there is no wait', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(150);
  p.stage.pointTo(p.rows.kenji_m.pic);
  assert.equal(p.shown(), 'kenji_m', 'from one member to the next: no wait');
  assert.equal(p.rows.ada.pic.hasAttribute('aria-describedby'), false);
  assert.equal(p.rows.kenji_m.pic.getAttribute('aria-describedby'), p.pop().getAttribute('id'));
  assert.equal(p.pop().getAttribute('data-side'), 'right');
  p.stage.pointTo(null);
  p.stage.advance(350);
  assert.equal(p.shown(), null);
  p.stage.pointTo(p.rows.mira.pic);
  assert.equal(p.shown(), 'mira', 'warm: 100 ms after it went');
  assert.ok(p.stage.timerCount() <= 1, 'one timer at most');
});

test('N6: the same member from another trigger keeps the card as it is', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(150);
  p.stage.pointTo(p.rows.ada.label);
  assert.equal(p.shown(), 'ada');
  assert.equal(p.stage.writes.length, 1, 'no new markup');
  assert.equal(p.rows.ada.label.getAttribute('aria-describedby'), p.pop().getAttribute('id'));
  assert.equal(p.rows.ada.pic.hasAttribute('aria-describedby'), false);
});

test('N5f, N6: pressing a member or Full profile hands the press to the page', () => {
  const p = page();
  mountPassports(p.options, p.env);
  const cold = p.stage.click(p.rows.mira.label);
  assert.deepEqual(p.opened, [{ name: 'mira', card: null }]);
  assert.equal(cold.defaultPrevented, true);
  p.stage.pointTo(p.rows.ada.label);
  p.stage.advance(150);
  const card = p.pop().querySelector('.ppc');
  p.stage.click(p.rows.ada.label);
  assert.deepEqual(p.opened[1], { name: 'ada', card });
  assert.equal(p.shown(), null, 'the card goes when the profile opens');
  p.stage.pointTo(null);
  p.stage.pointTo(p.rows.otto99.pic);
  p.stage.advance(150);
  const full = p.pop().querySelector('.ppc-full');
  p.stage.pointTo(full);
  const pressed = p.stage.click(full);
  assert.equal(p.opened.length, 3);
  assert.equal(p.opened[2].name, 'otto99');
  assert.equal(p.opened[2].card, p.pop().querySelector('.ppc'));
  assert.equal(pressed.defaultPrevented, true);
});

test('N5d, N5f: the keyboard: focus shows at once, Enter and Space press, blur hides', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.focus(p.rows.a_very_long_name_020.label);
  assert.equal(p.shown(), 'a_very_long_name_020');
  const enter = p.stage.key(p.rows.a_very_long_name_020.label, 'Enter');
  assert.equal(enter.defaultPrevented, true);
  assert.equal(p.opened[0].name, 'a_very_long_name_020');
  assert.notEqual(p.opened[0].card, null);
  p.stage.focus(p.rows.zed.label);
  const space = p.stage.key(p.rows.zed.label, ' ');
  assert.equal(space.defaultPrevented, true);
  assert.equal(p.opened[1].name, 'zed');
  p.stage.focus(p.rows.kenji_m.label);
  assert.equal(p.shown(), 'kenji_m');
  p.stage.focus(null);
  assert.equal(p.shown(), null, 'blur hides at once');
  assert.equal(p.stage.key(p.rows.kenji_m.label, 'a').defaultPrevented, false);
});

test('N5d: focus that moves from the trigger into the card is not a blur', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.focus(p.rows.ada.label);
  const full = p.pop().querySelector('.ppc-full');
  p.stage.focus(full);
  assert.equal(p.shown(), 'ada');
  p.stage.click(full);
  assert.equal(p.opened[0].name, 'ada');
  assert.equal(p.opened[0].card, p.pop().querySelector('.ppc'));
});

test('N5g, N5h: Escape and scrolling put the card away, and it does not come back', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(150);
  p.stage.key(p.document.body, 'Escape');
  p.stage.advance(1000);
  assert.equal(p.shown(), null);
  p.stage.pointTo(p.rows.kenji_m.pic);
  p.stage.advance(150);
  assert.equal(p.shown(), 'kenji_m');
  p.stage.scroll();
  p.stage.advance(1000);
  assert.equal(p.shown(), null);
});

test('N5a, N5e: touch never shows the card; a tap is a press', () => {
  const p = page();
  mountPassports(p.options, p.env);
  const tap = p.stage.tap(p.rows.ada.label);
  p.stage.advance(1000);
  assert.deepEqual(p.opened, [{ name: 'ada', card: null }]);
  assert.equal(tap.defaultPrevented, true);
  p.stage.tap(p.rows.kenji_m.pic);
  p.stage.advance(1000);
  assert.deepEqual(p.opened[1], { name: 'kenji_m', card: null });
  p.stage.pointTo(p.rows.zed.pic, { pointerType: 'touch' });
  p.stage.advance(1000);
  assert.equal(p.shown(), null, 'a finger that rests is not a pointer that rests');
  assert.equal(p.stage.writes.length, 0, 'no card was ever written');
});

test('N9: a name the page holds no member for, or a member that fails the rules, gets no card', () => {
  const p = page();
  mountPassports(p.options, p.env);
  for (const name of ['ghost_7', 'bad_one']) {
    p.stage.pointTo(p.rows[name].pic);
    p.stage.advance(1000);
    p.stage.focus(p.rows[name].label);
    const click = p.stage.click(p.rows[name].label);
    assert.equal(click.defaultPrevented, false, `${name}: the page's own click stays`);
  }
  assert.equal(p.stage.writes.length, 0);
  assert.deepEqual(p.opened, []);
  p.stage.pointTo(p.rows.zed.pic);
  p.stage.advance(150);
  assert.equal(p.shown(), 'zed', 'and nothing broke');
});

test('N8: the lean follows the pointer over the card, and settles when it leaves', () => {
  const p = page();
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(150);
  const card = p.pop().querySelector('.ppc');
  p.stage.pointTo(p.pop().querySelector('.ppc-portrait'));
  p.stage.moveTo(148 + 264 * 0.75, 12 + 400 * 0.25);
  assert.equal(Number(card.style.getPropertyValue('--ppc-tx')), 0.5);
  assert.equal(Number(card.style.getPropertyValue('--ppc-ty')), -0.5);
  p.stage.moveTo(0, 2000);
  assert.equal(Number(card.style.getPropertyValue('--ppc-tx')), -1, 'held to -1');
  assert.equal(Number(card.style.getPropertyValue('--ppc-ty')), 1, 'held to 1');
  p.stage.pointTo(null);
  for (const name of ['--ppc-tx', '--ppc-ty']) {
    assert.notEqual(card.style.getPropertyValue(name), '');
    assert.equal(Number(card.style.getPropertyValue(name)), 0);
  }
});

test('N8: no lean when the page asks for reduced motion', () => {
  const p = page();
  p.stage.reduced = true;
  mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(150);
  const card = p.pop().querySelector('.ppc');
  p.stage.pointTo(p.pop().querySelector('.ppc-portrait'));
  p.stage.moveTo(300, 100);
  p.stage.pointTo(null);
  assert.equal(card.style.getPropertyValue('--ppc-tx'), '');
  assert.equal(card.style.getPropertyValue('--ppc-ty'), '');
});

test('N6: placed by placeCard in a narrow window', () => {
  const p = page({ view: { width: 320, height: 640 }, cardSize: { width: 264, height: 400 } });
  mountPassports(p.options, p.env);
  p.stage.box(p.rows.mira.label, { left: 20, top: 100, width: 200, height: 20 });
  p.stage.focus(p.rows.mira.label);
  assert.equal(p.pop().getAttribute('data-side'), 'below');
  assert.equal(p.pop().style.getPropertyValue('left'), '12px');
  assert.equal(p.pop().style.getPropertyValue('top'), '132px');
});

test('N11: destroy takes away every listener, the timer and the card', () => {
  const p = page();
  const handle = mountPassports(p.options, p.env);
  p.stage.pointTo(p.rows.ada.pic);
  p.stage.advance(150);
  p.stage.pointTo(p.rows.kenji_m.pic);
  p.stage.pointTo(null);
  assert.ok(p.stage.listenerCount() > 0);
  handle.destroy();
  assert.equal(p.stage.listenerCount(), 0);
  assert.equal(p.stage.timerCount(), 0);
  assert.equal(p.pop(), null);
  assert.equal(p.rows.kenji_m.pic.hasAttribute('aria-describedby'), false);
  p.stage.pointTo(p.rows.zed.pic);
  p.stage.advance(1000);
  assert.equal(p.pop(), null, 'nothing after destroy');
  assert.doesNotThrow(() => handle.destroy(), 'a second destroy does nothing');
});

test('N1: wrong options are a TypeError, a refused base a RangeError', () => {
  const p = page();
  const typeErrors = [null, [], { ...p.options, root: null }, { ...p.options, member: 'x' },
    { ...p.options, ask: 5 }, { ...p.options, open: undefined }, { ...p.options, base: 5 }];
  for (const options of typeErrors) assert.throws(() => mountPassports(options, p.env), TypeError);
  assert.throws(() => mountPassports({ ...p.options, base: 'https://app.joinhans.io/' }, p.env), RangeError);
  assert.equal(p.stage.listenerCount(), 0, 'nothing was added on the way');
});
