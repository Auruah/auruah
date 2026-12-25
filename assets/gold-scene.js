import * as THREE from './vendor/three.module.js';
import { startSoftwareScene } from './gold-software.js';

const stage = document.querySelector('#gold-stage');
const canvas = document.querySelector('#gold-canvas');
const control = document.querySelector('#motion-toggle');
const hero = document.querySelector('.breath-hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 760px)').matches;

try {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:!mobile,powerPreference:'low-power'});
  if(!context)throw new Error('Software rendering required');
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: !mobile, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 1.8));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 70);
  camera.position.set(0, 0.1, 9.8);

  // A procedural studio reflection map keeps the scene entirely self-hosted.
  const lightCanvas = document.createElement('canvas');
  lightCanvas.width = 1024; lightCanvas.height = 512;
  const lightCtx = lightCanvas.getContext('2d');
  const backdrop = lightCtx.createLinearGradient(0, 0, 0, 512);
  backdrop.addColorStop(0, '#777e81'); backdrop.addColorStop(.42, '#292c2f');
  backdrop.addColorStop(.55, '#0c0e10'); backdrop.addColorStop(1, '#292013');
  lightCtx.fillStyle = backdrop; lightCtx.fillRect(0, 0, 1024, 512);
  const softbox = (x,y,w,h,color) => {
    const gradient=lightCtx.createRadialGradient(x,y,0,x,y,w);
    gradient.addColorStop(0,color); gradient.addColorStop(.45,color); gradient.addColorStop(1,'rgba(0,0,0,0)');
    lightCtx.fillStyle=gradient; lightCtx.save(); lightCtx.translate(x,y);lightCtx.scale(1,h/w);lightCtx.translate(-x,-y);lightCtx.fillRect(x-w,y-w,w*2,w*2);lightCtx.restore();
  };
  softbox(170,160,135,90,'#fff4d9'); softbox(750,210,60,200,'#fffaf0'); softbox(450,70,170,35,'#e7edf1');
  lightCtx.fillStyle='#e7c38b';lightCtx.fillRect(965,180,10,170);
  const environment=new THREE.CanvasTexture(lightCanvas);
  environment.mapping=THREE.EquirectangularReflectionMapping;environment.colorSpace=THREE.SRGBColorSpace;
  const pmrem=new THREE.PMREMGenerator(renderer);
  const environmentTarget=pmrem.fromEquirectangular(environment);
  scene.environment=environmentTarget.texture;
  environment.dispose();pmrem.dispose();

  let seed=71;
  const random=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
  const surfaceCanvas=document.createElement('canvas');surfaceCanvas.width=256;surfaceCanvas.height=256;
  const surfaceCtx=surfaceCanvas.getContext('2d');
  surfaceCtx.fillStyle='#888';surfaceCtx.fillRect(0,0,256,256);
  for(let i=0;i<14000;i++){
    const shade=70+Math.floor(random()*110);
    surfaceCtx.fillStyle=`rgb(${shade},${shade},${shade})`;
    const radius=.15+random()*1.8;surfaceCtx.beginPath();surfaceCtx.arc(random()*256,random()*256,radius,0,Math.PI*2);surfaceCtx.fill();
  }
  const surfaceMap=new THREE.CanvasTexture(surfaceCanvas);surfaceMap.wrapS=surfaceMap.wrapT=THREE.RepeatWrapping;surfaceMap.repeat.set(4,2);
  const gold=new THREE.MeshStandardMaterial({color:0xcfa658,metalness:1,roughness:.28,envMapIntensity:1.5,bumpMap:surfaceMap,bumpScale:.022});
  const polished=new THREE.MeshStandardMaterial({color:0xf0cd8b,metalness:1,roughness:.16,envMapIntensity:1.8});
  const antique=new THREE.MeshStandardMaterial({color:0x91703d,metalness:.94,roughness:.45,envMapIntensity:1.2,bumpMap:surfaceMap,bumpScale:.055});
  scene.add(new THREE.HemisphereLight(0xdce6ed,0x372011,2.1));
  const key=new THREE.DirectionalLight(0xffedc4,4.3);key.position.set(-3,5,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0xc1d9ef,2.2);rim.position.set(4,1,-3);scene.add(rim);
  const warm=new THREE.PointLight(0xffc16b,28,18);warm.position.set(-3,-2,3);scene.add(warm);

  const sculpture=new THREE.Group();scene.add(sculpture);
  const relic=new THREE.Group();sculpture.add(relic);
  const ringGeometry=new THREE.TorusGeometry(1.7,.3,mobile?20:32,mobile?140:240);
  const positions=ringGeometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),angle=Math.atan2(y,x);
    positions.setZ(i,positions.getZ(i)+.29*Math.sin(angle*3)+.06*Math.sin(angle*7));
  }
  ringGeometry.computeVertexNormals();
  const mainRing=new THREE.Mesh(ringGeometry,gold);relic.add(mainRing);
  const innerRim=new THREE.Mesh(new THREE.TorusGeometry(1.29,.025,8,140),polished);relic.add(innerRim);
  const backRing=new THREE.Mesh(new THREE.TorusGeometry(1.87,.065,12,170),antique);backRing.rotation.set(.42,-.19,0);relic.add(backRing);
  // Small raised ridges recall a hand-worked ancient artefact.
  const detailGeometry=new THREE.BoxGeometry(.012,.10,.034);
  const details=new THREE.InstancedMesh(detailGeometry,polished,96);
  const dummy=new THREE.Object3D();
  for(let i=0;i<96;i++){
    const a=i/96*Math.PI*2;
    dummy.position.set(Math.cos(a)*1.7,Math.sin(a)*1.7,.301+.29*Math.sin(a*3)+.06*Math.sin(a*7));
    dummy.rotation.set(0,0,a-Math.PI/2);dummy.updateMatrix();details.setMatrixAt(i,dummy.matrix);
  }
  relic.add(details);

  const emblem=new THREE.Group();
  const glyph=new THREE.Shape();
  [[-.68,-.38],[0,.91],[.68,-.38],[.3,-.38],[0,.2],[-.3,-.38]].forEach(([x,y],i)=>i?glyph.lineTo(x,y):glyph.moveTo(x,y));glyph.closePath();
  const inset=new THREE.Shape();inset.moveTo(-.23,-.26);inset.lineTo(0,-.71);inset.lineTo(.23,-.26);inset.closePath();
  const logoGeometry=new THREE.ExtrudeGeometry([glyph,inset],{depth:.12,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3,steps:1});
  const logo=new THREE.Mesh(logoGeometry,polished);logo.position.z=.15;emblem.add(logo);sculpture.add(emblem);

  const paths=new THREE.Group();scene.add(paths);
  for(let n=0;n<3;n++){
    const points=[];
    for(let i=0;i<=220;i++){
      const a=i/220*Math.PI*2;
      points.push(new THREE.Vector3(Math.cos(a)*(2.45+n*.15),Math.sin(a)*(2.45+n*.15),0));
    }
    const geometry=new THREE.BufferGeometry().setFromPoints(points);
    const line=new THREE.LineLoop(geometry,new THREE.LineBasicMaterial({color:n===1?0xc9d6d4:0xba9452,transparent:true,opacity:n===1?.12:.25}));
    line.rotation.set(.92+n*.38,.2+n*.4,-.5+n*.5);paths.add(line);
  }

  const shardCount=mobile?24:42;
  const shardGeometry=new THREE.OctahedronGeometry(.045,0);
  const shards=new THREE.InstancedMesh(shardGeometry,polished,shardCount);scene.add(shards);
  const shardData=Array.from({length:shardCount},()=>({a:random()*Math.PI*2,r:2.15+random()*.8,z:(random()-.5)*1.7,s:.35+random()*1.8}));

  const dustCount=mobile?500:1150;
  const dustGeometry=new THREE.BufferGeometry();const dustPositions=new Float32Array(dustCount*3);const dustColors=new Float32Array(dustCount*3);
  for(let i=0;i<dustCount;i++){
    dustPositions[i*3]=(random()-.5)*11;dustPositions[i*3+1]=(random()-.5)*8;dustPositions[i*3+2]=(random()-.5)*6;
    const tint=new THREE.Color().setHSL(.105+random()*.025,.3+random()*.4,.35+random()*.4);tint.toArray(dustColors,i*3);
  }
  dustGeometry.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));dustGeometry.setAttribute('color',new THREE.BufferAttribute(dustColors,3));
  const pointCanvas=document.createElement('canvas');pointCanvas.width=32;pointCanvas.height=32;const pointCtx=pointCanvas.getContext('2d');
  const pointGradient=pointCtx.createRadialGradient(16,16,0,16,16,16);pointGradient.addColorStop(0,'#fff');pointGradient.addColorStop(.17,'#fff');pointGradient.addColorStop(.42,'#ffffff70');pointGradient.addColorStop(1,'#ffffff00');pointCtx.fillStyle=pointGradient;pointCtx.fillRect(0,0,32,32);
  const pointMap=new THREE.CanvasTexture(pointCanvas);
  const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({size:mobile?.037:.03,map:pointMap,vertexColors:true,transparent:true,opacity:.58,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);

  // The distant orbital grid anchors the floating sculpture without a heavy floor.
  const grid=new THREE.PolarGridHelper(5,12,9,100,0x4e493b,0x4e493b);
  grid.position.y=-2.8;grid.material.transparent=true;grid.material.opacity=.17;scene.add(grid);
  let paused=reduced.matches,visible=true,lost=false,frame=0,last=0,time=0;
  let pointerX=0,pointerY=0,smoothedX=0,smoothedY=0;
  const setControl=()=>{control.setAttribute('aria-pressed',String(paused));control.querySelector('span').textContent=paused?'모션 재생':'모션 멈추기';};
  const draw=()=>{
    const breath=1+Math.sin(time*.72)*.025;
    smoothedX+=(pointerX-smoothedX)*.035;smoothedY+=(pointerY-smoothedY)*.035;
    sculpture.scale.setScalar(breath);
    sculpture.rotation.set(.12+smoothedY*.15,.2+smoothedX*.23,-.16+Math.sin(time*.15)*.045);
    sculpture.position.y=Math.sin(time*.42)*.07;
    relic.rotation.z=time*.035;
    emblem.rotation.y=Math.sin(time*.2)*.07;
    paths.rotation.y=time*.035;paths.rotation.z=-time*.013;
    dust.rotation.y=time*.012;dust.rotation.z=time*.004;
    warm.intensity=26+Math.sin(time*.72)*4;
    shardData.forEach((item,i)=>{
      const a=item.a+time*.035;
      dummy.position.set(Math.cos(a)*item.r,Math.sin(a)*item.r*.8,item.z);
      dummy.rotation.set(a+time*.07,a*.5,time*.1);dummy.scale.setScalar(item.s);dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix);
    });shards.instanceMatrix.needsUpdate=true;
    renderer.render(scene,camera);
  };
  const animate=now=>{
    frame=0;if(paused||!visible||document.hidden||lost)return;
    if(!last)last=now;
    const delta=now-last;
    if(delta>=1000/(mobile?30:45)){time+=Math.min(delta/1000,.06);last=now;draw();}
    frame=requestAnimationFrame(animate);
  };
  const schedule=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(!lost)draw();if(!paused&&visible&&!document.hidden&&!lost)frame=requestAnimationFrame(animate);};
  const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=camera.aspect<.85?11:9.8;camera.updateProjectionMatrix();schedule();};
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:0}).observe(hero);
  document.addEventListener('visibilitychange',schedule);
  hero.addEventListener('pointermove',event=>{if(paused||event.pointerType==='touch')return;const rect=hero.getBoundingClientRect();pointerX=(event.clientX-rect.left)/rect.width*2-1;pointerY=(event.clientY-rect.top)/rect.height*2-1;},{passive:true});
  hero.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
  control.addEventListener('click',()=>{paused=!paused;setControl();schedule();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;setControl();schedule();});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;stage.classList.remove('is-ready');control.hidden=true;schedule();});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();stage.classList.add('is-ready');control.hidden=false;});
  resize();setControl();control.hidden=false;stage.classList.add('is-ready');
} catch(error) {
  startSoftwareScene({ THREE, stage, canvas, control, hero, reduced, mobile });
}
