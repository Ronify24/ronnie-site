'use strict';

const projects = [
 {
  id:'cinema', tool:'Canvas Edit', slug:'from-concept-to-cinema', label:'The Workshop', title:['The','Workshop'],
  credit:'Inside Lumify', thumb:'atelier', thumbnail:'media/atelier/reel-thumb.webp?v=empty-workshop-01',
  story:'Follow a Florentine painter from daylight to moonlight. Separate him from the room and turn him toward the window.'
 },
 {
  id:'world', label:'World View', tool:'World View', title:['Spatial','Camera'], credit:'Inside Lumify', thumb:'world-0',
  story:'Orbit, crane and dolly from one frame. Generate what the camera reveals.',
  views:[]
 },
 {
  id:'continuity', tool:'Multi Shot', label:'Cinematic Continuity', title:['Cinematic','Continuity'], credit:'Inside Lumify', thumb:'quartet', thumbnail:'media/quartet-thumb.webp?v=quartet-01',
  source:['quartet','Opening frame','A clarinetist exchanges a glance with the pianist'],
  story:'Follow a musical cue across five shots, from the clarinet to the full quartet.'
 },
 {
  id:'sparks', label:'Sparks', tool:'Sparks', title:['Story','to Film'], credit:'Inside Lumify', thumb:'beulah', thumbnail:'media/beulah/thumb.jpg',
  story:'Sketch a character. Direct the action. Watch her fly.'
 },
 {
  id:'layers', label:'Living Layers', tool:'LumiLayers', title:['Layer','Extraction'], credit:'Inside Lumify', thumb:'breakwater',
  source:['breakwater','Source','A tiger leaps through a flooded temple as egrets take flight'],
  story:'Separate one frame into six layers and a rebuilt background.'
 },
 {
  id:'light', tool:'Living LookDev', label:'Light in Motion', title:['Light in','Motion'], credit:'Inside Lumify', thumb:'first-light',
  story:'Follow the eclipse, then move the sun through a forest to light a white stag.'
 },
 {
  id:'director', label:'Creative Direction', slug:'directors-pass', tool:'Director Pass', title:['Creative','Direction'], credit:'Inside Lumify', thumb:'desserts',
  source:['desserts','Source','A raccoon chef reaches for a tipping cake'],
  story:'Replace the icing across a moving shot. Keep the timing of the catch.'
 },
 {
  id:'hermes', tool:'Hermes', label:'Intelligent Art Direction', title:['Intelligent','Art Direction'],
  credit:'Inside Lumify', thumb:'hermes', thumbnail:'media/hermes/parade/thumb.jpg',
  story:'Carry the glow of a passing float through four shots.'
 }
];

const get = selector => document.querySelector(selector);
const frame = get('#frame');
const art = get('#art');
const large = get('#large');
const nav = get('nav');
const views = get('#views');
// Each saved study owns its monitor, transport and breakdown.
const studies = {
 cinema: {player:createAtelier(), panel:'#atelier', controls:'#atTransport', info:'#atInfo'},
 hermes: {player:createHermes(), panel:'#hermesStudy', controls:'#hermesTransport', info:'#hermesInfo'},
 layers: {player:createLivingLayers(), panel:'#living', controls:'#layerTransport', info:'#layerBreakdown'},
 continuity: {player:createContinuity(), panel:'#continuity', controls:'#cutTransport', info:'#cutBreakdown'},
 director: {player:createDirectorPass(), panel:'#directing', controls:'#passTransport', info:'#passBreakdown'},
 sparks: {player:createSparks(), panel:'#sparkStudy', controls:'#sparkTransport', info:'#sparkInfo'},
 light: {player:createLightStudy(), panel:'#lightStudy', controls:'#lightTransport', info:'#lightBreakdown'}
};
const sectionHash = item => '#'+(item.slug || item.label.toLowerCase().replaceAll(' ','-'));
const capture = get('#capture');
const playDemo = get('#playDemo');
const scrub = get('#scrub');
const review = get('#review');
// Chapter order and poses match the rendered reel. The guide settings
// describe the camera projection, including for the two Prompt HUD edits.
const shots = [
 {id:'platform',label:'Platform',orbit:15,elevation:18,lens:28,missing:35.4,alt:'The station wall and wet platform open up beneath the whale'},
 {id:'portrait',label:'Portrait',orbit:-15,elevation:10,lens:52,missing:17.1,alt:'The viaduct curves behind the girl as she reaches up'},
 {id:'detail',label:'Detail',orbit:3,elevation:10,lens:75,missing:9.6,alt:'Close view of the girl reaching for the whale'},
 {id:'low',label:'Low',orbit:10,elevation:-20,lens:30,missing:41.3,crane:-10,tilt:14,dolly:12,pass:true,
  comparisons:{guide:['low-guide','low-pass','Low camera pass after filling the guide']},
  alt:'Looking up past the girl’s fingertips toward the whale’s chin and the glass canopy'},
 {id:'aerial',label:'Aerial',orbit:29,elevation:20,lens:35,missing:25.7,pan:-4,tilt:-3,stabilized:true,pass:true,
  assets:{guide:'overlook-guide',pass:'overlook-level',edit:'aerial-v3-before',result:'aerial-v3'},
  comparisons:{
   guide:['overlook-guide','overlook-pass','Overlook after filling the guide'],
   pass:['overlook-pass','overlook-level','Overlook after the platform repair'],
   edit:['aerial-v3-before','aerial-v3']
  },
  alt:'The full whale banks above the clouds beside the girl and the curving viaduct'},
];
// One source of truth for the timeline, camera pad and full-size plates.
projects.find(project=>project.id==='world').views = shots.map(({id,label,alt,assets})=>[assets?.result || id,label,alt]);
review.querySelector('b').textContent = shots.length;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const settings = get('#settings');
const values = settings.querySelectorAll('dd');
const modes = [...document.querySelectorAll('#modes button')];
const gate = get('#gate'), guide = get('#guide'), result = get('#result');
const wipe = get('#wipe'), divider = get('#divider'), original = get('#original');
const direction = get('#direction');
const editInfo = get('#editInfo');
const compareBase = get('#compareBase');
const before = get('#before');
const intermediate = get('#intermediate');
let base = 'guide';
const pad = get('#pad');
const meters = ['Lens','Orbit','Elevation'].map((name,i)=>{
 settings.querySelectorAll('dt')[i].textContent = name;
 const bar = document.createElement('div');
 bar.innerHTML = name+'<b></b><i></i>';
 get('#meters').append(bar);
 return bar;
});
const master = {lens:35,orbit:0,elevation:0};
// Frame boundaries in world-process-v5. Camera 05 starts at the previous guide pose.
// The top-down edit uses Overlook as a source, not a second measured pose.
const fps = 30;
const boundaries = [0,114,228,342,483,714];
const gapKey = get('#gapKey');
const phase = get('#phase');
const promptCue = get('#promptCue');
const coverage = get('#coverage');
const startTime = index => boundaries[index]/fps;
const resultTime = index => (boundaries[index]+(shots[index].stabilized?210:shots[index].pass?122:96))/fps;
// The workspace recording precedes the five moves. Keep camera-track times local.
const desk=get('#worldDesk'), intro=5, lead=intro+4;
let setup=false, deskTick;
scrub.max = lead+startTime(shots.length);
const setupButton=makeButton(get('#chapters'),'Setup',()=>{
 pauseCapture();
 openDesk(0);
 if(!reducedMotion.matches) playCapture();
});
scrub.before(setupButton);
get('#chapters').style.setProperty('--segments','minmax(0,'+lead*fps+'fr) '+shots.map((_,i)=>
 'minmax(0,'+(boundaries[i+1]-boundaries[i])+'fr)').join(' '));
