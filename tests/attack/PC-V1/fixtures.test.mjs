import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);

// B1 names these files and directories as the unchanged reference for verification.
const files = [
  'reference/passport-card.svg',
  'site/data/members.js',
  'site/demo.js',
  'site/index.html',
  'site/kit/page.css',
  'site/kit/tokens.css',
  'site/passport/sample.html',
];

function pathsIn(dir) {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(entry => {
    const path = dir + '/' + entry.name;
    return entry.isDirectory() ? pathsIn(path) : [path];
  });
}

test('T2: the reference art, demo, sample and public tests match the original competition fixtures', () => {
  const paths = [...files, ...pathsIn('site/art'), ...pathsIn('tests/public')].sort();
  const digest = createHash('sha256');
  for (const path of paths) {
    digest.update(path).update('\0').update(readFileSync(new URL(path, root))).update('\0');
  }
  // Generated from tracked names and bytes at the first competition commit, fa900ac.
  assert.equal(paths.length, 36);
  assert.equal(digest.digest('hex'), 'aa27ffa85ef9a3a233f1b55ff2c2ca2e1255f70b29da7183534e196dee8ddae1');
});
