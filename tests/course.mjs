import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const url=new URL('../index.html',import.meta.url);
const html=readFileSync(url,'utf8');
const physics=html.slice(html.indexOf('const CARDS ='),html.indexOf('const DemoManager ='))+
  html.slice(html.indexOf('const cards = new Map(CARDS'),html.indexOf('const tuningKey ='))+
  html.slice(html.indexOf('  const extraGroups='),html.indexOf('  let course=false'));
const {spawn,advance,courseIds,terrain,recordTick,comparison,compareTick}=new Script(physics+
  '({spawn,advance,courseIds,terrain,recordTick,comparison,compareTick})').runInNewContext({structuredClone,URLSearchParams});
const stack=new Set(courseIds);
const {genrePicks,universal}=new Script(html.slice(html.indexOf('const genrePicks ='),html.indexOf('function setGenres('))+
  '({genrePicks,universal})').runInNewContext();
const platformer=genrePicks.Platformer.join(' ').split(' ');
assert.deepEqual(platformer.filter(id=>!stack.has(id)),['local-gravity','nav-link']);
assert.deepEqual([...universal].filter(id=>!stack.has(id)).sort(),
  'buildup quality reconnect rendering-paths safe-settings shader-cache web-cache'.split(' '));
const run=(s,n,key={},off='')=>{
  for(let i=0;i<n;i++)advance(s,{dir:0,...key,press:key.press&&i===0},id=>id!==off);
  return s;
};

// Timings in 120 Hz ticks. Both drivers use the same sequence of presses and releases.
// These are full runs starting at the first roof. No warps or state injection.
function route(baseline){
  const hops=baseline?[296,390,702,830,1174,1462,1710,2060,2412,2812,3068,3292,3532,
    4452,4637,4779,4940,5131,5377,5761,6401,6537,6689,6953,7089]:
    [307,402,717,848,1195,1483,1734,2087,2253,2322,2468,2874,3133,3357,3600,
      4520,4707,4854,5016,5212,5460,5847,6520,6573,6939,7447,7578,7714];
  const durations=new Map([[hops[0],2],[2253,62],[2322,1],[6520,43],[6573,49]]);
  const moves=[[0,'ArrowRight',true]];
  for(const t of hops)moves.push([t,'Space',true],[t+(durations.get(t)||95),'Space',false]);
  if(!baseline)moves.push([6386,'ArrowRight',false],[6386,'ArrowLeft',true],
    [6651,'ArrowLeft',false],[6651,'ArrowRight',true]);
  moves.push([baseline?7313:7965,'ArrowRight',false]);
  return moves.sort((a,b)=>a[0]-b[0]);
}
const s=spawn(),tape=[],events=new Set();
let time=0;
const held=new Set();
for(const [until,code,down] of route(false)){
  while(time<until){
    const key={dir:held.has('ArrowRight')?1:-1,jump:held.has('Space'),press:held.has('Space')&&held.has('press')};
    held.delete('press');
    recordTick(tape,s,key,stack);
    events.add(s.event);
    if(++time===2322){
      assert.ok(s.hang>=0);
      assert.ok(s.carry>0);
      const dropped=run(structuredClone(s),1,{down:true});
      assert.equal(dropped.hang,-1);
      assert.ok(dropped.y>s.y);
      for(const without of ['','coyote-buffer','platform-velocity','ledge-grab']){
        const r=comparison(tape,without);
        while(r.index<r.inputs.length)compareTick(r);
        assert.deepEqual(structuredClone(r.ghost),structuredClone(s));
        if(!without)assert.deepEqual(structuredClone(r.alt),structuredClone(s));
        else {
          assert.ok(r.split,without);
          assert.equal(r.alt.hang,-1,without);
        }
      }
    }
  }
  if(down)held.add(code);else held.delete(code);
  if(down&&code==='Space')held.add('press');
}
assert.ok(s.won&&s.bridge&&s.boots&&s.loot);
assert.equal(s.attempts,0);
for(const event of ['Late jump','Caught','Climbed','Double jump','Bridge','Home'])assert.ok(events.has(event),event);
const fall=run({...s,won:false,ground:-1,y:314},1);
assert.ok(fall.bridge&&fall.boots&&fall.attempts===1);
assert.equal(fall.x,fall.checkpoint[1]);
const check=run(spawn([0,510]),121,{dir:1});
assert.equal(check.attempts,1);
assert.equal(check.checkpoint[1],510);
assert.ok(check.x>=510&&check.x<540);
const jump={press:true,jump:true};
assert.ok(run(spawn(),40,jump).y<run(spawn(),40,{press:true}).y);
const landing=()=>({...spawn(),ground:-1,y:204,vy:150});
assert.ok(run(landing(),10,jump).vy<0);
assert.equal(run(landing(),10,jump,'coyote-buffer').vy,0);
const corner=()=>({...spawn(),x:380,y:186,ground:-1,vy:-210});
assert.ok(run(corner(),3).vy<0);
assert.ok(run(corner(),3,{},'corner-correction').vy>=0);
const plank=terrain.findIndex(t=>t[0]===3310);
const below=()=>spawn([plank-1,3360]);
assert.equal(run(below(),110,jump).ground,plank);
assert.notEqual(run(below(),110,jump,'one-way').ground,plank);
assert.notEqual(run(spawn([plank,3360]),1,{down:true}).ground,plank);
const stair=()=>spawn([terrain.findIndex(t=>t[0]===5150),5199]);
assert.ok(run(stair(),1,{dir:1}).ground>=0);
assert.equal(run(stair(),1,{dir:1},'ground-snap').ground,-1);
const loot=()=>spawn([0,134]);
assert.notEqual(run(loot(),15).loot,run(loot(),15,{},'pickup-magnet').loot);
const turn=()=>run(spawn(),30,{dir:1});
assert.ok(run(turn(),8,{dir:-1}).vx>0);
assert.ok(run(turn(),35,{dir:-1}).vx<0);
const airborne=()=>({...spawn(),ground:-1,y:140,vx:150});
assert.ok(run(airborne(),6,{dir:-1}).vx>0);
assert.ok(run(airborne(),6,{dir:-1},'momentum-airstrafe').vx<0);
const high=terrain.findIndex(t=>t[3]==='switch');
assert.notEqual(run(spawn([high-1,7680]),100,jump).ground,high);
const wind=()=>({...airborne(),x:6030});
assert.ok(run(wind(),10,{dir:1}).x-6030>run(airborne(),10,{dir:1}).x-64);
console.log('Verified lift momentum, late jump, climb/drop, replay identity and divergence, checkpoints, obstacles and shortcut.');

