'use strict';

function createLightStudy() {
 const el = suffix => document.getElementById('light'+suffix);
 const film = el('Movie'), dialog = el('Breakdown'), map = el('Map');
 const modes = [...el('Modes').children], views = [...el('Views').children];
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const last = 191, fps = 24;
 const two = value => String(value).padStart(2,'0');
 const clamp = (n,low,high) => Math.min(high,Math.max(low,n));
 const welcome=el('Welcome'), gate=el('Gate'), anchor=el('Anchor');
 const lead=reduced.matches?0:48, duration=4.5;
 let rolling=false, elapsed=0, setupTick, clock;
 const playing = () => rolling || (!film.paused && !film.ended);
 el('Seek').min=-lead;
 function progress(n){
  el('Seek').value=n;
  el('Timeline').style.setProperty('--at',(n+lead)/(last+lead)*100+'%');
 }
 function paintWelcome(){
  if(!active || welcome.hidden)return;
  const t=elapsed, mix=smooth((t-3.15)/1.35);
  setOpening(true,t*5/duration);
  welcome.style.opacity=smooth((t+.12)/.84)*(1-smooth((t-3)/.75));
  welcome.style.setProperty('--cue',smooth((t-.5)/.72));
  welcome.style.setProperty('--beats',smooth((t-.94)/.68));
  el('Beats').inert=t<1 || t>3.5;
  gate.style.opacity=smooth((t+.12)/.84);
  el('Study').style.setProperty('--tools',smooth((t-3.68)/.82));
  const dest=anchor.getBoundingClientRect(), box=el('Study').getBoundingClientRect();
  if(!gate.offsetWidth)return;
  const x=(dest.left-box.left-gate.offsetLeft)*(1-mix);
  const y=(dest.top-box.top-gate.offsetTop)*(1-mix);
  const scale=1+(dest.width/gate.offsetWidth-1)*(1-mix);
  gate.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  progress(Math.min(-1,Math.floor(lead*(t/duration-1))));
  el('Clock').textContent='−'+two(Math.ceil(duration-t))+' s';
 }
 function pause(){
  rolling=false;cancelAnimationFrame(setupTick);
  film.pause();controls();
 }
 function closeWelcome(){
  if(welcome.hidden)return;
  rolling=false;cancelAnimationFrame(setupTick);
  welcome.hidden=true;
  gate.style.opacity=gate.style.transform='';
  el('Study').style.removeProperty('--tools');
  for(const child of el('Study').children)child.inert=false;
  setupButton.setAttribute('aria-pressed','false');
  chapter=-1;
  setOpening(false);
  if(active){cueTitle();display(0);controls()}
 }
 function openWelcome(t,run){
  pause();
  if(welcome.hidden){
   setMode('sweep');sample(0);film.currentTime=0;
   welcome.hidden=false;
   for(const child of el('Study').children)child.inert=child!==welcome && child!==gate;
   mark(markers,-1);
   setupButton.setAttribute('aria-pressed','true');
  }
  elapsed=t;paintWelcome();
  if(run)play();
 }
 function runWelcome(){
  if(rolling)return;
  rolling=true;controls();clock=performance.now();
  function step(now){
   if(!rolling)return;
   elapsed+=Math.max(0,now-clock)*film.playbackRate/1000;
   clock=now;
   if(elapsed>=duration){closeWelcome();play();return}
   paintWelcome();setupTick=requestAnimationFrame(step);
  }
  setupTick=requestAnimationFrame(step);
 }
 new ResizeObserver(paintWelcome).observe(anchor);
 const chapters = [
  {start:0,frame:10,label:'First light',area:0,note:'First light · A narrowing beam'},
  {start:48,frame:64,label:'Totality',area:0,note:'Totality · The corona remains'},
  {start:86,frame:102,label:'Return',area:2,note:'Sunlight reaches the stone'},
  {start:123,frame:154,label:'Afterglow',area:3,note:'Dust catches the light'}
 ];
 // Per-frame mean luma measured on a 256 × 144 area-downsample of the saved clip.
 const samples = [{"label":"Frame","x":0.5,"y":0.5,"dx":1,"dy":1,"trace":[27.4,27.5,27.5,27.6,27.6,27.6,27.6,27.7,27.6,27.7,27.7,27.7,27.7,27.7,27.7,27.7,27.6,27.6,27.6,27.6,27.5,27.5,27.4,27.4,27.1,26.9,26.8,26.5,26.3,26.1,25.8,25.6,25.1,24.7,24.2,23.8,23.2,22.6,22,21.3,20.5,19.9,19.1,18.6,17.9,17.4,16.9,16.6,16.3,16,15.9,15.8,15.7,15.6,15.6,15.5,15.5,15.5,15.5,15.5,15.5,15.5,15.5,15.5,15.4,15.4,15.4,15.4,15.4,15.5,15.5,15.5,15.5,15.5,15.5,15.5,15.5,15.4,15.5,15.4,15.5,15.5,15.5,15.6,15.7,15.8,16.1,16.3,16.9,17.3,17.9,18.4,19,19.6,20.3,20.9,21.8,22.4,23,23.6,24.1,24.6,25.3,25.7,26.3,26.8,27.3,27.7,28.1,28.3,28.6,28.8,29.2,29.5,29.8,30,30.1,30.3,30.6,30.7,31,31.1,31.3,31.4,31.5,31.6,31.7,31.7,31.9,31.9,31.9,31.9,32,32,32,32,32.1,32.1,32.2,32.2,32.2,32.3,32.3,32.3,32.4,32.5,32.5,32.5,32.6,32.6,32.7,32.7,32.7,32.7,32.8,32.7,32.8,32.8,32.8,32.7,32.7,32.7,32.7,32.6,32.6,32.6,32.6,32.5,32.5,32.4,32.4,32.4,32.4,32.3,32.3,32.3,32.3,32.3,32.3,32.3,32.2,32.3,32.3,32.3,32.2,32.2,32.2,32.2,32.3,32,32.4,32.4]},{"label":"Rider","x":0.318,"y":0.682,"dx":0.111,"dy":0.268,"trace":[28.3,28.4,28.5,28.6,28.6,28.6,28.6,28.6,28.5,28.4,28.3,28.2,27.9,27.8,27.7,27.6,27.5,27.4,27.4,27.3,27.2,27.2,27.1,27.1,26.8,26.8,26.6,26.6,26.3,26.2,25.9,25.7,25.4,25.2,24.7,24.2,23.5,22.6,21.3,20.3,18.9,17.6,16.3,15.3,14.3,13.5,12.7,12.1,11.5,11.1,10.7,10.4,10.2,10,9.9,9.8,9.8,9.7,9.7,9.6,9.7,9.6,9.6,9.6,9.4,9.4,9.4,9.4,9.4,9.4,9.4,9.4,9.4,9.4,9.4,9.6,9.5,9.6,9.6,9.6,9.7,9.7,9.8,9.8,9.8,9.9,9.8,9.7,9.8,9.7,9.8,9.9,9.9,9.8,9.9,9.9,10.1,10.1,10.2,10.3,10.3,10.4,10.5,10.5,10.9,11,11.2,11.3,11.5,11.6,11.6,11.6,11.9,12,12.2,12.3,12.7,13.4,14.2,15.1,16.2,17.3,18.2,18.7,19.1,19.5,19.9,20.2,20.7,21.1,21.5,21.8,22.1,22.4,22.6,22.8,22.9,22.9,23.1,23.2,23.3,23.4,23.5,23.6,23.8,23.9,24.1,24.1,24.3,24.4,24.7,25,25.7,26.3,27.1,27.7,28.3,28.9,29.5,30,30.6,31.2,31.8,32.1,32.2,32.3,32.3,32.3,31.8,31.5,31,30.6,30,29.5,29.2,28.9,28.7,28.5,28.4,28.1,27.8,27.7,27.5,27.3,27.1,27.1,27.1,26.9,26.8,26.7,26.7,26.7]},{"label":"Stone","x":0.89,"y":0.385,"dx":0.107,"dy":0.52,"trace":[24.2,24.3,24.3,24.3,24.3,24.3,24.3,24.3,24.3,24.4,24.4,24.4,24.3,24.4,24.4,24.4,24.3,24.4,24.3,24.3,24.3,24.3,24.3,24.3,24.1,24.1,24.1,24,23.9,23.8,23.7,23.5,22.9,22.6,22,21.7,21,20.3,19.5,18.4,17,15.6,14.3,13.2,11.7,10.8,10.5,10.3,10.2,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10.1,10,10,10,10,10,10,10.1,10.1,10.2,10.1,10.1,10.3,10.1,10.1,10.1,10,10.2,10.2,10.2,10.3,10.6,11.3,12.3,13.7,15.6,17.1,19.1,20.6,22.2,23.9,25.5,26.9,28.3,29,29.9,30.2,30.6,30.5,30.9,30.8,30.5,30,30.2,29.6,28.9,27.7,27.6,26.9,26.9,26.7,27,27,26.9,26.5,26.7,26.5,26.7,26.7,26.8,26.8,26.7,26.7,26.7,26.7,26.9,26.9,27,26.9,26.9,26.9,27,27,27,27,27.1,27,27,27,27,27,27.1,27.1,27.1,27,27.1,27,27,27,27.1,27.1,27.1,27,27.1,27,27,26.9,27.1,27.1,27.1,27.1,27,27,27.1,27,27.1,27.1,27.1,27,27,27.1,27,27,27,27.1,27,27,27,26.9,26.9,26.9,26.8,26.6,26.7,26.7,26.8,25.7,26.8,26.8]},{"label":"Dust","x":0.59,"y":0.685,"dx":0.145,"dy":0.24,"trace":[35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.7,35.6,35.6,35.6,35.5,35.5,35.5,35.4,35.4,35.3,35.3,35.1,35.1,35,34.9,34.7,34.7,34.6,34.5,34.3,34.2,34,33.8,33.6,33.6,33.4,33.1,33,32.8,32.5,32.4,32.2,32.1,31.9,31.9,31.7,31.6,31.6,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.5,31.4,31.5,31.5,31.5,31.5,31.5,31.4,31.4,31.4,31.4,31.3,31.3,31.3,31.5,31.5,31.4,31.4,31.5,31.4,31.4,31.3,31.7,31.7,31.7,31.7,31.9,31.9,32,31.9,32.4,32.5,32.7,32.8,33,33.2,33.6,34.3,36.1,38.3,40.6,42.9,45.2,47.4,49.3,50.7,51.8,52.5,52.9,53.5,53.8,54.6,55.2,55.8,56.7,57.1,57.5,57.8,58.1,58.4,58.6,58.7,59,58.8,58.3,57.7,57.2,56.7,56.1,55.6,55.1,54.4,54,53.7,53.5,53.3,53,52.6,52.3,51.9,51.6,51.2,51,50.9,50.9,51,50.9,50.8,50.8,50.6,50.5,50.4,50.4,50.3,50.2,50,49.8,49.6,49.3,49,48.8,48.6,48.4,48.2,48.1,48,47.9,47.9,47.7,47.6,47.4,47.3,47.1,47,46.9,46.8,46.7,46.6,46.6,46.4,46.4,46.3,46.3,46.1,46.1,46.1]}];
 // Normalized source + aim coordinates submitted to Lumify's Shift Light workflow.
 const positions = [
  {id:'west',name:'West',points:[.045,.45,.32,.72]},
  {id:'horizon',name:'Horizon',points:[.52,.49,.32,.84]},
  {id:'east',name:'East',points:[.73,.27,.19,.48]}
 ];
 let active=false, mode='sweep', frame=0, area=0, chapter=-1, view='guide', preset=0, custom=false;
 let aimNext=false, points, tickId, resume=false, tour=false, pausedTour=false, timer, drag=null, loadPromise;
 const plates=[], previews=[];
 const button=(parent,label,click)=>{
  const node=document.createElement('button');
  node.textContent=label;
  node.onclick=click;
  parent.append(node);
  return node;
 };
 const mark=(items,chosen)=>items.forEach((b,i)=>b.setAttribute('aria-pressed',i===chosen));
 const setupButton=button(el('Marks'),'Setup',()=>{stopTour();openWelcome(0,true)});
 setupButton.hidden=!lead;
 const markers=chapters.map((c,i)=>{
  const b=button(el('Marks'),c.label,()=>{tour=false;seek(c.frame,playing());});
  const pick=button(el('Frames'),c.label+' ↗',()=>{
   resume=pausedTour=false;
   dialog.close();
   playMode('inspect',false);
   sample(c.area);
   seek(c.frame,false);
  });
  const img=new Image();
  img.alt='';
  img.src='media/eclipse-'+c.frame+'.webp';
  pick.prepend(img);
  const beat=button(el('Beats'),c.label,()=>{
   playMode('inspect',false);sample(c.area);seek(c.frame,false);
  });
  beat.prepend(img.cloneNode());
  beat.setAttribute('aria-label','Inspect '+c.label.toLowerCase()+' in the sweep');
  return b;
 });
 const regions=samples.map((s,i)=>button(el('Spots'),s.label,()=>sample(i)));
 const moves=positions.map((p,i)=>{
  const b=button(el('Positions'),p.name,()=>placement(i,true));
  const thumb=new Image(),still=new Image();
  thumb.alt='';
  still.alt=p.name+' light placement rendered by Shift Light';
  previews.push(thumb);
  plates.push(still);
  el('Plates').append(still);
  b.prepend(thumb);
  return b;
 });
 function load() {
  if(loadPromise) return;
  el('Base').src='media/first-light.webp';
  positions.forEach(({id},i)=>{
   previews[i].src='media/shift-'+id+'-thumb.webp'+(id==='west'?'?v=side2':'');
   plates[i].src='media/shift-'+id+'.webp'+(id==='west'?'?v=side2':'');
   plates[i].onload=()=>{ if(mode==='shift' && preset===i) setView(view); };
   plates[i].onerror=()=>{ if(mode==='shift' && preset===i) el('Note').textContent='Placement unavailable'; };
  });
  loadPromise=Promise.allSettled([el('Base'),...plates].map(img=>img.decode()));
 }
 function stopTour(){
  clearTimeout(timer);
  tour=pausedTour=false;
 }
 function setMode(next) {
  closeWelcome();
  mode=next;
  const shift=mode==='shift', inspect=mode==='inspect';
  mark(modes,modes.findIndex(b=>b.dataset.light===mode));
  el('Title').textContent=shift?'Canvas Edit':'Environment';
  el('Map').hidden=el('Place').hidden=el('Actions').hidden=!shift;
  el('Rail').hidden=el('Toggle').hidden=film.hidden=shift;
  for(const name of ['Play','Timeline','Clock','Speed']) el(name).hidden=shift;
  el('Samples').hidden=!inspect;
  el('Recipe').hidden=inspect;
  el('Setup').hidden=mode!=='sweep';
  el('Region').hidden=!inspect;
  if(shift) film.pause();
 }
 function sample(i) {
  area=i;
  mark(regions,i);
  const {x,y,dx,dy,trace}=samples[i];
  const box=el('Region');
  box.hidden=mode!=='inspect'||!i;
  Object.assign(box.style,{left:(x-dx/2)*100+'%',top:(y-dy/2)*100+'%',width:dx*100+'%',height:dy*100+'%'});
  const coords=trace.map((v,j)=>(j*192/last).toFixed(2)+' '+(64-v).toFixed(1)).join(' L');
  el('Line').setAttribute('d','M'+coords);
  el('Area').setAttribute('d','M'+coords+' L192 65 L0 65 Z');
  chapter=-1;
  display(frame);
 }
 function display(n){
  if(mode==='shift') return;
  frame=clamp(n,0,last);
  const t=frame/last*100+'%';
  progress(frame);
  el('Plot').style.setProperty('--at',t);
  el('Meter').value=frame;
  el('Clock').textContent=two(Math.floor(frame/fps))+':'+two(frame%fps);
  const {label,trace}=samples[area];
  el('Reading').textContent=trace[frame].toFixed(1)+'%';
  el('Meter').setAttribute('aria-valuetext',label+' '+trace[frame]+' percent at frame '+(frame+1));
  el('Plot').style.setProperty('--reading',(64-trace[frame])*100/65+'%');
  const next=chapters.findLastIndex(c=>frame>=c.start);
  if(chapter!==next){
   chapter=next;
   mark(markers,chapter);
   el('Note').textContent=mode==='inspect' ? label+' · '+chapters[chapter].label : chapters[chapter].note;
  }
 }
 function controls(){
  el('Play').setAttribute('aria-label',(playing()?'Pause':'Play')+' light sweep');
  el('Toggle').setAttribute('aria-label',playing()?'Pause eclipse':'Play eclipse');
  el('Play').querySelector('path').setAttribute('d',playing()?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z');
 }
 function play(){
  if(!active || document.hidden || dialog.open || mode==='shift')return;
  if(!welcome.hidden)return runWelcome();
  if(film.error)film.load();
  film.play().catch(controls);
 }
 function seek(n,run) {
  if(n<0 && lead)return openWelcome(duration*(1+Math.max(-lead,n)/lead),run);
  closeWelcome();
  if(!run) film.pause();
  display(n);
  film.currentTime=(frame+.25)/fps;
  if(run) play();
 }
 function playMode(next,run,reset=false){
  const returning=mode==='shift';
  stopTour();
  setMode(next);
  sample(next==='sweep'?0:1);
  if(returning||reset) seek(0,run);
  else if(run) play();
  else film.pause();
  controls();
 }
 function tick(){
  if(!active || mode==='shift'||!playing())return;
  const n=clamp(Math.floor(film.currentTime*fps),0,last);
  if(!film.seeking && n!==frame){
   if(tour && frame>165 && n<18 && plates.every(img=>img.naturalWidth)){
    placement(0,true,true);
    return;
   }
   display(n);
  }
  tickId=requestAnimationFrame(tick);
 }
 film.onended=async()=>{
  await loadPromise;
  if(!active || !tour || mode==='shift')return;
  if(plates.every(img=>img.naturalWidth))placement(0,true,true);
  else advanceTour('light');
 };
 film.onplay=()=>{controls();cancelAnimationFrame(tickId);tick();};
 film.onpause=()=>{controls();cancelAnimationFrame(tickId);};
 film.onerror=()=>{el('Note').textContent='Clip unavailable · Press play to retry';controls();};
 function resumeSweep(){
  stopTour();
  tour=touring;
  film.loop=!touring;
  play();
 }
 el('Play').onclick=el('Toggle').onclick=()=>{
  if(playing()){stopTour();pause();}
  else resumeSweep();
 };
 for(const control of [el('Seek'),el('Meter')]) control.oninput=()=>{stopTour();seek(control.valueAsNumber,false);};
 el('Speed').onclick=()=>{
  stopTour();
  film.playbackRate=film.playbackRate===1 ? .5 : 1;
  el('Speed').textContent=film.playbackRate+'×';
 };
 function position() {
  const [x,y,u,v]=points;
  const angle=(Math.round(Math.atan2((v-y)*941,(u-x)*1672)*180/Math.PI)+360)%360;
  el('Coord').textContent=Math.round(x*100)+'%, '+Math.round(y*100)+'%';
  el('Angle').textContent=angle+'°';
  for(const [name,a,b] of [['Origin',x,y],['Aim',u,v]]){
   el(name).style.left=a*100+'%';
   el(name).style.top=b*100+'%';
  }
  for(const [key,val] of Object.entries({x1:x*1672,y1:y*941,x2:u*1672,y2:v*941})) el('Ray').setAttribute(key,val);
 }
 let underlay=null;
 function setView(next,animate=false,carry=false) {
  if(!carry&&!animate)underlay=null;
  const ready=plates[preset].naturalWidth>0;
  views[2].disabled=custom||!ready;
  view=next==='result' && views[2].disabled ? 'guide' : next;
  position();
  mark(views,views.findIndex(b=>b.dataset.view===view));
  mark(moves,custom ? -1 : preset);
  el('Guides').hidden=view!=='guide';
  plates.forEach((img,i)=>{
   img.classList.toggle('underlay',img===underlay);
   img.classList.toggle('selected',view==='result' && preset===i);
   img.classList.toggle('reveal',animate && !reduced.matches && view==='result' && preset===i);
  });
  el('Aim').hidden=aimNext;
  el('Ray').style.visibility=aimNext?'hidden':'visible';
  if(aimNext) el('Angle').textContent='—';
  el('State').textContent=custom?'Custom guide':positions[preset].name+' light';
  el('Note').textContent=view==='source'?'Original frame':view==='result'?'Shift Light · 2K result':aimNext?'Tap the scene to aim the ray':custom?'Guide only · Reset for result':'Place light · Drag to adjust';
 }
 function placement(i,showResult,auto=false) {
  const previous=mode==='shift' && view==='result' && preset!==i ? plates[preset] : null;
  stopTour();
  underlay=showResult&&!reduced.matches?previous:null;
  aimNext=false;
  setMode('shift');
  preset=i;
  points=[...positions[i].points];
  custom=false;
  setView('guide',false,true);
  if(!showResult || (reduced.matches && !auto))return;
  tour=auto;
  if(!reduced.matches){
   el('Origin').animate([{opacity:.1,scale:1.4},{opacity:1,scale:1}],{duration:340});
   el('Aim').animate([{opacity:0},{opacity:1}],{duration:220,delay:470,fill:'backwards'});
   const ray=el('Ray');
   const length=Math.hypot((points[0]-points[2])*1672,(points[1]-points[3])*941);
   ray.animate([{strokeDasharray:'0 '+(length+1)},{strokeDasharray:length+' '+(length+1)}],{duration:390,delay:230,fill:'backwards'});
  }
  timer=setTimeout(async()=>{
   await loadPromise;
   if(!active||mode!=='shift'||custom||i!==preset||view!=='guide'||dialog.open||document.hidden)return;
   setView('result',true);
   if(tour)timer=setTimeout(()=>{
    if(i+1<moves.length)placement(i+1,true,true);
    else if(!advanceTour('light')) playMode('sweep',true,true);
   },2350);
  },1350);
 }
 function adjust(index,x,y) {
  stopTour();
  custom=true;
  points[index]=clamp(x,.035,.965);
  points[index+1]=clamp(y,.07,.93);
  setView('guide');
 }
 const guides=el('Guides');
 guides.onpointerdown=e=>{
  if(e.button!==0)return;
  stopTour();
  const target=e.target.closest('button');
  if(!target){
   const rect=guides.getBoundingClientRect();
   const index=aimNext?2:0;
   aimNext=!aimNext;
   adjust(index,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
   return;
  }
  drag=target===el('Origin')?0:2;
  guides.setPointerCapture(e.pointerId);
 };
 guides.onpointermove=e=>{
  if(drag===null||!guides.hasPointerCapture(e.pointerId))return;
  const rect=guides.getBoundingClientRect();
  adjust(drag,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
 };
 guides.onlostpointercapture=()=>{drag=null;};
 guides.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const i=e.target===el('Origin')?0:2;
  adjust(i,points[i]+(e.key==='ArrowRight'? .01:e.key==='ArrowLeft'?-.01:0),points[i+1]+(e.key==='ArrowDown'? .01:e.key==='ArrowUp'?-.01:0));
 };
 views.forEach(b=>b.onclick=()=>{stopTour();setView(b.dataset.view,b.dataset.view==='result');});
 modes.forEach(b=>b.onclick=()=>{
  const next=b.dataset.light;
  if(next==='shift')placement(preset,true);
  else playMode(next,mode==='shift'?!reduced.matches:playing());
 });
 el('Reset').onclick=()=>placement(preset,false);
 el('Return').onclick=()=>{playMode('sweep',false,true);resumeSweep();};
 document.getElementById('frame').addEventListener('keydown',e=>{
  if(!active||e.defaultPrevented||e.target.matches('input')||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  stopTour();
  const delta=e.key==='ArrowLeft'?-1:1;
  if(mode==='shift')placement((preset+delta+moves.length)%moves.length,true);
  else seek(el('Seek').valueAsNumber+delta,false);
 });
 function suspend(modal){
  resume=playing();
  pausedTour=tour;
  clearTimeout(timer);
  pause();
  modal.addEventListener('close',()=>{
   if(resume)play();
   else if(pausedTour && mode==='shift' && active)placement(preset,true,true);
   resume=pausedTour=false;
  },{once:true});
 }
 function info(){
  suspend(dialog);

  dialog.showModal();
  dialog.scrollTop=0;
 }
 el('Info').onclick=info;
 el('Try').onclick=()=>{resume=pausedTour=false;dialog.close();placement(0,true);};
 el('Explanation').textContent='Choose a saved position to see the finished lighting. Drag either point to preview a new direction.';
 function preload(){
  load();
  if(!film.hasAttribute('src')){
   if(lead)el('Capture').src='media/workflows/lookdev.webp';
   film.poster='media/first-light.webp';
   film.src='media/first-light.mp4';
   film.preload='auto';
  }
 }
 function enter(guided=false){
  active=true;
  preload();
  preset=0;
  film.playbackRate=1;
  el('Speed').textContent='1×';
  film.loop=!guided;
  playMode('sweep',false,true);
  tour=guided || !reduced.matches;
  if(lead)openWelcome(0,true);
  else if(tour)play();
 }
 function leave(){
  active=resume=false;
  closeWelcome();
  stopTour();
  film.pause();
  cancelAnimationFrame(tickId);
 }
 document.addEventListener('visibilitychange',()=>{if(active && document.hidden){clearTimeout(timer);pause();}});
 function resumeTour(){
  if(mode==='shift')placement(preset,true,true);
  else play();
 }
 return {resumeTour,preload,enter,leave,playing,play,suspend,info};
}
