import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

function sheet(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, ' ');
}

const card = sheet('../../../site/passport/card.css');
const kit = sheet('../../../site/kit/tokens.css');

test('K3a: every nested var reference names an actual kit or card declaration', () => {
  const names = (css, prefix) => [...css.matchAll(/(?:^|[;{])\s*(--[\w-]+)\s*:/g)]
    .map(([, name]) => name).filter(name => name.startsWith(prefix));
  const defined = new Set([...names(kit, '--hv-'), ...names(card, '--ppc-')]);
  for (const [, name] of card.matchAll(/\bvar\(\s*(--[\w-]+)/gi)) {
    assert.ok(defined.has(name), 'undefined CSS custom property ' + name);
  }
});

test('K3d: each optional alpha in a gradient, shadow or paint is one number or percentage', () => {
  for (const [, args] of card.matchAll(/\brgba?\(([^()]*)\)/gi)) {
    const channels = args.split(',').map(arg => arg.trim());
    assert.ok(channels.length === 3 || channels.length === 4, args);
    if (channels.length === 4) {
      assert.match(channels[3], /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%?$/i, args);
    }
  }
});
