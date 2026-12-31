'use strict';

function createDirectorPass() {
 const el = suffix => document.getElementById('pass'+suffix);
 const video = el('Movie'), screen = el('Screen').getContext('2d');
 const seek = el('Seek'), wipe = el('Wipe'), dialog = el('Breakdown');
 const modes = [...el('Modes').children], picks = [...el('Picks').children];
 const pair = [...el('Pair').children], crops = pair.map(b=>b.querySelector('canvas').getContext('2d'));
 const W = 1280, H = 720, last = 95, fps = 24;
 const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
 const two = n => String(n).padStart(2,'0');
 let active = false, mode = 'source', detail = '', frame = 0, tour = false, resume = false;
 let ticket, lastTime = -1;
 const welcome=el('Welcome'), gate=el('Gate'), anchor=el('Anchor');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const playing = () => running || (!video.paused && !video.ended);
 // The setup occupies the first fifth of the transport. Film frames retain their own indices.
 const lead=24, duration=4.5;
 let running=false, elapsed=0, clock, timer;
 function progress(n){
  seek.value=n;
  el('Track').style.setProperty('--time',100*(n-seek.min)/(last-seek.min)+'%');
 }
 function layoutIntro(){
  if(welcome.hidden || !active)return;
  const t=elapsed;
  const mix=smooth((t-3.05)/1.45);
  setOpening(true,t*5/duration);
  const parent=welcome.parentElement;
  parent.style.setProperty('--editUI',smooth((t-3.8)/.7));
  welcome.style.opacity=1-smooth((t-3.05)/.85);
  welcome.style.setProperty('--recipe',smooth((t-.18)/.75));
  welcome.style.setProperty('--prompt',smooth((t-.8)/.65));
  welcome.style.setProperty('--checks',smooth((t-1.28)/.6));
  el('Checks').inert=t<1.35 || t>3.75;
  gate.style.opacity=smooth((t+.12)/.87);
  const target=anchor.getBoundingClientRect(), box=parent.getBoundingClientRect();
  if(!gate.offsetWidth)return;
  const x=(target.left-box.left-gate.offsetLeft)*(1-mix);
  const y=(target.top-box.top-gate.offsetTop)*(1-mix);
  const scale=1+(target.width/gate.offsetWidth-1)*(1-mix);
  gate.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  progress(Math.min(-1,Math.floor((t/duration-1)*lead)));
  seek.setAttribute('aria-valuetext','Director Pass setup');
  el('Clock').textContent='−'+two(Math.ceil(duration-t))+' s';
 }
 function pause(){
  running=false;cancelAnimationFrame(timer);video.pause();controls();
 }
 function finishIntro(){
  if(welcome.hidden)return;
  running=false;cancelAnimationFrame(timer);
  welcome.hidden=true;
  gate.style.transform=gate.style.opacity='';
  welcome.parentElement.style.removeProperty('--editUI');
  for(const item of welcome.parentElement.children)item.inert=false;
  if(active){setOpening(false);cueTitle();display(0);controls()}
 }
 function setup(t){
  elapsed=t;
  welcome.hidden=false;
  for(const item of welcome.parentElement.children)item.inert=item!==welcome && item!==gate;
  layoutIntro();
 }
 function runIntro(){
  if(running)return;
  running=true;clock=performance.now();controls();
  function step(now){
   if(!running)return;
   elapsed+=Math.max(0,now-clock)*video.playbackRate/1000;
   clock=now;
   if(elapsed>=duration){finishIntro();play();return}
   layoutIntro();timer=requestAnimationFrame(step);
  }
  timer=requestAnimationFrame(step);
 }
 new ResizeObserver(layoutIntro).observe(anchor);
 // Positions measured on the original clip. Both versions always use the same crop.
 const marks = [
  // frame, cake, paws, face
  [0,835,285,454,448,321,355],
  [5,856,282,486,433,327,354],
  [12,883,280,571,411,418,389],
  [20,959,292,732,470,610,420],
  [28,995,334,758,465,637,428],
  [36,935,297,721,466,595,448],
  [48,932,294,718,462,598,448],
  [72,933,295,719,477,585,432],
  [95,933,295,719,493,562,427]
 ];
 function focus() {
  const i = marks.findIndex(m=>m[0]>=frame);
  const a = marks[Math.max(0,i-1)], b = marks[i];
  const t = (frame-a[0])/(b[0]-a[0] || 1);
  const j = detail==='chef' ? 5 : detail==='paws' ? 3 : 1;
  return [j,j+1].map(k=>Math.round(a[k]+(b[k]-a[k])*t));
 }
 // The source and the pass occupy the top and bottom of a single video frame.
 // One decoder and one playhead keep the wipe aligned, including during seeks.
 function draw() {
  if (!active || video.readyState<2) return;
  const [cx,cy] = focus();
  const w = !detail ? W : detail==='cake' ? 768 : 576;
  const h = w*9/16, x = clamp(cx-w/2,0,W-w), y = clamp(cy-h/2,0,H-h);
  const split = mode==='source' ? 1 : mode==='result' ? 0 : wipe.valueAsNumber/100;
  const px = Math.round(W*split);
  if(px) screen.drawImage(video,x,y,w*px/W,h,0,0,px,H);
  if(px<W) screen.drawImage(video,x+w*px/W,y+H,w*(1-px/W),h,px,0,W-px,H);
  crops.forEach((ctx,i)=>ctx.drawImage(video,cx-140,cy-115+H*i,280,230,0,0,280,230));
  el('Gate').style.setProperty('--wipe',wipe.value+'%');
  el('Split').classList.toggle('edge',wipe.valueAsNumber>95 || wipe.valueAsNumber<5);
 }
 function refresh() {
  el('Setup').hidden = mode!=='source' || !!detail || !tour;
  modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.pass===mode));
  picks.forEach(b=>b.setAttribute('aria-pressed',b.dataset.detail===detail));
  pair.forEach(b=>b.setAttribute('aria-pressed',b.dataset.target===mode));
  el('Full').hidden = !detail;
  el('Toggle').hidden = mode==='compare';
  wipe.hidden = el('Split').hidden = mode!=='compare';
  const notes = {source:'Source clip · Pink buttercream',compare:tour?'Replace Object · Compare':'Drag to compare',result:'Result · Chocolate and gold'};
  el('Note').textContent = notes[mode];
  draw();
 }
 function controls() {
  el('Play').setAttribute('aria-label',(playing()?'Pause':'Play')+' Creative Direction');
  el('Toggle').setAttribute('aria-label',playing()?'Pause the clip':'Play the clip');
  el('Play').querySelector('path').setAttribute('d',playing()?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z');
 }
 function display(n) {
  frame = clamp(n,0,last);
  if(!welcome.hidden){draw();return}
  progress(frame);
  seek.setAttribute('aria-valuetext','Frame '+(frame+1)+' of 96');

  el('Clock').textContent = two(Math.floor(frame/fps))+':'+two(frame%fps);
  if(tour && mode==='compare') {
   // Sweep across the tiers, pause on the seam, then finish on the new cake.
   const ease = t => .5-.5*Math.cos(Math.PI*clamp(t,0,1));
   wipe.value = Math.round(100-28*ease(frame/30)-72*ease((frame-58)/37));
  }
  draw();
 }
 function update(time) {
  if (!active || video.seeking) return;
  if (tour && lastTime>2 && time<2) {
   if (mode==="result" && advanceTour("director")) return;
   mode = mode==='source' ? 'compare' : mode==='compare' ? 'result' : 'source';
   if(touring && mode==='result')video.loop=false;
   refresh();
  }
  lastTime = time;
  display(Math.floor(time*fps+.001));
 }
 function tick(_,metadata) {
  if (!active || !playing()) return;
  update(metadata?.mediaTime ?? video.currentTime);
  if(active) schedule();
 }
 function schedule() {
  if (video.requestVideoFrameCallback) ticket = video.requestVideoFrameCallback(tick);
  else ticket = requestAnimationFrame(tick);
 }
 function cancel() {
  if (ticket==null) return;
  if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(ticket);
  else cancelAnimationFrame(ticket);
  ticket = null;
 }
 function play() {
  if (!active || document.hidden || dialog.open) return;
  if(!welcome.hidden)return runIntro();
  if(video.error) video.load();
  video.play().catch(controls);
 }
 function defaultSplit() {return detail==='paws' ? 69 : detail ? 50 : 73;}
 function manual(next=mode) {
  finishIntro();
  tour = false;
  if(next==='compare' && (mode!==next || wipe.valueAsNumber>94 || wipe.valueAsNumber<6)) wipe.value = defaultSplit();
  mode = next;
  refresh();
 }
 function jump(n) {
  pause();
  if(n<0 && !reduced.matches){
   if(welcome.hidden)start();
   setup(duration*(1+Math.max(-lead,n)/lead));
   return;
  }
  finishIntro();
  if(tour) manual();
  frame = clamp(n,0,last);
  lastTime = (frame+.25)/fps;
  video.currentTime = lastTime;
  display(frame);
 }
 function toggle() {
  if(playing()) return pause();
  tour = touring;
  video.loop = !tour || mode!=='result';
  play();
 }
 function start() {
  pause();
  seek.min=reduced.matches?0:-lead;
  el('Lead').hidden=reduced.matches;
  el('Track').style.setProperty('--setupWidth',100*(-seek.min)/(last-seek.min)+'%');
  video.loop = true;
  mode = 'source';
  detail = '';
  tour = true;
  lastTime = 0;
  video.currentTime = 0;
  wipe.value = 73;
  video.playbackRate = 1;
  el('Speed').textContent = '1×';
  display(0);
  refresh();
  if(!reduced.matches)setup(0);
  controls();
 }
 video.onended=()=>{if(active && mode==='result')advanceTour('director');};
 video.onplay = () => { controls(); cancel(); schedule(); };
 video.onpause = () => { cancel(); controls(); };
 video.onloadeddata = video.onseeked = () => update(video.currentTime);
 video.onerror = () => { el('Note').textContent = 'Clip unavailable · Press play to retry'; controls(); };
 el('Play').onclick = el('Toggle').onclick = toggle;
 el('Speed').onclick = () => {
  video.playbackRate = video.playbackRate===1 ? .5 : 1;
  el('Speed').textContent = video.playbackRate+'×';
 };
 el('Replay').onclick = () => {start(); play();};
 modes.forEach(b=>b.onclick=()=>manual(b.dataset.pass));
 pair.forEach(b=>b.onclick=()=>manual(b.dataset.target));
 function zoom(key) {
  detail = detail===key ? '' : key;
  wipe.value = defaultSplit();
  manual('compare');
 }
 picks.forEach(b=>b.onclick=()=>zoom(b.dataset.detail));
 el('Full').onclick = ()=>zoom('');
 wipe.oninput = ()=>{ tour=false; refresh(); };
 seek.oninput = ()=>jump(seek.valueAsNumber);
 document.getElementById('frame').addEventListener('keydown',event=>{
  if (!active || event.target.matches('input') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
   event.preventDefault();
   jump(seek.valueAsNumber+(event.key==='ArrowLeft'?-1:1));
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
 el('Info').onclick = info;
 const moments = [...el('Moments').children];
 [...el('Checks').children].forEach((button,i)=>{
  const n=Number(moments[i].dataset.frame);
  button.setAttribute('aria-label','Compare '+button.textContent.toLowerCase()+' at frame '+(n+1));
  button.onclick=()=>{
   manual('compare');
   jump(n);
  };
 });
 moments.forEach(b=>b.onclick=()=>{
  resume = false;
  dialog.close();
  detail = '';
  wipe.value = 73;
  manual('compare');
  jump(Number(b.dataset.frame));
 });
 document.addEventListener('visibilitychange',()=>{ if(document.hidden && active) pause(); });
 function preload(){
  if(!video.hasAttribute('src')) {
   for(let i=0;i<12;i++){
    const cell = document.createElement('span');
    cell.style.setProperty('--pos',i/11*100+'%');
    el('Strip').append(cell);
   }
   moments.forEach((b,i)=>b.querySelector('img').src='media/desserts-moment-'+(i+1)+'.webp');
   video.preload='auto';
   video.src='media/desserts-pair.mp4';
  }
 }
 function enter(guided=false) {
  active = true;
  preload();
  start();
  if(!guided && matchMedia('(prefers-reduced-motion: reduce)').matches) manual('compare');
  else play();
 }
 function leave() {
  finishIntro();
  active = resume = false;
  video.pause();
  cancel();
 }
 return {preload,enter,leave,info,suspend,play,playing};
}
