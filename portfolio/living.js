'use strict';

// The six returned foreground bounds use the source's 1672 × 941 coordinate space.
// The replay and editor share the same planes, order, offsets and visibility.
function createLivingLayers(){
 const el = id => document.getElementById(id);
 const gate=el('layerGate'), rows=el('layerRows'), source=el('layerSource');
 const scrub=el('layerScrub'), wipe=el('layerWipe'), play=el('layerPlay');
 const modes=[...el('layerModes').children], dialog=el('layerBreakdown');
 const preview=el('layerInspect').firstElementChild;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
 const ease=t=>clamp(t)**2*(3-2*clamp(t));
 const press=(button,value)=>{
  const state=String(!!value);
  if(button.getAttribute('aria-pressed')!==state)button.setAttribute('aria-pressed',state);
 };
 const label=(button,text)=>{if(button.title===text)return;button.title=text;button.setAttribute('aria-label',text)};
 const showText=(node,text)=>{if(node.textContent!==text)node.textContent=text};
 const button=(parent,text,fn)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b;
 };
 const files=[
  ['temple','Temple',0,0,1672,941,'The background fills in the steps, trees and water hidden behind the tiger. A little spray remains at the left edge.'],
  ['egrets','Egrets',1293,0,379,323,'The two distant birds share one layer. Move them together without touching the canopy.'],
  ['reflection','Reflection',745,583,500,358,'The reflection is a separate layer. It stays hidden in both bird compositions.'],
  ['tiger','Tiger',0,0,1512,912,'The rear paws extend into the area that the spray covered in the original frame.'],
  ['spray','Spray',0,35,1546,906,'The spray sits behind the tiger so the front paw stays clear.'],
  ['egret','Egret',0,41,551,900,'Lowering the near bird reveals the tiger’s trailing paws.'],
  ['leaves','Leaves',912,533,760,408,'The soft leaves frame the water. Hide them to see the reconstructed lower corner.']
 ];
 const indexes=files.map((_,i)=>i);
 const originalOrder=indexes.slice().reverse();
 const stagingOrder=[6,5,3,4,2,1,0];
 const before=el('layerBefore');
 function stageBirds(near,far){
  // The foreground wing is cropped at the left edge. Keep it against that edge.
  offsets[5]=[-3*near,23*near];
  offsets[1]=[-53*far,1*far];
 }
 // Negative time keeps the existing layer cues anchored to the original source.
 const welcome=el('layerWelcome'), workspace=welcome.firstElementChild;
 const lead=reduced.matches?0:4;
 let start=-lead;
 const chapters=[['Source',start],['Separate',1.8],['Isolate',5.9],['Restage',10.8],['Compare',15.2]];
 const length=19.6;
 const eye='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.4"/><path class="slash" d="M3 3L21 21"/></svg>';
 const locate=(node,i)=>{
  const [,,x,y,w,h]=files[i];
  Object.assign(node.style,{left:x/16.72+'%',top:y/9.41+'%',width:w/16.72+'%',height:h/9.41+'%'});
 };
 let live=false,ready=false,pending,playing=false,auto=true,time=0,clock=0,raf,drag=null;
 let selected=3,solo=-1,mode='source',order,offsets,visible,cut=50,spread=0,tilt=0;
 let pick=3,portrait=false;
 function initial(){
  order=stagingOrder.slice();offsets=indexes.map(()=>[0,0]);
  visible=indexes.map(i=>i!==2);selected=3;solo=-1;cut=50;spread=tilt=0;
 }
 initial();
 const nodes=files.map(([key,name],i)=>{
  const path='media/living/'+key;
  const plane=document.createElement('div'),image=new Image();
  plane.className='plane';image.alt='';image.draggable=false;
  locate(image,i);plane.append(image);el('planes').append(plane);
  const row=document.createElement('div');
  row.className='layerRow'+(i?'':' pinned');rows.prepend(row);
  const select=button(row,'',e=>{
   if(e.detail && suppressClick)return;
   manual('edit');selected=i;if(solo>=0)solo=i;draw();
  });
  const thumb=new Image();thumb.alt='';thumb.draggable=false;
  const title=document.createElement('span');title.textContent=name;
  select.className='pickPlane';select.append(thumb,title);
  label(select,i?'Select '+name+' · Drag to reorder':'Select Temple · Pinned background');
  const alone=button(row,'S',()=>toggleSolo(i));alone.className='solo';label(alone,'Solo '+name);
  const toggle=button(row,'',()=>toggleVisible(i));toggle.className='eye';toggle.innerHTML=eye;
  select.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();reorder(i,e.key==='ArrowUp'?-1:1);
  };
  if(i)select.onpointerdown=e=>startDrag(e,i,'row');
  const inspect=button(el('layerPicks'),name,()=>inspectLayer(i));
  const icon=new Image();icon.alt='';inspect.prepend(icon);
  return {path,row,select,thumb,plane,image,toggle,alone,inspect,icon};
 });
 const chapterButtons=chapters.map(([name],i)=>{
  const b=button(el('layerChapters'),name,()=>seek(chapters[i][1],!reduced.matches));
  b.setAttribute('aria-label','Replay '+name.toLowerCase());
  el('layerChapters').insertBefore(b,scrub);
  return b;
 });
 // Equal travel per chapter keeps even the shortest cue reachable on phones.
 scrub.max=chapters.length;
 const chapterEnd=i=>chapters[i+1]?.[1]??length;
 const sizeObserver=new ResizeObserver(()=>{
  const next=rows.clientWidth>rows.clientHeight;
  if(next!==portrait){
   portrait=next;
   if(live&&ready)auto?replay():draw();
  }
 });
 sizeObserver.observe(rows);
 function lockControls(loading){
  el('living').inert=loading;
  el('living').setAttribute('aria-busy',String(loading));
  el('layerEdit').disabled=loading;
  if(live)el('demoInfo').disabled=loading;
  scrub.disabled=loading;
  chapterButtons.forEach(b=>b.disabled=loading);
 }
 function load(){
  if(pending)return pending;
  lockControls(true);
  if(lead)workspace.src='media/layers-workspace.webp';
  source.src='media/breakwater.webp';
  for(const n of nodes){
   n.image.src=n.path+'.webp';n.thumb.src=n.icon.src=n.path+'-thumb.webp';
  }
  // Compare the two stagings on the same plate, with identical water and spray.
  before.replaceChildren(...stagingOrder.filter(i=>i!==2).reverse().map(i=>nodes[i].image.cloneNode()));
  // Decode all seven images before the first reveal. Never replace the source with a partial stack.
  const openingReady=lead && workspace.decode().catch(()=>{chapters[0][1]=start=0});
  pending=Promise.all([openingReady,source.decode(),...nodes.map(n=>n.image.decode())]).then(()=>{
   ready=true;lockControls(false);
  }).catch(()=>{
   pending=null;
   endWelcome();
   showText(el('layerPhase'),'Layers unavailable · Retry');
   label(play,'Retry layer demo');
  });
  return pending;
 }
 function player(on){
  cancelAnimationFrame(raf);
  playing=on&&live&&ready;
  label(play,playing?'Pause layer demo':auto?'Play layer demo':'Replay layer demo');
  play.querySelector('path').setAttribute('d',playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z');
  if(playing){clock=performance.now();raf=requestAnimationFrame(tick)}
 }
 function tick(now){
  time+=Math.max(0,now-clock)/1000;clock=now;
  if(time>=length && advanceTour('layers'))return;
  if(time>=length)time=start+(time-length)%(length-start);
  replay();raf=requestAnimationFrame(tick);
 }
 function seek(t,run){
  if(!ready)return;
  auto=true;time=t;replay();player(run);
 }
 function endWelcome(){
  if(welcome.hidden)return;
  welcome.hidden=true;
  el('living').inert=false;
  setOpening(false);
  if(live)cueTitle();
 }
 function syncWelcome(){
  if(time>=0 || !auto)return endWelcome();
  const elapsed=time-start;
  welcome.hidden=false;
  el('living').inert=true;
  setOpening(true,elapsed*5/lead);
  const fade=ease((elapsed-2.8)/1.2);
  welcome.style.opacity=1-fade;
  workspace.style.opacity=ease((elapsed+.1)/.9);
  // The 3600 × 2068 capture contains a 2800 × 1576 canvas at (400,304).
  // Match its bounds to the responsive editor before the dissolve.
  const box=welcome.getBoundingClientRect(), target=gate.getBoundingClientRect();
  const fit=Math.min(box.width/3600,box.height/2068);
  if(!fit)return;
  const p=ease((elapsed-1.75)/1.55);
  const x=(box.width-3600*fit)/2, y=(box.height-2068*fit)/2;
  const scale=fit+(target.width/2800-fit)*p;
  const left=x+(target.left-box.left-x-400*target.width/2800)*p;
  const top=y+(target.top-box.top-y-304*target.width/2800)*p;
  workspace.style.transform='translate('+left+'px,'+top+'px) scale('+scale+')';
 }
 welcome.onclick=()=>play.click();
 new ResizeObserver(()=>{if(live && ready && !welcome.hidden)syncWelcome()}).observe(welcome);
 function replay(){
  initial();
  const t=time, ramp=(a,b)=>ease((t-a)/(b-a));
  let caption='Original frame',stamp='',opacity;
  mode='edit';
  if(t<1.8){
   mode='source';if(t>.65)stamp='Seedream 5.5 · Layerize';
  }else if(t<5.9){
   order=originalOrder.slice();visible[2]=true;
   mode='spread';spread=ramp(1.8,3.05)*(1-ramp(4.72,5.9));
   tilt=(ramp(2.5,5)-.5)*12;
   selected=t<3.45?3:t<4.25?4:5;
   caption='Six layers + background';
  }else if(t<10.8){
   // Isolate the actual alpha layer, then expose the pixels that were occluded.
   const isolate=ramp(5.9,6.45), clean=ramp(7.35,7.95);
   order=originalOrder.slice();
   if(t>=7.95)order=stagingOrder.slice();
   opacity=files.map((_,i)=>{
    const under=i===3 ? 1-clean : i===0 ? 1-isolate+clean : 1-isolate;
    return i===2?under:Math.max(under,ramp(9.05+i*.17,9.42+i*.17));
   });
   solo=t<7.65?3:t<9.15?0:-1;
   selected=solo>=0?solo:clamp(Math.floor((t-9.05)/.17),1,6);
   caption=solo===3?'Solo · Tiger':solo===0?'Rebuilt background':'Reassemble layers';
   stamp=solo===3?'Tiger · Alpha':solo===0?'Clean plate':'';
  }else{
   stageBirds(ramp(11.05,12.4),ramp(12.8,14.55));
   selected=t<12.6?5:1;
   caption=t<12.6?'Lower the foreground egret':t<14.65?'Frame the leap with the pair':'New staging';
   if(t>=15.2){
    mode='compare';
    cut=100*(ramp(15.2,16.65)-ramp(17.1,18.5));
    caption=cut===100?'Before':cut===0?'After':'Before  /  After';
   }
  }
  draw(caption,stamp,opacity);
  const index=chapters.findLastIndex(([,start])=>t>=start);
  const pos=index+(t-chapters[index][1])/(chapterEnd(index)-chapters[index][1]);
  scrub.value=pos;scrub.style.setProperty('--progress',100*pos/chapters.length+'%');
  scrub.setAttribute('aria-valuetext',chapters[index][0]+' · '+(t-start).toFixed(1)+' seconds');
  chapterButtons.forEach((b,i)=>press(b,t>=chapters[i][1]&&t<(chapters[i+1]?.[1]??Infinity)));
 }
 // Show the Lumify palette captured with this stack, then hand off to the
 // interactive rail. The live planes stay on screen throughout.
 const desk=el('layerDesk'), rail=el('layerRail');
 // Each row in the captured palette hands the same layer to the live editor.
 const paletteImages=[...desk.children];
 originalOrder.forEach((i,rank)=>{
  const row=button(desk,'',e=>{
   const x=e.offsetX/row.offsetWidth;
   if(e.detail && x>.83)toggleVisible(i);
   else if(e.detail && x>.68)toggleSolo(i);
   else nodes[i].select.click();
  });
  row.style.top=(11.8+11.2*rank)+'%';
  label(row,'Edit '+files[i][1]);
 });
 desk.onclick=e=>{if(e.target===desk)el('layerEdit').click()};
 function showPalette(){
  const state=solo===3?1:solo===0?2:0;
  const opacity=auto ? Math.max(1-ease((time-2.65)/.6),
   ease((time-5.35)/.5)*(1-ease((time-9.15)/.5))) : 0;
  const visible=opacity>0 && paletteImages[state].naturalWidth>0;
  if(!visible && desk.hidden)return;
  desk.hidden=!visible;
  rail.inert=visible;
  el('living').style.setProperty('--palette',visible?opacity:0);
  if(visible)for(const [i,image] of paletteImages.entries())image.hidden=i!==state;
 }
 function draw(caption,stamp='',opacity){
  if(!ready)return;
  showPalette();
  syncWelcome();
  const comparing=mode==='compare',open=mode==='spread'?spread:0;
  const shown=opacity||indexes.map(i=>Number(solo>=0?solo===i:visible[i]));
  const name=files[selected][1];
  if(gate.dataset.mode!==mode)gate.dataset.mode=mode;
  const staging=auto && time>=10.8 && time<14.65;
  gate.classList.toggle('staging',staging);
  gate.style.setProperty('--open',open);
  modes.forEach(b=>press(b,b.dataset.mode===mode));
  let count=0;
  for(const [rank,i] of order.entries()){
   const n=nodes[i],active=i===selected,enabled=shown[i]>.5;
   if(enabled)count++;
   if(n.row.style.getPropertyValue('--rank')!==String(rank))n.row.style.setProperty('--rank',rank);
   n.row.classList.toggle('selected',active);
   n.row.classList.toggle('off',!enabled);
   n.plane.classList.toggle('chosen',active);
   n.plane.style.zIndex=7-rank;
   n.plane.style.opacity=shown[i];
   const depth=(rank-3)/3;
   n.plane.style.transform=open?
    'perspective(160cqw) translate3d('+depth*21*open+'%,'+(-depth*10*open)+'%,0) rotateY('+(-43+tilt)*open+'deg) rotateX('+7*open+'deg) scale('+(1-open*.49)+')':'none';
   n.image.style.transform='translate('+offsets[i][0]*1672/files[i][4]+'%,'+offsets[i][1]*941/files[i][5]+'%)';
   press(n.select,active);press(n.alone,solo===i);press(n.toggle,enabled);
   label(n.toggle,(enabled?'Hide ':'Show ')+files[i][1]);
  }
  showText(el('visibleCount'),count+' / 7 visible');
  showText(el('layerName'),name);
  showText(el('layerEye'),shown[selected]>.5?'Hide':'Show');
  press(el('layerSolo'),solo===selected);
  el('layerUp').disabled=!selected||order.indexOf(selected)===0;
  el('layerDown').disabled=!selected||order.indexOf(selected)===5;
  const dissolve=auto&&time>=1.8&&time<2.13;
  source.hidden=mode!=='source'&&!dissolve;
  source.style.opacity=dissolve?1-ease((time-1.8)/.33):1;
  before.hidden=!comparing;
  gate.style.setProperty('--cut',cut+'%');
  el('layerSplit').hidden=!comparing||cut<=0||cut>=100;
  wipe.hidden=!comparing;wipe.value=cut;
  const tag=el('layerTag');tag.hidden=!stamp;showText(tag,stamp);
  showText(el('layerPhase'),caption||(
   mode==='source'?'Original frame':comparing?'Before  /  After':
   mode==='spread'?'Drag to rotate the stack':solo>=0?'Solo · '+name:
   !selected?'Background pinned':!visible[selected]?name+' hidden':'Drag to move '+name.toLowerCase()
  ));
 }
 function manual(next='edit'){
  if(!ready)return;
  auto=false;player(false);mode=next;
  spread=next==='spread'?1:0;tilt=0;
  chapterButtons.forEach(b=>press(b,false));
 }
 function toggleSolo(i){
  manual();selected=i;solo=solo===i?-1:i;draw();
 }
 function toggleVisible(i){
  manual();selected=i;
  const enabled=solo>=0?solo===i:visible[i];
  solo=-1;visible[i]=!enabled;draw();
 }
 function reorder(i,delta){
  if(!i)return;
  const at=order.indexOf(i),to=clamp(at+delta,0,5);
  manual();selected=i;solo=-1;
  order.splice(at,1);order.splice(to,0,i);draw();
 }
 modes.forEach(b=>b.onclick=()=>{
  const next=b.dataset.mode;
  if(next==='compare' && (auto || (offsets.every(([x,y])=>!x&&!y) &&
     order.every((id,i)=>id===stagingOrder[i]) && visible.every((v,i)=>v===(i!==2))))){
   initial();stageBirds(1,1);selected=1;
  }
  if(next==='spread'||next==='compare')solo=-1;
  manual(next);cut=50;draw();
 });
 el('layerUp').onclick=()=>reorder(selected,-1);
 el('layerDown').onclick=()=>reorder(selected,1);
 el('layerSolo').onclick=()=>toggleSolo(selected);
 el('layerEye').onclick=()=>toggleVisible(selected);
 el('layerEdit').onclick=()=>{manual();solo=-1;draw()};
 el('layerReset').onclick=()=>{initial();manual();draw()};
 play.onclick=()=>{
  if(!ready)return pending ? undefined : enter();
  if(!auto||time>=length)return seek(start,true);
  player(!playing);
 };
 scrub.oninput=()=>{
  const pos=scrub.valueAsNumber,i=Math.min(Math.floor(pos),chapters.length-1);
  const t=chapters[i][1]+(pos-i)*(chapterEnd(i)-chapters[i][1]);
  seek(t,false);
 };
 wipe.oninput=()=>{manual('compare');cut=wipe.valueAsNumber;draw()};
 // Hit-test transparent pixels in each exported layer, front to back.
 function hit(e){
  const r=gate.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  for(const i of order){
   if(!i||!(solo>=0?solo===i:visible[i]))continue;
   const n=nodes[i],[,,left,top,w,h]=files[i];
   const u=((x-offsets[i][0]/100)*1672-left)/w,v=((y-offsets[i][1]/100)*941-top)/h;
   if(u<0||u>=1||v<0||v>=1)continue;
   if(!n.mask){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(n.image,0,0,w,h);
    n.mask=ctx.getImageData(0,0,w,h).data;
   }
   if(n.mask[(Math.floor(v*h)*w+Math.floor(u*w))*4+3]>42)return i;
  }
  return selected;
 }
 let suppressClick=false;
 function startDrag(e,i,kind){
  if(!ready||!e.isPrimary||e.button!==0)return;
  suppressClick=false;
  const owner=e.currentTarget;
  drag={owner,kind,i,id:e.pointerId,x:e.clientX,y:e.clientY,origin:offsets[i].slice(),moving:false,angle:tilt};
  owner.setPointerCapture(e.pointerId);
 }
 gate.onpointerdown=e=>{
  if(e.target===wipe||!ready)return;
  if(mode==='spread')startDrag(e,selected,'rotate');
  else if(mode==='edit')startDrag(e,hit(e),'canvas');
  else if(mode==='source'&&auto)play.click();
 };
 el('living').onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {x,y,kind,i,origin,angle}=drag,dx=e.clientX-x,dy=e.clientY-y;
  if(!drag.moving&&Math.hypot(dx,dy)<5)return;
  if(!drag.moving){
   drag.moving=true;suppressClick=true;
   manual(kind==='rotate'?'spread':'edit');selected=i;
   if(kind==='row'){nodes[i].row.classList.add('dragging');solo=-1}
  }
  if(kind==='row'){
   const r=rows.getBoundingClientRect();
   const to=clamp(Math.floor(7*(portrait?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height)),0,5);
   if(order.indexOf(i)!==to)reorder(i,to-order.indexOf(i));
  }else if(kind==='rotate')tilt=clamp(angle+dx/gate.clientWidth*75,-22,37);
  else if(i){
   const [,,x,y,w,h]=files[i];
   offsets[i]=[clamp(origin[0]+100*dx/gate.clientWidth,-(x+w*.76)/16.72,(1672-x-w*.24)/16.72),
    clamp(origin[1]+100*dy/gate.clientHeight,-(y+h*.76)/9.41,(941-y-h*.24)/9.41)];
  }
  draw();
 };
 el('living').onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {moving,kind,i}=drag;drag=null;
  nodes[i].row.classList.remove('dragging');
  if(!moving&&kind!=='row'){
   if(auto)play.click();
   else if(kind==='canvas'){selected=i;draw()}
  }
 };
 // Arrow keys nudge the selected plane when the image has focus.
 gate.tabIndex=0;
 gate.setAttribute('aria-description','In Edit, drag a subject or use the arrow keys to nudge the selected layer. Shift moves ten pixels.');
 gate.onkeydown=e=>{
  if(e.target!==gate)return;
  if(e.key===' '||e.key==='Enter'){e.preventDefault();play.click();return}
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)||!selected)return;
  e.preventDefault();
  const step=e.shiftKey?10:1;
  manual();
  const xy=offsets[selected];
  xy[0]=clamp(xy[0]+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))/16.72,-95,95);
  xy[1]=clamp(xy[1]+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))/9.41,-95,95);
  draw();
 };
 function inspectLayer(i){
  pick=i;
  preview.src=nodes[i].image.src;preview.alt=files[i][1]+' layer';locate(preview,i);
  showText(el('layerNote'),files[i][6]);
  nodes.forEach((n,j)=>press(n.inspect,j===i));
 }
 function suspend(modal){
  const resume=playing;player(false);
  modal.addEventListener('close',()=>{if(resume&&live&&auto&&!document.hidden)player(true)},{once:true});
 }
 function info(){
  suspend(dialog);inspectLayer(selected);
  dialog.showModal();dialog.scrollTop=0;
 }
 el('layerInfo').onclick=info;
 el('layerTry').onclick=()=>{
  manual();selected=pick;visible[pick]=true;solo=-1;draw();dialog.close();
 };
 async function enter(guided=false){
  live=true;auto=true;time=start;initial();mode='source';
  if(start<0)syncWelcome();
  if(!ready)lockControls(true);
  showText(el('layerPhase'),'Loading layers…');
  source.hidden=false;source.style.opacity=1;source.style.clipPath='none';
  await load();if(!live||!ready)return;
  portrait=rows.clientWidth>rows.clientHeight;
  seek(start,!document.hidden && (guided || !reduced.matches));
 }
 function leave(){live=false;endWelcome();player(false);drag=null;el('demoInfo').disabled=false}
 document.addEventListener('visibilitychange',()=>{if(live&&document.hidden)player(false)});
 return {preload:load,playing:()=>playing,resumeTour:()=>player(true),enter,leave,info,suspend};
}
