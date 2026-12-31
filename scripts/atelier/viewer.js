// Build from the repository root using scripts/atelier/build.sh.
import {WebGLRenderer,PerspectiveCamera,Scene,Group,Box3,Vector3,HemisphereLight,
 DirectionalLight,PointLight,Color,MathUtils} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

// Preserve the GLB's authored pose. Set the pivot between the soles and
// normalize to one body height without changing the underlying geometry.
function prepareArtist(figure){
 const bounds=new Box3().setFromObject(figure);
 const height=bounds.max.y-bounds.min.y;
 const center=bounds.getCenter(new Vector3());
 figure.scale.setScalar(1/height);
 figure.position.set(-center.x/height-.03,-bounds.min.y/height,-center.z/height-.02);
 const {material}=figure.getObjectByProperty('isMesh',true);
 material.metalness=0;
 material.roughness=.94;
 const pivot=new Group();
 pivot.add(figure);
 return pivot;
}

export async function createViewer(canvas){
 const {scene:figure}=await new GLTFLoader().loadAsync(new URL('artist.glb',import.meta.url).href);
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true});
 // The model runs from y=0 (soles) to y=1 (cap). Extend the render
 // target equally beyond those limits without moving the floor anchor.
 const margin=.04;
 const span=1+2*margin;
 renderer.setSize(512,Math.round(768*span),false);
 canvas.style.height=span*100+'%';
 canvas.style.top=-margin*100+'%';
 const scene=new Scene();
 // Match the floor's receding tiles. Keep the same image scale at the
 // pivot, with the nearer boot slightly lower than the far boot.
 const distance=6.5, eyeHeight=.66;
 const fov=MathUtils.radToDeg(2*Math.atan(span/(2*distance)));
 const camera=new PerspectiveCamera(fov,(2/3)/span,.1,12);
 camera.position.set(0,eyeHeight,distance);
 camera.setViewOffset(2/3,span,0,eyeHeight-.5,2/3,span);
 const pivot=prepareArtist(figure);
 scene.add(pivot);
 const ambient=new HemisphereLight(0xffe4cb,0xc07857,1.7);
 const windowLight=new DirectionalLight(0xffe6bf,3.5);
 windowLight.position.set(-3,4,-2);
 const rim=new DirectionalLight(0xffdfaf,3.2);
 rim.position.set(-2,2,-5);
 const bounce=new DirectionalLight(0xffb574,1);
 bounce.position.set(4,1,1);
 const day=new Color(0xffe4cb),moon=new Color(0x85baff);
 // Coordinates are in body heights. Keep the window key high and close
 // so the exposure falls off naturally from the cheek to the boots.
 const key=new PointLight(0xc3e6ff,0);
 key.position.set(-.36,1.09,.09);
 const candle=new PointLight(0xff9e50,0);
 candle.position.set(.62,.62,-.46);
 scene.add(ambient,windowLight,rim,bounce,key,candle);
 let previous;
 return {draw(angle,night,lens=0){
  const state=[angle,night,lens].join('/');
  if(previous===state)return;
  pivot.rotation.y=MathUtils.degToRad(angle);
  ambient.color.copy(day).lerp(moon,night);
  ambient.intensity=1.78-.83*night;
  ambient.groundColor.set(0xc78256).lerp(new Color(0x495a85),night);
  windowLight.color.copy(day).lerp(moon,night);
  windowLight.intensity=5.-.72*night;
  rim.color.copy(day).lerp(new Color(0xaddaff),night);
  rim.intensity=5.4;
  bounce.intensity=1.17-.52*night;
  key.intensity=1.13*lens;
  candle.intensity=3.1*lens;
  renderer.render(scene,camera);
  previous=state;
 }};
}