function replayStage(index, frame) {
 if (shots[index].stabilized) {
  if (frame<42) return 'orbit';
  if (frame<56) return 'guide';
  if (frame<80) return 'fill';
  if (frame<97) return 'repair';
  if (frame<125) return 'overlook';
  if (frame<136) return 'overhead';
  if (frame<159) return 'cleanup';
  if (frame<196) return 'reveal';
  return 'result';
 }
 if (index===0 && frame<6) return 'original';
 if (frame<39) return 'move';
 if (frame<54) return 'guide';
 if (frame<78) return 'fill';
 if (shots[index].pass && frame<108) return 'edit';
 return 'result';
}
const phaseLabels = {
 original:'Master wide', move:'Move camera', guide:'Camera guide',
 fill:'Generate angle', edit:'Low angle · Camera pass', compare:'Compare with',
 orbit:'Stabilized orbit', repair:'Repair platform', overlook:'Overlook · Camera pass',
 overhead:'Top down', cleanup:'Remove extra track', reveal:'Reveal aerial', result:'Generated angle'
};
const cues = {
 edit:'Look up from below her hand',
 overlook:'Frame the whole whale from above',
 overhead:'Frame the whole whale from above'
};
const stageModes = {
 move:'guide', orbit:'guide', fill:'compare', repair:'compare', cleanup:'compare',
 reveal:'result'
};
const replayFrame = get('#replayFrame');
function frameReplay() {
 const index = view;
 reviewing = false;
 update();
 playMove(index,true);
 review.focus({preventScroll:true});
}
replayFrame.onclick = frameReplay;
let chapter = -1, reviewing = false, resumeDemo = false;
let tick, manual = '', lastPhase = '';
const chapters = shots.map((shot,i)=>{
 const button = makeButton(get('#chapters'),shot.label,()=>playMove(i));
 get('#chapters').insertBefore(button,scrub);
 const marker = makeButton(pad,String(i+1),()=>playMove(i));
 marker.title = shot.label+' · '+shot.lens+' mm';
 marker.setAttribute('aria-label','Replay '+marker.title);
 marker.style.left = 50+shot.orbit*1.45+'%';
 marker.style.top = 50-shot.elevation*1.86+'%';
 return button;
});
const markers = [...pad.querySelectorAll('button')];
function syncSettings(from, to, amount) {
 const move = key => (from[key] || 0)*(1-amount)+(to[key] || 0)*amount;
 const lens = Math.round(move('lens'));
 const x = move('orbit'), y = move('elevation');
 if (to.stabilized) {
  const extra = 'Pan '+Math.round(move('pan'))+'° · Tilt '+Math.round(move('tilt'))+'°';
  if (get('#extraPose').textContent!==extra) get('#extraPose').textContent = extra;
 } else if (from.crane || to.crane) {
  const extra = 'Crane '+Math.round(move('crane'))+'% · Tilt '+Math.round(move('tilt'))+'° · Dolly '+Math.round(move('dolly'))+'%';
  if (get('#extraPose').textContent!==extra) get('#extraPose').textContent = extra;
 }
 const positions = [(lens-18)/67,(x+30)/60,(y+20)/40];
 pad.style.setProperty('--x', 50+x*1.45+'%');
 pad.style.setProperty('--y', 50-y*1.86+'%');
 [lens+' mm',Math.round(x)+'°',Math.round(y)+'°'].forEach((value,i)=>{
  if (values[i].textContent !== value) {
   values[i].textContent = value;
   meters[i].querySelector('b').textContent = value;
  }
  meters[i].style.setProperty('--fill',positions[i]*100+'%');
 });
}
function smooth(t) {
 t = Math.max(0,Math.min(1,t));
 return t*t*(3-2*t);
}
// Playback uses one continuous video. Only fetch full-resolution artwork
// for inspection, and leave the video visible until the whole pair decodes.
const layers = {original,guide,pass:before,edit:intermediate,result};
const suffix = {guide:'-guide',pass:'-pass',edit:'-before',result:''};
let inspection = '', inspectionStatus = '';
function syncInspection(shot) {
 const key = manual ? [shot.id,manual,base].join('/') : '';
 if (key === inspection) return;
 inspection = key;
 inspectionStatus = '';
 for (const image of Object.values(layers)) image.hidden = true;
 if (!manual) return;
 const requested = manual==='compare' ? [base,'result'] : [manual];
 inspectionStatus = 'Loading frame…';
 // The sliders for Camera 05 compare registered images at the same angle.
 const pair = manual==='compare' ? shot.comparisons?.[base] : null;
 result.alt = pair?.[2] || shot.alt;
 Promise.all(requested.map((name,i)=>{
  const image = layers[name];
  const path = src(pair ? pair[i] : name==='original' ? 'world-0' : (shot.assets?.[name] || shot.id+suffix[name]));
  if (image.getAttribute('src')!==path) image.src = path;
  return image.decode();
 })).then(()=>{
  if (key!==inspection) return;
  inspectionStatus = '';
  for (const name of requested) layers[name].hidden = false;
  syncTimeline();
 }).catch(()=>{
  if (key!==inspection) return;
  inspectionStatus = 'Frame unavailable';
  syncTimeline();
 });
}
function setProgress(seconds){
 scrub.value=seconds;
 scrub.style.setProperty('--progress',(seconds/scrub.max*100)+'%');
}
function openDesk(time){
 manual='';
 capture.preload='auto';
 capture.currentTime=0;
 syncTimeline(0);
 setup=true;
 desk.hidden=false;
 get('#camera').inert=true;
 setupButton.setAttribute('aria-pressed','true');
 chapters.forEach(b=>b.setAttribute('aria-pressed','false'));
 desk.currentTime=time;
 renderDesk();
}
function closeDesk(){
 if(!setup)return;
 setup=false;
 cancelAnimationFrame(deskTick);
 desk.pause();
 desk.hidden=true;
 resetFraming();
 get('#camera').inert=false;
 setupButton.setAttribute('aria-pressed','false');
 chapter=-1;
 syncTimeline(0);
}
function finishDesk(){
 if(!setup)return;
 closeDesk();
 if(wantsPlayback)playCapture();
}
// Play the title once on entry. Its clock is independent of the study's
// transport so pausing or scrubbing cannot hide the article or replay the intro.
let openingFrame;
function openTourTitle(){
 const start=performance.now();
 function animate(now){
  const t=(now-start)/1000;
  const opening=t<intro && !reducedMotion.matches;
  setOpening(opening,t);
  if(opening)openingFrame=requestAnimationFrame(animate);
  else if(large.open)cueTitle();
 }
 animate(start);
}
function setOpening(active,t=0){
 const root=document.body;
 if(root.classList.toggle('opening',active)){
  root.style.setProperty('--welcome',smooth((t+.12)/.9)*(1-smooth((t-2.55)/.75)));
  root.style.setProperty('--details',smooth((t-3.24)/.92));
  get('article').inert=t<3.5;
 }else if(get('article').inert){
  get('article').inert=false;
 }
}
function resetFraming(){
 if(!gate.style.transform)return;
 for(const node of [gate,capture]){
  node.style.transform=node.style.transformOrigin='';
 }
 gate.style.opacity=gate.style.zIndex='';
 get('#camera').style.removeProperty('--chromeOpacity');
}
// Match the recorded viewport first, then ease the same image into the interactive gate.
function matchFraming(t){
 const elapsed=t-(lead-1.45);
 if(elapsed<0 || reducedMotion.matches){resetFraming();return 0}
 const box=desk.getBoundingClientRect();
 const fit=Math.min(box.width/1440,box.height/900);
 const width=parseFloat(getComputedStyle(gate).width);
 if(!width)return 0;
 const remaining=1-smooth((elapsed-.28)/1.17);
 const x=(box.width-1440*fit)/2+16*fit-gate.offsetLeft;
 const y=(box.height-900*fit)/2+196*fit-gate.offsetTop;
 gate.style.zIndex='6';
 gate.style.opacity=smooth(elapsed/.28);
 gate.style.transformOrigin=capture.style.transformOrigin='top left';
 gate.style.transform='translate('+x*remaining+'px,'+y*remaining+'px) scale('+(1+(1112*fit/width-1)*remaining)+')';
 // The recording shows the central 80% of the first replay frame.
 capture.style.transform='scale('+1/(1-.2*remaining)+') translate('+-10.15*remaining+'%,'+-10.9*remaining+'%)';
 get('#camera').style.setProperty('--chromeOpacity',smooth((elapsed-.56)/.52));
 return smooth((elapsed-.25)/.36);
}
new ResizeObserver(()=>{if(setup)renderDesk()}).observe(desk);
function renderDesk(){
 cancelAnimationFrame(deskTick);
 if(!setup)return;
 const t=desk.currentTime;
 if(t>=lead)return finishDesk();
 setProgress(t);
 const fade=matchFraming(t);
 desk.style.opacity=1-fade;

 // Match the lens and orbit adjustments visible in the screen recording.
 const moveTime=t-intro;
 syncSettings(master,{lens:35+11*smooth((moveTime-.92)/.44),orbit:13*smooth((moveTime-1.8)/.55),elevation:7*smooth((moveTime-1.8)/.55)},1-fade);
 if(!desk.paused)deskTick=requestAnimationFrame(renderDesk);
}
desk.onplaying=desk.onseeked=renderDesk;
desk.onerror=finishDesk;
desk.onclick=toggleCapture;
function syncTimeline(presentedTime) {
 if(setup)return;
 const time = typeof presentedTime==='number' ? presentedTime : capture.currentTime;
 // WebM frame timestamps are rounded to milliseconds.
 const frameNumber = Math.floor(time*fps+.016);
 const index = Math.min(shots.length-1, boundaries.findLastIndex(start=>start<=frameNumber));
 const shot = shots[index];
 if (index !== chapter) {
  chapter = index;
  chapters.forEach((button,i)=>{
   button.setAttribute('aria-pressed', i === chapter);
   markers[i].setAttribute('aria-pressed', i === chapter);
  });
  compareBase.querySelector('[data-base=original]').hidden = !!shot.stabilized;
  compareBase.querySelector('[data-base=edit]').hidden = !shot.pass;
  compareBase.querySelector('[data-base=pass]').hidden = !shot.pass;
  compareBase.querySelector('[data-base=pass]').textContent = shot.stabilized ? 'Platform' : 'Camera';
  compareBase.querySelector('[data-base=edit]').textContent = shot.stabilized ? 'Cleanup' : 'Edit 1';
  before.alt = shot.stabilized ? 'Overlook before the extra brass strip was removed' : 'First camera pass before correction';
  guide.alt = shot.stabilized ? 'Stabilized Overlook guide with uncovered areas in charcoal' : 'Projected camera guide with uncovered areas in teal';
  get('#extraPose').hidden = !shot.pass;
  get('#cameraRail').classList.toggle('extended',!!shot.pass);
  settings.querySelector('dt').textContent = shot.pass ? 'Guide lens' : 'Lens';
  get('#cameraRail strong').textContent = shot.pass ? 'Camera guide' : 'Orbit';
 }
 const local = frameNumber-boundaries[index];
 const stage = manual || replayStage(index,local);
 const progress = manual ? (manual==='original'?0:1) : shot.stabilized ? smooth(local/42) : smooth((local-6)/33);
 const from = manual ? master : (shots[index-1] || master);
 syncSettings(from,shot,progress);
 syncInspection(shot);
 const comparing = manual==='compare';
 const gaps = stage==='guide' || stage==='fill' || (comparing && base==='guide');
 const caption = gaps ? Math.round(shot.missing)+'% uncovered' : 'Camera 0'+(index+1)+' / 0'+shots.length;
 if (coverage.textContent!==caption) coverage.textContent = caption;
 gapKey.hidden = manual ? manual!=='guide' || !!inspectionStatus : shot.stabilized ? local>=76 : local<13 || local>=70;
 const cue = cues[stage];
 promptCue.hidden = !cue;
 if (cue) {
  if (promptCue.lastElementChild.textContent!==cue) promptCue.lastElementChild.textContent = cue;
  const start = shot.stabilized ? 97 : 78;
  const end = shot.stabilized ? 136 : 108;
  promptCue.style.opacity = Math.min(1,(local-start+1)/4,(end-local)/4);
 }
 compareBase.hidden = !comparing;

 editInfo.hidden = comparing || !shot.pass;
 wipe.hidden = !comparing || !!inspectionStatus;
 const amount = comparing ? wipe.valueAsNumber : 100;
 gate.style.setProperty('--split',amount+'%');
 divider.hidden = wipe.hidden || amount<=0 || amount>=100;
 if (comparing) {
  for (const button of compareBase.children) button.setAttribute('aria-pressed',button.dataset.base===base);
  const source = compareBase.querySelector('[aria-pressed=true]').textContent;
  wipe.setAttribute('aria-valuetext',amount+'% result over '+source);
 }
 const label = inspectionStatus || (stage==='result' && shot.pass ? (shot.stabilized?'Aerial · Full frame':'Low angle · Final edit') : phaseLabels[stage]);
 if (lastPhase !== label) {
  phase.textContent = label;
  lastPhase = label;
  const mode = stageModes[stage] || stage;
  modes.forEach(button=>button.setAttribute('aria-pressed',button.dataset.mode===mode));
 }
 setProgress(lead+time);
}
function inspect(mode) {
 closeDesk();
 pauseCapture();
 manual = mode;
 if (mode==='compare') {
  base = shots[chapter].stabilized?'edit':'guide';
  wipe.value = shots[chapter].stabilized ? 33 : 50;
 }
 // Keep the selected chapter while its full-size plates decode.
 if (mode==='guide') capture.currentTime = startTime(chapter)+1.6;
 else if (mode==='result') capture.currentTime = resultTime(chapter);
 syncTimeline();
}
modes.forEach(button=>button.onclick = ()=>inspect(button.dataset.mode));
for (const button of compareBase.children) button.onclick = () => {
 base = button.dataset.base;
 syncTimeline();
};
wipe.oninput = syncTimeline;
capture.muted = true;
const primaryReplay = capture.getAttribute('src');
let replayFailed = false, buffering = false, wantsPlayback = false;
let bufferedUrl = '';
function pauseCapture() {
 wantsPlayback = false;
 capture.pause();
 if(setup){desk.pause();syncPlayer();}
 if (buffering) syncPlayer();
}
function failReplay() {
 replayFailed = true;
 pauseCapture();
 syncPlayer();
}
async function recoverReplay() {
 if (!capture.error || buffering || replayFailed) return;
 if (bufferedUrl) return failReplay();
 // A server may support the initial stream but fail later byte-range seeks.
 // Read one complete backup, then seek locally within that file.
 buffering = true;
 syncPlayer();
 const backup = capture.canPlayType('video/webm; codecs="vp9"') ? capture.dataset.fallback : primaryReplay;
 try {
  if (location.protocol === 'file:') {
   bufferedUrl = backup;
  } else {
   const response = await fetch(backup,{cache:'reload'});
   if (response.status !== 200) throw new Error('Replay download failed');
   bufferedUrl = URL.createObjectURL(await response.blob());
  }
  const time = capture.currentTime;
  capture.src = bufferedUrl;
  capture.currentTime = time;
  buffering = false;
  if (wantsPlayback) playCapture();
  else syncPlayer();
 } catch {
  buffering = false;
  failReplay();
 }
}
capture.onerror = recoverReplay;
function playCapture() {
 manual = '';
 wantsPlayback = true;
 if(setup){
  if(desk.error)return finishDesk();
  syncPlayer();
  desk.play().catch(error=>{if(error.name!=='AbortError')finishDesk()});
  return;
 }
 if (buffering) return syncPlayer();
 if (replayFailed) {
  if (bufferedUrl.startsWith('blob:')) URL.revokeObjectURL(bufferedUrl);
  bufferedUrl = '';
  replayFailed = false;
  capture.src = primaryReplay;
 }
 capture.play().catch(error=>{
  if (error.name === 'AbortError') return;
  if (capture.error) return recoverReplay();
  wantsPlayback = false;
  syncPlayer();
 });
}
function toggleCapture() {
 if (wantsPlayback) return pauseCapture();
 // Inspection parks the video on a still. Play the selected move from its start.
 if (manual || capture.currentTime>=startTime(shots.length)) capture.currentTime = startTime(chapter);
 playCapture();
}
// Use the displayed frame clock for the chapter, guide controls and edit cue.
function animateTimeline(now, metadata) {
 if (!capture.seeking) syncTimeline(metadata?.mediaTime);
 if (!buffering && !capture.paused) {
  tick = capture.requestVideoFrameCallback
   ? capture.requestVideoFrameCallback(animateTimeline)
   : requestAnimationFrame(animateTimeline);
 }
}
function syncPlayer() {
 if (tick!=null) {
  if (capture.cancelVideoFrameCallback) capture.cancelVideoFrameCallback(tick);
  else cancelAnimationFrame(tick);
  tick = null;
 }
 const label = replayFailed ? 'Retry playback' : wantsPlayback ? 'Pause demo' : 'Play demo';
 playDemo.title = label;
 playDemo.setAttribute('aria-label', label);
 playDemo.querySelector('path').setAttribute('d',!wantsPlayback ? 'M6 3v18l15-9z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
 animateTimeline();
 if (replayFailed || buffering) {
  lastPhase = '';
  get('#phase').textContent = buffering ? 'Loading replay…' : 'Video unavailable · Press play to retry';
 }
}
capture.onplay = capture.onpause = syncPlayer;
capture.onplaying = syncPlayer;
capture.onseeked = syncTimeline;
playDemo.onclick = toggleCapture;
scrub.oninput = () => {
 pauseCapture();
 manual = '';
 if(scrub.valueAsNumber<lead)return openDesk(scrub.valueAsNumber);
 const target=scrub.valueAsNumber-lead;
 closeDesk();
 capture.currentTime=target;
 syncTimeline();
};
function playMove(index,explicitReplay = false) {
 closeDesk();
 const i = (index+shots.length)%shots.length;
 manual = '';
 capture.currentTime = startTime(i);
 syncTimeline();
 if (reducedMotion.matches && !explicitReplay) inspect('result');
 else playCapture();
 if (chapters.includes(document.activeElement)) chapters[i].focus({preventScroll:true});
 if (markers.includes(document.activeElement)) markers[i].focus({preventScroll:true});
}
function setReview(open) {
 reviewing = open;
 if (open) {
  closeDesk();
  resumeDemo = wantsPlayback;
  pauseCapture();
  view = Math.max(0,chapter);
 } else if (view !== chapter) {
  resumeDemo = false;
  update();
  playMove(view);
  return;
 }
 update(open && !views.childElementCount);
 if (!open && resumeDemo) playCapture();
}
review.onclick = () => setReview(!reviewing);
function stepCamera(delta) {
 if (!reviewing) return playMove(setup ? (delta>0 ? 0 : -1) : chapter+delta);
 view = (view + delta + current.views.length) % current.views.length;
 update();
 if (views.contains(document.activeElement)) views.children[view].focus();
}
document.addEventListener('visibilitychange', () => {
 if (document.hidden) pauseCapture();
});
const src = key => 'media/' + key + '.webp';
let current, view;

function makeButton(container, label, callback) {
 const button = document.createElement('button');
 button.textContent = label;
 button.onclick = callback;
 container.append(button);
 return button;
}

projects.forEach((project, i) => {
 const button = makeButton(nav, project.label, () => show(i));
 const thumb = new Image();
 thumb.alt = '';
 thumb.src = project.thumbnail || src(project.thumb + '-thumb');
 button.prepend(thumb);
});

// Each monitor signals the end of its own edit, including comparison passes.
const autoTour = get('#autoTour'), audioSwitch=get('#ultramarineListen');
// Exploring suspends advancement without changing the visitor’s switch.
let tourEnabled = false, touring = false;
// Only the portfolio controls fade. The workspace remains visible throughout.
let idleTimer, titleTimer, titlePending, cutting=false;
const reelTitle=get('#reelTitle');
function cueTitle(){
 clearTimeout(titleTimer);
 reelTitle.classList.remove('visible');
 titlePending=large.open && touring;
 if(!titlePending)return;
 reelTitle.classList.toggle('toolSlate',!!current.tool);
 reelTitle.querySelector('span').textContent=current.tool ? 'Inside Lumify' : String(projects.indexOf(current)+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
 reelTitle.querySelector('strong').textContent=current.tool ? current.tool+'  ·  '+current.title.join(' ') : current.label;
 if(large.classList.contains('idle')) showTitle();
}
function showTitle(){
 if(!titlePending)return;
 titlePending=false;
 reelTitle.classList.add('visible');
 titleTimer=setTimeout(()=>reelTitle.classList.remove('visible'),3000);
}
function revealControls(event) {
 clearTimeout(idleTimer);
 large.classList.remove('idle');
 if (!large.open || !touring) { if(titlePending || reelTitle.classList.contains('visible'))cueTitle(); return; }
 if(event?.type==='keydown' && event.key==='Tab')return;
 idleTimer = setTimeout(()=>{
  large.classList.add('idle');
  showTitle();
 }, 2200);
}
for(const type of ['pointermove','pointerdown','keydown']) large.addEventListener(type,revealControls,true);
function followTour(on) {
 touring = on;
 revealControls();
 capture.loop = !on;
 // Restore local looping when a visitor takes over in a final pass.
 if(!on) for(const video of ['#jazzFilm','#passMovie','#lightMovie'])get(video).loop=true;
}
function setTour(on) {
 tourEnabled = on;
 followTour(on);
 autoTour.setAttribute('aria-checked',String(on));
 autoTour.title = on ? 'Stop advancing after each showcase' : 'Play the tour from this showcase';
}
function advanceTour(id) {
 if (!touring || current.id!==id || document.hidden || get('dialog[open]:not(#large)')) return false;
 if(cutting)return true;
 if(!large.open || reducedMotion.matches || !document.startViewTransition){
  move(1);
  return true;
 }
 // Retain the outgoing composite (including canvases and video) until the
 // next workspace is laid out. Never dim both sides of the cut at once.
 cutting=true;
 const transition=document.startViewTransition(()=>{
  if(touring && current.id===id)move(1);
 });
 transition.finished.finally(()=>{cutting=false;});
 return true;
}
capture.onended = () => advanceTour('world');
autoTour.onclick = () => {
 setTour(!tourEnabled);
 if (touring) show(projects.indexOf(current));
};
// Capture the play/pause intent before the active monitor updates its clock.
const transport = '#playDemo,#worldDesk,#layerWelcome,#layerPlay,#cutPlay,#cutToggle,#cutCanvas,#passPlay,#passToggle,#lightPlay,#lightToggle,#sparkPlay,#hermesPlay,#atPlay';
function takeControl(event) {
 if (!tourEnabled) return;
 const target=event.target;
 if (target.closest('#expand,#autoTour,#ultramarineListen,[aria-haspopup="dialog"],#review')) return;
 if(target.closest('#atReplay,#lightReturn,#passReplay,#sparkReplay,#replayFrame')){
  if(event.type==='click')followTour(true);
  return;
 }
 if(target.closest(transport) || (target.closest('#gate') && manual!=='compare')){
  if(event.type==='click'){
   const player=studies[current.id]?.player;
   followTour(!(player ? player.playing() : wantsPlayback));
  }
  return;
 }
 if(touring && target.closest('button,input,[tabindex],#layerGate,#lightGuides')) followTour(false);
}
for(const type of ['pointerdown','click','input'])frame.addEventListener(type,takeControl,true);
frame.addEventListener('keydown',event=>{
 if(touring && event.defaultPrevented && ['ArrowLeft','ArrowRight'].includes(event.key)) followTour(false);
});
document.addEventListener('visibilitychange',()=>{
 if (document.hidden || !touring) return;
 const player = studies[current.id]?.player;
 if (player) (player.resumeTour || player.play)();
 else if (capture.ended) advanceTour('world');
 else playCapture();
});
setTour(!reducedMotion.matches);

function show(i) {
 const firstVisit=!current;
 cancelAnimationFrame(openingFrame);
 setOpening(false);
 studies[current?.id]?.player.leave();
 pauseCapture();
 closeDesk();
 reviewing = false;
 current = projects[i];
 if (touring!==tourEnabled) followTour(tourEnabled);
 view = 0;
 const hash = sectionHash(current);
 if (location.hash!==hash && (location.hash || i!==0)) history.replaceState(null,'',hash);
 frame.dataset.project = current.id;
 const credit=get('#credit');
 credit.textContent = current.credit;
 get('article').classList.toggle('toolStory',!!current.tool);
 if(current.tool){
  const tool=document.createElement('strong');
  tool.textContent=current.tool;
  credit.append(tool);
 }
 get('h1').replaceChildren(current.title[0], document.createElement('em'));
 get('h1 em').textContent = current.title[1];
 [...nav.children].forEach((button, n) => button.setAttribute('aria-pressed', n === i));
 const card = nav.children[i];
 const offset = card.getBoundingClientRect().left - nav.getBoundingClientRect().left;
 if (offset < 4 || offset + card.offsetWidth > nav.clientWidth - 4) {
  nav.scrollBy({left:offset + (card.offsetWidth - nav.clientWidth)/2, behavior:reducedMotion.matches?'instant':'smooth'});
 }
 update(true);
 if(firstVisit && i===0 && !reducedMotion.matches)openTourTitle();
 studies[current.id]?.player.enter(touring);
 if (current.id === 'world') {
  manual = '';
  capture.currentTime = 0;
  // The recording's first five seconds held the former title. Setup
  // still replays the full recording, including that opening hold.
  if(touring || !reducedMotion.matches)openDesk(firstVisit ? 0 : intro);
  syncPlayer();
  if (!document.hidden && (touring || !reducedMotion.matches)) playCapture();
 }
 if (touring) {
  const next = projects[(i+1)%projects.length];
  if (next.id==='world') {
   desk.preload='auto';
   capture.preload='auto';
   if(capture.currentTime)capture.currentTime=0;
  } else {
   studies[next.id].player.preload();
   // Park previously played clips on frame one before the next lap.
   const clip=get(studies[next.id].panel).querySelector('video');
   if(clip?.currentTime)clip.currentTime=0;
  }
 }
 cueTitle();
 if (!reducedMotion.matches && !cutting && !(large.open && touring)) {
  frame.animate([{opacity:.35},{opacity:1}], {duration:280});
 }
}

function showImage([key, , alt]) {
 if (art.getAttribute('src') !== src(key)) art.src = src(key);
 art.alt = alt;
}
function update(buildControls = false) {
 const study = studies[current.id];
 const image = current.views?.[view];
 for(const entry of Object.values(studies)) {
  get(entry.panel).hidden = get(entry.controls).hidden = entry !== study;
 }
 replayFrame.hidden = art.hidden = views.hidden = !reviewing;
 if (reviewing) showImage(image);
 get('#camera').hidden = settings.hidden = get('#transport').hidden = !!study || reviewing;
 get('#demoInfo').setAttribute('aria-controls',study ? study.info.slice(1) : 'demo');
 review.hidden = !!study;
 frame.classList.toggle('reviewing', reviewing);
 review.setAttribute('aria-expanded',reviewing);
 review.querySelector('span').textContent = reviewing ? 'Demo' : 'Frames';
 review.setAttribute('aria-label',reviewing ? 'Return to demo' : 'Explore '+shots.length+' generated frames');
 frame.dataset.image = image?.[0] || current.thumb;
 get('#story').textContent = reviewing ? 'Camera 0'+(view+1)+' · '+(image[1]==='Low'?'Low angle':image[1]) : current.story;
 if (buildControls) {
  views.replaceChildren();
  views.setAttribute('aria-label','Camera angles');
  if (reviewing) current.views.forEach(([key,label],i) => {
   const button = makeButton(views,label,()=>{ view=i; update(); });
   const thumb = new Image();
   thumb.alt = '';
   thumb.src = src(key);
   button.prepend(thumb);
   button.setAttribute('aria-label','Camera 0'+(i+1)+' · '+label);
  });
 }
 [...views.children].forEach((button,i) => button.setAttribute('aria-pressed',i === view));
}

function moveFrame(parent, before = null) {
 if (parent.moveBefore) {
  parent.moveBefore(frame,before);
  return;
 }
 const player = studies[current.id]?.player;
 const replay = player?.playing?.();
 const playing = wantsPlayback;
 parent.insertBefore(frame,before);
 if(playing) playCapture();
 if(replay) (player.play || player.resumeTour)();
}
function expand() {
 large.showModal();
 moveFrame(large);
 get('#tools').append(audioSwitch,autoTour);
 cueTitle();
 revealControls();
}
large.onclose = () => {
 revealControls();
 get('#bio').before(audioSwitch,autoTour);
 moveFrame(get('main'), get('article'));
 get('#expand').focus({preventScroll:true});
};
get('#expand').onclick = expand;
const demo = get('#demo');
function openInfo(dialog) {
 const playing = wantsPlayback;
 studies[current.id]?.player.suspend(dialog);
 pauseCapture();
 dialog.showModal();
 dialog.addEventListener('close', () => {
  if (playing && !document.hidden) playCapture();
 }, {once:true});
}
get('#demoInfo').onclick = () => {
 const study = studies[current.id];
 if (study) study.player.info();
 else openInfo(demo);
};
get('#bio').onclick = () => openInfo(get('#about'));
document.querySelectorAll('dialog').forEach(dialog => {
 dialog.querySelector('button.close').onclick = () => dialog.close();
 dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
});

function move(delta) {
 show((projects.indexOf(current) + delta + projects.length) % projects.length);
}
get('#next').onclick = () => move(1);
get('#prev').onclick = () => move(-1);
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && reviewing && !get('dialog[open]')) {
  setReview(false);
  review.focus();
  return;
 }
 const study = studies[current.id];
 if (study && (frame.contains(event.target) || get('dialog[open]:not(#large)'))) return;
 if (direction.open || aerialEdit.open || recording.open || demo.open || get('#about').open || (large.open && current.id !== 'world') || event.altKey || event.metaKey || event.ctrlKey ||
     event.target.matches('input') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
 event.preventDefault();
 const fromNav = nav.contains(event.target);
 const delta = event.key === 'ArrowRight' ? 1 : -1;
 if (current.id==='world' && !fromNav && !get('#arrows').contains(event.target)) {
  followTour(false);
  stepCamera(delta);
 } else if (views.contains(event.target)) {
  const buttons = [...views.children];
  const next = buttons[(buttons.indexOf(event.target) + delta + buttons.length) % buttons.length];
  next.focus();
  next.click();
 } else {
  move(delta);
  if (fromNav) nav.children[projects.indexOf(current)].focus();
 }
});
let start;
let swiped = false;
gate.onclick = () => { if (!swiped && manual!=='compare') toggleCapture(); swiped = false; };
const aerialEdit = get('#aerialEdit');
const editPreview = get('#editPreview');
const editRange = get('#editRange');
const aerialSteps = [
 {label:'Guide',before:'overlook-guide',after:'overlook-pass',position:48,
  caption:'A stabilized 35 mm orbit opens up the platform. Nano Camera fills the areas the original camera couldn’t see.'},
 {label:'Platform',before:'overlook-pass',after:'overlook-level',position:49,
  caption:'The revised platform has level boards beneath the girl’s boots and a single brass edge.'},
 {label:'Top down',movie:true,caption:'From above, the frame widens from the girl’s hand to the whole whale.'},
 {label:'Cleanup',before:'aerial-v3-before',after:'aerial-v3',position:33,
  caption:'The first overhead edit added rails beside the girl. A second pass clears the edge and keeps the viaduct in the distance.'}
];
function slideEdit() {
 editPreview.style.setProperty('--cut', editRange.value+'%');
 editRange.setAttribute('aria-valuetext',editRange.value+'% after');
}
editRange.oninput = slideEdit;
const topDown = get('#topDown');
aerialEdit.addEventListener('close',()=>topDown.pause());
let editRequest = 0;
async function showEditStep(index) {
 const step = aerialSteps[index], request = ++editRequest;
 const split = !!step.before;
 editButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 get('#editCaption').textContent = step.caption;
 editPreview.dataset.step = step.label;
 editRange.value = step.position ?? 100;
 slideEdit();
 editRange.hidden = get('#editLine').hidden = get('#editLegend').hidden = !split;
 const before = get('#editBefore'), after = get('#editAfter');
 before.hidden = !split;
 get('#editCrop').hidden = !split;
 topDown.pause();
 topDown.hidden = !step.movie;
 if (step.movie) {
  topDown.currentTime = 0;
  if (!reducedMotion.matches) topDown.play().catch(()=>{});
  return;
 }
 if (split) before.src = src(step.before);
 after.src = src(step.after);
 before.alt = step.label+' before correction';
 after.alt = split ? step.label+' after correction' : shots[4].alt;
 try {
  await Promise.all(split ? [before.decode(),after.decode()] : [after.decode()]);
 } catch {
  if (request===editRequest) get('#editCaption').textContent = 'Image unavailable. Select this step to retry.';
 }
}
const editButtons = aerialSteps.map((step,i)=>makeButton(get('#editSteps'),step.label,()=>showEditStep(i)));
editInfo.onclick = () => {
 if (shots[chapter].stabilized) {
  showEditStep(0);
  openInfo(aerialEdit);
  aerialEdit.scrollTop = 0;
 } else {
  openInfo(direction);
  direction.scrollTop = 0;
 }
};

