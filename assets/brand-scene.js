import {DURATION,sampleReveal} from './reveal-timeline.js';
const world=document.querySelector('#world');
const stage=document.querySelector('#coin-stage');
const poster=document.querySelector('#coin-poster');
const canvas=document.querySelector('#coin-canvas');
const dustCanvas=document.querySelector('#aura-dust');
const player=document.querySelector('#gold-audio');
const control=document.querySelector('#motion-toggle');
const replay=document.querySelector('#replay');
const label=document.querySelector('#motion-label');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 760px)').matches;
const ctx=dustCanvas.getContext('2d');
let width=1,height=1,time=0,last=0,frame=0,paused=false,model=null;
let pointerX=0,pointerY=0,px=0,py=0,turnX=0,turnY=0,drag=null;
let seed=629;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
const particles=Array.from({length:mobile?42:76},()=>({angle:random()*Math.PI*2,radius:.43+random()*.5,depth:.2+random()*.8,size:.25+random()*.7,phase:random()*Math.PI*2}));
const sprite=document.createElement('canvas');sprite.width=sprite.height=32;
const brush=sprite.getContext('2d');
if(brush){const glow=brush.createRadialGradient(16,16,0,16,16,16);glow.addColorStop(0,'#fff1ca');glow.addColorStop(.13,'#e8bd71');glow.addColorStop(.4,'#c3883560');glow.addColorStop(1,'#b77c2f00');brush.fillStyle=glow;brush.fillRect(0,0,32,32);}
world.dataset.renderer='image';
function updateControl(){
  world.dataset.motion=paused||document.hidden?'paused':reduced.matches?'reduced':'playing';
  control.setAttribute('aria-pressed',String(paused));
  label.textContent=paused?'연출 재생':'연출 일시정지';
}
function draw(){
  const still=reduced.matches;
  const cue=sampleReveal(time,still);
  world.dataset.elapsed=cue.t.toFixed(3);
  world.dataset.phase=still?'still':cue.t<6?'presence':cue.t<14?'gathering':cue.t<20?'threshold':cue.t<29?'reveal':'awaiting';
  for(const [name,value] of [['light',cue.light],['bloom',cue.bloom],['pulse',cue.pulse],['sweep-strength',cue.sweepStrength]])world.style.setProperty(`--${name}`,value.toFixed(4));
  world.style.setProperty('--sweep',`${cue.sweep*100}%`);
  px+=(pointerX-px)*.055;py+=(pointerY-py)*.055;
  const breath=still?1:cue.scale*(1+Math.sin(time*.38)*.003);
  const x=still?0:turnX+py*.045+Math.sin(time*.29)*.018;
  const y=still?0:turnY+px*.08+cue.turn+Math.sin(time*.16)*.028;
  const lift=still?0:Math.sin(time*.42)*2;
  poster.style.transform=`translate3d(${still?0:px*4}px,${lift}px,0) rotateX(${-x*57.3}deg) rotateY(${y*36}deg) scale(${breath})`;
  if(model)model.draw({time:still?20:time,rotationX:x,rotationY:y,breath,cue});
  if(!ctx)return;
  ctx.clearRect(0,0,width,height);
  if(still)return;
  ctx.globalCompositeOperation='lighter';
  const extent=Math.min(width,height)*.76;
  for(const p of particles){
    const radius=extent*(p.radius-.14*cue.convergence);
    const angle=p.angle+Math.sin(time*.1+p.phase)*.035;
    const xPos=width*.5+Math.cos(angle)*radius+px*p.depth*4;
    const yPos=height*.47+Math.sin(angle)*radius;
    const size=p.size*(1+p.depth)*2.4;
    ctx.globalAlpha=(.06+cue.bloom*.22+cue.pulse*.06)*p.depth*(.65+Math.sin(time*.3+p.phase)*.35);
    ctx.drawImage(sprite,xPos-size,yPos-size,size*2,size*2);
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function tick(now){
  frame=0;if(paused||document.hidden)return;
  if(!last)last=now;
  const delta=now-last;
  if(delta>=1000/(reduced.matches?10:mobile?30:45)){
    // Audio is the master clock whenever it is playing. Muted/blocked browsers
    // still receive the entire visual story, without an empty loading screen.
    time=!player.paused&&!player.seeking?player.currentTime:(time+Math.min(delta/1000,.15))%DURATION;
    last=now;draw();
  }
  frame=requestAnimationFrame(tick);
}
function schedule(){
  if(frame)cancelAnimationFrame(frame);frame=0;last=0;
  updateControl();draw();
  if(!paused&&!document.hidden)frame=requestAnimationFrame(tick);
}
function resize(){
  width=world.clientWidth;height=world.clientHeight;
  if(ctx){const ratio=Math.min(devicePixelRatio,1.5);dustCanvas.width=width*ratio;dustCanvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);}
  model?.resize(stage.clientWidth,stage.clientHeight);schedule();
}
new ResizeObserver(resize).observe(world);
control.addEventListener('click',()=>{paused=!paused;document.dispatchEvent(new CustomEvent('auruah:pause',{detail:{paused}}));schedule();});
replay.addEventListener('click',()=>{time=0;turnX=turnY=0;paused=false;document.dispatchEvent(new CustomEvent('auruah:replay'));schedule();});
document.addEventListener('auruah:audio-sync',event=>{
  if(event.detail.first)time=0;
  player.currentTime=time%DURATION;
  draw();
});
reduced.addEventListener('change',schedule);
document.addEventListener('visibilitychange',schedule);
world.addEventListener('pointermove',event=>{
  if(paused||reduced.matches||event.pointerType==='touch')return;
  pointerX=event.clientX/width*2-1;pointerY=event.clientY/height*2-1;
},{passive:true});
world.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
stage.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||reduced.matches)return;
  drag={x:event.clientX,y:event.clientY,turnX,turnY,id:event.pointerId};stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  turnY=Math.max(-.8,Math.min(.8,drag.turnY+(event.clientX-drag.x)*.004));
  turnX=Math.max(-.5,Math.min(.5,drag.turnX+(event.clientY-drag.y)*.004));
  if(paused)draw();
},{passive:true});
const endDrag=()=>{drag=null;};
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);stage.addEventListener('lostpointercapture',endDrag);
stage.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)||reduced.matches)return;
  event.preventDefault();
  if(event.key==='Home'){turnX=turnY=0;}
  else if(event.key==='ArrowLeft')turnY=Math.max(-.8,turnY-.12);
  else if(event.key==='ArrowRight')turnY=Math.min(.8,turnY+.12);
  else turnX=Math.max(-.5,Math.min(.5,turnX+(event.key==='ArrowUp'?-.1:.1)));
  if(paused)draw();
});
control.hidden=replay.hidden=false;resize();
function showPoster(){model=null;stage.classList.remove('model-ready');world.dataset.renderer='image';schedule();}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();showPoster();});
async function loadModel(){
  try{
    const context=canvas.getContext('webgl2',{alpha:true,antialias:!mobile,powerPreference:'low-power'});
    if(!context)return;
    const {createCoinModel}=await import('./minted-coin.js?v=teaser1');
    const view=await createCoinModel(canvas,context,mobile);
    if(context.isContextLost())return;
    model=view;model.resize(stage.clientWidth,stage.clientHeight);draw();
    stage.classList.add('model-ready');world.dataset.renderer='webgl';
  }catch(error){showPoster();}
}
loadModel();