const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
async function traverse(touch,baseline){
  const viewport=touch?{width:390,height:844}:{width:1440,height:900};
  const page=await browser.newPage({viewport,hasTouch:touch,colorScheme:'dark',reducedMotion:touch?'reduce':'no-preference',offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(4000);
  // Feed requestAnimationFrame a reproducible clock. The DOM input handlers, game
  // loop, fixed steps and draws are the same as in a real-time browser session.
  await page.addInitScript(()=>{
    if(window!==window.top)return; // Unity keeps its own render clock.
    localStorage.setItem('unity-cheatsheet.bundle.v1','["coyote-buffer"]');
    let now=0,callbacks=[];
    window.requestAnimationFrame=cb=>callbacks.push(cb);
    window.framesFor=ticks=>{
      while(ticks>0){
        const step=Math.min(5,ticks);
        ticks-=step;now+=step;
        const calls=callbacks;callbacks=[];
        for(const cb of calls)cb(now*1000/120+.01);
      }
    };
  });
  const ticks=n=>page.evaluate(n=>framesFor(n),n);
  const click=selector=>page.locator(selector).evaluate(el=>el.click());
  const note=()=>page.textContent('#courseNote');
  const screen=async name=>{
    if(!process.env.COURSE_SHOTS)return;
    await page.locator('#sunpost').evaluate(el=>new Promise(resolve=>{
      const win=el.contentWindow;
      win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>resolve()));
    }));
    await page.screenshot({path:process.env.COURSE_SHOTS+'/'+(baseline?'off-':'')+name+viewport.width+'.png'});
  };
  await page.goto(url.href);
  assert.equal(await page.inputValue('#genreChoice'),'Platformer');
  assert.equal(await page.locator('#game.course').count(),1);
  const bundle=()=>page.evaluate(()=>localStorage.getItem('unity-cheatsheet.bundle.v1'));
  const saved=await bundle();
  assert.equal(saved,'["coyote-buffer"]');
  assert.equal(await page.locator('[data-effect]:not([aria-pressed=false])').count(),0);
  assert.equal(await page.locator('#rack .current').count(),0);
  if(!baseline)await page.evaluate(()=>{
    for(const b of document.querySelectorAll('[data-effect]'))b.click();
  });
  assert.ok(await page.locator('[data-skill=shader-cache]').textContent().then(t=>t.includes('Separate lab')));
  await ticks(.001);
  await page.waitForFunction(()=>document.querySelector('#sunpost')?.contentDocument.querySelector('canvas')?.rendered,
    null,{polling:20,timeout:15000});
  await ticks(.999);
  await page.waitForSelector('#game.unityReady');
  const layout=await page.evaluate(()=>{
    const rack=document.querySelector('#rack'),canvas=document.querySelector('#level');
    const chip=rack.querySelector('.tune').getBoundingClientRect(),box=rack.getBoundingClientRect();
    const stage=document.querySelector('#sunpost').contentDocument.querySelector('canvas');
    return {
      chipFits:rack.scrollHeight===rack.clientHeight&&chip.top>=box.top&&chip.bottom<=box.bottom,
      aligned:canvas.getBoundingClientRect().bottom===box.top&&document.querySelector('#courseNote').getBoundingClientRect().bottom===box.top,
      sameSize:stage.width===canvas.width&&stage.height===canvas.height
    };
  });
  assert.deepEqual(layout,{chipFits:true,aligned:true,sameSize:true});
  await screen('start');
  assert.equal(await page.locator('[data-effect]:not([aria-pressed=false])').count(),baseline?0:stack.size);
  const shortcut=async unlocked=>{
    assert.equal(await page.textContent('[data-effect=shortcut]'),unlocked?'On':'Locked');
    assert.equal(await page.getAttribute('[data-skill=shortcut]','aria-pressed'),unlocked?'true':'mixed');
  };
  if(!baseline)await shortcut(false);
  const retry=async()=>{
    await click('#fieldButton');
    await click('[data-tab=Pack]');
    await page.getByRole('button',{name:'Retry',exact:true}).click();
  };
  if(!touch&&!baseline){
    for(const [held,other] of [['ArrowRight','d'],['d','ArrowRight']]){
      await page.keyboard.down(held);
      await page.keyboard.press(other);
      await ticks(200);
      assert.match(await note(),/2\/30 coins/);
      await page.keyboard.up(held);
      await ticks(100);
      assert.match(await note(),/2\/30 coins/);
      await click('#restart');
    }
  }
  const client=await page.context().newCDPSession(page),points=new Map();
  async function input(key,down){
    if(!touch)return page.keyboard[down?'down':'up'](key);
    if(down){
      const b=await page.locator('[data-key='+key+']').boundingBox();
      points.set(key,{x:b.x+b.width/2,y:b.y+b.height/2,id:key==='Space'?2:1});
    }
    await client.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:[points.get(key)]});
  }
  let t=0;
  const seen=new Set();
  for(const [end,key,down] of route(baseline)){
    if(!baseline&&end===6520){
      // The runner coasts into the boots just after reversing direction.
      await ticks(6391-t);t=6391;await shortcut(false);
      await ticks(1);t++;await shortcut(true);
    }
    await ticks(end-t);t=end;
    const room=(await page.textContent('#sceneName')).split(' · ').at(-1);
    seen.add(room);
    if(end===2315)assert.match(await note(),/75 ms past edge/);
    if(end===2322){
      assert.match(await note(),/climb/);
      await screen('ledge');
    }
    if(end===2468){
      await input('ArrowRight',false);
      await click('[data-effect=coyote-buffer]');
      assert.equal(await page.getAttribute('[data-effect=coyote-buffer]','aria-pressed'),'false');
      assert.equal(await bundle(),saved);
      await click('[data-effect=coyote-buffer] + .details');
      await click('[data-omit=coyote-buffer]');
      assert.equal(await page.textContent('[data-effect=coyote-buffer]'),'Excluded');
      assert.match(await page.textContent('[data-chip=coyote-buffer] span'),/^Excluded/);
      await ticks(1100);
      assert.match(await note(),/Gold ghost.*Late jump.*Missed ledge/);
      await screen('replay');
      await page.locator('#compareGame').press('Enter');
      assert.equal(await page.textContent('[data-effect=coyote-buffer]'),'Off');
      await click('[data-effect=coyote-buffer]');
      await input('ArrowRight',true);
    }
    if(end===(baseline?4940:5016)){
      assert.equal(await page.locator('#sunpost').evaluate(el=>el.contentDocument.querySelector('canvas').frame[4]),2);
      await screen('ravine');
    }
    if(end===6668)assert.match(await note(),/Bridge open/);
    await input(key,down);
  }
  assert.deepEqual([...seen],['Rooftops','Mill','Ravine','Shortcut home']);
  assert.match(await note(),baseline?/Home! · 61 s/:/Home! · 66 s/);
  assert.match(await page.textContent('#fps'),/^\d+ FPS/);
  assert.equal(await bundle(),saved);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await screen('home');
  console.log(touch?'Touch':'Keyboard',baseline?'all off':stack.size+' selected, replay exclusion and boots unlock verified',await note());
  if(!baseline){
    await retry();
    await ticks(1);
    assert.match(await note(),/Home!/);
    await click('[data-skill=shortcut]');
    assert.equal(await bundle(),saved);
    assert.match(await note(),/Home!/);
    await click('[data-skill=shortcut]');
    assert.equal(await page.getAttribute('#game','data-current'),'');
    assert.equal(await page.textContent('#bundleCount'),'2');
    await click('[data-skill=local-gravity]');
    await click('#trySkill');
    assert.equal(await page.getAttribute('#game','data-current'),'local-gravity');
    await click('#resumeCourse');
    assert.match(await note(),/Home!/);
    await click('#restart');
    await shortcut(false);
    await input('ArrowRight',true);
    await ticks(307);
    await input('Space',true);
    await ticks(2);
    await input('Space',false);
    await ticks(178);
    await input('ArrowRight',false);
    assert.match(await note(),/Back at the flag/);
    await retry();
    await ticks(1);
    assert.match(await note(),/Back at the flag/);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}
try {
  await traverse(false,false);
  await traverse(true,false);
  await traverse(false,true);
  await traverse(true,true);
}finally{await browser.close()}
