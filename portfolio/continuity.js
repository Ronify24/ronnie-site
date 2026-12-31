'use strict';

function createContinuity() {
 const el = id => document.getElementById(id);
 const movie = el('jazzFilm'), master = el('jazzMaster'), gate = el('cutGate');
 const seek = el('cutSeek'), dialog = el('cutBreakdown'), track = el('cutTrack');
 const modes = [...el('cutModes').children], rows = [...el('cutRows').children];
 // First frame of each cut in the delivered 24 fps sequence, indexed from zero.
 const starts = [0, 39, 95, 148, 226], last = 443, fps = 24;
 const notes = ['Wide · Establish the quartet','Close-up · Cue the pianist','Pianist · The reply','Drummer · The fill','Quartet · In the groove'];
 const two = n => String(n).padStart(2,'0');
 let tour = 0, active = false, mode = 'sequence', index = 0, shot = -1, ticker, resume = false;
 const welcome=el('cutWelcome'), canvas=el('cutCanvas'), capture=canvas.querySelector('img');
 const lead=matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 4*fps;
 let setupFrame=0, rolling=false, clock=0, setupTick;
 const playing = () => rolling || (!movie.paused && !movie.ended);
 const directions=['Open wide on the walking bass.','Follow the clarinetist’s glance.','Cut to the pianist’s hands.','Keep both sticks in the fill.','Return wide on the downbeat.'];
 rows.forEach((row,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span>'+two(i+1)+'</span><b>'+row.querySelector('b').textContent+'</b> '+directions[i];
  b.onclick=()=>pick(i);
  el('cutPlanRows').append(b);
  const timing=document.createElement('time');
  timing.textContent=(starts[i]/fps).toFixed(2)+'s';
  row.append(timing);
 });
 seek.min=-lead;
 el("cutSetupLabel").hidden=!lead;
 track.style.setProperty('--intro',100*lead/(last+lead)+'%');
 function progress(n){
  seek.value=n;
  track.style.setProperty('--time',100*(n+lead)/(last+lead)+'%');
 }
 function stopSetup(){
  rolling=false;
  cancelAnimationFrame(setupTick);
 }
 function closeSetup(){
  stopSetup();
  if(welcome.hidden)return;
  welcome.hidden=true;
  welcome.parentElement.style.removeProperty('--cutUI');
  for(const child of welcome.parentElement.children)if(child!==welcome)child.inert=false;
  setOpening(false);
  if(active)cueTitle();
  controls();
 }
 function paintSetup(n){
  setupFrame=n;
  const t=(lead+n)/fps;
  const ease=smooth;
  const blend=ease((t-2.9)/1.1);
  setOpening(true,t*5/4);
  welcome.style.opacity=1-blend;
  welcome.style.setProperty('--in',ease((t+.14)/.85));
  welcome.style.setProperty('--plan',ease((t-.24)/.78)*(1-ease((t-2.85)/.48)));
  welcome.parentElement.style.setProperty('--cutUI',ease((t-3.24)/.76));
  // Register the screenshot's canvas with the film, including portrait layouts.
  const box=canvas.getBoundingClientRect(), dest=gate.getBoundingClientRect();
  const p=ease((t-1.85)/1.55);
  const fit=Math.min(box.width/2640,box.height/1740);
  const scale=fit+(dest.width/2452-fit)*p;
  const x=(box.width/2)*(1-p)+(dest.left-box.left+dest.width/2)*p;
  const y=(box.height/2)*(1-p)+(dest.top-box.top+dest.height/2)*p;
  canvas.firstElementChild.style.transform='translate('+(x-1634*scale)+'px,'+(y-889.5*scale)+'px) scale('+scale+')';
  progress(Math.floor(n));
  seek.setAttribute('aria-valuetext','Shot setup');
  el('cutClock').textContent='−'+two(Math.ceil(-n/fps))+' s';
  el('cutPrev').disabled=n<=-lead;
 }
 function openSetup(n){
  movie.pause();
  if(movie.currentTime)movie.currentTime=0;
  index=0;modeView('sequence');
  welcome.hidden=false;
  for(const child of welcome.parentElement.children)if(child!==welcome)child.inert=true;
  paintSetup(n);controls();
 }
 function runSetup(){
  if(rolling)return;
  rolling=true;controls();clock=performance.now();
  function step(now){
   if(!rolling)return;
   const n=setupFrame+Math.max(0,now-clock)*fps/1000;
   clock=now;
   if(n>=0){closeSetup();display(0);play();return}
   paintSetup(n);
   setupTick=requestAnimationFrame(step);
  }
  setupTick=requestAnimationFrame(step);
 }
 new ResizeObserver(()=>{if(active&&!welcome.hidden)paintSetup(setupFrame)}).observe(canvas);
 function pause(){
  stopSetup();movie.pause();controls();
 }
 const clamp = n => Math.min(last,Math.max(0,n));
 seek.max = last;
 // Native shot fields, populated with the short directions for this walkthrough.
 const beats=el('cutBeats');
 const fields=notes.map((note,i)=>{
  const img=new Image();
  img.src='media/workflows/beat'+i+'.webp';
  img.alt=note;img.hidden=true;beats.append(img);
  return img;
 });
 const strip = el('cutStrip');
 for(let i=0;i<14;i++) {
  const cell = document.createElement('span');
  cell.style.setProperty('--pos',i/13*100+'%');
  strip.append(cell);
 }
 starts.slice(1).forEach(n=>{
  const divider=document.createElement('i');
  divider.style.left=n/(last+1)*100+'%';
  strip.append(divider);
 });
 function controls() {
  const label = playing() ? 'Pause sequence' : 'Play sequence';
  canvas.setAttribute('aria-label',label);
  el('cutPlay').setAttribute('aria-label',label);
  el('cutToggle').setAttribute('aria-label',label);
  el('cutPlay').querySelector('path').setAttribute('d',playing()?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z');
 }
 function display(n) {
  index = clamp(n);
  const i = starts.findLastIndex(start=>index>=start);
  // The encore is an editorial insert, outside the original five briefs.
  beats.hidden=mode!=='sequence' || index>=319 || !fields[i].naturalWidth;
  if (shot !== i) {
   fields.forEach((img,j)=>img.hidden=i!==j);
   shot = i;
   gate.classList.toggle('ensemble',i===4);
   rows.forEach((row,j) => row.setAttribute('aria-pressed',i===j));
   el('matchRight').textContent = 'Shot 0'+(i+1);
  }
  const note = mode==='source' ? 'Select a marker to jump to a shot' :
   index>=319 ? 'Quartet · Encore' :
   index>=300 ? 'Piano and clarinet · The cue' :
   mode==='match' ? ['Stage positions','Clarinetist · The cue','Pianist · The reply','Drummer · The fill','Quartet · In the groove'][i] : notes[i];
  if (el('cutNote').textContent !== note) el('cutNote').textContent = note;
  progress(index);
  seek.setAttribute('aria-valuetext','Shot '+(i+1)+', frame '+index+' of '+last);
  el('cutClock').textContent = two(Math.floor(index/fps))+':'+two(index%fps);
  const end=i===4?319:starts[i+1];
  rows[i].style.setProperty('--played',100*Math.min(1,(index-starts[i])/(end-starts[i]))+'%');
  const title=rows[4].querySelector('b'), name=index>=319?'Encore':'Groove';
  if(title.textContent!==name)title.textContent=name;
  el('cutPrev').disabled = !lead && index===0;
  el('cutNext').disabled = index===last;
  if(mode==='match') {
   // Source crops in the opening still’s 2720 × 1530 coordinate space.
   const [x,y,height] = index>=300 && index<319 ? [993,212,782] : [[1360,0,1530],[1220,375,455],[770,562,510],[2180,536,650],[1360,-765,3060]][i];
   master.style.width = (200*1530/height)+'%';
   master.style.left = (50-(x/2720)*200*1530/height)+'%';
   master.style.top = (-100*y/height)+'%';
  }
 }
 function modeView(next) {
  mode = next;
  if (mode==='source') movie.pause();
  modes.forEach(button => button.setAttribute('aria-pressed',button.dataset.view===next));
  gate.dataset.view = next;
  master.removeAttribute('style');
  el('cutSource').hidden = mode==='sequence';
  el('cutToggle').hidden = mode==='source';
  el('cutPins').hidden = mode!=='source';
  el('matchLeft').hidden = el('matchRight').hidden = mode!=='match';
  display(index);
 }
 function play() {
  if (!active || document.hidden || dialog.open) return;
  if(!welcome.hidden)return runSetup();
  if (mode==='source') modeView('sequence');
  if (movie.error) movie.load();
  movie.play().catch(error=>{
   if(error.name==='NotAllowedError' && active && !movie.muted){
    el('ultramarineListen').click();
    movie.play().catch(controls);
   }else controls();
  });
 }
 function jump(n) {
  tour = 0;
  pause();
  if(n<0 && lead)return openSetup(Math.max(-lead,n));
  closeSetup();
  if (mode==='source') modeView('sequence');
  display(n);
  // Seek within a frame to avoid rounding back across a hard cut.
  movie.currentTime = (index+.25)/fps;
 }
 function pick(i) {
  const run = playing() || mode==='source';
  jump(starts[i]);
  if (run) play();
 }
 function toggle() {
  if(playing()) return pause();
  tour = touring ? (mode==='match' ? 2 : 1) : 0;
  movie.loop = tour!==2;
  play();
 }
 function tick() {
  if (!active || !playing()) return;
  const n = clamp(Math.floor(movie.currentTime*fps+.0001));
  // A hands-off second pass reveals the source comparison. Any manual action takes over.
  if (tour && index>last/2 && n<last/2) {
   if ((tour===2 || !master.naturalWidth) && advanceTour("continuity")) return;
   index = n;
   modeView(tour===1 ? 'match' : 'sequence');
   tour = tour===1 ? 2 : 0;
   if(tour===2 && touring)movie.loop=false;
  }
  if(n!==index) display(n);
  ticker = requestAnimationFrame(tick);
 }
 movie.onended=()=>{if(active && tour===2)advanceTour('continuity');};
 movie.onplay = () => { controls(); cancelAnimationFrame(ticker); tick(); };
 movie.onpause = () => { controls(); cancelAnimationFrame(ticker); };
 movie.onerror = () => {
  el('cutNote').textContent = 'Video unavailable · Retry playback';
  controls();
 };
 modes.forEach(button => button.onclick = () => {
  tour = 0;
  const run = mode==='source' && button.dataset.view!=='source';
  modeView(button.dataset.view);
  if (run) play();
 });
 rows.forEach((row,i) => row.onclick = () => pick(i));
 el('cutPins').querySelectorAll('button').forEach(button => button.onclick = () => pick(Number(button.dataset.shot)));
 el('cutPlay').onclick = el('cutToggle').onclick = canvas.onclick = toggle;
 const cursor=()=>welcome.hidden?index:Math.floor(setupFrame);
 el('cutPrev').onclick = () => jump(cursor()-1);
 el('cutNext').onclick = () => jump(cursor()+1);
 seek.oninput = () => jump(seek.valueAsNumber);
 el('frame').addEventListener('keydown',event => {
  if(!active || event.target===seek || event.altKey || event.metaKey || event.ctrlKey) return;
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
   event.preventDefault();
   jump(cursor()+(event.key==='ArrowRight'?1:-1));
  }
 });
 function suspend(modal) {
  resume = playing();
  pause();
  modal.addEventListener('close',()=>{ if(resume) play(); resume=false; },{once:true});
 }
 function info() {
  suspend(dialog);

  dialog.showModal();
  dialog.scrollTop = 0;
 }
 el('cutInfo').onclick = info;
 dialog.querySelectorAll('[data-frame]').forEach(button => button.onclick = () => {
  resume = false;
  dialog.close();
  modeView('sequence');
  jump(Number(button.dataset.frame));
 });
 document.addEventListener('visibilitychange',()=>{ if(document.hidden && active) pause(); });
 function preload(){
  if (!movie.hasAttribute('src') || movie.error) {
   if(lead){
    capture.src='media/workflows/quartet-workspace.webp?v=quartet-01';
    capture.nextElementSibling.src='media/workflows/quartet-start.webp?v=quartet-01';
   }
   movie.poster = master.src = 'media/quartet.webp?v=quartet-01';
   movie.src = 'media/jazz-swing.mp4?v=quartet-02';
   movie.preload = 'auto';
   rows.forEach((row,i) => row.querySelector('img').src = 'media/jazz-'+(i+1)+'.jpg?v=quartet-02');
   dialog.querySelectorAll('img').forEach((img,i) => img.src = rows[i+1].querySelector('img').src);

  }
 }
 function enter(guided=false) {
  active = true;
  movie.loop=true;
  tour = !guided && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  preload();
  index = 0;
  modeView('sequence');
  movie.currentTime = 0;
  controls();
  if (tour && lead)openSetup(-lead);
  if (tour) play();
 }
 function leave() {
  active = resume = false;
  closeSetup();
  cancelAnimationFrame(ticker);
  movie.pause();
 }
 return {preload,enter,leave,info,suspend,playing,play};
}
