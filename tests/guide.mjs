import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const page = new URL('../index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new Script(script);

const settings = {
  ctxPrepend: { checked: true }, ctxPipeline: { value: 'URP' },
  ctxInput: { value: 'Input System' }, ctxNetcode: { value: 'Mirror' }
};
const model = new Script(script.slice(script.indexOf('const CARDS ='), script.indexOf('const DemoManager ='))
  + '\n({ CARDS, state, saveBundle, buildBundleText, getUnityContextHeader })');
const storage = new Map();
const reload = (localStorage = {
  getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)
}) => model.runInNewContext({
  localStorage, document: { getElementById: id => settings[id] }, updateBundle() {}
});
const guide = reload();
const additions = [
  'undo craft-storage quick-stack compare pin-recipe journal dialogue-history suspend hold-confirm ping unstuck practice',
  'active-reload perfect-dodge rally near-miss momentum bank damage-preview enemy-intent posture weak-point downed best-ghost catch-up style',
  'shortcut vista curiosity map-pins area-progress trail ability-gate world-state knowledge',
  'ledge-grab camera-turn last-seen threat-edge music-intensity resume-line companion idle break-props trailing-hp pickup-magnet last-enemy death-recap photo-moment',
].flatMap(group => group.split(' '));
assert.equal(new Set(additions).size, 49);
const paint = new Script(script.slice(script.indexOf('function paintScene('), script.indexOf('function attachPreview('))
  + '\npaintScene').runInNewContext({ DemoManager: { hero() {} } });
const context = new Proxy({
  createLinearGradient: () => ({ addColorStop() {} }),
  fillRect(x, y, width, height) {
    assert.ok([x, y, width, height].every(Number.isFinite), 'Invalid canvas rectangle');
  }
}, { get: (target, key) => target[key] ?? (() => {}) });
for (const id of additions) {
  for (const t of [0, .56, 1]) paint({ getContext: () => context }, id, t);
  const card = guide.CARDS.find(c => c.id === id);
  assert.ok(card?.idea && card.when && card.test && card.keywords, id);
  assert.match(card.prompt, /Unity C#/, id);
}
const mastery = guide.CARDS.filter(c => c.category === 'Risk, reward & mastery');
assert.deepEqual(Array.from(mastery, c => c.id).sort(), additions.slice(12, 26).sort());
assert.equal(guide.getUnityContextHeader(mastery), '[Unity Context: Input System — C#]\n\n');
const visual = guide.CARDS.find(c => c.category === 'Visuals & Camera');
assert.equal(guide.getUnityContextHeader([visual]), '[Unity Context: URP — C#]\n\n');
guide.state.bundle.add(visual.id);
assert.doesNotMatch(guide.buildBundleText(), /unrequested refactors/);
guide.state.bundle.add('input-replay');
guide.state.bundle.add('server-authority');
guide.saveBundle();
const restored = reload();
assert.match(restored.buildBundleText(), /^\[Unity Context: URP \| Input System \| Mirror — C#\][\s\S]*unrequested refactors/);
settings.ctxPrepend.checked = false;
assert.doesNotMatch(restored.buildBundleText(), /Unity Context/);
restored.state.bundle.delete(visual.id);
restored.saveBundle();
assert.equal(reload().state.bundle.size, 2);
restored.state.bundle.clear();
restored.saveBundle();
assert.equal(reload().state.bundle.size, 0);
for (const raw of ['{', '{}', '["obsolete"]'])
  assert.equal(reload({ getItem: () => raw }).state.bundle.size, 0);
const blocked = reload(null);
blocked.state.bundle.add(visual.id);
blocked.saveBundle();
assert.equal(blocked.state.bundle.size, 1);

const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome');
const dom = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom', page.href
], {encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024});
const library = dom.split('<section id="cards"')[1].split('</section>')[0];
const cards = library.match(/<article\b[\s\S]*?<\/article>/g) || [];
assert.equal(cards.length, 112, 'The complete guide must render offline');
const ids = [...dom.split('<script>')[0].matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'Card IDs must not shadow controls');
const situations = new Set();
const playtests = new Set();
for (const card of cards) {
  playtests.add(card.match(/class="playtest"><strong>[^<]+<\/strong> ([^<]{30,})<\/p>/)[1]);
  assert.match(card, /<h3>[^<]+<\/h3>/);
  assert.match(card, /class="prompt"><span[^>]*>[^<]+<\/span>[^<]{50,}/);
  assert.match(card, /<summary>\s*<canvas class="scene"/);
  situations.add(card.match(/<strong>Use this when<\/strong> ([^<]{20,})<\/p>/)[1]);
  const id = card.match(/<article[^>]* id="([^"]+)"/)[1];
  assert.ok(script.includes(`case '${id}':`), `Missing scene for ${id}`);
}
assert.equal(situations.size, cards.length, 'Each concept needs a distinct use case');
assert.equal(playtests.size, cards.length, 'Each concept needs its own playtest');
assert.equal(cards.filter(card => card.includes('class="watch"')).length, 12);
for (const card of cards) {
  assert.match(card, /<button data-bundle="[^"]+"[^>]*>[^<]+<\/button>\s*<details>/);
}
console.log('Verified 112 illustrated prompts, 112 playtests and 12 demo controls in Chrome.');
