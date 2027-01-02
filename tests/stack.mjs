import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

// Run inside the game's closure, in an in-memory copy only. Each fixture receives
// the whole stack, then the same state with exactly one switch removed. Observe
// the resulting play state, paint, input, audio graph or measured work.
function audit(){
  const covered=new Set(),failures=[];
  const check=(ids,probe)=>{
    for(const id of ids.split(' ')){
      const run=off=>{
        active=new Set(courseIds);if(off)active.delete(id);
        // Reduced motion intentionally suppresses animated pose and camera cues.
        if(probe===art||id==='idle')active.delete('accessibility-toggles');
        world=expedition();world.seed=119;player=spawn();configure();
        const result=probe(world,player,enabled,id);
        return JSON.stringify(result);
      };
      try{
        const a=run(false),b=run(true);
        if(probe===art&&a!==run(false))failures.push(id+' unstable paint');
        if(a===b)failures.push(id+' unchanged '+String(a).slice(0,70));
        if(!courseSections.has(id)||covered.has(id))failures.push(id+' missing or duplicate');
        covered.add(id);
      }catch(e){failures.push(id+' '+e.message)}
    }
  };
  course=true;game.classList.add('course');canvas.width=540;canvas.height=350;

  const tick=(s,on,key={dir:1},ticks=1)=>{
    for(let i=0;i<ticks;i++)advance(s,key,on);
    return s;
  };
  check('accel-friction',(w,s,on)=>tick(s,on).vx);
  check('asymmetric-gravity',(w,s,on)=>tick({...s,y:80,ground:-1,vy:20},on).vy);
  check('coyote-buffer',(w,s,on)=>tick({...s,y:80,ground:-1,edge:0},on,{dir:1,press:true}).vy);
  check('corner-correction',(w,s,on)=>tick({...s,x:380,y:186,ground:-1,vy:-210},on,{dir:0},3).vy);
  check('momentum-airstrafe',(w,s,on)=>tick({...s,y:80,ground:-1,vx:150},on,{dir:-1}).vx);
  check('ground-snap',(w,s,on)=>tick(spawn([terrain.findIndex(a=>a[0]===5150),5199]),on).ground);
  check('platform-velocity',(w,s,on)=>tick(spawn([liftIndex,2730]),on,{dir:0,press:true}).vy);
  check('one-way',(w,s,on)=>tick(spawn([terrain.findIndex(a=>a[0]===3310),3360]),on,{dir:0,down:true}).ground);
  check('ledge-grab',(w,s,on)=>tick({...s,x:2929,y:164,ground:-1,vy:40},on).hang);
  check('slope-limit',(w,s,on)=>tick(spawn([terrain.findIndex(a=>a[0]===4750),4870]),on,{dir:0}).vx);
  check('retry',(w,s,on)=>tick({...s,y:320,ground:-1,checkpoint:[0,510]},on).x);
  check('practice',(w,s,on)=>tick(s,on,{retry:true,dir:0}).attempts);
  check('pickup-magnet',(w,s,on)=>tick(spawn([0,134]),on,{dir:0},16).loot);
  check('ability-gate',(w,s,on)=>tick(spawn([terrain.findIndex(a=>a[0]===7450),8031]),on).boots);
  check('shortcut',(w,s,on)=>openBridge({...s,bridge:true},on));
  check('dynamic-camera',(w,s,on)=>tick(s,on).look);
  check('hitstop-flash',(w,s,on)=>tick({...s,ground:-1,y:209,vy:400},on).freeze);
  check('feedback',(w,s,on)=>tick({...s,ground:-1,y:70},on,{dir:0,press:true}).cue);
  check('controls remap captions',(w,s,on,id)=>advice({...s,x:id==='captions'?6050:64},on));
  check('readable',()=>{paintCourse();return $('courseNote').classList.contains('large')});
  check('accessibility-toggles',()=>skillState('trauma-shake'));
  check('safe-touch',()=>getComputedStyle(game.querySelector('.controls')).paddingLeft);
  function art(w,s,on,id){
    const position={trail:6140,'sightlines-tutorials':2800,shapes:2800};
    Object.assign(s,{x:position[id]||148,t:375,vx:125,vy:70,foot:5,impact:17,pack:5,dust:3});
    w.pose.stride=6;w.aim={x:205,y:68};w.clock=71;w.wave=18;w.hurt=53;
    w.mobs[0].wind=41;w.mobs[0].lock=135;
    if(id==='threat-edge')w.mobs[0].x=-50;
    w.best[30]=[212,201];
    w.shot={x:245,y:126,life:10};
    animatePose(w,s,on);paintCourse();
    return canvas.toDataURL();
  }
  check('trail sightlines-tutorials value-silhouette outline atmosphere surfaces contacts follow-through squash-stretch trauma-shake shapes debug-overlay',art);
  check('occlusion bevel scatter fill-light transmission highlights decals pbr-imperfections surface-depth baked-ao-hdr texel-density anti-tiling procedural-materials reflections shadow-quality environment-light light-shaping temporal-stability sky-stack stencil-window glass-order',art);
  check('foot-sliding active-ragdolls blend natural-eye-blinks root cloth-bend hair-motion cloth-pins soft-ik aim-chain additive-pose socket-pose loop-order weapon-pass anticipation damage-preview enemy-intent threat-edge diegetic-ui vista 40-second-rule best-ghost',art);
  check('idle',(w,s,on)=>{s.t=75;paintCourse();return canvas.toDataURL()});
  check('clip-error',(w,s,on)=>{s.x=69;animatePose(w,s,on);return w.stats['Toe error px']});
  check('camera-zones camera-bounds group-frame camera-wall camera-clock',(w,s,on,id)=>{
    s.x=id==='camera-bounds'?2380:1110;s.vx=120;w.cam=id==='camera-bounds'?2230:850;
    return courseView(w,s,on,420,13,.3);
  });
  const cart=(w,s,on,id)=>{
    const c=w.cart;
    Object.assign(c,{x:87,v:2,box:141,dx:1,top:259,bottom:271,spin:.1,a:.2,bend:.48,bendV:.2,vy:2,y:271});
    w.clock=1;
    if(id==='physics-playground')w.pull=211;
    if(id==='push-crates')c.box=106;
    if(id==='wheel-probe')c.x=84;
    if(id==='stand-clearance')c.x=197;
    if(id==='seam-contacts')c.x=119;
    if(id==='conveyor')c.box=170;
    if(id==='collider-fit')c.box=156;
    if(id==='body-sleep')Object.assign(c,{dx:0,rest:92,bottom:road(c.box)-7});
    if(id==='buoyancy'||id==='wave-drag')c.x=315;
    if(['break-props','tunnelling','systemic-interactions','fixed-timestep'].includes(id)){c.fire=10;c.bolt=137}
    if(id==='physics-reactivity')shoot(w,s,on);
    workshop(w,s,on,{dir:1});
    return [c.x,c.y,c.v,c.dx,c.top,c.bottom,c.door,c.burning,c.broken,c.fold,c.sleep,c.contact,c.pairs,c.a,c.bendV,c.bend,c.slide,c.l,c.r,c.rope,c.bolt];
  };
  check(extraGroups.Workshop.split(' ').filter(i=>i!=='gear-ratio').join(' ')+' fixed-timestep easing-tweening',cart);
  check('gear-ratio',(w,s,on)=>{w.cart.pivot=.6;paintCourse();return canvas.toDataURL()});
  check('targeting',(w,s,on)=>sight(w,s,on).target);
  check('bullet-magnetism hit-confirmation weak-point interrupt encumbrance',(w,s,on,id)=>{
    w.wave=100;w.packs.ore=8;
    shoot(w,s,on,{x:210,y:id==='bullet-magnetism'?118:126});
    return [w.mobs[0].hp,w.mobs[0].gun,w.flash,w.wave,w.cool];
  });
  check('oneshot-protection downed death-recap rally trailing-hp perfect-dodge near-miss resume-line',(w,s,on,id)=>{
    if(id==='downed'||id==='death-recap')w.hp=10;
    if(id==='death-recap')w.hits=['bolt'];
    if(id==='perfect-dodge'||id==='near-miss')w.dodge=40;
    w.words=90;hurt(w,on,id==='oneshot-protection'?105:26,'bolt');
    if(id==='rally')hit(w,on,w.mobs[0],14);
    if(id==='death-recap')w.down=1;
    w.hurt=0;battle(w,s,on);
    return [w.hp,w.down,w.notice,w.trail,w.slow,w.score,w.words];
  });
  check('posture last-enemy',(w,s,on,id)=>{
    w.mobs[1].hp=0;const e=w.mobs[0];e.guard=2;
    hit(w,on,e,id==='last-enemy'?140:24);return [w.score,e.hp,e.stun];
  });
  check('active-reload',(w,s,on)=>{w.ammo=0;w.reload=48;shoot(w,s,on);return w.ammo});
  check('animation-windows attack-tokens ai-director last-seen',(w,s,on,id)=>{
    const [a,b]=w.mobs;s.x=180;w.swing=30;w.kills=3;a.wait=b.wait=0;
    if(id==='ai-director'){a.wind=1;a.lock=0}
    if(id==='last-seen'){s.x=475;a.last=99;w.clock=1}
    battle(w,s,on);return [a.hp,a.x,b.wind,a.wait];
  });
  check('style momentum',(w,s,on)=>{award(w,on,'run',30);award(w,on,'run',30);return w.score});
  check('loot-pity variable-ratio',(w,s,on,id)=>{
    const drops=[];
    for(let i=0;i<18;i++){dropLoot(w,on);drops.push(w.packs.gems)}
    return drops;
  });
  check('economy-sinks undo bank quick-stack craft-storage',(w,s,on,id)=>{
    const commands={'economy-sinks':'Buy',undo:'Undo',bank:'Bank','quick-stack':'Deposit','craft-storage':'Forge'};
    if(id==='economy-sinks')w.packs.ore=4;
    if(id==='undo')trade(w,on,'Forge');
    trade(w,on,commands[id]);return w.packs;
  });
  check('curiosity world-state',(w,s,on)=>{s.x=16;discover(w,s,on);return [w.marks,w.packs.gems]});
  const pressButton=name=>[...details.querySelectorAll('button')].find(b=>b.textContent===name)?.click();
  check('resume journal dialogue-history map-pins area-progress ping unstuck knowledge dialogue-skip missing-media',(w,s,on,id)=>{
    discover(w,s,on);s.x=2450;discover(w,s,on);s.x=2500;w.lostPortrait=true;
    fieldPage('Scout');
    if(id==='knowledge')for(const rune of ['Moon','Sun','Moon'])pressButton(rune);
    if(id==='map-pins')pressButton('Pin here');
    if(id==='ping')pressButton('Ping nearby');
    if(id==='unstuck')pressButton('Return to safe ground');
    if(id==='dialogue-skip')pressButton('Skip speech');
    return [details.textContent,w.ping,w.pins,player.x,w.words,w.open,details.querySelectorAll('canvas').length];
  });
  check('progressive-disclosure compare pin-recipe hold-confirm plural-lines photo-moment',(w,s,on,id)=>{
    w.packs.gems=1;fieldPage('Pack');
    if(id==='photo-moment')pressButton('Pin this moment');
    if(id==='hold-confirm'){pressButton('Hold to forge');pressButton('Forge · 4 ore')}
    return [details.textContent,w.packs.power,w.photo?.width];
  });
  check('menus',()=>{
    lastTab='Scout';openField();const result=lastTab;panel.close();return result;
  });
  check('companion repath steering utility formation area-cost obstacle-carve agent-size nav-stream seed terrain-shape grid-batch biome-seeds',(w,s,on,id)=>{
    const p=w.party[0];w.hp=id==='utility'?22:100;
    if(id==='steering')w.party[1].x=p.x+7;
    if(id==='area-cost')s.x=212;
    if(['obstacle-carve','repath','agent-size'].includes(id)){
      w.cart.box=22;w.cart.rest=id==='agent-size'?0:90;
      for(const a of w.party){a.x=20;a.route=id==='repath'?1:0}
      s.x=36;
    }
    squad(w,s,on);return [w.party.map(a=>[a.x,a.y]),w.chunks];
  });
  check('audio-pitch audio-occlusion falloff sound-wall sound-path room-tail',(w,s,on)=>mix(on,154,true,false,81));
  check('voices binaural',(w,s,on)=>{
    const pans=[],stop=[];
    ac={currentTime:0,createOscillator:()=>({frequency:{},connect:a=>a,start(){},stop(){}}),
      createBiquadFilter:()=>({frequency:{},connect:a=>a}),createGain:()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect:a=>a}),
      createPanner:()=>{const p={positionX:{},positionZ:{},connect(){}};pans.push(p);return p}};
    w.sound=true;voices=Array.from({length:3},()=>({end:2,node:{stop(){stop.push(1)}}}));
    sound(w,s,on,221,true);return [stop.length,pans[0]?.panningModel];
  });
  check(extraGroups.Network,(w,s,on,id)=>{
    const n=w.net;s.x=id==='desync-tick'||id==='server-authority'?400:87;
    w.open=true;w.clock=120;
    shoot(w,s,on,{x:210,y:135});transmit(w,s,on);w.mobs[0].x+=20;
    const pending=n.pending;
    w.clock=138;s.x+=10;transmit(w,s,on);
    return [n.remote,n.local,n.ack,n.prop,pending,n.first,n.confirmed,n.open,n.batches,n.bytes,n.nearby?.length];
  });
  check('pacing benchmark frame-budget dynamic-resolution',(w,s,on,id)=>{
    w.capture=true;w.prevFrame=30;metrics(w,on,57,performance.now(),.5);
    return Object.keys(w.stats);
  });
  check('lifecycle-audit',(w,s,on)=>{activate();return w.stats['Course mounts']});
  check('gc-allocations object-pooling',(w,s,on)=>{
    burst(w,on,2,2,5);for(let i=0;i<29;i++)updateWorld(w,s,on,{dir:0});
    burst(w,on,2,2,5);return [w.made,w.stats['New burst objects']];
  });
  check('tuning-knobs',(w,s,on)=>{fieldPage('Stats');pressButton('Faster');shoot(w,s,on);return w.cool});
  check('asset-budget unload',(w,s,on)=>{
    layerAssets(w,on,0,420);s.x=4800;layerAssets(w,on,4400,420);return w.stats['Sky texture bytes'];
  });
  check('visibility submissions overdraw',(w,s,on)=>{motes(w,on,0,420);return w.stats});
  check('hud-text',(w,s,on)=>{paintCourse();paintCourse();return w.formats});
  check('anti-aliasing',(w,s,on)=>{frame(last+16);return canvas.width});
  active=new Set(courseIds);world=expedition();player=spawn();configure();
  action('KeyE');
  if(world.dodge!==40)failures.push('dodge unavailable at spawn');
  for(let i=0;i<40;i++)stepCourse();
  if(world.dodge)failures.push('dodge stuck at spawn');
  active=new Set();world=expedition();player=spawn();configure();
  for(const code of ['KeyE','KeyX','KeyF'])action(code);
  stepCourse();
  if(player.t||world.dodge||world.swing||world.shot||world.ammo!==4)
    failures.push('hidden actions started an all-off run');
  active=new Set(['perfect-dodge']);configure();action('KeyE');stepCourse();
  active=new Set();configure();
  for(let i=0;i<40;i++)stepCourse();
  if(world.dodge)failures.push('disabling combat froze an active dodge');
  active=new Set(courseIds);configure();
  world.undo.push({gems:2});
  const before=JSON.stringify(world.packs);
  fieldPage('Pack');pressButton('Undo');
  if(world.result!=='Check supplies.'||world.undo.length!==1||before!==JSON.stringify(world.packs))
    failures.push('rejected undo must preserve state and report failure');
  let switches=0;
  for(let i=0;i<120;i++){
    const prev=world.adapt||1;
    metrics(world,enabled,100+i*16,performance.now()-(prev===1?22:3),1);
    if((world.adapt||1)!==prev)switches++;
  }
  if(!switches||switches>4)failures.push('unstable resolution: '+switches+' changes');
  const w=expedition();
  const stationary={...spawn(),x:150};
  for(let i=0;i<500;i++){
    const edge=courseView(w,stationary,()=>true,415,0,0);
    if(stationary.x-edge<45){failures.push('camera lost runner near pillar');break}
  }
  for(let i=0;i<20000;i++){
    w.clock=i;workshop(w,{x:64+i%500},()=>true,{dir:1});
    if(!w.cart.rope.every(y=>Math.abs(y)<60)){failures.push('bridge unstable at '+i);break}
  }
  return {failures,missing:courseIds.filter(id=>!covered.has(id)),total:covered.size,
    labs:CARDS.filter(c=>!courseSections.has(c.id)).map(c=>c.id)};
}


