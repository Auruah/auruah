import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// The glyph outlines and all relief geometry are local: no third-party model requests.
export async function createCoinModel(canvas,context,mobile){
  const gold=document.documentElement.dataset.metal==='gold';
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:!mobile,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
  renderer.setClearColor(0,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.2;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(33,1,.1,30);
  camera.position.set(0,0,6.5);
  const studio=document.createElement('canvas');studio.width=1024;studio.height=512;
  const ctx=studio.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,512);
  gradient.addColorStop(0,'#656b77');gradient.addColorStop(.38,'#161b23');gradient.addColorStop(.7,'#040609');gradient.addColorStop(1,'#434955');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
  for(const [x,y,w,h,c] of [[90,70,190,200,'#ffffff'],[710,140,62,240,'#e4edff'],[410,30,190,42,'#bac8da'],[310,360,280,45,'#737c8c']]){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  }
  const env=new THREE.CanvasTexture(studio);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;
  const pmrem=new THREE.PMREMGenerator(renderer);const envTarget=pmrem.fromEquirectangular(env);scene.environment=envTarget.texture;env.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xe6edff,0x171a21,1.1));
  const key=new THREE.DirectionalLight(0xffffff,3.8);key.position.set(-3,4,6);scene.add(key);
  const fill=new THREE.DirectionalLight(0xdde6ff,1.25);fill.position.set(3,-1,5);scene.add(fill);
  const edge=new THREE.DirectionalLight(0xffffff,2);edge.position.set(3,2,-3);scene.add(edge);

  const noise=document.createElement('canvas');noise.width=noise.height=512;
  const nc=noise.getContext('2d');const pixels=nc.createImageData(512,512);
  let seed=73;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
  for(let i=0;i<pixels.data.length;i+=4){const v=118+random()*22;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}
  nc.putImageData(pixels,0,0);
  const texture=new THREE.CanvasTexture(noise);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(5,5);
  const metal=gold?0xd6a54d:0xaab4c3;
  const polished=new THREE.MeshStandardMaterial({color:metal,metalness:1,roughness:.17,envMapIntensity:1.65});
  const satin=new THREE.MeshStandardMaterial({color:gold?0xd6ae63:0xbac2cd,metalness:.93,roughness:.36,bumpMap:texture,bumpScale:.0015,envMapIntensity:1.1});
  const faceMaterial=new THREE.MeshStandardMaterial({color:gold?0xe9bf72:0xcdd3dd,metalness:.92,roughness:.32,bumpMap:texture,bumpScale:.001,envMapIntensity:1.3});
  const pivot=new THREE.Group();scene.add(pivot);
  const facets=mobile?128:192;
  const body=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,.15,facets),satin);body.rotation.x=Math.PI/2;pivot.add(body);
  const face=new THREE.Mesh(new THREE.CircleGeometry(1.578,facets),satin);face.position.z=.077;pivot.add(face);
  for(const [r,t,z] of [[1.582,.022,.088],[1.515,.008,.087],[1.255,.01,.091]]){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,facets),polished);ring.position.z=z;pivot.add(ring);
  }
  const reedGeometry=new THREE.BoxGeometry(.013,.02,.126);
  const reeds=new THREE.InstancedMesh(reedGeometry,polished,192);const dummy=new THREE.Object3D();
  for(let i=0;i<192;i++){const a=i*Math.PI*2/192;dummy.position.set(Math.cos(a)*1.6,Math.sin(a)*1.6,0);dummy.rotation.set(0,0,a-Math.PI/2);dummy.updateMatrix();reeds.setMatrixAt(i,dummy.matrix);}
  pivot.add(reeds);
  const response=await fetch(new URL('./brand/au-glyphs.json',import.meta.url));
  if(!response.ok)throw new Error('Coin lettering unavailable');
  const glyphs=await response.json();
  const outlines=new Map();
  for(const [ch,glyph] of Object.entries(glyphs)){
    const path=new THREE.ShapePath();
    for(const [op,...p] of glyph.commands){if(op==='M')path.moveTo(...p);else if(op==='L')path.lineTo(...p);else if(op==='Q')path.quadraticCurveTo(...p);else path.bezierCurveTo(...p);}
    outlines.set(ch,path.toShapes());
  }
  const textPieces=[];
  const glyphGeometry=(ch,size,depth)=>{
    const shapes=outlines.get(ch);
    if(!shapes?.length)return null;
    // Build at the actual glyph size so every bevel has a consistent physical width.
    const shapePath=new THREE.ShapePath();
    for(const [op,...p] of glyphs[ch].commands){const q=p.map(v=>v*size);if(op==='M')shapePath.moveTo(...q);else if(op==='L')shapePath.lineTo(...q);else if(op==='Q')shapePath.quadraticCurveTo(...q);else shapePath.bezierCurveTo(...q);}
    return new THREE.ExtrudeGeometry(shapePath.toShapes(),{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:Math.min(.009,size*.018),bevelThickness:Math.min(.007,size*.014),curveSegments:mobile?4:7});
  };
  const widthOf=(text,size,tracking=0)=>[...text].reduce((n,c)=>n+glyphs[c].advance*size+tracking,0)-tracking;
  function straightText(text,size,y,depth,tracking=0){
    let x=-widthOf(text,size,tracking)/2;
    for(const ch of text){const g=glyphGeometry(ch,size,depth);if(g){g.translate(x,y,.089);textPieces.push(g);}x+=glyphs[ch].advance*size+tracking;}
  }
  straightText('Au',1.48,-.36,.039,-.025);
  straightText('AURUAH',.165,-.68,.014,.013);
  const phrase='RUAH = AURUM',radius=1.38,count=10;
  const size=.096;
  for(let repeat=0;repeat<count;repeat++){
    const center=repeat*Math.PI*2/count;
    let distance=-widthOf(phrase,size)/2;
    for(const ch of phrase){
      const advance=glyphs[ch].advance*size;
      const angle=center+(distance+advance/2)/radius;
      const g=glyphGeometry(ch,size,.012);
      if(g){g.translate(-advance/2,0,0);g.rotateZ(-angle);g.translate(Math.sin(angle)*radius,Math.cos(angle)*radius,.089);textPieces.push(g);}
      distance+=advance;
    }
    const a=center+Math.PI/count;
    const diamond=new THREE.BoxGeometry(.028,.028,.014);diamond.rotateZ(Math.PI/4-a);diamond.translate(Math.sin(a)*1.415,Math.cos(a)*1.415,.096);
    const mesh=new THREE.Mesh(diamond,polished);pivot.add(mesh);
  }
  // Keep the two ExtrudeGeometry material groups when batching the relief.
  for(const geometry of textPieces){const mesh=new THREE.Mesh(geometry,[faceMaterial,polished]);pivot.add(mesh);}
  // A blank satin reverse with structural concentric edges; the face remains the focus.
  const reverse=new THREE.Mesh(new THREE.CircleGeometry(1.578,facets),satin);reverse.rotation.y=Math.PI;reverse.position.z=-.077;pivot.add(reverse);
  return{
    resize(w,h){if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
    draw({time,rotationX,rotationY,breath}){
      pivot.rotation.set(rotationX,rotationY,Math.sin(time*.11)*.012);
      pivot.position.y=Math.sin(time*.42)*.025;
      pivot.scale.setScalar(breath);
      key.position.x=-3+Math.sin(time*.12)*.6;
      renderer.render(scene,camera);
    }
  };
}
