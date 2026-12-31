'use strict';

function createHermes() {
 const el=id=>document.getElementById('hermes'+id);
 const study=el('Study'), gate=el('Gate'), wipe=el('Wipe');
 const seek=el('Seek'), toggle=el('Play'), info=el('Info');
 const modes=[...el('Modes').children];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const dir='media/hermes/parade/';
 // Keep the original production shot numbers in the board and the close-ups.
 const frames=[
  [1,'A gold crescent lights the street','The restaurant under its green awning'],
  [9,'The float passes the window','A steaming bowl carried toward the dining room'],
  [12,'Candlelight warms the table','A bowl of gumbo arriving at the table'],
  [16,'Violet light catches the doorway','Two women at the serving window']
 ].map(([shot,note,alt])=>({id:String(shot).padStart(2,'0'),note,alt,
  day:dir+'day-'+shot+'.jpg',night:dir+'night-'+shot+'.jpg'}));
 const prompt='Move lunch to Mardi Gras night. Carry the gold and violet light of the parade from the street into the restaurant.';
 const promptText=el('Prompt').querySelector('span');
 const revealAt=6, shotsAt=12, step=3;
 const duration=shotsAt+step*frames.length;
 const chapters=[['Direction',0],['Reveal',revealAt],['Shots',shotsAt]];
 seek.max=duration;
 let active=false,running=false,last,raf,time=0,loaded,transition;
 let current=-1,chapter=-1,percent=0;
 const press=(button,on)=>button.setAttribute('aria-pressed',String(on));
 function button(parent,label,action){
  const b=document.createElement('button');
  b.textContent=label;b.onclick=action;parent.append(b);
  return b;
 }
 function tiles(id){
  return frames.map((frame,i)=>{
   const b=button(el(id),'',()=>jump(shotsAt+(i+.5)*step));
   b.innerHTML=(id==='Grid'?'<img alt="">':'')+'<img alt=""><span>'+frame.id+'</span>';
   b.setAttribute('aria-label','Inspect shot '+frame.id+' · '+frame.alt);
   return b;
  });
 }
 const board=tiles('Grid'),strip=tiles('Strip');
 const stops=chapters.map(([label,at])=>button(el('Chapters'),label,()=>jump(at,true)));
 el('Draft').onclick=()=>jump(revealAt,true);
 el('Follow').onclick=()=>jump(shotsAt,true);
 el('All').onclick=()=>jump(revealAt+2.6);

 function preload(){
  if(loaded)return loaded;
  const assets=[];
  function load(img,src){img.src=src;assets.push(img.decode());}
  load(el('Screen').querySelector('img'),dir+'entry.jpg?v=welcome');
  frames.forEach((frame,i)=>{
   load(board[i].children[0],frame.day);
   load(board[i].children[1],frame.night);
   load(strip[i].children[0],frame.night);
  });
  loaded=Promise.allSettled(assets);
  return loaded;
 }
 function ease(x){
  const t=Math.min(1,Math.max(0,x));
  return reduced.matches?Number(t>=.5):t*t*(3-2*t);
 }
 function stageChange(stage){
  if(chapter===stage)return;
  chapter=stage;
  current=-1;
  el('Desk').hidden=stage!==0;
  el('Head').hidden=stage===0;
  el('Board').hidden=stage!==1;
  gate.hidden=el('Strip').hidden=el('All').hidden=stage!==2;
  stops.forEach((b,i)=>press(b,i===stage));
 }
 function direction(){
  const progress=reduced.matches?1:ease((time-.7)/.65);
  const compose=el('Compose');
  compose.style.setProperty('--lift',progress);
  compose.inert=progress<.5;
  const count=reduced.matches?prompt.length:Math.floor(prompt.length*Math.min(1,Math.max(0,(time-1.15)/3.2)));
  if(promptText.textContent.length!==count)promptText.textContent=prompt.slice(0,count);
  compose.classList.toggle('drafted',time>=5.25);
 }
 function show(i){
  if(i===current)return;
  current=i;
  const frame=frames[i];
  el('Before').src=frame.day;
  el('After').src=frame.night;
  wipe.setAttribute('aria-label','Shot '+frame.id+' · '+frame.alt+' · Reveal parade night');
  el('Note').textContent=frame.id+'  /  '+frame.note;
  strip.forEach((b,j)=>press(b,j===i));
 }
 function reveal(value,mode=value===0?0:value===100?2:1){
  percent=value;
  study.style.setProperty('--night',value+'%');
  wipe.value=value;
  wipe.setAttribute('aria-valuetext',Math.round(value)+'% parade night');
  gate.classList.toggle('split',mode===1);
  modes.forEach((b,i)=>press(b,i===mode));
 }
 function progress(){
  seek.value=time;
  seek.setAttribute('aria-valuetext',chapters[chapter][0]+' · '+Math.floor(time)+' seconds');
  seek.style.setProperty('--played',100*time/duration+'%');
 }
 // Use the same interval for automatic wipes and the manual comparison clock.
 function interval(){
  return chapter===1 ? [revealAt+1.1,3] : [shotsAt+(current+.22)*step,.56*step];
 }
 function draw(){
  stageChange(time<revealAt?0:time<shotsAt?1:2);
  if(chapter===0)direction();
  else{
   if(chapter===2)show(Math.min(frames.length-1,Math.floor((time-shotsAt)/step)));
   const [start,length]=interval();
   reveal(100*ease((time-start)/length));
  }
  progress();
 }
 function icon(){
  toggle.setAttribute('aria-label',running?'Pause walkthrough':'Play walkthrough');
  toggle.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+
   (running?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z')+'"/></svg>';
 }
 function pause(){
  running=false;
  cancelAnimationFrame(raf);
  cancelAnimationFrame(transition);
  icon();
 }
 function tick(now){
  if(!active || !running)return;
  time=Math.min(duration,time+Math.min(100,now-last)/1000);
  last=now;
  draw();
  if(time>=duration){pause();advanceTour('hermes');}
  else raf=requestAnimationFrame(tick);
 }
 function play(){
  if(!active || running || document.hidden || info.open)return;
  cancelAnimationFrame(transition);
  if(time>=duration)time=0;
  running=true;icon();
  preload().then(()=>{
   if(!running || !active)return;
   cancelAnimationFrame(raf);
   last=performance.now();
   raf=requestAnimationFrame(tick);
  });
 }
 function jump(at,run=false){
  pause();time=at;draw();
  if(run)play();
 }
 toggle.onclick=()=>running?pause():play();
 seek.oninput=()=>jump(+seek.value);
 function manual(value,mode){
  // Invert smoothstep so playback can resume from the dragged divider.
  const phase=.5-Math.sin(Math.asin(1-2*value/100)/3);
  const [start,length]=interval();
  time=start+phase*length;
  progress();
  reveal(value,mode);
 }
 modes.forEach((b,i)=>b.onclick=()=>{
  pause();
  const start=performance.now(),from=percent,to=i*50;
  function move(now){
   const fraction=reduced.matches?1:Math.min(1,(now-start)/550);
   manual(fraction===1?to:from+(to-from)*ease(fraction),fraction<1?1:i);
   if(fraction<1)transition=requestAnimationFrame(move);
  }
  transition=requestAnimationFrame(move);
 });
 wipe.oninput=()=>{pause();manual(+wipe.value,1);};
 wipe.onpointerdown=()=>pause();
 function suspend(dialog){
  const restore=running;
  pause();
  dialog.addEventListener('close',()=>{if(restore && active)play();},{once:true});
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden && active)pause();});
 return {
  preload,play,suspend,playing:()=>running,
  enter(guided){active=true;preload();chapter=-1;jump(0,guided || !reduced.matches);},
  leave(){active=false;pause();},
  info(){suspend(info);info.showModal();}
 };
}
