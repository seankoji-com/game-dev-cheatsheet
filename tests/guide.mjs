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
assert.equal(cards.length, 44, 'The complete guide must render offline');
const pictures = new Set();
for (const card of cards) {
  assert.match(card, /<h3>[^<]+<\/h3>/);
  assert.match(card, /class="prompt"><span[^>]*>[^<]+<\/span>[^<]{50,}/);
  pictures.add(card.match(/<path [^>]* d="([^"]+)"/)[1]);
}
assert.equal(pictures.size, cards.length, 'Each concept needs a distinct illustration');
assert.equal(cards.filter(card => card.includes('class="watch"')).length, 9);
console.log('Verified 44 illustrated prompts and nine demo controls in Chrome.');
