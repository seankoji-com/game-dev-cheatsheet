import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const page = new URL('../index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new Script(script);

const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome');
const dom = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom', page.href
], {encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024});
const library = dom.split('<section id="cards"')[1].split('</section>')[0];
const cards = library.match(/<article\b[\s\S]*?<\/article>/g) || [];
assert.equal(cards.length, 56, 'The complete guide must render offline');
const ids = [...dom.split('<script>')[0].matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'Card IDs must not shadow controls');
const pictures = new Set();
const playtests = new Set();
for (const card of cards) {
  playtests.add(card.match(/class="playtest"><strong>[^<]+<\/strong> ([^<]{30,})<\/p>/)[1]);
  assert.match(card, /<h3>[^<]+<\/h3>/);
  assert.match(card, /class="prompt"><span[^>]*>[^<]+<\/span>[^<]{50,}/);
  pictures.add(card.match(/<path [^>]* d="([^"]+)"/)[1]);
}
assert.equal(pictures.size, cards.length, 'Each concept needs a distinct illustration');
assert.equal(playtests.size, cards.length, 'Each concept needs its own playtest');
assert.equal(cards.filter(card => card.includes('class="watch"')).length, 12);
console.log('Verified 56 illustrated prompts, 56 playtests and 12 demo controls in Chrome.');
