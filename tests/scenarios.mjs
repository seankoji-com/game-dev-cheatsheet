import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

// Exercise the shipped registrations with a recording canvas. Ignore labels when
// checking the graphical change so a renamed prompt can't stand in for a demo.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=html.slice(html.indexOf('const CARDS ='),html.indexOf('const DemoManager ='))+
  html.slice(html.indexOf('const cards = new Map(CARDS'),html.indexOf('const tuningKey ='));
const {cards,controls,platform,scenes,renderScene}=new Script(source+
  '\n({cards,controls,platform,scenes,renderScene})').runInNewContext({URLSearchParams});
let strokes=[];
const gradient={addColorStop(){}};
const canvas=new Proxy({canvas:{width:384,height:180},fillText(){},strokeText(){},
  createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:s=>({width:s.length*6})},{
  get(target,key){
    return target[key]??((...args)=>{
      for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),key+' '+args);
      strokes.push([key,...args,target.fillStyle,target.strokeStyle,target.globalAlpha,target.filter]);
    });
  }
});
const embedded=[...cards.values()].filter(c=>!platform.has(c.id)&&c.demoId);
assert.deepEqual([...cards.keys()].filter(id=>!platform.has(id)&&!scenes.has(id)&&!cards.get(id).demoId),[]);
assert.equal(embedded.length+platform.size+scenes.size,cards.size);
const failures=[],seen=new Map();
for(const c of cards.values()){
  assert.doesNotMatch(c.prompt,/in my Unity project/i,c.id);
  assert.match(c.prompt,/^[A-Z]/,c.id);
}
for(const [id,scene] of scenes){
  const setting=controls[id][0], [name,initial,min,max,step]=setting;
  assert.ok(scene.tip&&name&&min<max&&min<=initial&&initial<=max&&step>0,id);
  let compare=false,tune=false;
  const outcomes=new Set();
  function draw(run,on,value){
    setting[1]=value;
    strokes=[];
    Object.assign(canvas,{fillStyle:"#000",strokeStyle:"#000",globalAlpha:1,filter:"none"});
    const outcome=renderScene(canvas,id,run,on);
    assert.ok(typeof outcome==='string'&&outcome.length&&!/NaN|undefined|Infinity/.test(outcome),id+' '+outcome);
    outcomes.add(outcome);
    assert.ok(strokes.length>69,id);
    return JSON.stringify(strokes);
  }
  for(let i=0;i<32;i++){
    const action=i%7,age=action?[.05,.32,.75,1.1,2.4,3.6][i%6]:Infinity;
    const run={t:4+i*.37,age,action,point:{x:i%2?300:170,y:i%2?90:66},history:[{x:30},{x:300},{x:300},{x:30}]};
    try{
      const frame=draw(run,true,initial);
      if(i===0){
        if(seen.has(frame))console.log('Shared initial frame',id,seen.get(frame));
        seen.set(frame,id);
      }
      compare=draw(run,false,initial)!==frame||compare;
      tune=draw(run,true,min)!==draw(run,true,max)||tune;
    }catch(e){throw new Error(id+' at sample '+i,{cause:e})}
  }
  setting[1]=initial;
  if(!compare||!tune)failures.push({id,compare,tune,outcomes:outcomes.size});
}
assert.deepEqual(failures,[]);
// Compare outcomes as well as pixels for failure paths in the Unity experiments.
function outcome(id, value, action=0, on=true, age=.6) {
  const field=controls[id][0], saved=field[1];
  field[1]=value;
  try {
    return renderScene(canvas,id,{t:2,action,age:action?age:Infinity},on);
  } finally {
    field[1]=saved;
  }
}
assert.match(outcome('nav-link',25,1),/Entry/);
assert.match(outcome('nav-link',75,1),/Exit/);
assert.match(outcome('nav-link',75,1,false),/Interrupted/);
assert.match(outcome('area-cost',2),/Road/);
assert.match(outcome('area-cost',2,1),/Mud/);
assert.match(outcome('agent-size',44),/detour/);
assert.match(outcome('agent-size',44,0,false),/wedged/);
assert.match(outcome('agent-size',44,1),/clear/);
assert.match(outcome('socket-pose',90),/gap 0.0px/);
assert.doesNotMatch(outcome('socket-pose',90,0,false),/gap 0.0px/);
assert.match(outcome('sound-path',66,1),/No open route/);
assert.match(outcome('sound-wall',100),/low 80% · high 12%/);
assert.match(outcome('packet-budget',960,1),/8 usable/);
assert.match(outcome('packet-budget',960,1,false),/0 usable/);
assert.match(outcome('rollback-step',3),/1 sound$/);
assert.match(outcome('rollback-step',3,1),/0 sounds/);
assert.match(outcome('join-state',7,0,false),/missed/);
assert.match(outcome('join-state',7),/in sync/);
assert.match(outcome('join-state',2,0,false),/in sync/);
assert.match(outcome('network-parent',24,0,false),/client misses parent/);
assert.equal(outcome('network-parent',24,1,false),'Dropped · shared world position');
assert.equal(outcome('network-parent',24,1),outcome('network-parent',24,1,false));
assert.equal(outcome('async-owner',8),'Cancelled');
assert.equal(outcome('async-owner',8,0,false),'Wrong panel');
assert.match(outcome('sequence-exit',40),/end 40%/);
assert.match(outcome('sequence-exit',40,1),/end 100%/);
assert.match(outcome('camera-bounds',350),/spill 0px/);
assert.match(outcome('camera-bounds',350,0,false),/spill 79px/);
assert.match(outcome('weapon-pass',65,1),/own depth/);
assert.match(outcome('dialogue-skip',2,1),/1 key/);
assert.match(outcome('dialogue-skip',2,1,false),/0 keys/);
assert.match(outcome('missing-media',2,2),/Fallback · can advance/);
assert.match(outcome('missing-media',2,2,false),/Stale face · blocked/);
for(const [n,word] of [[1,'klucz'],[2,'klucze'],[5,'kluczy'],[12,'kluczy'],[22,'klucze']])
  assert.equal(outcome('plural-lines',n,1),'Polish · '+n+' '+word);

