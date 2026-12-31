'use strict';

function createAtelier(){
 const el = name => document.getElementById('at'+name);
 const root = document.getElementById('atelier');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const dir = 'media/atelier/';
 const prompt = 'Add a Florentine artist in a red cap and short cloak, studying the wing with a sketchbook at his side.';
 const steps = [
  {label:'Crop',title:'Crop',tool:'Nano Banana 3',duration:7,rail:'Crop',
   fields:'<div>4 Points <b>□ Square</b></div><div>Aspect ratio <b>16:9 ▾</b><b>2K</b></div><div>Shade outside <b>✓</b></div>',
   hint:'Lock the frame to 16:9 and trim the doorway.',result:'The window and the workbench frame the scene.'},
  {label:'Prompt',title:'Prompt HUD',tool:'Nano Banana 3',duration:8,
   fields:'<div>Image to Image <b>Current</b></div><p id="atPrompt"></p>',
   hint:'Place a painter in the window light.',result:'He studies the wing above the workbench.'},
  {label:'Layers',title:'LumiLayers',tool:'Extract Layers',duration:9,rail:'Extract Layers',
   fields:'<div><img src="media/atelier/turn.webp" alt="">Artist <b id="atSize">100%</b></div><div><img src="media/atelier/room.webp" alt="">Background <b>Locked</b></div>',
   action:'Scale foreground',hint:'Isolate the artist and lock the room.',result:'Scale the artist from his boots to keep him grounded.'},
  {label:'Material',title:'Material HUD',tool:'Background',duration:9,
   fields:'<div>Edit area <b>SAM select</b></div><div>Material type <b>Ceramic</b></div><div>Finish <b><i></i> Matte teal</b></div>',
   hint:'Select only the ceramic behind the paper roll.',result:'The pot changes finish. The paper stays in front.'},
  {label:'Light',title:'Time of Day',tool:'Nano Banana 3',duration:8,rail:'Time of Day',
   fields:'<div>Core Setup <b>Night</b></div><div>Distance Haze <b>✓</b></div><div>Volumetric <b>Moonlight</b></div>',
   hint:'Let cool light filter through the high window.',result:'A candle warms the drawings on the bench.'},
  {label:'3D',title:'Generate a 3D mesh',tool:'',duration:14,rail:'Foreground',
   fields:'<div>Model</div><div><b>Hunyuan 3D 3.1 Pro · Runway</b></div><div>Textured <b>✓ PBR</b></div>',
   action:'Review generation',hint:'Turn the artist toward the light from the window.',result:'Rotate the mesh and place the artist in the moonlight.'},
  {label:'Lens',title:'Lens Finish',tool:'MiniMax H3 Image',duration:9,rail:'Lens Finish',
   fields:'<div>Lens <b>Vintage Anamorphic</b></div><div>Focus <b>Subject Priority</b></div><div>Strength <span id="atStrength"></span><b id="atValue">85%</b></div>',
   hint:'Bloom the window and candle highlights.',result:'Compare the lens glow with the untreated night scene.'}
 ];
 const seek=el('Seek'), playBtn=el('Play'), hud=el('Hud'), apply=el('Apply');
 const listen=document.getElementById('ultramarineListen');
 let total=0, active=false, running=false, compare=false, index=-1, time=0, last=0, raf;
 let rawLens=false, waitingForArtist=true;
 let railOverride=null,mesh,loading,manualAngle=null,manualX=null;
 const buttons=steps.map((step,i)=>{
  step.start=total;
  total+=step.duration;
  const chapter=document.createElement('button');
  chapter.textContent=step.label;
  chapter.onclick=()=>jump(i);
  el('Chapters').append(chapter);
  return chapter;
 });
 const railItems=[
  ['Foreground','f065'],['Blend foreground','f21d'],['Quick Mask','f0c4'],['Extract Layers','f5fd'],
  ['Remove','f12d'],['Crop','f565'],['Delight','f042'],['Time of Day','f6c4'],['Shift Light','f0eb'],
  ['Camera Tweak','f030'],['Lens Finish','e2ca'],['Image Adjustments','f1de'],['Cloud Upscale','f424']
 ];
 const rail=railItems.map(([label,icon])=>{
  const n=steps.findIndex(s=>s.rail===label);
  const b=document.createElement(n<0?'div':'button');
  b.title=label;
  b.innerHTML='<i aria-hidden="true">&#x'+icon+';</i><span>'+label+'</span>';
  if(n>=0)b.onclick=()=>jump(n);
  el('Rail').append(b);
  return b;
 });
 const dock=[...el('Dock').querySelectorAll('button')];
 dock.forEach(b=>b.onclick=()=>jump(Number(b.dataset.jump)));
 seek.max=total;
 function preload(){
  if(el('Room').hasAttribute('src'))return;
  for(const [id,file] of Object.entries({Room:'room',Night:'empty',Turn:'turn'}))el(id).src=dir+file+'.webp';
  el('Pot').querySelector('image').setAttribute('href',dir+'room.webp');
 }
 function loadMesh(){
  if(loading)return;
  // Never paint the window-facing fallback while the opening pose loads.
  el('Turn').hidden=true;
  loading=import('./media/atelier/viewer.js?v=6').then(m=>m.createViewer(el('Mesh'))).then(viewer=>{
   mesh=viewer;
  }).catch(()=>{
   el('Turn').hidden=false;
  }).finally(()=>{
   waitingForArtist=false;
   if(active)render();
  });
 }
 function setAudio(value){
  for(const id of ['jazzFilm','sparkFilm'])document.getElementById(id).muted=!value;
  listen.setAttribute('aria-checked',value);
  listen.title=value?'Mute portfolio audio':'Enable audio for the jazz quartet and Beulah';
  listen.querySelector('span').textContent=value?'Audio on':'Audio off';
  document.getElementById('ultramarineSpeaker').setAttribute('d',value?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6');
 }
 listen.onclick=()=>setAudio(listen.getAttribute('aria-checked')!=='true');
 setAudio(false);
 const clamp=x=>Math.max(0,Math.min(1,x));
 function ease(x){
  const t=clamp(x);
  return reduced.matches?Number(t>=.5):t*t*(3-2*t);
 }
 const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
 function render(){
  const i=steps.findLastIndex(step=>time>=step.start);
  const step=steps[i], t=time-step.start, p=t/step.duration;
  if(index!==i){
   index=i;rawLens=false;railOverride=manualAngle=manualX=null;
   root.dataset.step=i;
   hud.querySelector('strong').textContent=step.title;
   hud.querySelector('span').textContent=step.tool;
   el('Fields').innerHTML=step.fields;
   apply.textContent=step.action||'Generate';
   el('Count').textContent='0'+(i+1)+' / 07';
   el('Next').textContent=i===6?'Replay ↺':'Next →';
   buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
   rail.forEach((b,n)=>b.classList.toggle('selected',railItems[n][0]===step.rail));
   dock.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.jump)===(i===4||i===6?0:i)));
   el('Target').textContent=i===5?'Artist · Foreground':i===2?'Artist · Foreground':'Current · artroom.png';
  }
  const expanded=!compare&&(railOverride??(!!step.rail && t>.2 && t<2.1));
  el('Rail').classList.toggle('expanded',expanded);
  el('Expand').setAttribute('aria-expanded',expanded);
  el('Expand').setAttribute('aria-label',expanded?'Collapse edit rail':'Expand edit rail');
  const start=i===5?3.25:step.rail?1.55:.35, end=i===5?5.8:step.duration*.61;
  const shown=t>=start&&t<end&&!compare;
  hud.hidden=!shown;
  el('Actions').hidden=compare||i!==5||t<1.55||t>=start;
  hud.classList.toggle('closing',t>end-.32);
  el('Original').hidden=!compare;
  el('Compare').setAttribute('aria-pressed',compare);
  write(el('Compare'),compare?'Back to edit':'Compare');
  const result=i===5 && t<12.15 ? (mesh?'Rotate or slide the artist. Press play to replay the move.':'Place the artist in the moonlight.') : step.result;
  write(el('Caption'),compare?'The original workshop before any edits.':t<end?step.hint:result);
  if(i===1)write(el('Prompt'),prompt.slice(0,Math.ceil(prompt.length*(reduced.matches?1:clamp((t-start)/3.6)))));
  if(i===6){
   const strength=reduced.matches?85:Math.round(85*ease((t-2.3)/1.8));
   el('Strength').style.setProperty('--strength',strength+'%');
   write(el('Value'),strength+'%');
  }
  apply.classList.toggle('pressed',t>end-.58);
  const blend=n=>compare?0:i===n?ease((p-.59)/.16):Number(i>n);
  const crop=blend(0), zoom=i===3&&!compare?ease(t/1.6)*ease((9-t)/1.45):0;
  const scale=1+crop*(1/.85-1)+zoom*2.6;
  const x=-.096/.85*crop-zoom*2.28, y=-.076/.85*crop-zoom*1.40;
  el('Scene').style.transform='translate('+x*100+'%,'+y*100+'%) scale('+scale+')';
  const night=blend(4),size=1-.15*blend(2);
  // Keep one mesh in the room from the very first reveal to the final grade.
  const turn=i===5?ease((t-6.35)/4.85):Number(i>5);
  const place=manualX??turn*.45;
  const angle=manualAngle??(-178*(1-turn));
  const figure=el('Figure');
  const waiting=waitingForArtist&&!compare&&(i>1||i===1&&p>=.589);
  if(waiting)write(el('Caption'),'Loading the artist…');
  figure.style.setProperty('--dark',night);
  figure.style.opacity=el('Shadow').style.opacity=waiting?0:blend(1);
  figure.style.transform=el('Shadow').style.transform='translateX('+place*38+'%) scale('+size+')';
  el('Bounds').hidden=compare||!(i===2&&t>2&&t<7.6||i===5&&t>5.8&&t<12.7);
  if(i===2)write(el('Size'),Math.round(size*100)+'%');
  const view3D=i===5&&!compare&&t>=6.25&&t<=12.15;
  if(mesh&&blend(1)>0){
   mesh.draw(angle,night,turn);
   el('Mesh').hidden=false;
  }
  el('Turn').style.filter='brightness('+(1-.28*night)+') saturate(.8)';
  el('Shadow').style.setProperty('--dark',night);
  el('Shadow').style.setProperty('--spread',Math.abs(Math.cos((angle-45)*Math.PI/180)));
  el('Orbit').hidden=!view3D||!mesh;
  if(view3D){el('Yaw').value=angle;el('Position').value=place*100;}
  write(el('Bounds').firstChild,i===2?'Artist · '+Math.round(size*100)+'%':mesh?'Y '+Math.round(angle)+'°':'Window pose');
  el('Pot').style.opacity=blend(3);
  el('Night').style.opacity=night;
  const finish=blend(6);
  el('Lens').style.opacity=rawLens?0:finish;
  el('LensToggle').hidden=finish<1||compare;
  el('LensToggle').setAttribute('aria-pressed',rawLens);
  write(el('LensToggle'),rawLens?'Show finish':'Before lens');
  el('Crop').hidden=compare||i!==0||!shown;
  if(i===0)el('Crop').style.width=85*(.2+.8*ease((t-1.65)/1.45))+'%';
  el('Pin').hidden=i!==3||compare||!shown||t<1.45;
  buttons.forEach((b,n)=>b.style.setProperty('--progress',(n===i?p:n<i?1:0)*100+'%'));
  seek.value=time;
  seek.style.setProperty('--time',time/total*100+'%');
  write(el('Time'),clock(time)+' / '+clock(total));
 }
 el('LensToggle').onclick=()=>{pause();rawLens=!rawLens;render();};
 el('Expand').onclick=()=>{pause();railOverride=!el('Rail').classList.contains('expanded');render();};
 el('GenerateMesh').onclick=()=>{time=steps[5].start+3.3;render();play();};
 el('Position').oninput=()=>{pause();manualX=el('Position').valueAsNumber/100;render();};
 el('Yaw').oninput=()=>{pause();manualAngle=el('Yaw').valueAsNumber;render();};
 function pause(){
  running=false;
  cancelAnimationFrame(raf);
  playBtn.textContent=time>=total?'↺':'▶';
  playBtn.setAttribute('aria-label',time>=total?'Replay from start':'Play walkthrough');
 }
 function tick(now){
  // Hold at the prompt until its foreground can be revealed continuously.
  const reveal=steps[1].start+steps[1].duration*.59;
  if(!waitingForArtist||time<reveal)time=Math.min(waitingForArtist?reveal:total,time+Math.max(0,now-last)/1000);
  last=now;
  render();
  if(time>=total){pause();advanceTour('cinema');}
  else raf=requestAnimationFrame(tick);
 }
 function play(){
  if(running||!active||document.hidden||document.querySelector('dialog[open]:not(#large)'))return;
  if(time>=total)time=0;
  rawLens=false;
  if(manualAngle!==null||manualX!==null){
   manualAngle=manualX=null;
   time=steps[5].start+6.25;
  }
  compare=false;
  render();
  railOverride=null;
  running=true;
  playBtn.textContent='Ⅱ';
  playBtn.setAttribute('aria-label','Pause walkthrough');
  last=performance.now();
  raf=requestAnimationFrame(tick);
 }
 function jump(n){
  pause();
  compare=false;
  manualX=manualAngle=railOverride=null;
  time=steps[n].start;
  render();
  play();
 }
 playBtn.onclick=()=>running?pause():play();
 el('Replay').onclick=()=>jump(0);
 el('Next').onclick=()=>jump((index+1)%steps.length);
 el('Compare').onclick=()=>{pause();compare=!compare;render();};
 seek.oninput=()=>{pause();time=seek.valueAsNumber;compare=rawLens=false;manualX=manualAngle=railOverride=null;render();};
 apply.onclick=()=>{
  time=steps[index].start+(index===5?5.45:steps[index].duration*.58);
  render();
  play();
 };
 root.onkeydown=e=>{
  if(e.target.matches("input")||!["ArrowLeft","ArrowRight"].includes(e.key))return;
  e.preventDefault();
  jump((index+(e.key==='ArrowLeft'?6:1))%7);
 };
 function suspend(dialog){
  if(!running)return;
  pause();
  dialog.addEventListener('close',play,{once:true});
 }
 document.addEventListener('visibilitychange',()=>{if(active && document.hidden)pause();});
 return {preload,play,playing:()=>running,suspend,info:()=>openInfo(el('Info')),
  enter(guided){
   preload();loadMesh();active=true;compare=false;time=0;index=-1;pause();render();
   if(guided||!reduced.matches)play();
  },
  leave(){active=false;pause();}
 };
}
