import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const sheet = readFileSync(new URL('../../../site/passport/card.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, ' ');

// Remove function arguments before splitting a shorthand list. Easing functions can contain both commas and numbers.
function shorthandItems(property) {
  const pattern = new RegExp('(?:^|[;{])\\s*' + property + '\\s*:\\s*([^;{}]+)(?=[;}])', 'gi');
  return [...sheet.matchAll(pattern)].flatMap(([, value]) => {
    let flat = value;
    while (/\([^()]*\)/.test(flat)) flat = flat.replace(/[\w-]*\([^()]*\)/g, 'FUNCTION');
    return flat.split(',').map(item => item.trim().split(/\s+/))
      .filter(words => words.join(' ').toLowerCase() !== 'none');
  });
}

const number = '[+-]?(?:\\d*\\.\\d+|\\d+)(?:e[+-]?\\d+)?';
const countToken = new RegExp('^' + number + '$', 'i');
const timeToken = new RegExp('^(' + number + ')(ms|s)$', 'i');

test('K5c: every explicit count in each animation item is legal, including signed or fractional numbers', () => {
  for (const words of shorthandItems('animation')) {
    const counts = words.filter(word => countToken.test(word) || word.toLowerCase() === 'infinite');
    assert.ok(counts.length <= 1, words.join(' '));
    for (const count of counts) assert.ok(count.toLowerCase() === 'infinite' || Number(count) === 1, words.join(' '));
  }
});

test('K5c: the first time is the duration even when a signed delay appears in the same item', () => {
  for (const words of shorthandItems('animation')) {
    const times = words.map(word => word.match(timeToken)).filter(Boolean);
    assert.ok(times.length >= 1 && times.length <= 2, words.join(' '));
    const [, magnitude, unit] = times[0];
    const duration = Number(magnitude) * (unit.toLowerCase() === 's' ? 1000 : 1);
    const looping = words.some(word => word.toLowerCase() === 'infinite');
    const [min, max] = looping ? [3000, 8000] : [120, 600];
    assert.ok(duration >= min && duration <= max, words.join(' '));
  }
});

test('K5b: each transition item names one explicit property, including items with a custom easing curve', () => {
  const motionProperties = ['opacity', 'transform', 'filter'];
  for (const words of shorthandItems('transition')) {
    const properties = words.filter(word => motionProperties.includes(word.toLowerCase()));
    assert.equal(properties.length, 1, words.join(' '));
    assert.ok(!words.some(word => ['all', 'none'].includes(word.toLowerCase())), words.join(' '));
  }
});

test('K6: every active shorthand has a later reset for each selector, including repeated declarations', () => {
  const stack = [];
  const active = [];
  const resets = new Map();
  for (const match of sheet.matchAll(/([^{}]*)([{}])/g)) {
    const [, body, brace] = match;
    if (brace === '{') {
      stack.push(body.trim());
      continue;
    }
    const selectorList = stack.pop();
    if (selectorList.startsWith('@') || stack.some(context => /^@keyframes\b/i.test(context))) continue;
    const reduced = stack.some(context =>
      /^@media\(prefers-reduced-motion:reduce\)$/i.test(context.replace(/\s/g, '')));
    for (const [, prop, raw] of body.matchAll(/(?:^|;)\s*(animation|transition)\s*:\s*([^;]+)(?=;|$)/gi)) {
      const stopped = raw.trim().toLowerCase() === 'none';
      for (const selector of selectorList.split(/,(?![^()]*\))/)) {
        const key = selector.trim().replace(/\s+/g, ' ').replace(/\s*([>+~])\s*/g, '$1') + ' ' + prop.toLowerCase();
        if (reduced) {
          assert.ok(stopped, key + ' starts motion in reduced mode');
          resets.set(key, match.index);
        } else if (!stopped) active.push([key, match.index]);
      }
    }
  }
  for (const [key, start] of active) assert.ok(resets.get(key) > start, 'missing later reset for ' + key);
});
