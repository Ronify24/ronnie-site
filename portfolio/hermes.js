'use strict';

function createHermes() {
 const el = id => document.getElementById('hermes'+id);
 const study=el('Study'), gate=el('Gate'), links=el('Links'), wipe=el('Wipe');
 const seek=el('Seek'), toggle=el('Play'), sheet=el('Sheet');
 const modes=[...el('Modes').children];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const path=(look,shot)=>'media/hermes/parade/'+look+'-'+shot+'.jpg';
 const num=shot=>String(shot).padStart(2,'0');

 // The exterior and continuity notes come from the saved Lumify Hermes
 // proposal. Connections reflect the images used for this prepared edit.
 const refs=[
  {name:'The float',hint:'Street light',source:1,shots:[1,9,11,12,16,20],
   note:'The gold crescent and its violet plumes set the palette. Street light comes through the windows while the lamps inside stay amber.'},
  {name:'The table',hint:'Mask & beads',source:11,shots:[11,12,20],
   note:'The dining room sets the details for two later shots. Find the gold mask at the edge of the table, then look for the boy’s strand of purple beads.'},
  {name:'The kitchen',hint:'Lights & trim',source:16,shots:[16,20],
   note:'Keep the same green serving window, amber bulbs and bead garlands behind the boy. The parade passes out of sight, leaving violet light on his curls.'}
 ];
 const frames=[
  [1,0,'Bring the parade to the street','The restaurant under its green awning'],
  [9,0,'Catch the float through the glass','A steaming bowl carried toward the dining room'],
  [11,1,'Set the table for Mardi Gras','A boy pulls up a chair beside the window'],
  [12,1,'Match the mask and candle','A bowl of gumbo arriving at the table'],
  [16,2,'Frame the kitchen in gold','Two women at the serving window'],
  [20,2,'Let the street light reach him','A boy listening beside the kitchen door']
 ].map(([shot,ref,note,alt])=>({shot,ref,note,alt,day:path('day',shot),night:path('night',shot)}));
 // The words in the replay are two excerpts from the production request.
 // The images are captures of the original Lumify Shots workspace. Nothing
 // is submitted, applied, or generated from the public portfolio.
 const screens=[...el('Screen').querySelectorAll('img')];
 const captures=['entry','review','notes'].map(name=>'media/hermes/parade/'+name+'.jpg'+(name==='entry'?'?v=welcome':''));
 const prompt='Move the same sunny lunch to Mardi Gras parade night in New Orleans. Shot 01 anchors the look for 09, 11, 12, 16 and 20.';
 const promptText=el('Prompt').querySelector('span');
 const cues=[
  {ids:[1],title:'Exterior',text:'Anchors parade float motif with gold crescent moon and violet/emerald silk plumes.'},
  {ids:[9,11],title:'Dining room',text:'Street-facing dining shots 09 and 11 inherit warm amber practicals with violet window bounce.'},
  {ids:[12,16],title:'Table & kitchen',text:'Food insert shot 12 and kitchen shot 16 keep warm domestic light with subtle festive accents.'},
  {ids:[20],title:'Reaction',text:'Child reaction shot 20 keys on interior amber with moving gold and violet window spill.'}
 ];
 const draftAt=12, notesAt=16, briefAt=20.5, cueLength=4.8;
 const revealAt=briefAt+cues.length*cueLength, opening=revealAt+5.1, step=3.45;
 const duration=opening+step*frames.length;
 const chapters=[['Direction',0],['Brief',briefAt],['Reveal',revealAt],['References',opening]];
 seek.max=duration;
 let active=false,running=false,last,raf,time=0,loaded;
 let current=-1,reference=-1,chapter=null,percent=0,transition;
 const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
 function button(parent,label,action){
  const b=document.createElement('button');
  b.textContent=label;b.onclick=action;parent.append(b);
  return b;
 }
 const cards=refs.map(({name,hint,shots},i)=>{
  const b=button(el('Refs'),'',()=>inspect(frames.findIndex(f=>f.shot===refs[i].source),i));
  b.innerHTML='<span><img alt=""></span><b>'+name+'</b><span>'+hint+'</span>';
  b.title='Trace shots '+shots.map(num).join(', ');
  return b;
 });
 function tiles(id){
  return frames.map((frame,i)=>{
   const b=button(el(id),'',()=>{
    if(chapter===-1){
     const cue=cues.findIndex(c=>c.ids.includes(frame.shot));
     jump(briefAt+cue*cueLength+.01);
     return;
    }
    const linked=id==='Strip' && refs[reference]?.shots.includes(frame.shot);
    inspect(i,linked?reference:frame.ref);
   });
   b.innerHTML='<img alt=""><img alt=""><span>'+num(frame.shot)+'</span>';
   b.setAttribute('aria-label','Inspect shot '+num(frame.shot)+' · '+frame.alt);
   return b;
  });
 }
 const board=tiles('Grid'), strip=tiles('Strip');
 const stops=chapters.map(([label,at])=>button(el('Chapters'),label,()=>jump(at,true)));
 const groups=cues.map((cue,i)=>button(el('Groups'),cue.ids.map(num).join(' + '),()=>jump(briefAt+i*cueLength+.01)));
 function stageChange(stage){
  if(chapter===stage)return;
  chapter=stage;
  const desk=stage===-2,brief=stage===-1;
  el('Desk').hidden=!desk;
  el('Head').hidden=desk;
  el('Modes').hidden=brief;
  el('Review').hidden=!brief;
  el('Cue').hidden=el('Route').hidden=!brief;
  el('Board').firstElementChild.hidden=el('Follow').hidden=brief;
  study.classList.toggle('onBoard',stage<=0);
  study.classList.toggle('inBrief',brief);
  study.classList.toggle('inDesk',desk);
  stops.forEach((b,i)=>press(b,i===stage+2));
  if(!brief) board.forEach(b=>b.removeAttribute('aria-pressed'));
  board.forEach((b,i)=>{
   const f=frames[i];
   b.setAttribute('aria-label',(brief?'Lighting for':'Inspect')+' shot '+num(f.shot)+' · '+f.alt);
  });
 }
 function direction(){
  stageChange(-2);
  current=reference=-1;
  const screen=time<draftAt?0:time<notesAt?1:2;
  screens.forEach((img,i)=>img.hidden=i!==screen);
  const compose=el('Compose');
  compose.hidden=screen!==0;
  const focus=el('Focus');
  const state=['entry','review','notes'][screen];
  if(focus.className!==state){
   focus.className=state;
   focus.style.backgroundImage=screen?'url("'+captures[screen]+'")':'';
  }
  focus.style.setProperty('--detail',reduced.matches?1:ease((time-(screen===2?notesAt:draftAt))/.5));
  const zoom=reduced.matches?1:ease((time-4.1)/.9);
  el('Desk').style.opacity=reduced.matches?1:ease((time+.1)/1.05);
  focus.style.opacity=screen===0?zoom:1;
  compose.style.opacity=zoom;
  compose.inert=zoom<.5;
  compose.style.setProperty('--lift',zoom);
  const words=Math.max(0,Math.min(1,(time-4.85)/5.3));
  const count=reduced.matches?prompt.length:Math.floor(words*prompt.length);
  if(promptText.textContent.length!==count)promptText.textContent=prompt.slice(0,count);
  compose.classList.toggle('drafted',time>=10.95);
  el('Draft').tabIndex=zoom>.5?0:-1;
  study.style.setProperty('--night','0%');
 }
 function lightBrief(){
  const index=Math.min(cues.length-1,Math.floor((time-briefAt)/cueLength+1e-6));
  if(chapter===-1 && current===index)return;
  stageChange(-1);
  current=index;reference=-1;
  const cue=cues[index];
  el('Cue').querySelector('small').textContent=cue.title+' · '+(index+1)+' / '+cues.length;
  el('Cue').querySelector('p').textContent=cue.text;
  board.forEach((b,i)=>press(b,cue.ids.includes(frames[i].shot)));
  groups.forEach((b,i)=>press(b,i===index));
  study.style.setProperty('--night','0%');
 }
 el('Draft').onclick=()=>jump(draftAt,true);
 el('Reveal').onclick=()=>jump(revealAt,true);

 const viewer=el('Interface'),zoom=el('Zoom'),largeImage=zoom.querySelector('img');
 const tabs=[...viewer.querySelectorAll('[role=group] button')];
 function selectCapture(i,enlarged){
  tabs.forEach((b,n)=>press(b,n===i));
  largeImage.src=captures[i];
  largeImage.alt=screens[i].alt;
  zoom.classList.toggle('enlarged',enlarged);
  zoom.setAttribute('aria-label',enlarged?'Show full Lumify window':'Enlarge Hermes panel');
 }
 tabs.forEach((b,i)=>b.onclick=()=>selectCapture(i,zoom.classList.contains('enlarged')));
 zoom.onclick=()=>selectCapture(tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true'),!zoom.classList.contains('enlarged'));
 function openCapture(){
  const i=time<draftAt?0:time<notesAt?1:2;
  selectCapture(i,chapter===-1 || matchMedia('(max-width:680px)').matches);
  suspend(viewer);viewer.showModal();
 }
 el('Open').onclick=el('Review').onclick=el('ScreenOpen').onclick=openCapture;
 el('Follow').onclick=()=>jump(opening,true);
 function preload(){
  if(loaded)return loaded;
  const assets=[];
  function load(img,src){img.src=src;assets.push(img.decode());}
  screens.forEach((img,i)=>load(img,captures[i]));
  frames.forEach((frame,i)=>{
   for(const tile of [board[i],strip[i]]){
    load(tile.children[0],frame.day);
    load(tile.children[1],frame.night);
   }
  });
  cards.forEach((b,i)=>load(b.querySelector('img'),path('night',refs[i].source)));
  loaded=Promise.allSettled(assets);
  return loaded;
 }
 // Route the reference around the image, into the frames it informs.
 function connect(){
  if(!active || chapter<=0 || reference<0) return;
  const box=study.getBoundingClientRect(), card=cards[reference].getBoundingClientRect();
  const image=gate.getBoundingClientRect(), row=el('Strip').getBoundingClientRect();
  const stacked=card.top>=image.bottom-1;
  const y=row.top-box.top, x=(stacked ? card.left+card.width/2 : (image.right+card.left)/2)-box.left;
  const top=(stacked ? card.bottom : card.top+card.height/2)-box.top;
  const joint=(y+(stacked?top:image.bottom-box.top))/2;
  const lead=stacked?'M'+x+' '+top:'M'+(card.left-box.left)+' '+top+' H'+x;
  links.replaceChildren();
  for(const shot of refs[reference].shots) {
   const rect=strip[frames.findIndex(f=>f.shot===shot)].getBoundingClientRect();
   const end=rect.left+rect.width/2-box.left;
   const bend=Math.sign(end-x)*Math.min((y-joint)*.6,Math.abs(end-x)/2);
   const r=Math.abs(bend);
   const line=document.createElementNS('http://www.w3.org/2000/svg','path');
   line.setAttribute('d',lead+' V'+(joint-r)+' Q'+x+' '+joint+' '+(x+bend)+' '+joint+
    ' H'+(end-bend)+' Q'+end+' '+joint+' '+end+' '+(joint+r)+' V'+y);
   line.setAttribute('pathLength','1');
   line.dataset.shot=shot;
   line.classList.toggle('selected',frames[current].shot===shot);
   links.append(line);
  }
 }
 new ResizeObserver(connect).observe(study);
 function ease(x){
  const t=Math.min(1,Math.max(0,x));
  return reduced.matches?Number(t>=.5):t*t*(3-2*t);
 }
 function reveal(value,mode=value===0?0:value===100?2:1,stripValue=value){
  percent=value;
  study.style.setProperty('--night',stripValue+'%');
  gate.style.setProperty('--reveal',value+'%');
  wipe.value=value;
  gate.classList.toggle('split',mode===1);
  wipe.tabIndex=mode===1?0:-1;
  modes.forEach((b,i)=>press(b,i===mode));
 }
 function show(i,stage,ref=frames[i].ref){
  if(i===current && ref===reference && chapter===stage)return;
  const newLinks=chapter<=0 || reference!==ref;
  current=i;reference=ref;
  stageChange(stage);
  if(stage===0)return;
  const frame=frames[i];
  el('Before').src=frame.day;
  el('After').src=frame.night;
  gate.setAttribute('aria-label','Shot '+num(frame.shot)+' · '+frame.alt);
  el('Note').textContent=num(frame.shot)+'  /  '+frame.note;
  cards.forEach((b,j)=>press(b,j===ref));
  strip.forEach((b,j)=>{
   press(b,j===i);
   b.classList.toggle('linked',refs[ref].shots.includes(frames[j].shot));
  });
  if(newLinks)connect();
  for(const line of links.children) line.classList.toggle('selected',+line.dataset.shot===frame.shot);
 }
 function progress(){
  seek.value=time;
  seek.setAttribute('aria-valuetext',chapters[chapter+2][0]+' · '+Math.floor(time)+' seconds');
  seek.style.setProperty('--played',100*time/duration+'%');
 }
 function draw(){
  if(!reduced.matches && time<4.5)setOpening(true,time);
  else if(document.body.classList.contains('opening')){
   setOpening(false);cueTitle();
  }
  if(time<briefAt){
   direction();
  }else if(time<revealAt){
   lightBrief();
  }else if(time<opening){
   show(0,0);
   reveal(100*ease((time-revealAt-.58)/1.85));
  }else{
   const pos=(time-opening)/step;
   const i=Math.min(frames.length-1,Math.floor(pos));
   show(i,1);
   // Keep the strip in the new look while inspecting each earlier frame.
   reveal(100*ease((pos-i-.2)/.48),undefined,100);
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
  if(time>=duration){
   pause();
   if(advanceTour('hermes'))return;
  }
  draw();
  if(running)raf=requestAnimationFrame(tick);
 }
 function play(){
  if(!active || running || document.hidden || viewer.open || sheet.open || el("Info").open)return;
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
 function inspect(i,ref){
  pause();
  time=opening+(i+.44)*step;
  show(i,1,ref);
  reveal(50);
  progress();
 }
 toggle.onclick=()=>running?pause():play();
 seek.oninput=()=>jump(+seek.value);
 // Match the playback clock to a manual wipe so resuming never snaps back
 // to the frame that was on screen before the visitor moved the divider.
 function manual(value,mode){
  const phase=.5-Math.sin(Math.asin(1-2*value/100)/3);
  time=chapter===0 ? revealAt+.58+phase*1.85 : opening+(current+.2+phase*.48)*step;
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
 wipe.onpointerdown=()=>{pause();manual(+wipe.value,1);};
 function suspend(dialog){
  const restore=running;
  pause();
  dialog.addEventListener('close',()=>{if(restore && active)play();},{once:true});
 }
 el('Reference').onclick=()=>{
  const ref=refs[reference];
  el('Source').textContent=ref.name;
  sheet.querySelector('img').src=path('night',ref.source);
  sheet.querySelector('img').alt=ref.name+' · reference from shot '+num(ref.source);
  sheet.querySelector('p').textContent=ref.note;
  const row=sheet.querySelector('div');
  row.replaceChildren();
  const restore=running;
  let selected;
  for(const shot of ref.shots){
   const i=frames.findIndex(f=>f.shot===shot);
   const b=button(row,'Shot '+num(shot),()=>{selected=i;sheet.close();});
   const img=new Image();img.alt='';img.src=frames[i].night;b.prepend(img);
  }
  pause();
  sheet.addEventListener('close',()=>{
   if(selected!==undefined)inspect(selected,reference);
   else if(restore)play();
  },{once:true});
  sheet.showModal();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden && active)pause();});
 return {
  preload,play,suspend,playing:()=>running,
  enter(guided){active=true;preload();chapter=null;jump(0,guided || !reduced.matches);},
  leave(){active=false;pause();setOpening(false);},
  info(){suspend(el('Info'));el('Info').showModal();}
 };
}
