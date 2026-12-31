'use strict';
function createSparks(){
 const el = name=>document.getElementById('spark'+name);
 const board=el('Board'), plan=el('Plan'), still=el('Still'), film=el('Film');
 const seek=el('Seek'), toggle=el('Play'), action=el('Action'), dialog=el('Info');
 const study=el('Study'), cinema=el('Cinema');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const beats=['A shadow crosses the farm','Who ordered a sheepdog?','Meet Beulah','Round them up!','Look, no paws!','Home by sunset'];
 const directions=[
  ['Push in','Natural','Relaxed','One sheep hops a beat late.'],
  ['Hold','Expressive','Balanced','One slow side-eye. Keep chewing.'],
  ['Follow','Expressive','Energetic','Beulah spots her flock and banks low.'],
  ['Follow','Dramatic','Energetic','The flock bounces into line.'],
  ['Hold','Expressive','Energetic','Both paws up. Tongue out!'],
  ['Hold','Natural','Relaxed','Guide the last sheep home.']
 ];
 const root='media/beulah/';
 const shotSeconds=3;
 const cuts=beats.map((_,i)=>i*shotSeconds);
 const times=[0,6,11,17];
 // Feature the two reaction shots on tour. All six are available for inspection.
 const featured=[1,4];
 let inspection=null;
 const images=beats.map((_,i)=>root+'panel'+(i+1)+'.webp');
 const scenes=beats.map((_,i)=>root+'scene'+(i+1)+'.webp?v=prop45');
 const sketch=el('Sketch'), controls=el('Direction');
 const fields=['Camera','Acting','Pace'].map(label=>{
  const dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=label;controls.append(dt,dd);return dd;
 });
 function paint(on){
  sketch.classList.toggle('paint',on);
  sketch.querySelector('span').textContent=on?'← View sketch':'See in color →';
 }
 sketch.onclick=()=>{pause();paint(!sketch.classList.contains('paint'))};
 let active=false,running=false,time=0,clock,raf,videoTick,phase=-1,tracked=-1,selected=-1,preloadTask;
 seek.max=times[3]+beats.length*shotSeconds;
 function button(parent,label,fn){
  const b=document.createElement('button');
  b.textContent=label;b.onclick=fn;parent.append(b);return b;
 }
 function preload(){
  if(preloadTask)return preloadTask;
  film.poster=root+'opening.jpg?v=hybrid1';film.src=root+'flight.mp4?v=distance4';film.preload='auto';
  el('Cuts').querySelectorAll('img').forEach(img=>img.src=img.dataset.src);
  [...sketch.children].slice(0,2).forEach((img,i)=>img.src=root+(i?'paint':'pencil')+'.webp');
  preloadTask=Promise.allSettled([...images,...scenes].map(path=>{
   const image=new Image();image.src=path;return image.decode();
  }));
  return preloadTask;
 }
 const stops=['Idea','Storyboard','Direct my story','Movie'].map((label,i)=>
  button(el('Chapters'),label,()=>jump(times[i],i===3)));
 beats.forEach((beat,i)=>{
  const inspect=()=>jump(times[2]+(i<3?0:3),false,i);
  const panel=button(board,'',inspect);
  panel.setAttribute('aria-label','Inspect shot 0'+(i+1)+' · '+beat);
  panel.style.backgroundImage='url('+images[i]+')';
  button(plan,beat,inspect);
  const cut=button(el('Cuts'),'',()=>jump(times[3]+cuts[i],true));
  cut.setAttribute('aria-label','Play shot 0'+(i+1)+' · '+beats[i]);
  const thumb=new Image();thumb.alt='';thumb.dataset.src=images[i];
  cut.append(thumb);
 });
 function mark(row,index){
  [...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 }
 function render(step){
  phase=step;selected=tracked=-1;
  study.dataset.step=step;
  cinema.hidden=step!==3;
  el('Gate').hidden=el('Rail').hidden=step===3;
  board.hidden=step===0;plan.hidden=step!==1;
  still.hidden=controls.hidden=step!==2;
  sketch.hidden=el('Style').hidden=step!==0;
  el('Note').hidden=step===1;
  stops.forEach((b,i)=>b.setAttribute('aria-pressed',i===step));
  if(step===3)return;
  el('Mode').textContent=['Sparks','Shape my story','Direct my story'][step];
  el('Step').textContent=['Story idea','6 shots',''][step];
  el('Title').textContent=['What’s your story?','Beulah Takes Flight',''][step];
  el('Note').textContent='Beulah dreams of being a sheepdog. Her legs are too short to keep up. What if she had a plane?';
  el('Details').textContent=step===0?'About this demo ↗':step===1?'← My idea':'← Storyboard';
  el('Details').setAttribute('aria-haspopup',step===0?'dialog':'false');
  action.textContent=['Shape my story','Direct my story','Bring to Life'][step];
  if(step===1&&!reduced.matches)[...board.children].forEach((node,i)=>
   node.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*125,fill:'backwards'}));
 }
 function progress(){
  if(active && !reduced.matches){
   if(time<times[1])setOpening(true,time*5/times[1]);
   else if(document.body.classList.contains('opening')){setOpening(false);cueTitle()}
  }
  seek.value=time;
  seek.style.setProperty('--played',time/Number(seek.max)*100+'%');
  if(phase===0&&tracked!==Number(time>=2.5)){tracked=Number(time>=2.5);paint(!!tracked)}
  if(phase===1||phase===2){
   const fraction=(time-times[phase])/(times[phase+1]-times[phase]);
   const i=phase===1?Math.floor(fraction*beats.length):inspection??featured[Math.floor(fraction*featured.length)];
   if(i!==tracked){
    tracked=i;
    mark(board,i);mark(plan,i);
    if(phase===2){
     still.src=scenes[i];still.alt=beats[i];
     el('Step').textContent='Shot 0'+(i+1)+' / 06';
     el('Title').textContent=beats[i];
     el('Note').textContent=directions[i][3];
     fields.forEach((dd,n)=>dd.textContent=directions[i][n]);
     action.textContent=inspection===null||i===0?'Bring to Life':'Play from shot 0'+(i+1);
    }
   }
  }
  if(phase===3){
   const i=cuts.findLastIndex(t=>time-times[3]+.0001>=t);
   if(i!==selected){selected=i;mark(el('Cuts'),i)}
  }
 }
 function cancelTick(){
  cancelAnimationFrame(raf);
  if(videoTick!=null)film.cancelVideoFrameCallback(videoTick);
  videoTick=null;
 }
 function schedule(){
  if(phase===3 && film.requestVideoFrameCallback)videoTick=film.requestVideoFrameCallback(tick);
  else raf=requestAnimationFrame(tick);
 }
 function pause(){
  cancelTick();running=false;film.pause();

  toggle.textContent='▶';toggle.setAttribute('aria-label','Play walkthrough');
 }
 function play(){
  if(!active||document.hidden||dialog.open)return;
  if(time>=Number(seek.max)-.01)return jump(0,true);

  if(phase===2&&inspection!==null)return jump(times[3]+cuts[inspection],true);
  running=true;clock=performance.now();
  toggle.textContent='Ⅱ';toggle.setAttribute('aria-label','Pause walkthrough');
  if(phase===3)film.play().catch(e=>{
   if(e.name==='NotAllowedError'&&active&&running&&!film.muted){
    document.getElementById('ultramarineListen').click();
    film.play().catch(pause);
   }else if(e.name!=='AbortError')pause();
  });
  cancelTick();schedule();
 }
 function tick(now,frame){
  if(!running)return;
  if(phase===3)time=times[3]+(frame?.mediaTime??film.currentTime);
  else {
   time+=Math.max(0,now-clock)/1000;clock=now;
   if(time>=times[3])return jump(times[3],true);
   if(time>=times[phase+1])render(times.findLastIndex(t=>time>=t));
  }
  progress();schedule();
 }
 function jump(t,run,shot=null){
  inspection=shot;tracked=-1;
  pause();time=t;
  const step=times.findLastIndex(start=>t>=start);
  if(step!==phase)render(step);
  if(step===3)film.currentTime=t-times[3];
  progress();if(run)play();
 }

 action.onclick=()=>phase===2?jump(times[3]+cuts[inspection??0],true):jump(times[phase+1],false);
 el('Back').onclick=()=>jump(times[1],false);
 el('Replay').onclick=()=>jump(times[3],true);
 seek.oninput=()=>jump(seek.valueAsNumber,false);
 toggle.onclick=()=>running?pause():play();
 film.onloadedmetadata=()=>{seek.max=times[3]+film.duration;progress()};
 film.onended=()=>{
  if(!active||!running||phase!==3)return;
  pause();time=Number(seek.max);progress();advanceTour('sparks');
 };
 function suspend(modal){
  const resume=running;pause();
  modal.addEventListener('close',()=>{if(resume)play()},{once:true});
 }
 function info(){suspend(dialog);dialog.showModal()}
 el('Details').onclick=()=>phase?jump(times[phase-1],false):info();
 document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)pause()});
 function enter(guided){
  active=true;preload();jump(0,guided||!reduced.matches);
 }
 function leave(){active=false;pause();setOpening(false)}
 return {preload,enter,leave,playing:()=>running,play,suspend,info};
}
