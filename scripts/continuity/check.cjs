// Verify timing, unchanged compressed picture outside the edit, and the full audio.
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const dir='artifacts/local-only/continuity';
function packets(file,stream){
 const output=execFileSync('ffprobe',['-v','error','-select_streams',stream,
  '-show_packets','-show_data_hash','SHA256','-show_entries','packet=pts,duration,data_hash',
  '-of','csv=p=0',file],{encoding:'utf8',maxBuffer:4000000});
 return output.trim().split('\n').sort((a,b)=>parseInt(a)-parseInt(b));
}
for(const [path,name,count,keep] of [
 ['portfolio/media','jazz-swing.mp4',444,n=>(n>=39&&n<95)||(n>=148&&n<226)],
 ['assets','inside-lumify.mp4',3984,n=>n<1489||n>=2017]
]){
 const src=dir+'/original/'+name;
 const dst=(process.argv[2]==='site'?path:dir+'/finished')+'/'+name;
 const before=packets(src,'v:0'),after=packets(dst,'v:0');
 assert.equal(after.length,count);
 assert.equal(before.length,count);
 for(let n=0;n<count;n++){
  assert.equal(before[n].split(',')[0],after[n].split(',')[0],'Timing changed at '+n);
  if(keep(n))assert.equal(before[n],after[n],'Unrelated picture changed at '+n);
 }
 const audio=packets(src,'a:0');
 assert.ok(audio.length);
 assert.deepEqual(packets(dst,'a:0'),audio);
 execFileSync('ffmpeg',['-v','error','-xerror','-i',dst,'-f','null','-']);
 console.log(name,count,'frames verified. Audio and unaffected shots match.');
}