const recording = get('#recording');
const uiVideo = recording.querySelector('video');
get('#interface').onclick = () => {
 openInfo(recording);
 uiVideo.currentTime = 0;
 uiVideo.play().catch(()=>{});
};
recording.onclose = () => uiVideo.pause();

document.addEventListener('touchstart', event => {
 swiped = false;
 const target = event.target.closest('main, #large #frame');
 start = studies[current.id] && frame.contains(event.target) ? null : target && event.touches.length === 1 && !event.target.closest('input,button') ? event.touches[0] : null;
});
document.addEventListener('touchend', event => {
 if (!start) return;
 const dx = event.changedTouches[0].clientX - start.clientX;
 const dy = event.changedTouches[0].clientY - start.clientY;
 if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) {
  swiped = true;
  if (current.id === 'world' && frame.contains(event.target)) {followTour(false);stepCamera(dx < 0 ? 1 : -1);}
  else if (!large.open) move(dx < 0 ? 1 : -1);
 }
 start = null;
});
function openPortfolioLink(){
 const hash=location.hash==='#living-motion' ? '#light-in-motion' : location.hash;
 show(Math.max(0,projects.findIndex(item=>sectionHash(item)===hash)));
}
window.addEventListener('hashchange',openPortfolioLink);
openPortfolioLink();
