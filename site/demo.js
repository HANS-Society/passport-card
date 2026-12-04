// The fixture page (SPEC.md B4): two lists a member would see, and the card on both once mount.js is built.
// No task changes this file.
import { board, chat, members } from './data/members.js';
import { mountPassports } from './passport/mount.js';

const BASE = 'https://app.joinhans.io';
const byName = new Map(members.map((m) => [m.name, m]));
const status = document.getElementById('status');

function picture(name) {
  const known = byName.get(name);
  const img = document.createElement('img');
  img.className = 'demo-pic';
  img.src = known && known.image ? BASE + known.image : 'art/silhouette.svg';
  img.alt = '';
  img.width = 36;
  img.height = 36;
  img.setAttribute('data-passport', name);
  return img;
}

function handle(name) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'demo-name';
  button.textContent = `@${name}`;
  button.setAttribute('data-passport', name);
  return button;
}

function text(tag, className, words) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = words;
  return el;
}

for (const row of board) {
  const li = document.createElement('li');
  li.className = 'demo-row';
  li.append(text('span', 'demo-rank', String(row.rank)), picture(row.name), handle(row.name),
    text('span', 'demo-total', row.total));
  document.getElementById('board').append(li);
}

for (const line of chat) {
  const li = document.createElement('li');
  li.className = 'demo-msg';
  const body = document.createElement('div');
  body.append(handle(line.name), text('p', 'demo-line', line.text));
  li.append(picture(line.name), body);
  document.getElementById('chat').append(li);
}

function askButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'demo-ask';
  button.textContent = 'Introduce us';
  return button;
}

try {
  mountPassports({
    root: document.getElementById('demo'),
    member: (name) => byName.get(name) ?? null,
    ask: () => askButton(),
    open: ({ name }) => { status.textContent = `Full profile of @${name} opens here`; },
    base: BASE,
  });
} catch (error) {
  if (!String(error && error.message).startsWith('not built yet')) throw error;
  const link = document.createElement('a');
  link.href = 'passport/sample.html';
  link.textContent = 'passport/sample.html';
  status.append('The card is not built yet. Until it is, ', link, ' shows it by hand.');
}
