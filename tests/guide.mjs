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
  + '\n({ CARDS, state, saveBundle, buildBundleText, getUnityContextHeader, frameStats, stampFrame, readStamp, genrePicks, universal, genreCards, genreParams, setGenres })');
const storage = new Map();
const reload = (localStorage = {
  getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)
}) => model.runInNewContext({
  localStorage, URLSearchParams, document: { getElementById: id => settings[id] }, updateBundle() {}
});
const guide = reload();
const picker = reload();
const catalogue = new Set(picker.CARDS.map(c=>c.id));
const covered = new Set(picker.universal);
const picks = Object.entries(picker.genrePicks);
assert.equal(picks.length, 16);
for(const [name, groups] of picks) {
  const ids = [...groups.join(' ').split(' '), ...picker.universal];
  ids.forEach(id=>covered.add(id));
  picker.setGenres([name]);
  const results = Array.from(picker.genreCards(), c=>c.id);
  assert.equal(results.length, ids.length, name);
  assert.deepEqual(new Set(results), new Set(ids));
  assert.deepEqual(new Set(results.slice(-picker.universal.size)), new Set(picker.universal));
  const first = groups[0].split(' ');
  assert.deepEqual(new Set(results.slice(0,first.length)), new Set(first));
}
assert.deepEqual(covered, catalogue);
picker.setGenres(['Racing','Platformer','Racing','constructor']);
assert.equal(picker.genreParams().toString(), 'genre=Platformer&genre=Racing');
const mixed = picker.genreCards().map(c=>c.id);
assert.equal(mixed.length,new Set(mixed).size);
assert.ok(mixed.includes('coyote-buffer') && mixed.includes('weight-transfer') && mixed.includes('frame-budget'));
assert.match(picker.buildBundleText(true), /Genre: Platformer \+ Racing/);
assert.equal(picker.buildBundleText(true).match(/^### /gm).length,mixed.length);
picker.state.bundle.add('journal');
assert.equal(picker.buildBundleText(true).match(/^### /gm).length,1);
assert.match(picker.buildBundleText(true),/A journal that links clues/);
picker.setGenres(['unknown']);
assert.equal(picker.genreCards(),picker.CARDS);
assert.equal(picker.genreParams().toString(),'');
// The illustration can name a prop without making it part of the player's game.
const depth = guide.CARDS.find(c => c.id === 'surface-depth');
assert.match(depth.prompt, /parallax occlusion mapping/i);
assert.doesNotMatch(depth.prompt, /brick|mortar|wall/i);
for (const id of ['anti-tiling', 'procedural-materials', 'texture-streaming', 'surface-depth', 'asset-budget']) {
  const card = guide.CARDS.find(c => c.id === id);
  assert.match(guide.getUnityContextHeader([card]), /URP/, id);
}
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
assert.equal(guide.buildBundleText(true).match(/^### /gm).length,246);
for (const id of ['reflections','anti-aliasing']) guide.state.bundle.add(id);
for (const assess of [true,false]) {
  assert.doesNotMatch(guide.buildBundleText(assess), /skyline|diagonal rail|stale history/i);
}
guide.state.bundle.clear();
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

// Drawing the pupil must not replace the eyelid outline, even when fully shut.
const blinkTest = `<canvas width="392" height="220"></canvas><script>
  ${paint.toString()}
  const canvas = document.querySelector('canvas');
  paintScene(canvas, 'natural-eye-blinks', .56);
  const ctx = canvas.getContext('2d');
  const lids = [45, 57, 69].map((y, i) =>
    ctx.getImageData(2*(36+62*i), 2*y, 1, 1).data.join(','));
  document.body.textContent = lids.join('|');
</script>`;
const blinkDom = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom',
  'data:text/html;charset=utf-8;base64,' + Buffer.from(blinkTest).toString('base64')
], {encoding:'utf8', timeout:30000});
assert.equal(blinkDom.match(/<body>(.*?)<\/body>/s)?.[1], Array(3).fill('255,206,116,255').join('|'));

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
const studyIds = ['reflections','shadow-quality','anti-aliasing','buildup','bevel','scatter','outline','fill-light','transmission','atmosphere','highlights','decals'];
assert.equal(guide.CARDS.find(c => c.category === 'Visuals & Camera').id, 'buildup');
for (const id of [...studyIds, 'pbr-imperfections', 'anti-tiling', 'procedural-materials', 'surface-depth', 'baked-ao-hdr',
  'physics-reactivity', 'dynamic-camera', 'value-silhouette', 'photo-moment']) {
  const card = guide.CARDS.find(c => c.id === id);
  assert.match(card.prompt, /assets.*art direction.*gameplay camera.*render pipeline.*performance budget/i, id);
  assert.doesNotMatch(card.prompt, /brick|lighthouse|mortar/i, id);
  if (studyIds.includes(id)) assert.equal(card.demoId, id);
}
const demoTest = `<main></main><script>
  ${script.slice(script.indexOf('const layers ='), script.indexOf('const DemoManager ='))}
  const stage = document.querySelector('main');
  window.onerror = message => { stage.textContent = message; };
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
    if (id === 'reflections') {
      const ctx = stage.querySelector('canvas').getContext('2d');
      const brightness = (panel,y) => ctx.getImageData((panel*160+80)*2,y*2,1,1).data[0];
      if (brightness(1,22)<240 || brightness(1,150)<240 || brightness(2,150)<240) throw Error('Light and reflection should align');
      inputs[0].value = 100;
      inputs[0].dispatchEvent(new Event('input'));
      if (brightness(1,182) <= brightness(0,182) || brightness(2,182) !== brightness(0,182)) throw Error('Off-screen reflection');
      stage.querySelector('button').click();
    }
    if (id === 'shadow-quality') {
      const ctx = stage.querySelector('canvas').getContext('2d');
      const floor = bias => {
        inputs[0].value = bias;
        inputs[0].dispatchEvent(new Event('input'));
        return ctx.getImageData(550,290,1,1).data[0];
      };
      if (floor(45) >= floor(100)) throw Error('Shadow should detach at high bias');
      stage.querySelector('button').click();
    }
    if (id === 'anti-aliasing') {
      const ctx = stage.querySelector('canvas').getContext('2d');
      const edge = panel => ctx.getImageData((panel*160+32)*2,40,1,1).data[0];
      if (edge(1) === edge(2)) throw Error('Missing temporal trail');
      inputs[1].click();
      if (edge(1) !== edge(2)) throw Error('Trail remained after disabling history');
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
// Run the actual experiment controls in Chrome without relying on animation timing.
const experiments = guide.CARDS.filter(card => card.demoId?.startsWith('phys-'));
assert.equal(experiments.length, 13);
assert.equal(guide.CARDS.filter(c => c.keywords?.includes('Jolt physics')).length, 47);
const physicsTest = `<main></main>
  <input id="ctxPrepend" type="checkbox" checked>
  <input id="ctxVersion" value="6"><input id="ctxInput" value="New Input System">
  <script>
  const stage = document.querySelector('main');
  window.onerror = message => { stage.textContent = message; };
  const $ = () => document.createElement('p');
  ${script.slice(script.indexOf('function hero(ctx,'),script.indexOf('function mountCoyoteDemo('))}
  const DemoManager = {hero};
  const CARDS = ${JSON.stringify(experiments)};
  const state = {genres:[]};
  ${guide.getUnityContextHeader.toString()}
  let prompt;
  const copy = (_, value) => { prompt = value; };
  ${script.slice(script.indexOf('const physicsLabs='), script.indexOf('function showDemo('))}
  const click = text => [...stage.querySelectorAll('button')].find(b => b.textContent === text).click();
  const setting = (i,value) => {
    const select = stage.querySelectorAll('select')[i];
    select.value = value;
    if (!select.value) throw Error('Missing option ' + value);
    select.onchange();
  };
  function step(count, expected) {
    for(let i=0;i<count;i++) click('Step');
    const text = stage.querySelector('output').textContent;
    if (!text.includes(expected) || /NaN|Infinity/.test(text)) throw Error(expected + ' got ' + text);
    return text;
  }
  function pixel(x,y,expected) {
    const ctx = stage.querySelector('canvas').getContext('2d');
    const rgb = ctx.getImageData(2*x,2*y,1,1).data.slice(0,3).join(',');
    if(rgb!==expected) throw Error('Pixel at '+x+','+y+' expected '+expected+' got '+rgb);
  }
  for(const id of ${JSON.stringify(experiments.map(c=>c.demoId.slice(5)))}) {
    mountPhysics(id,stage);
    if(id === 'fit') {
      setting(0,'Mesh');
      step(0,'follows the recess');
    } else step(120,'Tick 120 ');
    click('Reset');
    step(0,'Tick 0 ');
    if(id === 'bullet') {
      setting(0,40);
      for(let i=1;i<=5;i++) {
        step(1,'In flight');
        pixel(20+i*40,78,'255,206,116');
      }
      step(1,'Miss');
      pixel(260,78,'255,129,118');
      step(18,'Miss');
      pixel(260,78,'255,244,221');
      setting(2,'Sweep');
      step(5,'In flight');
      step(1,'Hit · contact at 227 px');
      step(18,'Hit · contact at 227 px');
      pixel(227,78,'113,241,199');
      pixel(260,78,'21,23,46');
    }
    if(id === 'debug') {
      step(46,'Contact');
      const canvas=stage.querySelector('canvas');
      for(let i=0;i<3;i++) {
        const before=canvas.toDataURL();
        setting(i,'Off');
        step(0,'Tick 46 · Contact');
        if(canvas.toDataURL()===before) throw Error('Overlay did not change '+i);
      }
      step(1,'Tick 47 · Falling or rebounding');
    }
    if(id === 'lift') {
      setting(0,90);
      setting(1,'Keep');
      step(144,'Jump travel 126 px · landed');
      step(36,'Jump travel 126 px · landed');
      pixel(324,96,'255,246,217');
      pixel(324,114,'129,203,255');
      setting(1,'Drop');
      step(180,'Jump travel 0 px · missed');
    }
    if(id === 'boat') {
      step(90,'Still-water draft 60%');
      pixel(10,85,'21,23,46');
      setting(1,105);
      step(90,'Still-water draft 60%');
      pixel(10,85,'38,80,121');
    }
    if(id === 'tower') {
      setting(0,40);
      const stack = ticks => parseFloat(step(ticks,'Stack height').split('Stack height ')[1]);
      const low=stack(90);
      if(low<100 || stack(210)<100) throw Error('Sinking stack '+low);
      pixel(180,145,'21,23,46');
      setting(1,20);
      const high=stack(90);
      if(!(low<high && high<=110)) throw Error('Solver passes '+low+' vs '+high);
    }
    if(id === 'pendulum') {
      setting(0,6);
      setting(1,108);
      step(72,'Crate travel');
      pixel(160,125,'255,206,116');
      const distance = ticks => parseFloat(step(ticks,'Crate travel').split('Crate travel ')[1]);
      const moving=distance(48), stopped=distance(120);
      if(!(moving>0 && moving<stopped && stopped<=213)) throw Error('Crate travel '+moving+' to '+stopped);
      step(0,'speed 0.0 px/s');
      pixel(Math.round(147+stopped)+6,128,'190,104,81');
      setting(0,1);
      step(72,'Crate travel');
      pixel(118,127,'255,206,116');
    }
    if(id === 'stairs') {
      step(24,'Foot gap 6.0');
      setting(1,'On');
      step(24,'Foot gap 0.0');
    }
    if(id === 'play') {
      click('Spawn');click('Link');click('Fire');step(8,'3 balls · 1 link · Miss');
      setting(4,'Sweep');click('Fire');step(8,'Hit');
      click('Copy Unity prompt');
      if(!prompt.includes('Sweep') || !prompt.includes('[[1,2]]')) throw Error(prompt);
      if(!prompt.startsWith('[Unity Context: Unity 6 | New Input System — C#]')) throw Error(prompt);
      document.getElementById('ctxPrepend').checked=false;
      click('Copy Unity prompt');
      if(!prompt.startsWith('Prototype this isolated')) throw Error(prompt);
      click('Reset');step(0,'2 balls · 0 links · Ready');
    }
    stopPhysics();
  }
  stage.textContent='Physics passed';
</script>`;
const physicsResult = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom',
  'data:text/html;charset=utf-8;base64,' + Buffer.from(physicsTest).toString('base64')
], {encoding:'utf8', timeout:30000});
assert.equal(physicsResult.match(/<main>([\s\S]*?)<\/main>/)?.[1].slice(0,160),'Physics passed');

function search(query, filters = '') {
  const output = execFileSync(chrome, [
    '--headless', '--disable-gpu', '--no-first-run', '--dump-dom',
    page.href + '#search=' + encodeURIComponent(query) + filters
  ], {encoding:'utf8', timeout:30000, maxBuffer:4*1024*1024});
  return Array.from(output.matchAll(/<article id="([^"]+)"/g), match => match[1]);
}
for (const [query, expected] of [
  ['Everything looks plastic!', ['pbr-imperfections','environment-light','reflections']],
  ["objects look like they're floating", ['baked-ao-hdr','shadow-quality']],
  ['grass sparkles when moving', ['temporal-stability','anti-aliasing','texture-streaming','pbr-imperfections']],
  ['game freezes the first time I shoot', ['shader-cache','object-pooling','frame-budget']],
  ['input lag', ['coyote-buffer','animation-windows','hit-confirmation']],
  ['the world feels empty', ['decals','audio-occlusion','physics-reactivity']]
]) {
  const found = search(query);
  for (const id of expected) assert.ok(found.includes(id), query + ' should suggest ' + id);
}
assert.deepEqual(search('combat feels unresponsive').sort(), ['animation-windows','hit-confirmation']);
assert.deepEqual(search('grass shimmers','&demos=1'), ['anti-aliasing']);
assert.deepEqual(search('grass shimmers','&category=Performance%20%26%20Rendering&timing=early'), ['texture-streaming']);
assert.ok(search('Cinemachine').includes('dynamic-camera'));
assert.deepEqual(search('nonexistent phrase 97531'), []);
assert.deepEqual(search('coyote-buffer','&genre=Racing'), []);
assert.ok(search('coyote-buffer','&genre=Platformer&demos=1').includes('coyote-buffer'));
assert.ok(search('frame-budget','&genre=Racing').includes('frame-budget'));
assert.ok(search('','&genre=Racing&card=coyote-buffer').includes('coyote-buffer'));

const dom = execFileSync(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--dump-dom', page.href
], {encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024});
const library = dom.split('<section id="cards"')[1].split('</section>')[0];
assert.doesNotMatch(dom.split('<section id="picker"')[1].split('</section>')[0], /checkbox/);
assert.equal(library.match(/class="universal">Universal/g)?.length, picker.universal.size);
const cards = library.match(/<article\b[\s\S]*?<\/article>/g) || [];
assert.equal(cards.length, 246, 'The complete guide must render offline');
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
  assert.ok(script.includes(`case '${id}':`) || script.includes(`lab('${id}',`), `Missing scene for ${id}`);
}
assert.equal(situations.size, cards.length, 'Each concept needs a distinct use case');
assert.equal(playtests.size, cards.length, 'Each concept needs its own playtest');
const demoCount = cards.filter(card => card.includes('class="watch"')).length;
assert.equal(demoCount, 43);
assert.ok(dom.includes(`Explore ${cards.length} concepts and ${demoCount} demos.`));
assert.ok(dom.includes('your selected genres or the whole guide'));
for (const card of cards) {
  assert.match(card, /<button data-bundle="[^"]+"[^>]*>[^<]+<\/button>\s*<details>/);
}
console.log('Verified 246 illustrated prompts, 246 playtests and 43 demo controls in Chrome.');
