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
  + '\n({ CARDS, state, saveBundle, buildBundleText, getUnityContextHeader, frameStats, stampFrame, readStamp })');
const storage = new Map();
const reload = (localStorage = {
  getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)
}) => model.runInNewContext({
  localStorage, document: { getElementById: id => settings[id] }, updateBundle() {}
});
const guide = reload();
// The illustration can name a prop without making it part of the player's game.
const depth = guide.CARDS.find(c => c.id === 'surface-depth');
assert.match(depth.prompt, /parallax occlusion mapping/i);
assert.doesNotMatch(depth.prompt, /brick|mortar|wall/i);
guide.state.bundle.add(depth.id);
const implementation=guide.buildBundleText();
assert.ok(implementation.startsWith(guide.getUnityContextHeader([depth])));
assert.ok(implementation.endsWith(`### 1. ${depth.title} (${depth.category})\n${depth.prompt}\nPlaytest: ${depth.test}`));
assert.match(implementation,/dependencies and conflicts.*budgets.*minimal batches/);
const review=guide.buildBundleText(true);
assert.match(review,/Review only.*Do not modify code.*existing, not applicable or gap.*impact and effort.*staged plan.*acceptance tests/);
assert.ok(!review.includes(depth.prompt) && review.includes(depth.test));
assert.doesNotMatch(review,/Mirror|Input System/);
guide.state.bundle.clear();
assert.equal(guide.buildBundleText(true).match(/^### /gm).length,150);
assert.equal(guide.state.bundle.size,0);
const rewards = guide.CARDS.find(c => c.id === 'variable-ratio');
assert.match(rewards.prompt, /reward/i);
assert.doesNotMatch(rewards.prompt, /health bar|hit.chance/i);
assert.doesNotMatch(guide.CARDS.find(c => c.id === 'ability-gate').prompt, /jump reach/i);
// Copying a prompt alone should preserve the behaviour its playtest checks.
for (const [id, goals] of Object.entries({
  'pbr-imperfections': [/weathering|wear|scratches/i],
  retry: [/skip.*(dialogue|speech|intro)/i],
  resume: [/where|location/i, /next|objective/i],
  pacing: [/steady|consistent|evenly/i, /load/i],
  surfaces: [/airborne|off the ground/i],
  'ability-gate': [/back out|return path|exit route/i]
})) {
  const card = guide.CARDS.find(c => c.id === id);
  for (const goal of goals) assert.match(card.prompt, goal, id);
}
const mountDepth = new Script(script.slice(script.indexOf('function mountDepthDemo('), script.indexOf('function mountCameraDemo('))
  + '\nmountDepthDemo').runInThisContext();
const slider = { value: '0' };
const depthPixels = [];
const canvases = [0,1,2].map(i => ({ getContext: () => ({
  createImageData: (w,h) => ({ data: new Uint8ClampedArray(w*h*4) }),
  putImageData: frame => { depthPixels[i] = frame.data.slice(); }
}) }));
mountDepth({ querySelector: key => key === 'input' ? slider : {}, querySelectorAll: () => canvases });
assert.notDeepEqual(depthPixels[0], depthPixels[1]);
assert.deepEqual(depthPixels[1], depthPixels[2]);
for (const angle of [-65,48,65]) {
  slider.value = String(angle);
  slider.oninput();
  assert.notDeepEqual(depthPixels[1], depthPixels[2]);
}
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
for (const id of ['benchmark', 'quality']) {
  const lesson = guide.CARDS.find(c => c.id === id);
  assert.equal(lesson.demoId, id);
  assert.equal(guide.getUnityContextHeader([lesson]), '[Unity Context: URP | Input System — C#]\n\n');
}
const gaps = [30, ...Array(118).fill(10), 50];
assert.equal(guide.frameStats(gaps).mean, 10.5);
assert.equal(guide.frameStats(gaps).low, 25);
const ranked = Array.from({length:120}, (_, i) => 120-i);
assert.equal(guide.frameStats(ranked).median, 60.5);
assert.equal(guide.frameStats(ranked).p95, 114);
assert.equal(gaps[0], 30, 'Chart order survives tail calculation');
const pixels = new Uint8Array(112 * 8 * 4);
const stampCanvas = {
  fillRect(x, y, width, height) {
    for (let row = y; row < y + height; row++) {
      const offset = 4 * (row * 112 + x);
      pixels.fill(this.fillStyle === '#fff' ? 255 : 0, offset, offset + width * 4);
    }
  }
};
function sample(counter) {
  guide.stampFrame(stampCanvas, counter);
  return guide.readStamp(pixels);
}
for (let id = 0; id < 1024; id++) assert.equal(sample(id), id);
assert.deepEqual([1023, 1024, 1024, 1026].map(sample), [1023, 0, 0, 2]);
guide.stampFrame(stampCanvas, 1027);
assert.equal(sample(1028), 4, 'An overwritten stamp leaves no evidence of the earlier draw');
const visual = guide.CARDS.find(c => c.category === 'Visuals & Camera');
assert.equal(guide.getUnityContextHeader([visual]), '[Unity Context: URP — C#]\n\n');
guide.state.bundle.add(visual.id);
assert.doesNotMatch(guide.buildBundleText(), /unrequested refactors/);
guide.state.bundle.add('input-replay');
guide.state.bundle.add('server-authority');
guide.saveBundle();
const restored = reload();
assert.match(restored.buildBundleText(), /^\[Unity Context: URP \| Input System \| Netcode: Mirror — C#\][\s\S]*unrequested refactors/);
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

// Exercise the same simulation math and motion preference branch as the page.
const labs = new Script(script.slice(script.indexOf('const labs='), script.indexOf('function mountLab('))
  + '\nlabs').runInNewContext();
assert.match(labs.submissions.draw(context,[false,false,false]), /1000 props submitted · 1000 draws · 1,000,000 triangles/);
assert.match(labs.submissions.draw(context,[true,false,false]), /1000 props submitted · 10 draws · 1,000,000 triangles/);
assert.match(labs.submissions.draw(context,[true,true,true]), /400 props submitted · 4 draws · 220,000 triangles/);
assert.match(labs['frame-budget'].draw(context,[false,false,true],11), /512 KB.*within budget/);
assert.match(labs['frame-budget'].draw(context,[false,false,true],12), /collection.*over budget/);
assert.match(labs.blend.draw(context,[true,true],150), /Run 50% · Turn 50%.*aligned/);
assert.match(labs.blend.draw(context,[false,false],150), /Turn 100%.*clipping/);
const stillLabels=[];
const summary={};
const preview={querySelector:selector=>selector==='summary'?summary:{getContext:()=>context}};
context.fillText=text=>stillLabels.push(text);
const attach=new Script(script.slice(script.indexOf('function attachPreview('),script.indexOf('const lessons ='))
  + '\nattachPreview').runInNewContext({paintScene:paint,matchMedia:()=>({matches:true})});
attach(preview,'anticipation');
preview.onpointerenter({pointerType:'mouse'});
summary.onfocus();
assert.deepEqual(stillLabels,['Wind-up']);
// Exercise the real canvas controls offline, without adding a browser dependency.
const studyIds = ['buildup','bevel','scatter','outline','fill-light','transmission','atmosphere','highlights','decals'];
assert.equal(guide.CARDS.find(c => c.category === 'Visuals & Camera').id, 'buildup');
for (const id of [...studyIds, 'pbr-imperfections', 'surface-depth', 'baked-ao-hdr',
  'physics-reactivity', 'dynamic-camera', 'value-silhouette', 'photo-moment']) {
  const card = guide.CARDS.find(c => c.id === id);
  assert.match(card.prompt, /assets.*art direction.*gameplay camera.*render pipeline.*performance budget/i, id);
  assert.doesNotMatch(card.prompt, /brick|lighthouse|mortar/i, id);
  if (studyIds.includes(id)) assert.equal(card.demoId, id);
}
const demoTest = `<main></main><script>
  ${script.slice(script.indexOf('const layers ='), script.indexOf('const DemoManager ='))}
  const stage = document.querySelector('main');
  for (const id of ${JSON.stringify(studyIds)}) {
    mountStudy(id,stage);
    const snapshot = () => stage.querySelector('canvas').toDataURL();
    const initial = snapshot();
    const inputs = stage.querySelectorAll('input');
    if (id === 'buildup') {
      const canvas = stage.querySelector('canvas');
      const box = canvas.getBoundingClientRect();
      // Synthetic pointers lack native capture. Exercise the direction decision directly.
      canvas.setPointerCapture = () => {};
      const touch = {isPrimary:true, button:0, pointerType:'touch', pointerId:1,
        clientX:box.left+box.width/2, clientY:40};
      canvas.onpointerdown(touch);
      canvas.onpointermove({...touch, clientY:65, clientX:touch.clientX+3});
      if (snapshot() !== initial) throw Error('Scrolling moved the divider');
      canvas.onpointercancel(touch);
      canvas.onpointerdown(touch);
      canvas.onpointermove({...touch, clientX:box.left+box.width*.8});
      canvas.onpointerup(touch);
      if (inputs[0].value !== '80') throw Error('Horizontal drag failed');
      stage.querySelector('button').click();
    }
    if (!inputs.length || (id === 'buildup' && inputs.length !== 8)) throw Error(id);
    for (const input of inputs) {
      if (input.type === 'checkbox') input.click();
      else {
        input.value = input.max;
        input.dispatchEvent(new Event('input'));
      }
      if (initial === snapshot()) {
        stage.textContent = id + ' unchanged ' + input.parentElement.textContent;
        throw Error(id);
      }
      stage.querySelector('button').click();
      if (initial !== snapshot()) throw Error(id + ' reset');
    }
  }
  stage.textContent = 'Comparisons passed';
</script>`;
const result = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom',
  'data:text/html;charset=utf-8;base64,' + Buffer.from(demoTest).toString('base64')
], {encoding:'utf8', timeout:30000});
assert.equal(result.match(/<main>([\s\S]*?)<\/main>/)?.[1].slice(0,120), 'Comparisons passed');

const dom = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom', page.href
], {encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024});
const library = dom.split('<section id="cards"')[1].split('</section>')[0];
const cards = library.match(/<article\b[\s\S]*?<\/article>/g) || [];
assert.equal(cards.length, 150, 'The complete guide must render offline');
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
assert.equal(cards.filter(card => card.includes('class="watch"')).length, 27);
for (const card of cards) {
  assert.match(card, /<button data-bundle="[^"]+"[^>]*>[^<]+<\/button>\s*<details>/);
}
console.log('Verified 150 illustrated prompts, 150 playtests and 27 demo controls in Chrome.');
