// Resize the embedded Hunyuan PBR maps without modifying the master.
const fs=require('node:fs');
const sharp=require('sharp');
const input=fs.readFileSync(process.argv[2]);
const jsonEnd=20+input.readUInt32LE(12);
const gltf=JSON.parse(input.subarray(20,jsonEnd));
const binary=input.subarray(jsonEnd+8);
const chunks=[];
let length=0;
function header(...values){
 const buf=Buffer.alloc(values.length*4);
 values.forEach((v,i)=>buf.writeUInt32LE(v,4*i));
 return buf;
}
async function build(){
 for(const [index,view] of gltf.bufferViews.entries()){
  const image=gltf.images.find(i=>i.bufferView===index);
  const start=view.byteOffset||0;
  let data=binary.subarray(start,start+view.byteLength);
  if(image){
   data=await sharp(data).resize({width:1024,withoutEnlargement:true}).jpeg({quality:88,chromaSubsampling:'4:4:4'}).toBuffer();
   image.mimeType='image/jpeg';
  }
  view.byteOffset=length;
  view.byteLength=data.length;
  const padding=(-data.length)&3;
  chunks.push(data,Buffer.alloc(padding));
  length+=data.length+padding;
 }
 gltf.buffers[0].byteLength=length;
 const json=Buffer.from(JSON.stringify(gltf));
 const aligned=Buffer.concat([json,Buffer.alloc((-json.length)&3,32)]);
 const prefix=header(0x46546c67,2,28+aligned.length+length,aligned.length,0x4e4f534a);
 fs.writeFileSync(process.argv[3],Buffer.concat([prefix,aligned,header(length,0x004e4942),...chunks]));
}
build().catch(err=>{console.error(err);process.exitCode=1;});
