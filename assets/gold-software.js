// Project the same kind of Three.js geometry on a 2D canvas when WebGL is unavailable.
// No graphics settings need to change on the visitor's device.
export function startSoftwareScene({THREE,stage,canvas,control,hero,reduced,mobile}) {
  const surface=document.createElement('canvas');surface.id=canvas.id;surface.setAttribute('aria-hidden','true');canvas.replaceWith(surface);
  const ctx=surface.getContext('2d',{alpha:true});
  if(!ctx){control.hidden=true;return;}
  let width=1,height=1,focal=1,time=0,last=0,frame=0,visible=true,paused=reduced.matches;
  let pointerX=0,pointerY=0,px=0,py=0;
  const rotation=new THREE.Matrix4();const localRotation=new THREE.Matrix4();const combined=new THREE.Matrix4();
  const cameraDistance=9.8;
  let seed=149;const random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
  const meshes=[];
  const addMesh=(geometry,tint,spin=true)=>{
    const flat=geometry.index?geometry.toNonIndexed():geometry;
    const a=flat.attributes.position;const triangles=[];
    for(let i=0;i<a.count;i+=3){triangles.push({v:[0,1,2].map(j=>new THREE.Vector3(a.getX(i+j),a.getY(i+j),a.getZ(i+j))),tint,grain:.99+random()*.02});}
    meshes.push({triangles,spin});
  };
  const torus=new THREE.TorusGeometry(1.7,.3,mobile?16:24,mobile?88:128);
  const position=torus.attributes.position;
  for(let i=0;i<position.count;i++){
    const a=Math.atan2(position.getY(i),position.getX(i));position.setZ(i,position.getZ(i)+.29*Math.sin(a*3)+.06*Math.sin(a*7));
  }
  addMesh(torus,[213,163,76]);
  addMesh(new THREE.TorusGeometry(1.3,.028,6,90),[235,195,120]);
  const back=new THREE.TorusGeometry(1.9,.055,8,110);back.rotateX(.38);back.rotateY(-.2);addMesh(back,[159,119,60]);
  const glyph=new THREE.Shape();[[-.68,-.38],[0,.91],[.68,-.38],[.3,-.38],[0,.2],[-.3,-.38]].forEach(([x,y],i)=>i?glyph.lineTo(x,y):glyph.moveTo(x,y));glyph.closePath();
  const inset=new THREE.Shape();inset.moveTo(-.23,-.26);inset.lineTo(0,-.71);inset.lineTo(.23,-.26);inset.closePath();
  const emblem=new THREE.ExtrudeGeometry([glyph,inset],{depth:.15,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,steps:1});emblem.translate(0,0,.15);addMesh(emblem,[222,181,106],false);
  const dust=Array.from({length:mobile?135:260},()=>({x:(random()-.5)*12,y:(random()-.5)*8,z:(random()-.5)*5,r:.3+random()*.8,phase:random()*6.28}));
  const shards=Array.from({length:mobile?18:28},()=>({a:random()*6.28,r:2.2+random()*.6,z:(random()-.5)*2,s:1+random()*2}));
  const project=v=>{const scale=focal/(cameraDistance-v.z);return{x:width/2+v.x*scale,y:height/2-v.y*scale,z:v.z};};
  const light=new THREE.Vector3(-.5,.75,1).normalize();
  const rim=new THREE.Vector3(.75,.2,-.35).normalize();
  const ab=new THREE.Vector3(),ac=new THREE.Vector3(),normal=new THREE.Vector3();
  const path=(points,color,alpha,lineWidth=.6)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.globalAlpha=alpha;ctx.stroke();ctx.globalAlpha=1;};
  const draw=()=>{
    ctx.clearRect(0,0,width,height);
    px+=(pointerX-px)*.055;py+=(pointerY-py)*.055;
    const pulse=1+Math.sin(time*.72)*.025;
    rotation.makeRotationFromEuler(new THREE.Euler(.12+py*.15,.24+px*.23,-.16+Math.sin(time*.15)*.04));
    const halo=ctx.createRadialGradient(width/2,height/2,0,width/2,height/2,height*.42);halo.addColorStop(0,'#d8a75211');halo.addColorStop(.55,'#a4722710');halo.addColorStop(1,'#a4722700');ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
    for(const p of dust){const v=new THREE.Vector3(p.x+Math.sin(time*.07+p.phase)*.12,p.y+Math.sin(time*.12+p.phase)*.1,p.z);const q=project(v);ctx.globalAlpha=.18+(Math.sin(time*.3+p.phase)+1)*.18;ctx.fillStyle='#d8bb7a';ctx.beginPath();ctx.arc(q.x,q.y,p.r,0,6.28);ctx.fill();}ctx.globalAlpha=1;
    for(let n=0;n<3;n++){
      const matrix=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.92+n*.38,.2+n*.4+time*.025,-.5+n*.5));
      const points=[];for(let i=0;i<=160;i++){const a=i/160*Math.PI*2;points.push(project(new THREE.Vector3(Math.cos(a)*(2.45+n*.15),Math.sin(a)*(2.45+n*.15),0).applyMatrix4(matrix)));}
      path(points,n===1?'#c0cfcc':'#bd9a60',n===1?.16:.3,.7);
    }
    const faces=[];
    for(const mesh of meshes){
      localRotation.makeRotationZ(mesh.spin?time*.035:0);combined.multiplyMatrices(rotation,localRotation);
      for(const triangle of mesh.triangles){
        const v=triangle.v.map(p=>p.clone().multiplyScalar(pulse).applyMatrix4(combined));
        ab.subVectors(v[1],v[0]);ac.subVectors(v[2],v[0]);normal.crossVectors(ab,ac).normalize();
        if(normal.z<-.05)continue;
        const diff=Math.max(0,normal.dot(light));const edge=Math.max(0,normal.dot(rim));
        // Wide reflection bands and a narrow specular lobe give gold a polished edge.
        const band=Math.pow(Math.max(0,Math.cos(normal.x*4-normal.y*2.4-.45)),18)*.37;
        const spec=Math.pow(Math.max(0,normal.dot(light)),32)*.8;
        const shade=(.16+diff*.68+edge*.28+band)*triangle.grain;
        const color=triangle.tint.map((channel,i)=>Math.min(255,Math.round(channel*shade+(i===2?180:255)*spec)));
        faces.push({points:v.map(project),depth:(v[0].z+v[1].z+v[2].z)/3,color:`rgb(${color.join(',')})`});
      }
    }
    faces.sort((a,b)=>a.depth-b.depth);
    for(const face of faces){const p=face.points;ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);ctx.lineTo(p[1].x,p[1].y);ctx.lineTo(p[2].x,p[2].y);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=face.color;ctx.lineWidth=.45;ctx.fill();ctx.stroke();}
    for(const shard of shards){const a=shard.a+time*.035;const q=project(new THREE.Vector3(Math.cos(a)*shard.r,Math.sin(a)*shard.r*.8,shard.z));ctx.save();ctx.translate(q.x,q.y);ctx.rotate(a+time*.1);ctx.fillStyle='#d8ba77';ctx.globalAlpha=.35+(Math.sin(a*3)+1)*.25;ctx.beginPath();ctx.moveTo(0,-shard.s);ctx.lineTo(shard.s*.5,0);ctx.lineTo(0,shard.s);ctx.lineTo(-shard.s*.5,0);ctx.closePath();ctx.fill();ctx.restore();}
    ctx.globalAlpha=1;
  };
  const animate=now=>{frame=0;if(paused||!visible||document.hidden)return;if(!last)last=now;const delta=now-last;if(delta>1000/(mobile?24:30)){time+=Math.min(delta/1000,.08);last=now;draw();}frame=requestAnimationFrame(animate);};
  const schedule=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw();if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(animate);};
  const resize=()=>{width=stage.clientWidth;height=stage.clientHeight;if(!width||!height)return;const ratio=Math.min(devicePixelRatio,1.5);surface.width=width*ratio;surface.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);focal=height/(2*Math.tan(38*Math.PI/360));if(width/height<.85)focal*=.88;schedule();};
  const update=()=>{control.setAttribute('aria-pressed',String(paused));control.querySelector('span').textContent=paused?'모션 재생':'모션 멈추기';};
  new ResizeObserver(resize).observe(stage);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(hero);
  document.addEventListener('visibilitychange',schedule);
  hero.addEventListener('pointermove',event=>{if(paused||event.pointerType==='touch')return;const rect=hero.getBoundingClientRect();pointerX=(event.clientX-rect.left)/rect.width*2-1;pointerY=(event.clientY-rect.top)/rect.height*2-1;},{passive:true});
  hero.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
  control.addEventListener('click',()=>{paused=!paused;update();schedule();});reduced.addEventListener('change',()=>{paused=reduced.matches;update();schedule();});
  resize();update();control.hidden=false;stage.classList.add('is-ready');stage.dataset.renderer='software';
}
