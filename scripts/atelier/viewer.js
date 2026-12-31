// Build from the repository root using scripts/atelier/build.sh.
import {WebGLRenderer,PerspectiveCamera,Scene,Group,Box3,Vector3,HemisphereLight,
 DirectionalLight,Color,Float32BufferAttribute,MathUtils} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

// The source is one unrigged Hunyuan mesh. Work in body heights with the
// origin between the boots. Blend the turn through the collar, hips and knees.
function prepareArtist(figure){
 const bounds=new Box3().setFromObject(figure);
 const height=bounds.max.y-bounds.min.y;
 const center=bounds.getCenter(new Vector3());
 const artist=figure.getObjectByProperty('isMesh',true);
 const geo=artist.geometry, pos=geo.attributes.position;
 const xyz=new Float32Array(pos.count*3), v=new Vector3();
 for(let i=0;i<pos.count;i++){
  v.fromBufferAttribute(pos,i).applyMatrix4(artist.matrixWorld).sub(center).divideScalar(height);
  xyz.set([v.x-.03,v.y+.5,v.z-.02],3*i);
 }
 geo.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geo.computeBoundingSphere();
 artist.position.set(0,0,0);
 artist.scale.setScalar(1);
 artist.material.metalness=0;
 artist.material.roughness=.94;
 const motion={value:new Vector3()};
 artist.material.onBeforeCompile=shader=>{
  shader.uniforms.motion=motion;
  shader.vertexShader=`
   uniform vec3 motion;
   mat2 yaw(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
  `+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   float collar=smoothstep(.805,.87,position.y);
   float torso=smoothstep(.4,.75,position.y);
   float leg=1.-smoothstep(.13,.315,position.y);
   float side=step(0.,position.x-position.z);
   // Alternate short steps. During each hold, counter-rotate the planted
   // boot and cancel its travel across the floor in world space.
   float stride=motion.z*5.;
   float start=2.*floor((stride-side)/2.)+side;
   float phase=clamp(stride-start,0.,1.);
   float lift=sin(phase*3.141593);
   float planted=mix(clamp(start-.5,0.,5.),clamp(start+1.5,0.,5.),smoothstep(0.,1.,phase));
   float offset=planted/5.-motion.z;
   float twist=motion.x*(.34*torso+.66*collar)+leg*offset*3.1067;
   mat2 turn=yaw(twist);
   mat2 tilt=yaw(motion.y*collar);
   objectNormal.xy=tilt*objectNormal.xy;
   objectNormal.xz=turn*objectNormal.xz;
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.xy=tilt*(transformed.xy-vec2(-.012,.85))+vec2(-.012,.85);
   transformed.xz=turn*transformed.xz;
   transformed.xz+=yaw(3.1067*(1.-motion.z))*vec2(leg*offset*.1341,0.);
   transformed.y+=leg*lift*.026;
  `);
 };
 return {artist,motion};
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
 const {artist,motion}=prepareArtist(figure);
 const pivot=new Group();
 pivot.add(artist);
 scene.add(pivot);
 const ambient=new HemisphereLight(0xffe4cb,0xc07857,1.7);
 const windowLight=new DirectionalLight(0xffe6bf,3.5);
 windowLight.position.set(-3,4,-2);
 const rim=new DirectionalLight(0xffdfaf,3.2);
 rim.position.set(-2,2,-5);
 const bounce=new DirectionalLight(0xffb574,1);
 bounce.position.set(4,1,1);
 const day=new Color(0xffe4cb),moon=new Color(0x85baff);
 scene.add(ambient,windowLight,rim,bounce);
 let previous;
 return {draw(angle,night,turn){
  const state=[angle,night,turn].join('/');
  if(previous===state)return;
  const lead=Math.sin(Math.PI*turn);
  motion.value.set(.45*lead,-.39*(1-MathUtils.smoothstep(turn,0,.7)),turn);
  pivot.rotation.y=MathUtils.degToRad(angle);
  ambient.color.copy(day).lerp(moon,night);
  ambient.intensity=1.78-.83*night;
  ambient.groundColor.set(0xc78256).lerp(new Color(0x495a85),night);
  windowLight.color.copy(day).lerp(moon,night);
  windowLight.intensity=5.-.72*night;
  rim.color.copy(day).lerp(new Color(0xaddaff),night);
  rim.intensity=5.4;
  bounce.intensity=1.17-.52*night;
  renderer.render(scene,camera);
  previous=state;
 }};
}
