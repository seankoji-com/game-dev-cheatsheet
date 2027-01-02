import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
const url=new URL('../index.html',import.meta.url);
const four=['coyote-buffer','asymmetric-gravity','corner-correction','momentum-airstrafe'];
const errors=[];

async function visit(width,preset,observe=false){
  const touch=width===390;
  const page=await browser.newPage({viewport:{width,height:touch?844:900},hasTouch:touch,isMobile:touch,colorScheme:'dark',offline:true});
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>errors.push(e.message));
  // Only the traversal fixture observes private state. Drive the actual event
  // handlers and normal animation loop, with a reproducible 120 Hz clock.
  if(observe){
    const source=readFileSync(url,'utf8').replace('  window.onhashchange=route;', `
      let initial={player,world,canvas};
      window.markRun=()=>{initial={player,world,canvas}};
      window.observeCombat=()=>[world.ammo,world.dodge,world.swing];
      window.observeRun=()=>({
        same:player===initial.player&&world===initial.world&&canvas===initial.canvas,
        x:player.x,y:player.y,vx:player.vx,vy:player.vy,t:player.t,loot:player.loot,
        event:player.event,held:[...keys],clock:world.clock,checkpoint:player.checkpoint
      });
      window.onhashchange=route;`);
    await page.route(url.href,r=>r.fulfill({contentType:'text/html',body:source}));
    await page.addInitScript(()=>{
      if(window!==window.top)return;
      const raf=window.requestAnimationFrame.bind(window);
      let tick=0,draw;
      window.requestAnimationFrame=f=>f.name==='frame'?(draw=f,0):raf(f);
      window.runTicks=n=>{
        while(n>0){
          const delta=Math.min(n,5);
          tick+=delta;n-=delta;
          draw(tick*1000/120+.001);
        }
        return observeRun();
      };
    });
  }
  await page.goto(url.href+(preset?'#genre=Platformer':''));
  const hit=async selector=>{
    const el=page.locator(selector);
    await el.evaluate(b=>b.scrollIntoView({block:'center',inline:'center'}));
    await (touch?el.tap():el.click());
  };
  const browse=async()=>{
    if(touch&&!await page.isVisible('#library'))await hit('#browse');
  };
  const row=async id=>{await browse();await hit('[data-skill="'+id+'"]')};
  const chip=id=>'[data-chip="'+id+'"]';
  const check=async ids=>{
    await page.waitForSelector('#level:focus');
    const state=await page.evaluate(()=>({
      scene:document.querySelector('#game.course #level')?.getAttribute('aria-label'),
      solo:document.querySelectorAll('dialog:modal,#mechanic[open] canvas').length,
      selected:[...document.querySelectorAll('.pick[aria-pressed=true]')].map(b=>b.dataset.skill).sort(),
      chips:[...document.querySelectorAll('.tune.current')].map(b=>b.dataset.chip).sort()
    }));
    assert.match(state.scene,/Platformer course/);
    assert.equal(state.solo,0);
    assert.deepEqual(state.selected,[...ids].sort());
    assert.deepEqual(state.chips,[...ids].sort());
  };
  await page.waitForSelector('#level:focus');
  assert.equal(await page.inputValue('#genreChoice'),'Platformer');
  assert.equal(await page.locator('#coursePanel,#launchCourse,#replayRun,#mix,#withoutSkill').count(),0);
  await browse();
  assert.equal(await page.locator('.pick').count(),246);
  assert.equal(await page.locator('[data-effect]:text-is("Off")[aria-pressed=false]').count(),213);
  assert.equal(await page.locator('#groups > section:first-child').count(),1);
  const ticks=n=>page.evaluate(n=>runTicks(n),n);
  const shot=async name=>{
    if(process.env.COURSE_SHOTS)await page.screenshot({path:process.env.COURSE_SHOTS+'/'+name+width+'.png'});
  };
  const checkActions=async()=>{
    const layout=await page.locator('#mechanic').evaluate(dialog=>{
      const pane=document.querySelector('#library').getBoundingClientRect();
      const sheet=dialog.querySelector('.sheet').getBoundingClientRect();
      const actions=dialog.querySelector('.actions').getBoundingClientRect();
      const visible=[...dialog.querySelectorAll('.actions button')].every(b=>{
        const box=b.getBoundingClientRect();
        return box.top>=pane.top&&box.bottom<=pane.bottom&&box.left>=pane.left&&box.right<=pane.right&&
          document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)===b;
      });
      return {visible,overlap:sheet.bottom>actions.top+.5,pane:pane.height,dialog:dialog.getBoundingClientRect().height};
    });
    assert.ok(layout.visible&&!layout.overlap,JSON.stringify(layout));
  };
  return {page,hit,browse,row,chip,check,ticks,shot,checkActions};
}

