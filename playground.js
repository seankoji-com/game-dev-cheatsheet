(() => {
  const game = $('game'), canvas = $('level'), ctx = canvas.getContext('2d');
  const cards = new Map(CARDS.map(c => [c.id,c]));
  // Each slider has one source of truth for the simulation, chips and export.
  const controls = {
    'coyote-buffer': [['Coyote time',120,0,250,10,'ms'],['Jump buffer',100,0,250,10,'ms']],
    'asymmetric-gravity': [['Fall gravity',1.6,1,2.5,.1,'×'],['Release gravity',2,1,4,.1,'×']],
    'accel-friction': [['Time to full speed',180,50,400,10,'ms']],
    'dynamic-camera': [['Look ahead',36,10,60,2,'px']],
    'squash-stretch': [['Landing squash',30,5,50,5,'%']],
    'trauma-shake': [['Landing shake',5,1,12,1,'px']],
    outline: [['Outline width',3,1,6,1,'px']],
    atmosphere: [['Mist opacity',30,5,70,5,'%']],
    'hitstop-flash': [['Impact pause',70,20,140,10,'ms']]
  };
  const tuningKey = 'unity-cheatsheet.tuning.v1';
  try {
    const saved = JSON.parse(localStorage.getItem(tuningKey));
    for(const [id,fields] of Object.entries(controls)) fields.forEach((field,i)=>{
      const n = saved?.[id]?.[i];
      if(Number.isFinite(n) && n>=field[2] && n<=field[3]) field[1]=n;
    });
  } catch { /* Use defaults without storage. */ }
  const values = id => controls[id]?.map(([name,n,,,,unit])=>name+' '+n+unit).join(' · ');
  const buttons = new Map();
  const dragType='application/x-unity-concept';
  function toggle(id,add=!state.bundle.has(id)){
    if(!cards.has(id)) return;
    if(add) state.bundle.add(id);
    else state.bundle.delete(id);
    saveBundle();
    if(add) $('rack').scrollLeft=$('rack').scrollWidth;
  }
  function button(label,action){
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=action;
    return b;
  }
  const dialog=document.createElement('dialog');
  dialog.id='mechanic';
  dialog.setAttribute('aria-labelledby','mechanicTitle');
  document.body.append(dialog);
  function inspect(c){
    const title=document.createElement('h2'), info=document.createElement('p');
    title.id='mechanicTitle';
    title.textContent=c.title;
    info.textContent=c.idea;
    dialog.replaceChildren(title,info);
    controls[c.id]?.forEach(field=>{
      const [name,n,min,max,step,unit]=field;
      const label=document.createElement('label'), input=document.createElement('input');
      const caption=document.createTextNode(name+' '+n+unit);
      Object.assign(input,{type:'range',min,max,step,value:n});
      input.oninput=()=>{
        field[1]=input.valueAsNumber;
        caption.data=name+' '+input.value+unit;
        try {
          const data=Object.entries(controls).map(([id,fields])=>[id,fields.map(f=>f[1])]);
          localStorage.setItem(tuningKey,JSON.stringify(Object.fromEntries(data)));
        } catch { /* Session-only tuning. */ }
        sync();
      };
      label.append(caption,input);
      dialog.append(label);
    });
    const prompt=document.createElement('p');
    prompt.textContent=c.prompt;
    const actions=document.createElement('div');
    actions.className='actions';
    actions.append(button(state.bundle.has(c.id)?'Remove':'Add to bundle',()=>{
      toggle(c.id);
      dialog.close();
    }));
    if(c.demoId) actions.append(button('Play demo',()=>{dialog.close();showDemo(c.demoId)}));
    actions.append(button('Done',()=>dialog.close()));
    dialog.append(prompt,actions);
    dialog.showModal();
  }
  function sync(){
    $('rack').replaceChildren();
    for(const id of state.bundle){
      const c=cards.get(id);
      const chip=document.createElement('div');
      chip.className='tune';
      const edit=button(c.title,()=>inspect(c)), note=document.createElement('span');
      note.textContent=values(id)||'Bundle only';
      edit.append(note);
      const remove=button('×',()=>toggle(id,false));
      remove.setAttribute('aria-label','Remove '+c.title);
      chip.append(edit,remove);
      $('rack').append(chip);
    }
    if(!state.bundle.size) $('rack').textContent='Drag prompts here or tap + to add';
    for(const [id,b] of buttons){
      const on=state.bundle.has(id);
      b.textContent=on?'✓':'+';
      b.setAttribute('aria-pressed',on);
      b.setAttribute('aria-label',(on?'Remove ':'Add ')+cards.get(id).title);
    }
    $('exportBundle').disabled=!state.bundle.size;
    $('exportBundle').textContent='Copy bundle ('+state.bundle.size+')';
  }
  function library(){
    const query=$('findPrompt').value.toLowerCase().trim();
    const live=$('liveOnly').getAttribute('aria-pressed')==='true';
    buttons.clear();
    $('groups').replaceChildren();
    const sorted=[...CARDS].sort((a,b)=>Number(!!controls[b.id])-Number(!!controls[a.id]));
    for(const category of new Set(['Movement & Physics',...sorted.map(c=>c.category)])){
      const list=sorted.filter(c=>c.category===category && (!live||controls[c.id]) &&
        [c.title,c.category,c.keywords,c.blurb,c.idea,c.prompt].join(' ').toLowerCase().includes(query));
      if(!list.length) continue;
      const group=document.createElement('section'), heading=document.createElement('h2');
      heading.textContent=category;
      const count=document.createElement('span');
      count.textContent=list.length;
      heading.append(count);
      group.append(heading);
      for(const c of list){
        const row=document.createElement('div');
        row.className='pick';
        row.draggable=true;
        row.ondragstart=e=>e.dataTransfer.setData(dragType,c.id);
        const open=button(c.title,()=>inspect(c));
        const desc=document.createElement('span'), badge=document.createElement('em');
        badge.textContent=controls[c.id]?'Live':'';
        desc.append(badge,(controls[c.id]?' · ':'Bundle only · ')+(c.blurb||c.when));
        open.append(desc);
        const add=button('+',e=>{
          toggle(c.id);
          if(e.detail) canvas.focus({preventScroll:true});
        });
        buttons.set(c.id,add);
        row.append(open,add);
        group.append(row);
      }
      $('groups').append(group);
    }
    if(!buttons.size) $('groups').textContent='No matches. Try another search or turn off Live.';
    $('library').scrollTop=0;
    sync();
  }
  game.ondragover=e=>{
    if(!e.dataTransfer.types.includes(dragType)) return;
    e.preventDefault();
    game.classList.add('target');
  };
  game.ondragleave=e=>{if(!game.contains(e.relatedTarget)) game.classList.remove('target')};
  game.ondrop=e=>{
    e.preventDefault();
    game.classList.remove('target');
    toggle(e.dataTransfer.getData(dragType),true);
    canvas.focus();
  };
  $('liveOnly').onclick=e=>{
    const b=e.currentTarget;
    b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
    library();
  };
  $('findPrompt').oninput=library;
  document.addEventListener('bundlechange',sync);
  $('inspectBundle').onclick=()=>previewPrompt(false);
  $('exportBundle').onclick=async()=>{
    const text=buildBundleText();
    try {
      await navigator.clipboard.writeText(text);
      $('gameStatus').textContent='Copied ✓';
      setTimeout(status,1600);
    } catch { previewPrompt(false) }
  };
  state.tuningText=()=>{
    const lines=[...state.bundle].filter(id=>controls[id]).map(id=>cards.get(id).title+' — '+values(id));
    if(!lines.length) return '';
    return '\n\nPlayground settings (adapt pixel units to the project):\n'+lines.join('\n')+
      '\nPlaytest these changes together and compare with the original controller.';
  };

  // World units are independent of the canvas resolution and refresh rate.
  const platforms=[[0,205,174],[266,170,194]];
  const keys=new Set();
  let x,y,vx,vy,ground,grace,queued,impact,freeze,camera,won,paused=false,compare=false;
  function value(id,index=0){
    return !compare && state.bundle.has(id) ? controls[id][index][1] : 0;
  }
  function status(){
    $('gameStatus').textContent=paused?'Paused':compare?'Original':won?'Flag reached!':'';
  }
  function reset(){
    x=85;y=205;vx=vy=grace=queued=impact=freeze=camera=0;
    ground=true;
    won=paused=false;
    $('pause').textContent='Pause';
    status();
  }
  $('restart').onclick=()=>{reset();canvas.focus()};
  $('pause').onclick=()=>{
    paused=!paused;
    $('pause').textContent=paused?'Resume':'Pause';
    status();
    canvas.focus();
  };
  function press(key){
    if(key==='compare'){compare=true;status();return}
    if(key==='Space'&&!keys.has(key)&&!paused) queued=value('coyote-buffer',1)/1000+.001;
    keys.add(key);
  }
  function release(key){
    keys.delete(key);
    if(key==='compare'){compare=false;status()}
  }
  function clearKeys(){keys.clear();queued=0;release('compare')}
  window.addEventListener('blur',clearKeys);
  document.addEventListener('focusin',e=>{if(e.target.closest('dialog')) clearKeys()});
  for(const b of game.querySelectorAll('[data-key],#compareGame')){
    const key=b.dataset.key||'compare';
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(key)};
    b.onlostpointercapture=()=>release(key);
    b.onkeydown=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();press(key)}};
    b.onkeyup=()=>release(key);
    b.onblur=()=>{if(!b.matches(':active')) release(key)};
  }
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||$('playground').hidden||document.querySelector('dialog[open]')||
      e.target.closest('input,button,textarea,select')||!['ArrowLeft','ArrowRight','Space'].includes(e.code)) return;
    e.preventDefault();
    if(!e.repeat) press(e.code);
  });
  window.addEventListener('keyup',e=>release(e.code));
  function step(dt){
    if(freeze>0){freeze-=dt;return}
    const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    const delta=175*dt/(value('accel-friction')/1000||dt);
    vx+=Math.max(-delta,Math.min(delta,dir*175-vx));
    const look=Math.min(x-12,Math.max(x-448,dir*value('dynamic-camera')));
    camera+=(look-camera)*dt*5;
    if(ground) grace=value('coyote-buffer')/1000;
    if(queued>0 && (ground||grace>0)){
      vy=-345;
      ground=false;
      grace=queued=0;
    }
    grace-=dt;
    queued-=dt;
    x=Math.max(12,Math.min(448,x+vx*dt));
    const old=y;
    vy+=700*dt*((vy>0?value('asymmetric-gravity'):!keys.has('Space')?value('asymmetric-gravity',1):1)||1);
    y+=vy*dt;
    ground=false;
    impact=Math.max(0,impact-dt);
    for(const [left,top,width] of platforms){
      if(x+9<left||x-9>left+width||old>top||y<top) continue;
      if(vy>80){impact=.2;freeze=value('hitstop-flash')/1000}
      ground=true;
      y=top;
      vy=0;
    }
    if(y>320) reset();
    if(!won&&ground&&x>=390){won=true;status()}
  }

  function rect(color,x,y,w,h){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function landscape(){
    const sky=ctx.createLinearGradient(0,-60,0,212);
    sky.addColorStop(0,'#212054');
    sky.addColorStop(.56,'#895590');
    sky.addColorStop(1,'#ffac85');
    rect(sky,-200,-600,860,900);
    for(let i=0;i<100;i++) rect('#fff6deaa',i*97%580-60,i*i*13%198-80,i%3+1,.7);
    ctx.fillStyle='#fff1bc';
    ctx.beginPath();
    ctx.arc(327,96,34,0,Math.PI*2);
    ctx.fill();
    for(let k=0;k<2;k++){
      ctx.fillStyle=['#855788','#5e457b'][k];
      ctx.beginPath();
      ctx.moveTo(-100,300);
      for(let i=-3;i<15;i++) ctx.lineTo(i*48+k*23,95+39*k+Math.abs(i*61%83));
      ctx.lineTo(650,300);
      ctx.fill();
    }
    rect('rgba(255,210,210,'+value('atmosphere')/100+')',-150,0,760,300);
    for(let i=-6;i<37;i++){
      const base=137+25*Math.sin(i*.46)+Math.abs(i*17%28);
      rect('#352e62',i*16-3,base+48,6,180);
      ctx.fillStyle='#352e62';
      for(let j=0;j<3;j++){
        const w=12+j*6, top=base+j*18;
        ctx.beginPath();
        ctx.moveTo(i*16,top);
        ctx.lineTo(i*16-w,top+37);
        ctx.lineTo(i*16+w,top+37);
        ctx.fill();
      }
    }
    rect('#101221',-200,285,860,600);
    for(const [left,top,width] of platforms){
      const start=left||-150, size=width+150;
      rect('#101221',start,top,size,400);
      rect('#71e3ba',start,top,size,5);
      for(let i=0;i<size-5;i+=6){
        rect('#305364',start+i,top+5,6,4+i*7%13);
        rect('#302950',start+i,top+24+i*19%49,4,4);
      }
    }
    rect('#fff',390,110,3,60);
    for(let i=0;i<24;i++) rect('#ff685f',393,110+i,21+Math.abs(i-12),1);
    for(let i=0;i<3;i++){
      const cx=228+i*27, cy=84+i*i*5;
      ctx.fillStyle='#ffca45';
      ctx.beginPath();
      ctx.ellipse(cx,cy,5,8,0,0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle='#fff6ba';
      ctx.lineWidth=2;
      ctx.stroke();
    }
  }
  function paint(){
    const scale=Math.min(canvas.width/460,canvas.height/300);
    const shake=value('trauma-shake')*impact*5;
    const offset=Math.min(canvas.height*.56,canvas.height-125*devicePixelRatio);
    const pan=Math.max(x-448,Math.min(x-12,camera));
    ctx.setTransform(scale,0,0,scale,canvas.width/2-(230+pan+shake*Math.sin(impact*160))*scale,offset-175*scale);
    landscape();
    ctx.translate(x,y);
    const squash=value('squash-stretch')*impact/20;
    ctx.scale(1+squash,1-squash);
    const border=value('outline');
    if(border) rect('#17112e',-13-border,-22-border,26+border*2,22+border*2);
    const mint=freeze>0?'white':'#67efc3';
    rect(mint,-13,-22,26,18);
    for(const dx of [-10,5]){
      rect(mint,dx,-27,5,6);
      rect(mint,dx,-4,5,4);
    }
    rect('#101221',-9,-18,18,9);
    rect('white',-5,-16,3,4);
    rect('white',3,-16,3,4);
  }
  new ResizeObserver(()=>{
    canvas.width=Math.round(canvas.clientWidth*devicePixelRatio);
    canvas.height=Math.round(canvas.clientHeight*devicePixelRatio);
    if(canvas.width&&canvas.height) paint();
  }).observe(canvas);
  let last=0,remaining=0;
  function frame(now){
    if(!$('playground').hidden && !paused && !document.querySelector('dialog[open]')){
      remaining+=Math.min(.05,(now-last)/1000);
      while(remaining>=1/120){step(1/120);remaining-=1/120}
      paint();
    }
    last=now;
    requestAnimationFrame(frame);
  }
  function route(){
    clearKeys();
    const playing=!location.hash;
    document.body.classList.toggle('playing',playing);
    $('playground').hidden=!playing;
    if(playing) window.scrollTo(0,0);
    else if(location.hash.startsWith('#card=')) restoreLink();
  }
  $('guideLink').onclick=()=>{location.hash='guide'};
  $('backToGame').onclick=()=>{location.hash=''};
  window.addEventListener('hashchange',route);
  reset();
  library();
  route();
  requestAnimationFrame(frame);
})();