// Drive the real fixed-step platformer through a fall, a late jump, movement
// and a landing. Each selected effect has a distinct physical or drawing cue.
const runner=new Script(
  html.slice(html.indexOf('const platforms=[['),html.indexOf("  $('restart').onclick"))+
  html.slice(html.indexOf('  function step(dt){',html.indexOf('const platforms=[[')),html.indexOf('  new ResizeObserver(()=>{\n    canvas.width'))+
  `
  (id,original)=>{
    state.bundle=new Set([id]);
    compare=original;reset();
    keys.clear(); keys.add('ArrowRight');
    step(1/120);
    const speed=vx,pan=camera;
    x=193;ground=false;queued=.001;
    step(1/120);
    const lateJump=vy<0;
    x=85;y=170;vy=100;queued=0;
    step(1/120);
    const fall=vy;
    y=204;vy=240;
    step(1/120);paint();
    return {speed,pan,lateJump,fall,freeze};
  }`).runInNewContext({state:{},mounted:false,controls,ctx:canvas,canvas:canvas.canvas,devicePixelRatio:1,
    game:{classList:{contains:()=>true}},$:()=>({})});
const expectations={
  'coyote-buffer':'lateJump','dynamic-camera':'pan','accel-friction':'speed',
  'asymmetric-gravity':'fall','hitstop-flash':'freeze',
  'squash-stretch':'scale','trauma-shake':'setTransform',outline:'fillRect',atmosphere:'addColorStop'
};
gradient.addColorStop=(...args)=>strokes.push(['addColorStop',...args]);
for(const id of platform){
  function cue(original){
    strokes=[];
    const state=runner(id,original),field=expectations[id];
    return state[field]??strokes.filter(([op])=>op===field);
  }
  assert.notDeepEqual(cue(false),cue(true),id);
}
console.log(scenes.size+' scenarios with independent graphical changes for tuning and comparison, '+platform.size+' platformer effects, '+embedded.length+' embedded experiments.');
