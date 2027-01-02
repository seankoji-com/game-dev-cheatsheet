import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'dark'});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}});
  });
  await page.goto(process.argv[2]||new URL('../index.html',import.meta.url).href);
  // Changing OS preference should restyle the open page without resetting play or filters.
  async function checkTheme(scheme) {
    const theme=await page.evaluate(()=>{
      const style=selector=>getComputedStyle(document.querySelector(selector));
      const colors=[...document.querySelectorAll('meta[name="theme-color"]')]
        .filter(meta=>matchMedia(meta.media).matches).map(meta=>meta.content);
      return {
        scheme:style('html').colorScheme, colors, page:style('body').backgroundColor,
        header:style('#playground header').backgroundColor, hud:style('.hud').color,
        panel:style('#config').backgroundColor, input:style('#answer').backgroundColor
      };
    });
    const dark=scheme==='dark';
    assert.equal(theme.scheme,scheme);
    assert.deepEqual(theme.colors,[dark?'#101221':'#f5f7fc']);
    assert.equal(theme.page,dark?'rgb(16, 18, 33)':'rgb(245, 247, 252)');
    assert.equal(theme.header,theme.page);
    assert.equal(theme.panel,dark?'rgb(27, 30, 50)':'rgb(255, 255, 255)');
    assert.equal(theme.input,theme.page);
    assert.equal(theme.hud,'rgb(245, 244, 255)');
  }
  await checkTheme('dark');
  const count=()=>page.locator('#rack .tune').count();
  const catalogueSize=await page.evaluate(()=>CARDS.length);
  assert.equal(await page.locator('.pick').count(),catalogueSize);
  assert.equal(await page.locator('#guideLink,#findPrompt,#liveOnly,.pick button').count(),0);
  assert.equal(await page.isDisabled('#exportBundle'),true);
  const openBundle=async()=>{
    assert.equal(await page.getAttribute('#adeChoice','aria-expanded'),'false');
    await page.click('#adeChoice');
    await page.click('#inspectBundle');
    assert.equal(await page.isVisible('#collection'),true);
  };
  await page.locator('#adeChoice').press('Enter');
  assert.equal(await page.getAttribute(':focus','data-ade'),'copy');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'inspectBundle');
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('#preview'),/Tap a row/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#level:focus');
  await page.emulateMedia({colorScheme:'light'});
  await checkTheme('light');
  await page.waitForFunction(()=>parseInt(document.querySelector('#fps').textContent)>0);
  const first=page.locator('.pick').first();
  for(let i=0;i<2;i++) await first.dragTo(page.locator('#level'));
  assert.equal(await count(),1);
  await page.locator('.pick').nth(1).press('Enter');
  assert.equal(await page.locator('.pick[aria-pressed=true]').count(),2);
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.locator('[data-chip=coyote-buffer] button').first().click();
  await page.locator('#mechanic input').first().press('ArrowRight');
  assert.equal(await page.locator('#mechanic label').first().textContent(),'Coyote time 130ms');
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await page.click('#exportBundle');
  const copy=await page.evaluate(()=>window.copied);
  assert.match(copy,/Coyote time 130ms/);
  assert.match(copy,/Fall gravity 1.6×/);
  assert.equal(copy.match(/### /g).length,2);
  await page.reload();
  assert.equal(await count(),2);
  await page.hover('#compareGame');
  await page.mouse.down();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.textContent('#gameStatus'),'Original');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'level');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(395);
  await page.keyboard.down('Space');
  await page.waitForSelector('#courseNote:text("Original")');
  await page.mouse.up();
  await page.keyboard.up('Space');
  await page.keyboard.up('ArrowRight');
  await page.evaluate(()=>location.hash='coyote-buffer');
  await page.waitForSelector('#mechanic[open]');
  await page.evaluate(()=>history.replaceState(null,'',location.href.split('#')[0]));
  assert.match(await page.textContent('#mechanicTitle'),/Coyote/);
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
  await checkTheme('dark');
  await page.locator('.tune button:last-child').first().click();
  assert.equal(await count(),1);
  await page.click('#exportBundle');
  assert.doesNotMatch(await page.evaluate(()=>window.copied),/Coyote time 130ms/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const pick=async (id,pressed='true')=>{
    const row=page.locator('[data-skill="'+id+'"]');
    await row.evaluate(el=>el.click());
    assert.equal(await row.getAttribute('aria-pressed'),pressed);
    assert.equal(await page.locator('#game.course').count(),1);
    assert.equal(await page.locator('dialog[open]').count(),0);
  };
  await pick('ability-gate');
  await pick('shortcut','mixed');
  assert.match(await page.textContent('[data-chip=shortcut] span'),/^Locked/);
  await pick('physics-playground');
  const active=page.locator('#rack .current');
  assert.equal(await active.count(),2);
  assert.ok(await active.last().evaluate(el=>{
    const {left,right}=el.getBoundingClientRect(),rack=el.parentNode.getBoundingClientRect();
    return left>=rack.left-1&&right<=rack.right+1;
  }),'New prompt stays visible in the rack');
  await page.reload();
  await page.locator('[data-chip=physics-playground] button').first().click();
  assert.equal(await page.locator('#mechanic canvas,#soloLab').count(),0);
  assert.equal(await active.count(),0);
  await page.keyboard.press('Escape');
  // A separate lab retains its own settings without replacing the saved run.
  await page.locator('[data-skill=local-gravity]').evaluate(el=>el.click());
  await page.click('#trySkill');
  const select=page.locator('#stage select').first();
  await select.selectOption({index:1});
  const savedValue=await select.inputValue();
  await page.click('#pinFrame');
  await page.focus('#compareGame');
  await page.keyboard.down('Space');
  assert.equal(await page.locator('.pinned').count(),1);
  await page.keyboard.up('Space');
  assert.equal(await page.locator('.pinned').count(),0);
  await page.reload();
  await page.locator('[data-chip=local-gravity] button').first().click();
  assert.equal(await select.inputValue(),savedValue);
  await page.click('#resumeCourse');
  assert.equal(await active.count(),0);

  await page.click('#settings');
  await page.click('#copyInspection');
  const inspection=await page.evaluate(()=>window.copied);
  assert.match(inspection,/read-only/);
  const fields=inspection.split('\n').filter(line=>/^\w+=/.test(line)).map(s=>s.split('=')[0]);
  assert.deepEqual(fields,['Version','Space','Target','Budget','Genre','Pipeline','Input','Netcode']);
  const example=['6000.1.1f1','3D','C# & café + 🚀','16 ms','RPG','URP','New Input System','Mirror'];
  const answer=fields.map((key,i)=>key+'='+example[i]).join('\n');
  await page.fill('#answer',answer);
  await page.click('#applyProject');
  const successColor=await page.locator('#settingStatus').evaluate(el=>getComputedStyle(el).color);
  for(const value of example)assert.ok((await page.textContent('#applied')).includes(value));
  for(const bad of ['Version=6\nSpace=4D','Pipeline=URP\nPipeline=HDRP','abc','Version=?','Version=<>','Target='+'x'.repeat(81)]){
    await page.fill('#answer',bad);
    await page.click('#applyProject');
    assert.equal(await page.inputValue('#answer'),bad);
    assert.match(await page.textContent('#settingStatus'),/unchanged/);
    assert.notEqual(await page.locator('#settingStatus').evaluate(el=>getComputedStyle(el).color),successColor);
    assert.match(await page.textContent('#applied'),/6000.1.1f1/);
  }
  await page.fill('#answer','Version=?\nBudget=12 ms');
  await page.click('#applyProject');
  assert.match(await page.textContent('#applied'),/12 ms/);
  assert.match(await page.textContent('#applied'),/6000.1.1f1/);
  await page.keyboard.press('Escape');
  await openBundle();
  await page.click('#clear');
  await page.locator('[data-skill=body-sleep] ~ .details').evaluate(el=>el.click());
  await page.click('#mechanic summary');
  await page.click('#mechanic details button');
  assert.match(await page.evaluate(()=>window.copied),/Investigate why idle props/);
  assert.doesNotMatch(await page.evaluate(()=>window.copied),/in my Unity project/i);
  await page.keyboard.press('Escape');
  await pick('outline');
  await page.click('#exportBundle');
  const payload=await page.evaluate(()=>window.copied);
  assert.match(payload,/C# & café \+ 🚀.*12 ms.*URP/);
  for(const [id,prefix] of Object.entries({t3:'https://app.t3.codes/new?prompt=',claude:'claude://code/new?q=',codex:'codex://threads/new?prompt='})){
    await page.click('#adeChoice');
    await page.locator('[data-ade="'+id+'"]').press('Enter');
    const href=await page.getAttribute('#sendPrompt','href');
    assert.equal(href,prefix+encodeURIComponent(payload));
    const target=id==='t3'?'_blank':'_self';
    assert.equal(await page.getAttribute('#sendPrompt','target'),target);
    await openBundle();
    assert.equal(await page.getAttribute('#openAgent','target'),target);
    await page.keyboard.press('Escape');
    await page.locator('[data-skill=body-sleep] ~ .details').evaluate(el=>el.click());
    assert.equal(await page.getAttribute('#mechanic .singleSend','target'),target);
    const single=decodeURIComponent((await page.getAttribute('#mechanic .singleSend','href')).slice(prefix.length));
    assert.match(single,/Investigate why idle props/);
    assert.doesNotMatch(single,/in my Unity project/i);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#sendPrompt img').count(),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await page.reload();
  assert.match(await page.getAttribute('#sendPrompt','aria-label'),/Codex/);
  // A long Unicode field can exceed a native link limit even for a single card.
  await page.click('#settings');
  await page.fill('#answer','Budget='+'界'.repeat(100)+'\nTarget='+'界'.repeat(80));
  await page.click('#applyProject');
  await page.keyboard.press('Escape');
  await page.locator('[data-skill=body-sleep] ~ .details').evaluate(el=>el.click());
  await page.click('#mechanic summary');
  assert.match(await page.textContent('#mechanic details'),/Too long for a draft link/);
  assert.equal(await page.getAttribute('#mechanic .singleSend','href'),'https://chatgpt.com/codex');
  await page.click('#mechanic details button');
  assert.match(await page.evaluate(()=>window.copied),/界{100}.*\n\nInvestigate why idle props/);
  await page.keyboard.press('Escape');
  await page.click('#settings');
  await page.fill('#answer','Budget=12 ms\nTarget=Desktop');
  await page.click('#applyProject');
  await page.keyboard.press('Escape');
  await pick('coyote-buffer');
  await pick('fixed-timestep');
  assert.equal(await page.getAttribute('#sendPrompt','href'),null);
  await page.click('#sendPrompt');
  assert.match(await page.textContent('#fallback'),/Too long/);
  await page.click('#copyAll');
  assert.equal(await page.evaluate(()=>window.copied),await page.textContent('#preview'));
  await page.click('#assess');
  assert.match(await page.textContent('#preview'),/Unity Context.*12 ms/);
  await page.keyboard.press('Escape');
  await page.click('#settings');
  await page.uncheck('#ctxPrepend');
  await page.keyboard.press('Escape');
  await page.click('#adeChoice');
  await page.click('[data-ade=copy]');
  await page.click('#exportBundle');
  assert.doesNotMatch(await page.evaluate(()=>window.copied),/Unity Context/);
  await page.reload();
  await page.click('#settings');
  assert.equal(await page.isChecked('#ctxPrepend'),false);
  await page.click('#clearProject');
  assert.match(await page.textContent('#applied'),/No project/);
  await page.keyboard.press('Escape');
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme:width>400?'light':'dark'});
    if(width===390){
      await page.click('#browse');
      assert.equal(await page.getAttribute('#browse','aria-expanded'),'true');
    }
    await page.waitForSelector('#library',{state:'visible'});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    await page.evaluate(()=>document.querySelector('#library').scrollTop=1e6);
    await page.waitForFunction(()=>document.querySelectorAll('#stack .groupTitle').length===document.querySelectorAll('#groups > section').length);
    const size=await page.locator('#stack .groupTitle').count();
    assert.ok(size>8);
    for(const i of [size-1,3,0]){
      await page.locator('#stack .groupTitle').nth(i).press('Enter');
      await page.waitForFunction(i=>{
        const first=document.querySelectorAll('#groups section')[i].querySelector('.pick');
        const top=first.getBoundingClientRect().top;
        return Math.abs(top-document.querySelector('#stack').getBoundingClientRect().bottom)<2;
      },i);
    }
    assert.equal(await page.locator('#stack .groupTitle').count(),1);
  }
  await openBundle();await page.click('#clear');
  // Exercise every details view, row, course activation, separate lab and removal.
  const audit=await page.evaluate(async()=>{
    const next=()=>new Promise(requestAnimationFrame),failures=[];
    for(const c of CARDS){
      const row=document.querySelector('[data-skill="'+c.id+'"]');
      const info=row.parentNode.classList.contains('courseRow')&&row.parentNode.querySelector('.details');
      (info||row).click();
      const modal=document.querySelector('#mechanic');
      if(!modal.open||!modal.textContent.includes(c.test)||!modal.textContent.includes(c.prompt))failures.push(c.id+' details');
      if(info){
        if(modal.matches(':modal')||modal.querySelector('canvas'))failures.push(c.id+' isolated preview');
        modal.querySelector('.actions button:last-child').click();
        row.click();
      }else modal.querySelector('#trySkill').click();
      await next();await next();
      const game=document.querySelector('#game'),embedded=game.classList.contains('embedded');
      if(game.dataset.current!==(info?'':c.id)||row.getAttribute('aria-pressed')==='false')failures.push(c.id+' activation');
      const canvas=game.querySelector(embedded?'#stage canvas':'#level');
      if(!canvas||!canvas.clientWidth||!canvas.width)failures.push(c.id+' canvas');
      if(embedded){
        const control=game.querySelector('#stage input,#stage select,#stage button');
        if(!control)failures.push(c.id+' controls');
        if(control?.matches('select')&&!control.disabled){
          control.selectedIndex=1;
          control.dispatchEvent(new Event('change',{bubbles:true}));
        }else if(control?.matches('input[type=checkbox]'))control.click();
      }else if(!game.classList.contains('platform')){
        document.querySelector('#tryAction').click();await next();
        if(!document.querySelector('#result').textContent)failures.push(c.id+' outcome');
      }
      document.querySelector('#rack button:last-child').click();
      if(row.getAttribute('aria-pressed')!=='false')failures.push(c.id+' remove');
    }
    return failures;
  });
  assert.deepEqual(audit,[]);
  assert.deepEqual(errors,[]);
  console.log('Verified '+catalogueSize+' playable prompts, settings, draft links, stacked navigation, themes and platformer.');

} finally { await browser.close() }
