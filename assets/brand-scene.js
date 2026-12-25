const world=document.querySelector('#world');
const stage=document.querySelector('#coin-stage');
const poster=document.querySelector('#coin-poster');
const canvas=document.querySelector('#coin-canvas');
const dustCanvas=document.querySelector('#aura-dust');
const control=document.querySelector('#motion-toggle');
const label=document.querySelector('#motion-label');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 760px)').matches;
const ctx=dustCanvas.getContext('2d');
let width=1,height=1,time=0,last=0,frame=0,paused=reduced.matches,model=null;
let pointerX=0,pointerY=0,px=0,py=0,turnX=0,turnY=0,drag=null;
let seed=629;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
const particles=Array.from({length:mobile?35:65},()=>({x:random(),y:random(),depth:.2+random()*.8,size:.3+random()*1.25,phase:random()*Math.PI*2,speed:.004+random()*.009}));
const sprite=document.createElement('canvas');sprite.width=sprite.height=32;
const brush=sprite.getContext('2d');
if(brush){const glow=brush.createRadialGradient(16,16,0,16,16,16);glow.addColorStop(0,'#edf2ff');glow.addColorStop(.13,'#c4d1e6');glow.addColorStop(.4,'#879ab760');glow.addColorStop(1,'#879ab700');brush.fillStyle=glow;brush.fillRect(0,0,32,32);}
world.dataset.renderer='image';
function updateControl(){
  world.dataset.motion=paused||document.hidden?'paused':'playing';
  control.setAttribute('aria-pressed',String(paused));
  label.textContent=paused?'모션 재생':'모션 멈추기';
}
function draw(){
  px+=(pointerX-px)*.055;py+=(pointerY-py)*.055;
  const breath=1+Math.sin(time*.38)*.005;
  const x=turnX+py*.09+Math.sin(time*.29)*.035;
  const y=turnY+px*.14+Math.sin(time*.16)*.07;
  const lift=Math.sin(time*.42)*4;
  // The approved coin image is the immediate fallback on devices without WebGL.
  poster.style.transform=`translate3d(${px*7}px,${lift}px,0) rotateX(${-x*57.3}deg) rotateY(${Math.sin(y)*13}deg) rotateZ(${Math.sin(time*.17)*1.2}deg) scale(${breath})`;
  if(model)model.draw({time,rotationX:x,rotationY:y,breath});
  if(!ctx)return;
  ctx.clearRect(0,0,width,height);ctx.globalCompositeOperation='lighter';
  for(const p of particles){
    const yPos=((p.y-time*p.speed)%1+1)%1;
    const xPos=p.x*width+Math.sin(time*.15+p.phase)*width*.018+px*p.depth*9;
    const radius=p.size*(1+p.depth)*3;
    ctx.globalAlpha=(.12+(Math.sin(time*.48+p.phase)+1)*.16)*p.depth;
    ctx.drawImage(sprite,xPos-radius,yPos*height-radius,radius*2,radius*2);
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function tick(now){
  frame=0;if(paused||document.hidden)return;
  if(!last)last=now;
  const delta=now-last;
  if(delta>=1000/(mobile?30:45)){time+=Math.min(delta/1000,.08);last=now;draw();}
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
control.addEventListener('click',()=>{paused=!paused;schedule();});
reduced.addEventListener('change',()=>{paused=reduced.matches;schedule();});
document.addEventListener('visibilitychange',schedule);
world.addEventListener('pointermove',event=>{
  if(paused||event.pointerType==='touch')return;
  pointerX=event.clientX/width*2-1;pointerY=event.clientY/height*2-1;
},{passive:true});
world.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
stage.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  drag={x:event.clientX,y:event.clientY,turnX,turnY,id:event.pointerId};stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  turnY=Math.max(-1.15,Math.min(1.15,drag.turnY+(event.clientX-drag.x)*.006));
  turnX=Math.max(-.65,Math.min(.65,drag.turnX+(event.clientY-drag.y)*.005));
  if(paused)draw();
},{passive:true});
const endDrag=()=>{drag=null;};
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);stage.addEventListener('lostpointercapture',endDrag);
stage.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))return;
  event.preventDefault();
  if(event.key==='Home'){turnX=turnY=0;}
  else if(event.key==='ArrowLeft')turnY=Math.max(-1.15,turnY-.15);
  else if(event.key==='ArrowRight')turnY=Math.min(1.15,turnY+.15);
  else turnX=Math.max(-.65,Math.min(.65,turnX+(event.key==='ArrowUp'?-.1:.1)));
  if(paused)draw();
});
control.hidden=false;resize();
function showPoster(){
  model=null;stage.classList.remove('model-ready');world.dataset.renderer='image';schedule();
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();showPoster();});
async function loadModel(){
  try{
    const context=canvas.getContext('webgl2',{alpha:true,antialias:!mobile,powerPreference:'low-power'});
    if(!context)return;
    const {createCoinModel}=await import('./minted-coin.js?v=au2');
    const view=await createCoinModel(canvas,context,mobile);
    if(context.isContextLost())return;
    model=view;model.resize(stage.clientWidth,stage.clientHeight);draw();
    stage.classList.add('model-ready');world.dataset.renderer='webgl';
  }catch(error){showPoster();}
}
loadModel();
