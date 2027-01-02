import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
const url=new URL('../index.html#genre=Platformer',import.meta.url);
const errors=[];
async function exercise(width,touch,scheme,fallback=false){
  const page=await browser.newPage({viewport:{width,height:touch?844:820},hasTouch:touch,isMobile:touch,
    colorScheme:scheme,reducedMotion:touch?'reduce':'no-preference',offline:true});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',m=>{if(/GL_INVALID|Uncaught exception|Shader error|Using the Canvas/.test(m.text()))errors.push(m.text())});
  const shot=async label=>{
    if(process.env.COURSE_SHOTS)await page.locator('#game').screenshot({path:process.env.COURSE_SHOTS+'/'+(fallback?'canvas':scheme)+'-'+width+'-'+label+'.png'});
  };
  const click=id=>page.locator(id).evaluate(el=>el.click());
  const run=async()=>{
    await page.waitForFunction(()=>document.querySelector('#sunpost')?.contentDocument.querySelector('canvas')?.rendered);
    await page.waitForSelector('#game.unityReady');
  };
  const check=async()=>{
    const problems=await page.evaluate(touch=>{
      const problems=[];
      for(const el of document.querySelectorAll('#game,#level')){
        const s=getComputedStyle(el);
        if(s.outlineStyle!=='none'||s.boxShadow!=='none')problems.push(el.id+' frame');
      }
      for(const el of document.querySelectorAll('#game .controls button')){
        if(!el.offsetWidth)continue;
        if(el.scrollWidth>el.clientWidth||el.getBoundingClientRect().right>innerWidth)problems.push(el.textContent+' clipped');
        if(el.dataset.cap&&(getComputedStyle(el,'::after').display==='none')!==touch)problems.push(el.id+' cap');
      }
      return problems;
    },touch);
    assert.deepEqual(problems,[]);
  };
  const drag=async()=>{
    const cue=()=>page.locator('#game').evaluate(el=>getComputedStyle(el,'::after').content);
    assert.equal(await cue(),'none');
    await page.evaluate(()=>{
      const dataTransfer=new DataTransfer();
      dataTransfer.setData('application/x-unity-concept','weak-point');
      document.querySelector('#game').dispatchEvent(new DragEvent('dragover',{dataTransfer,bubbles:true,cancelable:true}));
    });
    assert.equal(await cue(),'"Drop here"');
    await check();await shot('drag');
    await page.evaluate(()=>document.querySelector('#game').dispatchEvent(new DragEvent('dragleave')));
    assert.equal(await cue(),'none');
  };
  if(fallback)await page.addInitScript(()=>{window.DecompressionStream=undefined});
  await page.goto(url.href);
  if(fallback){
    await page.waitForSelector('#game.course');
    // The mint roof belongs to the Canvas fallback. Unity draws its own geometry.
    await page.waitForFunction(()=>{
      const canvas=document.querySelector('#level');
      const strip=canvas.getContext('2d').getImageData(5,Math.floor(canvas.height/2),1,Math.floor(canvas.height/2)).data;
      return strip.some((green,i)=>i%4===1&&green>210&&strip[i-1]<150&&strip[i+1]>165);
    });
    await drag();
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(()=>document.querySelector('#courseNote').textContent.includes('1/30 coins'));
    assert.equal(await page.locator('#sunpost').count(),0);
    await shot('moving');
    return page.close();
  }
  await run();
  const active=()=>page.locator('[data-effect]:not([aria-pressed=false])').count();
  const toggleAll=()=>page.locator('[data-effect]').evaluateAll(buttons=>buttons.forEach(b=>b.click()));
  assert.equal(await active(),0);
  await check();await shot('idle');
  assert.equal(await page.getAttribute('[data-key=Space]','data-cap'),'Space');
  await toggleAll();
  assert.equal(await active(),213);
  assert.equal(await page.textContent('#fieldButton'),'Field · 196');
  const keys={'[data-key=ArrowLeft]':'← / A','[data-key=ArrowRight]':'→ / D','[data-key=ArrowDown]':'↓ / S',
    '[data-key=Space]':'Space / W','#fire':'F','#evade':'E','#fieldButton':'I'};
  for(const [key,cap] of Object.entries(keys))assert.equal(await page.getAttribute(key,'data-cap'),cap);
  for(const id of ['#restart','#pauseGame','#compareGame'])assert.equal(await page.getAttribute(id,'data-cap'),null);
  await page.focus('#level');await check();await shot('focused');
  const frame=()=>page.locator('#sunpost').evaluate(el=>Array.from(el.contentDocument.querySelector('canvas').frame.slice(0,41)));
  const first=await frame();
  assert.equal(first[39],1);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('#sunpost').contentDocument.querySelector('canvas').frame[8]>88);
  await page.keyboard.up('ArrowRight');await check();await shot('moving');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>document.querySelector('#sunpost').contentDocument.querySelector('canvas').frame[15]<0);
  await shot('jump');
  await page.focus('#level');await page.keyboard.press('i');
  await page.waitForSelector('#field[open]');
  assert.equal(await page.getAttribute('#fieldBody button[data-cap]','data-cap'),'X');
  await page.getByRole('button',{name:'Show workshop'}).click();
  await shot('workshop');
  await click('#fieldButton');await page.getByRole('button',{name:'Hide workshop'}).click();
  for(const verb of ['Show','Hide']){
    await click('#fieldButton');await click('[data-tab=Stats]');
    await page.getByRole('button',{name:verb+' network markers'}).click();
  }
  await drag();
  await toggleAll();
  assert.equal(await active(),0);
  await page.waitForFunction(()=>document.querySelector('#sunpost').contentDocument.querySelector('canvas').frame[39]===0);
  assert.equal(await page.isVisible('#evade'),false);
  await page.close();
}
try{
  for(const scheme of ['light','dark']){
    await exercise(1024,false,scheme);
    await exercise(390,true,scheme);
  }
  await exercise(1024,false,'dark',true);
  await exercise(390,true,'dark',true);
  assert.deepEqual(errors,[]);
  console.log('Unity rendered offline. Movement, keycaps, optional Workshop, focus, drag, light and dark layouts and Canvas fallback passed.');
}finally{await browser.close()}