async function selection(width,preset){
  const {page,row,hit,chip,check,shot,browse,checkActions}=await visit(width,preset);
  await check([]);
  const pair=four.slice(2);
  for(const order of [pair,[...pair].reverse()]){
    for(const id of order){
      await row(id);
      assert.equal(await page.locator('dialog[open]').count(),0);
    }
    await check(pair);
    for(const id of order)await row(id);
    await check([]);
  }
  for(const id of four)await row(id);
  await check(four);
  await shot(preset?'preset':'stacked');
  for(const id of four){
    await hit(chip(id)+' button:first-child');
    assert.equal(await page.locator('#mechanic[open]:not(:modal)').count(),1);
    assert.equal(await page.locator('#mechanic canvas,#soloLab,#trySkill').count(),0);
    await check(four);
    if(id===four[0]&&!preset)await shot('details');
    await checkActions();
    await hit('#mechanic .actions button:last-child');
  }
  await hit(chip(four[2])+' button:last-child');
  await check(four.filter(id=>id!==four[2]));
  await row(four[2]);
  await check(four);
  await page.reload();
  await check([]);
  assert.equal(await page.locator('.tune span:text-matches("^Off")').count(),4);
  for(const id of four)await row(id);
  await check(four);
  await browse();
  await row('local-gravity');
  await hit('#trySkill');
  assert.equal(await page.locator('#game.embedded').count(),1);
  assert.equal(await page.locator('[data-effect]:text-is("Paused")[aria-pressed=mixed]').count(),4);
  assert.equal(await page.locator('[data-effect][aria-pressed=true]').count(),0);
  assert.equal(await page.locator('.tune span:text-matches("^Paused")').count(),4);
  await hit('#resumeCourse');
  await check(four);
  await page.close();
  console.log(width,preset?'Platformer':'default','both orders, chips, reload and separate lab passed');
}

