'use strict';

function createUltramarine(){
 const el=id=>document.getElementById('ultramarine'+id);
 const film=el('Film'),gate=el('Gate'),seek=el('Seek'),playButton=el('Play');
 const wipe=el('Wipe'),compare=el('Compare'),scope=el('Scope'),art=el('Art');
 const directory='media/ultramarine/',fps=24,duration=26.5,totalFrames=fps*duration;
 const stages=['Concept art','Storyboard','Scene construction','Camera & lighting','Final film'];
 const names=['First note','The mural','Gallop','Return','A touch'];
 const moves=['Macro · Pull back','Wall · Pull back','Low angle · Tracking','Reverse · Approach','Close-up · Hold'];
 const chart=scope.querySelector('canvas').getContext('2d');
 const sample=document.createElement('canvas');
 sample.width=192;sample.height=81;
 const meter=sample.getContext('2d',{willReadFrequently:true});
 const bins=new Uint16Array(64);
 const previews=[],plates=[],finalStage=4;
 let active=false,loaded=false,stage=4,reference=1,split=false,shot=-1,key=-1,ticket=null;
 const buttons=stages.map((name,i)=>{
  const b=document.createElement('button'),thumb=document.createElement('div');
  b.append(thumb,name);
  if(i>=3){
   const canvas=document.createElement('canvas');
   canvas.width=384;canvas.height=162;
   thumb.append(canvas);previews.push(canvas.getContext('2d'));
  }
  b.onclick=()=>{if(i===finalStage)split=false;select(i);};
  el('Stages').append(b);return b;
 });
 const welcome=el('Welcome'), setup=el('Setup'), preview=el('Preview');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cuts=[0,174,264,384,492];
 let running=false,elapsed=0,clock,timer;
 const studio=setupStudio();
 names.forEach((name,i)=>{
  const b=document.createElement('button'),img=new Image();
  img.alt='';img.src=directory+'shot'+[1,6,3,4,5][i]+'.jpg?v=4';
  b.append(img,name);
  b.onclick=()=>{
   endSetup();
   film.currentTime=cuts[i]/fps;
   draw(cuts[i]/fps);play();
  };
  document.getElementById('studioShots').append(b);
 });
 function renderSetup(){
  if(!active||welcome.hidden)return;
  const t=elapsed, blend=smooth((t-2.72)/1.73);
  setOpening(true,t*5/4.5);
  welcome.style.opacity=1-smooth((t-3.66)/.84);
  gate.style.opacity=smooth((t+.12)/.82);
  gate.style.borderRadius=(1-blend)*.65+'cqw';
  welcome.style.setProperty('--panels',smooth((t-.24)/.64)*(1-smooth((t-3.04)/.74)));
  welcome.style.setProperty('--tracks',smooth((t-.8)/.66));
  document.getElementById('studioIntro').inert=t>3.6;
  document.getElementById('studioShots').inert=t>3.6;
  setup.style.setProperty('--progress',100*t/4.5+'%');
  // Keep the paused film in the preview slot until it reaches its playback position.
  const a=preview.getBoundingClientRect(),b=el('Desk').getBoundingClientRect();
  const width=parseFloat(getComputedStyle(gate).width),p=1-blend;
  if(width)gate.style.transform='translate('+(a.left-b.left-gate.offsetLeft)*p+'px,'+(a.top-b.top-gate.offsetTop)*p+'px) scale('+(1+(a.width/width-1)*p)+')';
 }
 function stopSetup(){running=false;cancelAnimationFrame(timer)}
 function endSetup(){
  if(welcome.hidden)return;
  stopSetup();welcome.hidden=true;
  gate.style.transform=gate.style.opacity=gate.style.borderRadius='';
  for(const child of el('Study').children)child.inert=false;
  setup.setAttribute('aria-pressed','false');
  if(active){setOpening(false);cueTitle();controls()}
 }
 function runSetup(){
  if(running)return;
  running=true;clock=performance.now();controls();
  function step(now){
   if(!running)return;
   elapsed+=Math.max(0,now-clock)/1000;clock=now;
   if(elapsed>=4.5){endSetup();play();return}
   renderSetup();timer=requestAnimationFrame(step);
  }
  timer=requestAnimationFrame(step);
 }
 function openSetup(){
  elapsed=0;welcome.hidden=false;setup.setAttribute('aria-pressed','true');
  for(const child of el('Study').children)child.inert=child!==welcome;
  renderSetup();
 }
 new ResizeObserver(renderSetup).observe(preview);
 function setupStudio(){
  const desk=el('Desk'),trigger=el('Studio'),listen=el('Listen'),waves=el('Waves');
  const tracks=['Cello','Hooves','Gallery','Breath'];
  const keys=['score','hooves','room','breath'];
  const starts=[0,11,0,20.5],ends=[26.5,19.9,26.5,25.5];
  const colors=['#70ead6','#ffbc76','#81bcfb','#dbaff7'];
  let featured='',automatic=false,on=false,solo=-1,loadedWaves=false;
  const audition=new Audio();
  const hold=()=>audition.pause();
  function sync(){
   if(!active||!on||solo<0||film.paused||film.seeking||film.ended)return hold();
   if(Math.abs(audition.currentTime-film.currentTime)>.075)audition.currentTime=film.currentTime;
   if(audition.paused)audition.play().catch(e=>{if(e.name!=='AbortError'&&solo>=0)mix(-1);});
  }
  for(const name of ['pause','waiting','seeking','ended'])film.addEventListener(name,hold);
  for(const name of ['playing','seeked'])film.addEventListener(name,sync);
  function sound(value){
   on=value;film.muted=!on||solo>=0;
   for(const id of ['jazzFilm','sparkFilm'])document.getElementById(id).muted=!on;
   listen.setAttribute('aria-checked',String(on));
   listen.title=on?'Mute portfolio audio':'Enable audio for the jazz quartet, Beulah and the Audio Studio film';
   listen.querySelector('span').textContent=on?'Audio on':'Audio off';
   el('Speaker').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6');
   if(!on)hold();else sync();
  }
  function mix(i,jump=false){
   hold();solo=i;
   if(i>=0){
    audition.src=directory+keys[i]+'.m4a?v=3';
    if(jump&&(film.currentTime<starts[i]||film.currentTime>=ends[i]-.25))film.currentTime=starts[i];
    audition.currentTime=film.currentTime;
   }
   desk.querySelectorAll('[data-stem]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stem===i)));
   sound(jump||on);
   if(jump){automatic=false;play();}
  }
  function cue(i){mix(solo===i?-1:i,true);}
  tracks.forEach((label,i)=>{
   const b=document.createElement('button');
   b.dataset.stem=i;b.setAttribute('aria-label','Solo '+label);b.style.setProperty('--track',colors[i]);
   b.innerHTML='<span>'+label+'</span><canvas width="1060" height="56"></canvas>';
   b.onclick=()=>cue(i);waves.append(b);
  });
  const solos=tracks.map((name,i)=>{
   const b=document.createElement('button'), wave=document.createElement('canvas');
   wave.width=1060;wave.height=56;
   b.style.setProperty('--track',colors[i]);b.setAttribute('aria-label','Play '+name+' solo');
   b.append('▶ '+name,wave);
   b.onclick=()=>{endSetup();api.focusTool(i===0?'score':'sound');mix(i,true);};
   document.getElementById('studioSolo').append(b);
   return wave;
  });
  document.getElementById('studioMix').onclick=()=>{endSetup();mix(-1,true)};
  async function loadWaves(){
   if(loadedWaves)return;
   try{
    const peaks=await (await fetch(directory+'waves.json?v=3')).json();
    peaks.forEach((row,i)=>{
     const c=waves.children[i].querySelector('canvas').getContext('2d');
     c.fillStyle=colors[i];row.forEach((v,x)=>{const h=v/255*27;c.fillRect(x*2,28-h,1.8,2*h);});
     solos[i].getContext('2d').drawImage(c.canvas,0,0);
    });loadedWaves=true;
   }catch(e){loadedWaves=false;}
  }
  const details=[
   ['Eleven Music v2.5','Follow the changing bow strokes as the horse takes shape.','Cello'],
   ['Mirelo SFX 2.1','Hooves on stone slow to a walk. Listen for a soft huff and the movement of the horse’s lips.','Hooves','Gallery','Breath'],
   ['Final mix','Hear the complete score, hoofbeats, gallery and breath together.']
  ];
  const api=window.LumifyCutAudioStudio.create(desk,{
   player:film,trigger,automatic:()=>automatic,guard:()=>true,keepViewerInView:()=>true,
   beforeOpen(){split=false;select(finalStage);loadWaves();},
   closed(){automatic=false;mix(-1);},close(){},
   open(key,target,{host}){

    const [model,note,...items]=details[['score','sound','media'].indexOf(key)];
    host.innerHTML='<strong>'+model+'</strong><p>'+note+'</p><div></div>';
    if(key==='score')host.querySelector('p').textContent=[
     'Each bow change gives the opening phrase a new pulse.',
     'The line rises with the last strokes of blue paint.',
     'The cello swells as the horse clears the wall.',
     'Longer notes leave space between the hoofbeats.',
     'The final note fades into the sound of the room.'
    ][target.number-1];
    const row=host.lastChild;
    for(const label of [...items,'Full mix']){
     const i=tracks.indexOf(label),b=document.createElement('button');
     b.textContent=label;b.dataset.stem=i;b.style.setProperty('--track',colors[i]||'var(--mint)');
     b.setAttribute('aria-pressed',String(solo===i));b.onclick=()=>cue(i);row.append(b);
    }
    if(key==='media'){
     const replay=document.createElement('button');replay.textContent='From start';
     replay.onclick=()=>{film.currentTime=0;mix(-1,true);};row.append(replay);
    }
   }
  });
  // Follow the film clock without touching the listener's mix or keyboard focus.
  function guideMix(t){
   const tool=t<4.5?'score':t<7.25?'media':'';
   if(tool===featured)return;
   featured=tool;
   if(tool)api.focusTool(tool);
   else {
    const before=gate.getBoundingClientRect();
    close();
    const after=gate.getBoundingClientRect();
    if(!film.paused && after.width && before.width!==after.width){
     const start='translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px) scale('+before.width/after.width+')';
     gate.animate([{transform:start},{transform:'none'}],{duration:880,easing:'cubic-bezier(.4,0,.2,1)'});
    }
   }
  }
  function close(){api.close({force:true,focus:false});}
  desk.addEventListener('pointerdown',()=>{automatic=false;});
  desk.addEventListener('keydown',()=>{automatic=false;});
  sound(false);
  listen.onclick=()=>sound(!on);
  trigger.addEventListener('click',()=>{automatic=false;});
  return {close,
   mute(){sound(false);},
   enter(guided){
    close();sound(on);loadWaves();
    automatic=guided&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    featured='';
    if(automatic)guideMix(0);
   },
   shot(i){api.update({id:String(i+1),number:i+1,title:names[i],scope:'ultramarine'});},
   tick(t){
    if(automatic)guideMix(t);
    if(api.isOpen())waves.style.setProperty('--playhead',t/duration);
    if(solo>=0&&!audition.paused&&audition.readyState>=3&&Math.abs(audition.currentTime-t)>.12)sync();
   },
   leave(){close();hold();}
  };
 }

 function preload(){
  if(loaded)return;
  loaded=true;
  film.poster=directory+'poster.jpg?v=3';
  film.preload='auto';
  film.src=directory+'film.mp4?v=audio3';
  for(let k=0;k<6;k++){
   const n=[1,2,6,3,4,5][k];
   plates[k]=[0,1,2].map(i=>{
    const img=new Image();
    img.alt='';
    img.src=directory+'dev'+n+'-'+i+'.jpg?v=3';
    img.decode().catch(()=>{});
    return img;
   });
  }
 }
 function drawMeter(){
  meter.drawImage(film,0,0,192,81);
  const pixels=meter.getImageData(0,0,192,81).data;
  bins.fill(0);
  let sum=0;
  for(let i=0;i<pixels.length;i+=4){
   const y=pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722;
   bins[y>>2]++;sum+=y;
  }
  chart.clearRect(0,0,192,64);
  const peak=Math.max(...bins);
  chart.fillStyle='#79ebdc';
  bins.forEach((count,i)=>chart.fillRect(i*3,64,2,-62*count/peak));
  el('Meter').querySelector('span').textContent='Mean luma '+Math.round(sum*100/(192*81*255))+'%';
 }
 function drawVideo(){
  if(!active || film.readyState<2 || film.seeking)return;
  for(const ctx of previews)ctx.drawImage(film,0,0,384,162);
  if(stage===3 && !el('Meter').hidden){
   try{drawMeter();}catch(error){if(error.name==='SecurityError')el('Meter').hidden=true;else throw error;}
  }
 }
 function updateArt(){
  art.hidden=stage>=3;
  if(stage<3 && key>=0){
   const img=plates[key][stage];
   if(art.firstChild?.getAttribute('src')!==img.getAttribute('src'))art.replaceChildren(img.cloneNode());
  }
 }
 const pad=n=>String(n).padStart(2,'0');
 // Use the displayed media timestamp for the boards, playhead and meter.
 function draw(t){
  if(!active)return;
  const f=Math.max(0,Math.min(totalFrames,Math.floor(t*fps+.0001)));
  const i=cuts.findLastIndex(start=>f>=start);
  const nextKey=i===0 ? Number(f>=96) : i+1;
  if(i!==shot){
   shot=i;
   studio.shot(i);
   el('Shot').textContent=pad(shot+1)+'  /  '+names[shot];
   for(const ctx of previews)ctx.canvas.style.background='center/cover url('+directory+'shot'+[1,6,3,4,5][shot]+'.jpg?v=4)';
  }
  if(nextKey!==key){
   key=nextKey;
   scope.querySelector('strong').textContent=key===1?'Profile · Pull back':moves[shot];
   plates[key].forEach((img,j)=>buttons[j].firstChild.replaceChildren(img));
   updateArt();
  }
  studio.tick(t);
  seek.value=f;
  seek.style.setProperty('--played',100*f/totalFrames+'%');
  seek.setAttribute('aria-valuetext',names[shot]+' · '+Math.floor(f/fps)+' seconds');
  el('Time').textContent='00:'+(f/fps).toFixed(1).padStart(4,"0")+" / 00:"+duration;
  drawVideo();
 }
 function select(i){
  if(i!==finalStage)studio.close();
  stage=i;
  if(i!==finalStage)reference=i;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  compare.setAttribute('aria-pressed',String(split));
  gate.classList.toggle('comparing',split);
  wipe.hidden=el('Split').hidden=!split;
  el('Pass').hidden=i===finalStage;
  scope.hidden=i!==3;
  updateArt();drawVideo();
 }
 compare.onclick=()=>{
  studio.close();
  split=!split;
  if(split){wipe.value=50;wipe.oninput();}
  select(stage===finalStage?reference:stage);
 };
 wipe.oninput=()=>gate.style.setProperty('--split',wipe.value+'%');
 const playing=()=>running||(!film.paused&&!film.ended);
 function controls(){
  preview.setAttribute("aria-label",playing()?"Pause setup":"Play setup");
  playButton.setAttribute('aria-label',playing()?'Pause film':'Play film');
  playButton.querySelector('path').setAttribute('d',playing()?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z');
 }
 function stopTick(){
  if(ticket===null)return;
  if(film.cancelVideoFrameCallback)film.cancelVideoFrameCallback(ticket);
  else cancelAnimationFrame(ticket);
  ticket=null;
 }
 function tick(now,info){
  ticket=null;
  if(!active || !playing())return;
  if(!film.seeking)draw(info?.mediaTime??film.currentTime);
  ticket=film.requestVideoFrameCallback?film.requestVideoFrameCallback(tick):requestAnimationFrame(tick);
 }
 function play(){
  if(!active||document.hidden||el('Info').open)return;
  if(!welcome.hidden)return runSetup();
  if(film.error)film.load();
  if(film.ended || film.currentTime>=duration)film.currentTime=0;
  film.play().catch(error=>{
   if(error.name==='NotAllowedError' && active && !film.muted){
    studio.mute();
    film.play().catch(controls);
   }else controls();
  });
 }
 function pause(){stopSetup();film.pause();stopTick();controls();}
 film.onplay=()=>{controls();stopTick();tick();};
 film.onpause=()=>{controls();stopTick();};
 film.onloadeddata=film.onseeked=()=>draw(film.currentTime);
 film.onended=()=>{if(active){draw(duration);advanceTour('cinema');}};
 film.onerror=()=>{if(active)el('Shot').textContent='Film unavailable · Retry play';};
 preview.onclick=playButton.onclick=()=>playing()?pause():play();
 seek.oninput=()=>{
  pause();endSetup();
  const f=seek.valueAsNumber;
  film.currentTime=f===totalFrames?duration:(f+.01)/fps;
  draw(f/fps);
 };
 function suspend(dialog){
  const resume=playing();pause();
  dialog.addEventListener('close',()=>{if(resume)play();},{once:true});
 }
 setup.onclick=()=>{pause();enter(true)};
 function enter(guided){
  active=true;preload();shot=key=-1;split=false;reference=1;
  film.currentTime=0;select(finalStage);draw(0);controls();studio.enter(guided);
  setup.hidden=reduced.matches;
  if(!reduced.matches)openSetup();
  if(guided || !reduced.matches)play();
 }
 document.addEventListener('visibilitychange',()=>{if(active && document.hidden)pause();});
 return {preload,enter,play,playing,suspend,leave(){active=false;pause();endSetup();setOpening(false);studio.leave();},
  info(){suspend(el('Info'));el('Info').showModal();}};
}
