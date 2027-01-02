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
        panel:style('#config').backgroundColor, input:style('#findPrompt').backgroundColor
      };
    });
    const dark=scheme==='dark';
    assert.equal(theme.scheme,scheme);
    assert.deepEqual(theme.colors,[dark?'#101221':'#f5f7fc']);
    assert.equal(theme.page,dark?'rgb(16, 18, 33)':'rgb(245, 247, 252)');
    assert.equal(theme.header,theme.page);
    assert.equal(theme.panel,dark?'rgb(27, 30, 50)':'rgb(255, 255, 255)');
    assert.equal(theme.input,theme.panel);
    assert.equal(theme.hud,'rgb(245, 244, 255)');
  }
  await checkTheme('dark');
  const count=()=>page.locator('#rack .tune').count();
  const catalogueSize=await page.locator('#cards article').count();
  assert.ok(catalogueSize>0);
  assert.equal(await page.locator('.pick').count(),catalogueSize);
  await page.fill('#findPrompt','missing phrase 987654');
  assert.ok(await page.locator('#groups > p').evaluate(p=>parseFloat(getComputedStyle(p).paddingLeft)>0));
  await page.fill('#findPrompt','');
  assert.equal(await page.isDisabled('#exportBundle'),true);
  await page.click('#liveOnly');
  await page.emulateMedia({colorScheme:'light'});
  await checkTheme('light');
  assert.equal(await page.locator('.pick').count(),9);
  const first=page.locator('.pick').first();
  for(let i=0;i<2;i++) await first.dragTo(page.locator('#level'));
  assert.equal(await count(),1);
  await page.locator('.pick').nth(1).locator('button').last().click();
  await page.locator('.tune').first().locator('button').first().click();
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
  await page.waitForSelector('#gameStatus:text("Flag reached!")');
  await page.mouse.up();
  await page.keyboard.up('Space');
  await page.keyboard.up('ArrowRight');
  await page.evaluate(()=>localStorage.setItem('unity-cheatsheet.genres.v1','genre=Platformer'));
  await page.click('#guideLink');
  await page.waitForSelector('#cards');
  assert.ok(await page.locator('#cards article').count()<catalogueSize);
  await page.click('#backToGame');
  await page.waitForSelector('#level');
  await page.evaluate(()=>location.hash='coyote-buffer');
  await page.waitForSelector('#coyote-buffer details[open]');
  assert.ok((await page.locator('#coyote-buffer').boundingBox()).y<900);
  await page.click('#backToGame');
  await page.setViewportSize({width:390,height:844});
  await page.fill('#findPrompt','Coyote time');
  await page.emulateMedia({colorScheme:'dark'});
  await checkTheme('dark');
  assert.equal(await page.inputValue('#findPrompt'),'Coyote time');
  await page.locator('.tune button:last-child').first().click();
  assert.equal(await count(),1);
  await page.click('#exportBundle');
  assert.doesNotMatch(await page.evaluate(()=>window.copied),/Coyote time 130ms/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Verified system theme changes, playground selection, tuning, copy, persistence, jump, guide and mobile removal.');
} finally { await browser.close() }
