import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { members } from '../../../site/data/members.js';
import { passportMarkup } from '../../../site/passport/words.js';

const base = 'https://app.joinhans.io';
const sample = readFileSync(new URL('../../../site/passport/sample.html', import.meta.url), 'utf8');
const askSlot = '<div class="ppc-ask" data-slot="ask"></div>';
const testNetwork = '<li class="ppc-test">Test network</li>';

test('toggling portrait base, network and ask changes only their specified bytes in every sample card', () => {
  const cards = [...sample.matchAll(/<article class="ppc"[\s\S]*?<\/article>/g)].map(match => match[0]);
  for (const member of members.slice(0, 5)) {
    const reference = cards.find(html => html.includes('data-name="' + member.name + '"'));
    assert.ok(reference, member.name);
    const plain = reference.replace(/<div class="ppc-ask" data-slot="ask">.*?<\/div>/, '')
      .replace(testNetwork, '');
    const factsEnd = plain.indexOf('</ul>', plain.indexOf('<ul class="ppc-facts">'));
    for (const pictureBase of ['', base]) {
      for (const network of [false, true]) {
        for (const ask of [false, true]) {
          let expected = plain.slice(0, factsEnd) + (network ? testNetwork : '') + plain.slice(factsEnd);
          if (member.image) expected = expected.replace(base + member.image, pictureBase + member.image);
          if (ask) expected = expected.replace('</article>', askSlot + '</article>');
          assert.equal(passportMarkup({ ...member, testNetwork: network }, { base: pictureBase, ask }), expected);
        }
      }
    }
  }
});
