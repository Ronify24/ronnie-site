// Offline tracked composites. Run from the repository root, never from a previous render.
const fs=require('node:fs'), {spawn,execFileSync}=require('node:child_process');
const sharp=require('sharp');
const root='artifacts/local-only/continuity', source=root+'/original', work=root+'/work';
const W=1920,H=1080, movie=source+'/jazz-swing.mp4';
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function mix(a,b,u){return a+(b-a)*u}
const ff=(...args)=>execFileSync('ffmpeg',['-loglevel','error','-y',...args],{maxBuffer:32e6});
const rgb=['-f','rawvideo','-pix_fmt','rgb24','pipe:1'];
const ref=ff('-i',movie,'-frames:v','1','-vf','scale=in_color_matrix=bt709',...rgb);
const gray=(f,p)=>(f[p]+2*f[p+1]+f[p+2])*.25;
const index=(x,y,w)=>3*(w*y+x);
function sample(data,w,x,y,k){
 const i=Math.floor(x),j=Math.floor(y),p=index(i,j,w)+k;
 const a=x-i,b=y-j,q=p+w*3;
 return mix(mix(data[p],data[p+3],a),mix(data[q],data[q+3],a),b);
}
// Register moulding, lamp and keybed to the opening frame. Start each cut
// independently so the close two-shot and encore never inherit a prior track.
const markers=[[307,415],[457,406],[308,633],[417,697]];
function find(frame,w,h,guess,[x,y],range){
 const [z,tx,ty]=guess, x0=Math.round(x*z+tx),y0=Math.round(y*z+ty);
 const offsets=[],values=[];
 for(let j=-17;j<=17;j+=2)for(let i=-18;i<=18;i+=2){
  offsets.push(index(Math.round(i*z),Math.round(j*z),w));
  values.push(gray(ref,index(x+i,y+j,W)));
 }
 function cost(u,v){
  if(u<20*z||v<20*z||u>=w-20*z||v>=h-20*z)return 1e10;
  let err=0,p=index(u,v,w);
  for(let k=0;k<values.length;k++)err+=Math.min(64,Math.abs(gray(frame,p+offsets[k])-values[k]));
  return err/values.length;
 }
 let best=1e10,xx=x0,yy=y0;
 for(let v=y0-range;v<=y0+range;v++)for(let u=x0-range;u<=x0+range;u++){
  const s=cost(u,v);if(s<best){best=s;xx=u;yy=v}
 }
 function sub(l,r){return .5*(l-r)/Math.max(.001,l+r-2*best)}
 return [xx+sub(cost(xx-1,yy),cost(xx+1,yy)),yy+sub(cost(xx,yy-1),cost(xx,yy+1)),best];
}
function estimate(n){
 const z=n<39?1+.045*n/38:n<300?1+.024*(295-n)/69:1;
 const tx=960*(1-z),ty=540*(1-z);
 return n>=300&&n<319 ? [20/9,(-222+5)*20/9,(-150+1)*20/9]:[z,tx,ty];
}
function track(f,w,h,g,range){
 const pts=markers.map(m=>find(f,w,h,g,m,range));
 const [a,b,c,d]=pts;
 const sx=(b[0]-a[0])/150,sy=(c[1]-a[1])/218;
 return [a[0],a[1],sx,sy,d[0]-(a[0]+110*sx),d[1]-(a[1]+282*sy),...pts.map(p=>p[2])];
}
function hair(f,w,h,z,tx,ty){
 // Find the moving specular cluster in a small region of the foreground.
 const left=Math.round(tx+z*902),right=Math.round(tx+z*1060);
 const top=Math.round(ty+z*802),bottom=Math.round(ty+z*912);
 if(bottom>h||right>w||left<0)return;
 let sx=0,sy=0,count=0,peak=0;
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const l=gray(f,index(x,y,w)),v=Math.max(0,l-102)**2;
  count+=v;sx+=v*x;sy+=v*y;peak=Math.max(l,peak);
 }
 if(!count)return;
 const cx=sx/count,cy=sy/count;
 const y0=Math.floor(cy-66*z);
 const original=Buffer.from(f.subarray(3*w*y0,3*w*Math.ceil(cy+70*z)));
 for(let y=Math.floor(cy-48*z);y<cy+52*z;y++)for(let x=Math.floor(cx-82*z);x<cx+75*z;x++){
  const d=Math.hypot((x-cx)/(76*z),(y-cy)/(47*z));
  if(d>=1)continue;
  const p=index(x,y,w),l=gray(f,p);
  const a=smooth((1-d)/.50);
  if(l<28)continue;
  // Diffuse the twin reflections without changing the outline of the head.
  let soft=0;
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)
   soft+=Math.min(80,gray(original,index(x+Math.round(i*4*z),y-y0+Math.round(j*4*z),w)));
  const rolled=l<38?l:38+31*(1-Math.exp(-(l-38)/83));
  const gain=mix(1,mix(rolled,soft/49,.67*smooth((l-28)/52))/l,a);
  for(let k=0;k<3;k++)f[p+k]=Math.round(f[p+k]*gain);
 }
 return [cx,cy,peak];
}
// Warp the clean plate in three bands at the top, fallboard and key slip.
// Each row gives the left/right target y and corresponding clean-plate y.
const rows=[[374,446,26,264],[612,620,835,806],[688,680,1110,1024],[723,705,1255,1170]];
let wood;
function piano(f,w,h,pose,encore){
 const [ax,ay,sx,sy,dx,dy]=pose;
 const X=x=>ax+(x-307)*sx,Y=y=>ay+(y-415)*sy;
 // Difference matte against the locked encore camera before the pianist lifts
 // his hand above the fallboard. Feather chroma edges from the 4:2:0 source.
 const base=Math.max(0,Math.floor(Y(560)));
 const pixels=Buffer.from(f.subarray(base*w*3,Math.min(h,Math.ceil(Y(705)))*w*3));
 function hand(p){
  const q=p-base*w*3,red=pixels[q],green=pixels[q+1];
  return smooth((red-green-15-.15*green)/18);
 }
 for(let j=Math.max(0,Math.floor(Y(370)));j<Math.min(h,Y(727));j++){
  const v=415+(j-ay)/sy;
  for(let i=Math.max(0,Math.floor(X(268)));i<Math.min(w,X(520));i++){
   const u=307+(i-ax)/sx;
   const near=smooth((v-575)/100)*smooth((u-315)/102);
   const x=u-dx*near/sx,y=v-dy*near/sy;
   const t=(x-291)/198;
   const edge=r=>mix(r[0],r[1],t);
   const row=y<edge(rows[1])?0:y<edge(rows[2])?1:2;
   const a=rows[row],b=rows[row+1],s=(y-edge(a))/(edge(b)-edge(a));
   const py=mix(mix(a[2],a[3],t),mix(b[2],b[3],t),s);
   const px=230+764*t-90*smooth((y-610)/78)*smooth((x-306)/109);
   const top=375+(x-290)*.295;
   let alpha=smooth((x-271)/14)*smooth((y-top-11)/9)*smooth((716-y)/18);
   const end=485+18*smooth((y-609)/60);
   alpha*=smooth((end-x)/9);
   // Leave the original lamp above the front rail and the near spectator untouched.
   if(x>395&&x<490)alpha*=smooth((y-419-(x-400)*.23)/6);
   if(x<310&&y>614)alpha*=smooth((x-283)/16);
   if(px<1||py<1||px>=1176||py>=1333||alpha<=0)continue;
   const p=index(i,j,w),red=f[p];
   // Preserve moving fingers, cuffs and sleeves. The ivory lies below the fingers.
   if(x>386&&y>577&&y<692){
    const key=(4*hand(p)+hand(p-3)+hand(p+3)+hand(p-3*w)+hand(p+3*w))/8;
    const skin=key*smooth((x-386)/26)*smooth((y-611)/8)*smooth((682-y)/5);
    const raised=encore?smooth((red-encore[p]-8)/38)*smooth((y-577)/18)*smooth((638-y)/11)*smooth((x-386)/24):0;
    const wrist=smooth((x-461)/26)*smooth((y-616)/13)*smooth((681-y)/7);
    const cuff=smooth((x-429)/39)*smooth((y-611)/12)*smooth((660-y)/8)*smooth((red-133)/30);
    alpha*=1-Math.max(skin,wrist,cuff,raised);
   }
   for(let k=0;k<3;k++){
    const color=sample(wood,1178,px,py,k);
    const matched=9+.88*color;
    f[p+k]=Math.round(mix(f[p+k],matched,alpha));
   }
  }
 }
}
async function frames(args,consume){
 const dec=spawn('ffmpeg',['-v','error',...args,...rgb],{stdio:['ignore','pipe','inherit']});
 const done=new Promise(resolve=>dec.on('close',resolve));
 const f=Buffer.alloc(W*H*3);let used=0,n=0;
 for await(const chunk of dec.stdout){
  let at=0;
  while(at<chunk.length){
   const bytes=Math.min(f.length-used,chunk.length-at);
   chunk.copy(f,used,at,at+bytes);at+=bytes;used+=bytes;
   if(used===f.length){await consume(f,n++);used=0}
  }
 }
 if(await done||used)throw Error('Incomplete decode');
 return n;
}
const shot=(f,width,height)=>sharp(f,{raw:{width,height,channels:3}});
const wide=n=>n<39||n>=226;
const output=root+'/finished';
const shots=[[0,39],[226,300],[300,319],[319,444]];
async function trackMovie(){
 const poses=[];
 const count=await frames(['-i',movie,'-an','-vf','scale=in_color_matrix=bt709'],async(f,n)=>{
  if(!wide(n))return;
  const p=track(f,W,H,estimate(n),14);
  if(n>=300&&n<319){
   // The insert cuts off both lower markers.
   p[3]=p[2];p[4]=p[5]=0;
  }
  if(p.slice(6, n>=300&&n<319?8:10).some(e=>e>18))throw Error('Check track at '+n);
  poses[n]=p;
 });
 if(count!==444)throw Error('Unexpected master duration');
 fs.writeFileSync(work+'/track.json',JSON.stringify(poses));
 return poses;
}
function stable(poses,n){
 const [first,end]=shots.find(([a,b])=>n>=a&&n<b);
 const weights=[1,2,3,4,5,4,3,2,1];
 return poses[n].slice(0,6).map((_,k)=>weights.reduce((sum,weight,i)=>{
  const t=n+i-4;
  const v=t<first?2*poses[first][k]-poses[2*first-t][k]:t>=end?2*poses[end-1][k]-poses[2*end-2-t][k]:poses[t][k];
  return sum+v*weight/25;
 },0));
}
async function stills(){
 for(const [name,guess] of [['quartet',[2720/1920,0,0]],['workflows/quartet-start',[1,0,0]],['workflows/quartet-workspace',[.853,272,134]]]){
  const {data,info}=await sharp(source+'/'+name+'.webp').removeAlpha().raw().toBuffer({resolveWithObject:true});
  const {width:w,height:h}=info;
  const p=track(data,w,h,guess,20);
  const spot=hair(data,w,h,...guess);
  console.log(name,p.map(x=>x.toFixed(2)),spot);
  piano(data,w,h,p);
  const view=shot(data,w,h);
  await view.clone().webp({quality:95}).toFile(output+'/'+name+'.webp');
  if(name==='quartet')await view.clone().resize(360,203).webp({quality:89}).toFile(output+'/quartet-thumb.webp');
  await view.resize(960).png().toFile(work+'/'+name.split('/').pop()+'-check.png');
 }
}
const colors=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'];
const raw=['-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','pipe:0'];
function writer(file,extra=[]){
 const enc=spawn('ffmpeg',['-v','error','-y',...raw,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-an','-c:v','libx264','-preset','fast','-crf','16','-g','24',...colors,'-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',...extra,file],{stdio:['pipe','ignore','inherit']});
 const done=new Promise(resolve=>enc.on('close',resolve));
 return {send:f=>new Promise((resolve,reject)=>enc.stdin.write(f,e=>e?reject(e):resolve())),async end(){enc.stdin.end();if(await done)throw Error('Encode failed: '+file)}};
}
function segments(file,name,cuts){
 ff('-i',file,'-map','0:v:0','-c:v','copy','-f','segment','-segment_frames',cuts,'-reset_timestamps','1',work+'/'+name+'%d.mp4');
}
function join(parts,file,out){
 fs.writeFileSync(work+'/parts.txt',parts.map(s=>'file '+s+'.mp4').join('\n')+'\n');
 const headers=parts.map(name=>execFileSync('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=extradata','-show_data',work+'/'+name+'.mp4'],{encoding:'utf8'}));
 if(new Set(headers).size!==1)throw Error('Incompatible H.264 parameters: '+parts);
 ff('-f','concat','-auto_convert','0','-safe','0','-i',work+'/parts.txt','-i',file,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',output+'/'+out);
}
async function render(poses){
 const finishReply=await require('./reply.cjs')(wood,sample);
 const reply=writer(work+'/reply.mp4');
 const head=writer(work+'/opening.mp4');
 const tail=writer(work+'/return.mp4',['-force_key_frames','expr:eq(n,74)+eq(n,93)']);
 const log=[];
 let encore;
 await frames(['-i',movie,'-an','-vf','scale=in_color_matrix=bt709'],async(f,n)=>{
  if(n>=95&&n<148){
   finishReply(f);
   await reply.send(f);
   return;
  }
  if(!wide(n))return;
  const p=stable(poses,n);
  if(n===319)encore=Buffer.from(f);
  piano(f,W,H,p,encore);
  if(n<300||n>=319)log.push([n,...hair(f,W,H,1,0,0)]);
  await (n<39?head:tail).send(f);
 });
 await Promise.all([head.end(),reply.end(),tail.end()]);
 fs.writeFileSync(work+'/spots.json',JSON.stringify(log));
 // Copy the clarinet and drum solos between the original IDRs.
 segments(movie,'band','39,95,148,226');
 join(['opening','band1','reply','band3','return'],movie,'jazz-swing.mp4');
}
function thumbs(){
 const file=output+'/jazz-swing.mp4';
 for(const [name,n] of [['jazz-1',0],['jazz-3',116],['jazz-5',420]]){
  ff('-i',file,'-vf','select=eq(n\\,'+n+'),scale=640:360','-frames:v','1','-q:v','2',output+'/'+name+'.jpg');
 }
 ff('-i',file,'-vf','fps=28/37,scale=176:99,tile=14x1','-frames:v','1','-q:v','2',output+'/jazz-swing-strip.jpg');
}
async function main(){
 fs.mkdirSync(output+'/workflows',{recursive:true});
 wood=await sharp(__dirname+'/piano.webp').removeAlpha().modulate({saturation:.76}).blur(2.12).raw().toBuffer();
 fs.mkdirSync(work,{recursive:true});
 if(process.argv[2]==='reel')return reel();
 await stills();
 const poses=await trackMovie();
 await render(poses);
 thumbs();
}


// The 2:46 Reel has closed keyframes at 1489 and 2017. Replace only
// that interval and copy the entire approved soundtrack from the master.
async function reel(){
 const name='inside-lumify.mp4', reelFile=source+'/'+name;
 segments(reelFile,'main','1489,2017');
 const setup=writer(work+'/setup.mp4',['-crf','12']);
 const count=await frames(['-i',source+'/setup.mp4','-vf','scale=in_color_matrix=bt709'],async(f,n)=>{
  if(!n)return;
  const fade=Math.min(1,n/5,(84-n)/5);
  if(fade<1)for(let i=0;i<f.length;i++)f[i]=Math.min(255,Math.round(f[i]/fade));
  const t=smooth((n-37)/34);
  const g=[mix(.617,.658,t),mix(116,95,t),mix(177,156,t)];
  const p=track(f,W,H,g,11);
  const spot=hair(f,W,H,...g);
  if(n%5===0||n===1)console.log(n,p.map(x=>+x.toFixed(2)),spot?.map(Math.round));
  piano(f,W,H,p);
  if(fade<1)for(let i=0;i<f.length;i++)f[i]=Math.round(f[i]*fade);
  await setup.send(f);
 });
 await setup.end();
 if(count!==84)throw Error('Reel setup length changed');
 ff('-i',work+'/setup.mp4','-i',output+'/jazz-swing.mp4','-filter_complex',
  '[0:v]setsar=1,setpts=PTS-STARTPTS[s];[1:v]setsar=1,fade=in:d=0.17,fade=out:st=18.25:d=0.25,tpad=stop=1:color=black,setpts=PTS-STARTPTS[m];[s][m]concat=n=2:v=1:a=0[v]',
  '-map','[v]','-c:v','libx264','-preset','veryfast','-crf','16','-maxrate','4900k','-bufsize','12000k','-g','48',...colors,'-bsf:v','h264_metadata=colour_primaries=2:transfer_characteristics=2:matrix_coefficients=1',work+'/chapter.mp4');
 join(['main0','chapter','main2'],reelFile,name);
}

main().catch(e=>{console.error(e);process.exitCode=1});