// Drive the shipped UI on a fixed browser clock. No state injection here.
async function mixed(browser,width){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:width===390,colorScheme:'dark',offline:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    if(window!==window.top)return; // Let Unity render on its own clock.
    let now=0,callbacks=[];
    window.requestAnimationFrame=fn=>callbacks.push(fn);
    window.ticks=n=>{
      while(n>0){
        const k=Math.min(4,n);n-=k;now+=k;
        const run=callbacks;callbacks=[];
        for(const fn of run)fn(now*1000/120+.001);
      }
    };
  });
  await page.goto(new URL('../index.html#genre=Platformer',import.meta.url).href);
  const click=selector=>page.locator(selector).evaluate(b=>b.click());
  const run=n=>page.evaluate(n=>ticks(n),n);
  const effect=id=>click('[data-effect="'+id+'"]');
  const shown=selector=>page.textContent(selector);
  const key=code=>page.keyboard.press(code);
  const selectedCount=()=>page.locator('[data-effect]:not([aria-pressed=false])').count();
  async function checkLabels(){
    if(width!==390)return;
    for(const phone of [320,360,390]){
      await page.setViewportSize({width:phone,height:844});
      const rows=await page.evaluate(()=>{
        const byRow={};
        for(const b of document.querySelectorAll('#game .controls button')){
          if(!b.offsetWidth)continue;
          if(b.scrollWidth>b.clientWidth)throw Error('Clipped button '+b.textContent+' at '+innerWidth);
          (byRow[b.offsetTop]??=[]).push(b.textContent);
        }
        return Object.values(byRow);
      });
      assert.ok(rows.every(row=>row.length>=2),JSON.stringify(rows));
      assert.ok(rows.length<=2);
    }
  }
  await checkLabels();
  assert.equal(await selectedCount(),0);
  // Every effect must be reachable through its public button, with no preset.
  await page.evaluate(()=>{
    for(const b of document.querySelectorAll('[data-effect]'))b.click();
  });
  await run(.001);
  await page.waitForFunction(()=>document.querySelector('#sunpost')?.contentDocument.querySelector('canvas')?.rendered,
    null,{polling:20,timeout:15000});
  await run(.999);
  await page.waitForSelector('#game.unityReady');
  assert.equal(await selectedCount(),213);
  assert.equal(await page.locator('[data-effect]:text-is("Muted")').count(),8);
  assert.equal(await page.locator('[data-effect]:text-is("Reduced")').count(),8);
  assert.equal(await shown('[data-effect=shortcut]'),'Locked');
  assert.equal(await page.locator('[data-effect][aria-pressed=true]').count(),196);
  await checkLabels();
  await page.keyboard.down('ArrowRight');await run(82);await page.keyboard.up('ArrowRight');
  await run(20);
  assert.match(await shown('#courseNote'),/1\/30 coins/);
  const canvas=await page.locator('#level').elementHandle();
  await effect('hit-confirmation');await effect('hit-confirmation');
  await effect('posture');await click('[data-skill=posture]');
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.evaluate(()=>{
    const dataTransfer=new DataTransfer();
    dataTransfer.setData('application/x-unity-concept','weak-point');
    document.querySelector('#game').dispatchEvent(new DragEvent('drop',{dataTransfer}));
  });
  assert.equal(await selectedCount(),213);
  assert.equal(await shown('#bundleCount'),'2');
  assert.ok(await canvas.evaluate(c=>c===document.querySelector('#game.course #level')));
  await key('f');await run(28);await key('e');await run(4);
  await click('#fieldButton');
  const pack=()=>shown('#fieldBody');
  assert.match(await pack(),/Power ×1/);
  const forge=page.getByRole('button',{name:'Hold to forge'});
  await forge.evaluate(el=>el.click());
  assert.match(await pack(),/half a second/);
  assert.match(await pack(),/Power ×1/);
  const hold=width===390?'Enter':'Space';
  await forge.focus();await page.keyboard.down(hold);await page.waitForTimeout(600);await page.keyboard.up(hold);
  assert.match(await pack(),/Power ×2/);
  await page.getByRole('button',{name:'Undo',exact:true}).evaluate(el=>el.click());
  assert.match(await pack(),/Power ×1/);
  await click('[data-tab=Scout]');
  for(const name of ['Moon','Sun','Moon'])await page.getByRole('button',{name,exact:true}).evaluate(el=>el.click());
  assert.match(await pack(),/Cache unlocked/);
  await click('[data-tab=Stats]');
  assert.match(await pack(),/Canvas CPU ms/);
  assert.match(await pack(),/Local peer/);
  assert.match(await pack(),/New burst objects/);
  await click('#field form button');await run(64);
  await click('[data-effect=accel-friction] + .details');
  await click('[data-omit=accel-friction]');await run(160);
  assert.equal(await shown('[data-effect=accel-friction]'),'Excluded');
  assert.equal(await shown('[data-effect=corner-correction]'),'Replay');
  assert.match(await shown('#courseNote'),/Gold ghost/);
  await page.locator('#compareGame').press('Enter');await run(1);
  assert.equal(await shown('[data-effect=accel-friction]'),'On');
  assert.match(await shown('#courseNote'),/1\/30 coins/);
  await click('#fieldButton');await click('[data-tab=Scout]');
  assert.match(await pack(),/Cache unlocked/);
  await click('#field form button');await run(1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.COURSE_SHOTS)await page.screenshot({path:process.env.COURSE_SHOTS+'/mixed'+width+'.png'});
  assert.deepEqual(errors,[]);
  console.log(width,'offline Unity combined course switches, combat, crafting, replay and saved field state');
  await page.close();
}

// The audit compares PNGs byte for byte. On macOS, GPU batching can vary a
// handful of antialiased edge pixels between identical Canvas submissions.
const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN,
  args:process.platform==='darwin'?['--disable-accelerated-2d-canvas']:[]});
try{
  const page=await browser.newPage({viewport:{width:1300,height:820}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const boot=html.replace('  window.onhashchange=route;', '  window.runAudit='+audit.toString()+';window.onhashchange=route;');
  // The pixel comparison needs a deterministic Canvas surface throughout.
  await page.evaluate(()=>{window.DecompressionStream=undefined});
  await page.setContent(boot);
  const result=await page.evaluate(()=>window.runAudit());
  assert.equal(await page.locator('#sunpost').count(),0);
  console.log(result);
  assert.deepEqual(errors,[]);
  assert.deepEqual(result.failures,[]);
  assert.deepEqual(result.missing,[]);
  assert.equal(result.total+result.labs.length,246);
  assert.ok(result.total>=210);
  await page.close();
  await mixed(browser,1440);
  await mixed(browser,390);
}finally{await browser.close()}