// Two jumps starting on the first roof. Queue the second 8 ticks early, then
// reverse on takeoff and graze the left corner with the same input sequence.
async function traversal(width){
  const {page,row,hit,chip,check,ticks,shot}=await visit(width,false,true);
  for(const id of four)await row(id);
  await check(four);
  await ticks(.001);
  await page.waitForFunction(()=>document.querySelector('#sunpost')?.contentDocument.querySelector('canvas')?.rendered,
    null,{timeout:15000});
  const run=async()=>{
    await page.keyboard.down('ArrowRight');
    await ticks(144);
    await page.keyboard.down('Space');await ticks(60);await page.keyboard.up('Space');
    await ticks(30);await page.keyboard.down('Space');await ticks(8);
    await page.keyboard.up('ArrowRight');await page.keyboard.down('ArrowLeft');
    const launch=await ticks(1);
    const contact=await ticks(10);
    await ticks(1);await page.keyboard.up('Space');
    const release=await ticks(5);
    await page.keyboard.up('ArrowLeft');
    return {launch,contact,release};
  };
  const full=await run();
  assert.equal(full.launch.event,'Buffered jump');
  assert.equal(full.contact.event,'Corner');
  assert.equal(full.contact.vx,139);
  assert.ok(full.contact.vy<0);
  assert.match(await page.textContent('#courseNote'),/Cleared the corner/);
  const pose=await page.locator('#game.unityReady #sunpost').evaluate(async el=>{
    const win=el.contentWindow;
    await new Promise(resolve=>win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>resolve())));
    const {frame}=el.contentDocument.querySelector('canvas');
    return [frame[8],frame[9],frame[14],frame[15]];
  });
  assert.deepEqual(pose,[full.release.x,full.release.y,full.release.vy,-1].map(Math.fround));
  console.log(width,'offline Unity jump pose',pose);
  await shot('jump');
  for(const id of four){
    await hit('#restart');
    await row(id);
    const result=await run();
    if(id===four[0])assert.equal(result.launch.vy,0);
    if(id===four[1])assert.notEqual(result.launch.y,full.launch.y);
    if(id===four[2])assert.equal(result.contact.vy,0);
    if(id===four[3])assert.equal(result.contact.vx,-150);
    console.log(width,id,'off',result.launch.event,result.contact.x,result.contact.vx,result.contact.vy);
    await row(id);
  }
  await hit(chip('corner-correction')+' button:first-child');
  const limit=page.locator('#mechanic input');
  await limit.press('Home');
  await hit('#mechanic .actions button:last-child');
  await hit('#restart');
  assert.equal((await run()).contact.vy,0,'a zero nudge must block the same graze');
  await hit(chip('corner-correction')+' button:first-child');
  for(let i=0;i<6;i++)await limit.press('ArrowRight');
  await hit('#mechanic .actions button:last-child');
  await hit('#restart');
  assert.equal((await run()).contact.event,'Corner');
  await hit('#restart');
  await page.evaluate(()=>markRun());
  await page.keyboard.down('ArrowRight');
  await ticks(306);
  await page.keyboard.down('Space');await ticks(2);await page.keyboard.up('Space');
  const checkpoint=await ticks(77);
  assert.deepEqual(checkpoint.checkpoint,[0,510]);
  await row('pickup-magnet');
  await row('pickup-magnet');
  assert.deepEqual(await ticks(0),checkpoint);
  await page.keyboard.up('ArrowRight');
  await hit('#pauseGame');
  await row('outline');
  await ticks(20);
  assert.equal((await ticks(0)).t,checkpoint.t,'editing a paused stack must keep it paused');
  await row('outline');
  await hit('#pauseGame');
  await hit('#restart');
  await page.evaluate(()=>markRun());
  await page.keyboard.down('ArrowRight');
  await ticks(80);
  await page.keyboard.down('Space');
  const before=await ticks(6);
  assert.ok(before.loot&&before.vy<0);
  for(const id of ['hit-confirmation','natural-eye-blinks','physics-playground','client-prediction','craft-storage']){
    await row(id);
    assert.deepEqual(await ticks(0),before,id);
  }
  await hit(chip('corner-correction')+' button:first-child');
  assert.deepEqual(await ticks(0),before);
  await hit('#mechanic .actions button:last-child');
  await hit(chip('client-prediction')+' button:last-child');
  assert.deepEqual(await ticks(0),before);
  const after=await ticks(8);
  assert.ok(after.same&&after.x>before.x&&after.y<before.y&&after.loot===before.loot);
  await page.keyboard.up('ArrowRight');await page.keyboard.up('Space');
  await check([...four,'hit-confirmation','natural-eye-blinks','physics-playground','craft-storage']);
  await shot('continuity');
  await page.close();
  console.log(width,'combined jump',full,'mixed stack retained held keys and coins');
}

