import * as THREE from './vendor/three.module.js';

// Local coin geometry with the approved artwork mapped to its face.
export async function createCoinModel(canvas,context,mobile){
  // AURUAH is gold; its physical material is not a theme toggle.
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:!mobile,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
  renderer.setClearColor(0,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.2;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(33,1,.1,30);
  camera.position.set(0,0,6.5);
  const studio=document.createElement('canvas');studio.width=1024;studio.height=512;
  const ctx=studio.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,512);
  gradient.addColorStop(0,'#353535');gradient.addColorStop(.38,'#181818');gradient.addColorStop(.7,'#0a0a0a');gradient.addColorStop(1,'#343434');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
  for(const [x,y,w,h,c] of [[100,60,130,200,'#ffffff'],[745,120,24,260,'#eeeeee'],[440,35,160,22,'#c2c2c2'],[320,390,230,22,'#787878']]){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  }
  const env=new THREE.CanvasTexture(studio);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;
  const pmrem=new THREE.PMREMGenerator(renderer);const envTarget=pmrem.fromEquirectangular(env);scene.environment=envTarget.texture;scene.environmentRotation.y=.45;env.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x171a21,.5));
  const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(-3,4,2.5);key.castShadow=true;key.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);key.shadow.camera.left=-2.2;key.shadow.camera.right=2.2;key.shadow.camera.top=2.2;key.shadow.camera.bottom=-2.2;key.shadow.camera.near=.1;key.shadow.camera.far=15;key.shadow.bias=-.0001;scene.add(key);
  const fill=new THREE.DirectionalLight(0xffffff,.65);fill.position.set(3,-1,5);scene.add(fill);
  const edge=new THREE.DirectionalLight(0xffffff,2);edge.position.set(3,2,-3);scene.add(edge);

  const noise=document.createElement('canvas');noise.width=noise.height=512;
  const nc=noise.getContext('2d');const pixels=nc.createImageData(512,512);
  let seed=73;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
  for(let i=0;i<pixels.data.length;i+=4){const v=118+random()*22;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}
  nc.putImageData(pixels,0,0);
  const texture=new THREE.CanvasTexture(noise);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(5,5);
  const metal=0xd6a54d;
  const polished=new THREE.MeshStandardMaterial({color:metal,metalness:1,roughness:.17,envMapIntensity:1.25});
  const satin=new THREE.MeshStandardMaterial({color:0xd6ae63,metalness:.93,roughness:.3,bumpMap:texture,bumpScale:.0015,envMapIntensity:1.1});
  const pivot=new THREE.Group();scene.add(pivot);
  const facets=mobile?128:192;
  const body=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,.15,facets),satin);body.rotation.x=Math.PI/2;pivot.add(body);
  const image=await new THREE.ImageLoader().loadAsync(new URL('./brand/coin-au.webp',import.meta.url).href);
  const art=document.createElement('canvas');art.width=art.height=1536;
  const ac=art.getContext('2d');ac.filter='none';
  ac.drawImage(image,image.width*.062,image.height*.06,image.width*.84,image.height*.84,0,0,1536,1536);
  const artwork=new THREE.CanvasTexture(art);artwork.colorSpace=THREE.SRGBColorSpace;artwork.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const artMaterial=new THREE.MeshStandardMaterial({map:artwork,metalness:.12,roughness:.72,emissive:0xffffff,emissiveMap:artwork,emissiveIntensity:.48});
  const lightUniforms={uReveal:{value:1},uSweep:{value:.5},uSweepStrength:{value:0}};
  artMaterial.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,lightUniforms);
    shader.fragmentShader='uniform float uReveal; uniform float uSweep; uniform float uSweepStrength;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
      float beam = exp(-pow((vMapUv.x + vMapUv.y * .2 - uSweep * 1.2) / .075, 2.0));
      float rim = smoothstep(.425, .5, distance(vMapUv, vec2(.5)));
      float raking = beam * uSweepStrength * .65;
      gl_FragColor.rgb *= pow(max(uReveal, raking + rim * .055), 2.0);
    `);
  };
  const face=new THREE.Mesh(new THREE.CircleGeometry(1.578,facets),artMaterial);face.position.z=.08;pivot.add(face);
  for(const [r,t,z] of [[1.589,.016,.083]]){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,facets),polished);ring.position.z=z;pivot.add(ring);
  }
  const reedGeometry=new THREE.BoxGeometry(.013,.02,.126);
  const reeds=new THREE.InstancedMesh(reedGeometry,polished,192);const dummy=new THREE.Object3D();
  for(let i=0;i<192;i++){const a=i*Math.PI*2/192;dummy.position.set(Math.cos(a)*1.6,Math.sin(a)*1.6,0);dummy.rotation.set(0,0,a-Math.PI/2);dummy.updateMatrix();reeds.setMatrixAt(i,dummy.matrix);}
  pivot.add(reeds);
  // A blank satin reverse with structural concentric edges; the face remains the focus.
  const reverse=new THREE.Mesh(new THREE.CircleGeometry(1.578,facets),satin);reverse.rotation.y=Math.PI;reverse.position.z=-.077;pivot.add(reverse);
  return{
    resize(w,h){if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
    draw({time,rotationX,rotationY,breath,cue}){
      lightUniforms.uReveal.value=cue.light;lightUniforms.uSweep.value=cue.sweep;lightUniforms.uSweepStrength.value=cue.sweepStrength;
      key.intensity=1.3+cue.light*1.9;edge.intensity=1.4+cue.bloom*1.6;
      pivot.rotation.set(rotationX,rotationY,Math.sin(time*.11)*.012);
      pivot.position.y=Math.sin(time*.42)*.025;
      pivot.scale.setScalar(breath);
      key.position.x=-3+Math.sin(time*.12)*.6;
      renderer.render(scene,camera);
    }
  };
}
