import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome',executablePath:process.env.CHROME_BIN});
const server=createServer(async(req,res)=>{
  const key=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^(index\.html|manifest\.webmanifest|sw\.js|icon-\d+\.png)$/.test(key))return res.writeHead(404).end();
  const body=await readFile(new URL('../'+key,import.meta.url));
  res.setHeader('Content-Type',key==='sw.js'?'text/javascript':key==='index.html'?'text/html':key.endsWith('png')?'image/png':'application/manifest+json');
  res.end(body);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
    permissions:['clipboard-read','clipboard-write'],colorScheme:'light'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.evaluate(async()=>{
    await navigator.serviceWorker.ready;
    localStorage.setItem('unity-cheatsheet.project.v1',JSON.stringify({ctxVersion:'6',ctxSpace:'3D',ctxPrepend:false}));
  });
  await page.reload();
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  assert.equal(await page.locator('.pick').count(),await page.evaluate(()=>CARDS.length));
  await page.tap('#settings');
  assert.match(await page.textContent('#applied'),/Version · 6/);
  assert.equal(await page.isChecked('#ctxPrepend'),false);
  await page.tap('#copyInspection');
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.inputValue('#inspection'));
  await page.evaluate(()=>navigator.clipboard.writeText('Space=2D\nVersion=?'));
  await page.focus('#answer');
  await page.keyboard.press('Control+v');
  await page.tap('#applyProject');
  assert.match(await page.textContent('#applied'),/Version · 6\nSpace · 2D/);
  await page.getByRole('button',{name:'Done',exact:true}).tap();
  const client=await context.newCDPSession(page);
  async function swipe(hold){
    const box=await page.locator('.pick').first().boundingBox();
    const start=box.y+box.height/2;
    const touch=(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:150,y}]:[]});
    await touch('touchStart',start);
    if(hold)await page.waitForTimeout(280);
    for(let i=1;i<=12;i++)await touch('touchMove',start-24*i);
    await touch('touchEnd');
  }
  await swipe(true);
  assert.equal(await page.locator('#rack .tune').count(),1);
  await page.tap('#exportBundle');
  assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Coyote time/);
  await page.evaluate(()=>{window.scrolled=new Promise(resolve=>document.querySelector('#library').addEventListener('scrollend',()=>resolve(true),{once:true}))});
  await swipe(false);
  await page.waitForFunction(()=>document.querySelector('#library').scrollTop>50);
  await page.evaluate(()=>window.scrolled);
  assert.equal(await page.locator('#rack .tune').count(),1);
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.evaluate(()=>location.hash='card=physics-playground');
  await page.tap('#trySkill');
  await page.waitForSelector('#game.embedded');
  await page.waitForFunction(()=>parseInt(document.querySelector('#fps').textContent)>0);
  assert.equal(await page.locator('#game #stage select').count(),6);
  assert.deepEqual(errors,[]);
  console.log('Chrome offline reload, legacy settings, system clipboard, touch drag, scroll and physics passed.');
}finally{
  await browser.close();
  server.close();
}
