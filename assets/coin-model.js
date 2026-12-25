import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';

export async function createCoinModel(canvas,context,mobile){
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:!mobile,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(32,1,.1,30);camera.position.set(0,0,6.25);
  const studio=document.createElement('canvas');studio.width=1024;studio.height=512;
  const ctx=studio.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,0,512);bg.addColorStop(0,'#827a6b');bg.addColorStop(.45,'#1b1916');bg.addColorStop(.7,'#080705');bg.addColorStop(1,'#322317');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,512);
  const softbox=(x,y,w,h,color)=>{
    const gradient=ctx.createRadialGradient(x,y,0,x,y,w);gradient.addColorStop(0,color);gradient.addColorStop(.5,color);gradient.addColorStop(1,'#00000000');ctx.save();ctx.translate(x,y);ctx.scale(1,h/w);ctx.translate(-x,-y);ctx.fillStyle=gradient;ctx.fillRect(x-w,y-w,w*2,w*2);ctx.restore();
  };
  softbox(200,150,150,90,'#fff1d2');softbox(740,220,70,190,'#ece9e1');softbox(490,70,140,35,'#d7c6a5');
  const env=new THREE.CanvasTexture(studio);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;
  const pmrem=new THREE.PMREMGenerator(renderer);const envTarget=pmrem.fromEquirectangular(env);scene.environment=envTarget.texture;env.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffedcf,0x2a1609,.9));
  const key=new THREE.DirectionalLight(0xffecd2,2.5);key.position.set(-3,4,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xffce8c,2.0);rim.position.set(3,1,-2);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xe6eaf0,.7);fill.position.set(2,-1,4);scene.add(fill);
  const gltf=await new GLTFLoader().loadAsync(new URL('./brand/auruah-coin.glb',import.meta.url).href);
  const coin=gltf.scene;
  // Runway's coin lies in the YZ plane; point its face toward the camera.
  coin.rotation.y=-Math.PI/2;coin.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(coin);
  const center=bounds.getCenter(new THREE.Vector3());const size=bounds.getSize(new THREE.Vector3());
  coin.position.sub(center);
  const scale=3.12/Math.max(size.x,size.y);
  const pivot=new THREE.Group();pivot.add(coin);pivot.scale.setScalar(scale);scene.add(pivot);
  coin.traverse(object=>{if(object.isMesh){object.frustumCulled=false;const materials=Array.isArray(object.material)?object.material:[object.material];for(const material of materials){material.envMapIntensity=.95;}}});
  return{
    resize(width,height){if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();},
    draw({time,rotationX,rotationY,breath}){
      pivot.rotation.set(rotationX,rotationY,Math.sin(time*.17)*.015);
      pivot.position.y=Math.sin(time*.53)*.035;pivot.scale.setScalar(scale*breath);
      renderer.render(scene,camera);
    }
  };
}