async function focusAndGenres(width){
  const {page,row,hit,chip,ticks,shot,browse,checkActions}=await visit(width,false,true);
  const focus=()=>page.waitForSelector('#level:focus');
  const choose=async genre=>{
    await hit('#settings');
    if(genre==='Racing')await shot('settings');
    await page.selectOption('#genreChoice',genre);
    await page.waitForURL('**#genre='+genre);
    await hit('#config .row button');
    await focus();
  };
  await shot('fresh');
  await row('corner-correction');
  await focus();
  await page.keyboard.down('ArrowRight');
  const running=await ticks(25);
  assert.equal(running.vx,150);
  await hit('#settings');
  await page.locator('#answer').fill('Space=2D');
  await page.keyboard.press('Space');
  assert.equal(await page.inputValue('#answer'),'Space=2D ');
  assert.equal((await ticks(12)).t,running.t);
  await page.keyboard.press('Escape');await focus();
  assert.deepEqual((await ticks(0)).held,[]);
  await page.keyboard.up('ArrowRight');
  await hit(chip('corner-correction')+' button:first-child');
  await focus();
  await checkActions();
  const range=page.locator('#mechanic input');
  const box=await range.boundingBox();
  await (width===390?range.tap({position:{x:box.width/2,y:box.height/2}}):range.click());
  await focus();
  await page.locator('#mechanic summary').click();await focus();
  await checkActions();
  await page.locator('#mechanic details button').scrollIntoViewIfNeeded();
  await checkActions();
  await shot('expanded');
  const top=()=>page.evaluate(()=>document.querySelector('#library').scrollTop);
  const scroll=await top();
  await page.keyboard.down('Space');
  assert.ok((await ticks(4)).vy<0);
  await page.keyboard.up('Space');
  assert.equal(await top(),scroll);
  await hit('#mechanic .actions button:last-child');await focus();
  const before=await ticks(0);
  await choose('Racing');
  assert.ok(await page.locator('.pick').count()<246);
  assert.equal(await page.locator('[data-skill=controls]').count(),1);
  assert.equal(await page.locator('[data-effect][aria-pressed=true]').count(),0);
  assert.equal(await page.locator('.tune.current').count(),1);
  assert.deepEqual(await ticks(0),before);
  await choose('Platformer');
  assert.equal(await page.locator('[data-effect][aria-pressed=true]').count(),1);
  await browse();await hit('[data-effect=corner-correction]');await focus();
  assert.equal(await page.locator('.tune.current').count(),0);
  assert.equal(await page.textContent('#bundleCount'),'1');
  await hit('#restart');await focus();
  await page.keyboard.down('d');
  assert.equal((await ticks(10)).t,0);
  await page.keyboard.up('d');
  await row('remap');await focus();
  await page.keyboard.down('d');
  assert.equal((await ticks(10)).vx,150);
  await page.keyboard.up('d');
  await row('targeting');
  await focus();
  await page.keyboard.down('ArrowDown');
  await page.keyboard.down('ArrowLeft');
  const left=await ticks(1);
  assert.equal(left.vx,-150);
  assert.deepEqual(left.held,['ArrowDown','ArrowLeft']);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('ArrowDown');
  // Browser shortcuts must reach the browser without triggering course actions.
  await page.evaluate(()=>{
    const before=observeCombat().join();
    for(const modifier of ['ctrlKey','metaKey','altKey']){
      for(const code of ['KeyI','KeyF','KeyE','KeyX']){
        const event=new KeyboardEvent('keydown',{code,[modifier]:true,bubbles:true,cancelable:true});
        if(!document.activeElement.dispatchEvent(event)||document.querySelector('#field').open||
          observeCombat().join()!==before)throw Error(modifier+' '+code);
      }
    }
  });
  await page.keyboard.press('f');
  await page.keyboard.press('e');
  await page.keyboard.press('x');
  assert.deepEqual(await page.evaluate(()=>observeCombat()),[3,40,30]);
  await ticks(1);
  await page.keyboard.press('i');
  await page.waitForSelector('#field[open]');
  await page.keyboard.press('Escape');await focus();
  await hit('#adeChoice');
  await page.keyboard.press('Escape');await focus();
  await hit('#pauseGame');await focus();
  assert.equal(await page.locator('[data-effect]:text-is("Paused")').count(),2);
  await hit('#pauseGame');await focus();
  await page.locator('#compareGame').hover();
  await page.mouse.down();
  assert.equal(await page.locator('[data-effect]:text-is("Base")').count(),2);
  await page.mouse.up();
  assert.equal(await page.locator('[data-effect][aria-pressed=true]').count(),2);
  await row('local-gravity');
  await page.keyboard.press('Escape');await focus();
  await row('shortcut');
  assert.equal(await page.textContent('[data-effect=shortcut]'),'Locked');
  await row('ability-gate');
  assert.equal(await page.textContent('[data-effect=shortcut]'),'Locked');
  assert.equal(await page.getAttribute('[data-skill=shortcut]','aria-pressed'),'mixed');
  assert.match(await page.textContent(chip('shortcut')+' span'),/^Locked/);
  await choose('All');
  assert.equal(await page.locator('.pick').count(),246);
  await page.goto(url.href+'#genre=Racing');
  await page.reload();
  assert.equal(await page.inputValue('#genreChoice'),'Racing');
  assert.equal(await page.locator('[data-effect]:not([aria-pressed=false])').count(),0);
  assert.equal(await page.locator('.tune.current').count(),0);
  await page.keyboard.down('ArrowRight');await ticks(12);await page.keyboard.up('ArrowRight');
  assert.equal((await ticks(1)).vx,0);
  await page.close();
  console.log(width,'default off, settings, state labels, focus and input passed');
}

