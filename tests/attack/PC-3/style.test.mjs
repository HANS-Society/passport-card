import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../../../site/passport/card.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const base = new Map();
const blocks = [];
for (const [, text, brace] of css.matchAll(/([^{}]*)([{}])/g)) {
  if (brace === '{') {
    blocks.push(text.trim());
  } else {
    const selector = blocks.pop();
    if (blocks.length || !selector) continue;
    for (const item of selector.split(',').map(s => s.trim())) {
      const declarations = base.get(item) ?? new Map();
      for (const [, name, value] of text.matchAll(/([\w-]+)\s*:\s*([^;]+)(?:;|$)/g)) {
        declarations.set(name, value.trim());
      }
      base.set(item, declarations);
    }
  }
}

function em(value) {
  assert.match(value ?? '', /^(?:\d*\.)?\d+em$/);
  return Number.parseFloat(value);
}

test('D1/D7: card padding leaves the reference square portrait at both ends of the size range', () => {
  const card = base.get('.ppc');
  const portrait = base.get('.ppc-portrait');
  assert.equal(card.get('box-sizing'), 'border-box');
  const edges = card.get('padding').split(/\s+/).map(em);
  const right = edges[1] ?? edges[0];
  const left = edges[3] ?? right;
  assert.equal(portrait.get('width'), '100%');
  assert.match(portrait.get('aspect-ratio'), /^1(?:\s*\/\s*1)?$/);
  for (const size of [14, 16, 32]) {
    assert.equal((em(card.get('width')) - left - right) * size, 15 * size);
    assert.equal(em(card.get('border-radius')) * size, 1.375 * size);
    assert.equal(em(portrait.get('border-radius')) * size, .875 * size);
  }
});

test('D1: badge artwork retains its reference size on both axes at the smallest and largest card sizes', () => {
  const image = base.get('.ppc-badge img');
  for (const size of [14, 32]) {
    for (const axis of ['width', 'height']) assert.equal(em(image.get(axis)) * size, 1.75 * size);
  }
});

test('K7b: the keyboard outline has a drawing style, nonzero stroke and visible colour', () => {
  const outline = base.get('.ppc-full:focus-visible').get('outline');
  assert.match(outline, /\b(?:solid|dashed|dotted|double|groove|ridge|inset|outset|auto)\b/i);
  assert.doesNotMatch(outline, /\b(?:transparent|none|hidden)\b|(?:^|\s)[+-]?0*(?:\.0+)?(?:em|px)\b/i);
  assert.doesNotMatch(outline, /\brgba?\([^)]*[,/]\s*0(?:\.0+)?%?\s*\)/i);
});