async function categories(width){
  const {page,row,hit,shot,ticks,check}=await visit(width,false,true);
  const header=name=>'.groupTitle[title="'+name+'"]';
  const toggle=name=>hit(header(name)+' + .groupToggle');
  const expect=async(name,count,action)=>{
    assert.equal(await page.textContent(header(name)+' span'),count,name);
    assert.equal(await page.textContent(header(name)+' + .groupToggle'),action,name);
    assert.ok(await page.isVisible('#level:focus'));
  };
  await expect('Movement','0/10 active','All on');
  assert.equal(await page.textContent(header('Separate labs')+' span'),'33 labs');
  assert.equal(await page.locator(header('Separate labs')+' + button').count(),0);
  await row('outline');
  await row('corner-correction');
  await expect('Movement','1/10 active','All on');
  await page.keyboard.down('ArrowRight');
  const run=await ticks(80);
  assert.ok(run.loot&&run.same);
  await toggle('Movement');
  await expect('Movement','10/10 active','All off');
  assert.equal(await page.textContent('#bundleCount'),'11');
  await hit('[data-effect=corner-correction]');
  await expect('Movement','9/10 active','All on');
  await toggle('Movement');
  await toggle('Movement');
  await check(['outline']);
  assert.deepEqual(await ticks(0),run);
  await page.keyboard.up('ArrowRight');
  await toggle('Traversal');
  await expect('Traversal','6/7 active','All off');
  assert.equal(await page.textContent('[data-effect=shortcut]'),'Locked');
  await toggle('Traversal');
  await toggle('Feedback');
  await expect('Feedback','10/14 active','All off');
  await toggle('Feedback');
  await toggle('Audio');
  await expect('Audio','0/8 active','All off');
  assert.equal(await page.locator('[data-effect]:text-is("Muted")').count(),8);
  await toggle('Audio');
  await check(['outline']);
  await page.goto(url.href+'#genre=All&search=corner-correction');
  const movement='Movement & Physics';
  await expect(movement,'0/1 active','All on');
  await toggle(movement);
  await expect(movement,'1/1 active','All off');
  if(width===390)await page.setViewportSize({width:320,height:640});
  await page.goto(url.href+'#genre=All');
  await expect(movement,'1/42 active','All on');
  await toggle(movement);
  await expect(movement,'42/42 active','All off');
  assert.equal(await page.textContent('#bundleCount'),'43');
  await hit(header('Visuals & Camera'));
  await page.waitForFunction(()=>{
    const first=document.querySelector('#groups section:nth-child(2) .pick');
    return Math.abs(first.getBoundingClientRect().top-document.querySelector('#stack').getBoundingClientRect().bottom)<2;
  });
  await expect('Visuals & Camera','1/34 active','All on');
  await shot('categories');
  await toggle(movement);
  await check(['outline']);
  await page.close();
  console.log(width,'category counts, bulk actions, suppression, filters and run continuity passed');
}

async function catalogue(width){
  const {page,row,check}=await visit(width,false);
  const ids=await page.locator('.courseRow .pick').evaluateAll(bs=>bs.map(b=>b.dataset.skill));
  assert.equal(ids.length,213);
  for(const id of ids){
    await row(id);
    assert.notEqual(await page.locator('[data-skill="'+id+'"]').getAttribute('aria-pressed'),'false',id);
  }
  const statuses=await page.evaluate(()=>{
    const counts={};
    for(const toggle of document.querySelectorAll('[data-effect]')){
      const id=toggle.dataset.effect,row=toggle.previousElementSibling;
      const chip=document.querySelector('[data-chip="'+id+'"]');
      const status=toggle.textContent;
      const pressed=status==='On'?'true':'mixed';
      if(!chip||chip.classList.contains('current')!==(status==='On')||
         !chip.querySelector('span').textContent.startsWith(status)||
         toggle.getAttribute('aria-pressed')!==pressed||row.getAttribute('aria-pressed')!==pressed)throw Error(id);
      counts[status]=(counts[status]||0)+1;
    }
    return counts;
  });
  assert.deepEqual(statuses,{On:196,Locked:1,Muted:8,Reduced:8});
  assert.equal(await page.locator('dialog[open]').count(),0);
  assert.equal(await page.textContent('#bundleCount'),'213');
  await page.reload();
  await check([]);
  assert.equal(await page.locator('.tune span:text-matches("^Off")').count(),213);
  assert.equal(await page.locator('[data-effect]:text-is("Off")[aria-pressed=false]').count(),213);
  await page.close();
  console.log(width,'213 public selections and saved prompts',statuses,'all off after reload');
}
try{
  for(const width of [1920,390]){
    await categories(width);
    await focusAndGenres(width);
    for(const preset of [false,true])await selection(width,preset);
    await traversal(width);
    await catalogue(width);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
