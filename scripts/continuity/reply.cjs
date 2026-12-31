// Shot 03 is a low, almost stationary view down the keyboard. Project
// the same panel as the wide shot, retaining this lens's reflections.
const sharp=require('sharp');
const W=1920, width=740, height=700;
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(x){ x=clamp(x);return x*x*(3-2*x); }
const mix=(a,b,t)=>a+(b-a)*t;
const gauss=t=>Math.exp(-.5*t*t);
const byte=v=>Math.max(0,Math.min(255,Math.round(v)));

async function buildPanel(wood,sample){
 const projected=Buffer.alloc(width*height*3);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  // The upper and lower mouldings converge offscreen to the right.
  const floor=288+.533*x, ceiling=1.64*(x-537);
  const column=x+.074*(y-floor);
  const u=clamp((column+200)*395/(886*(floor-ceiling)));
  const v=clamp((y-ceiling)/(floor-ceiling));
  const px=mix(254,935,u);
  const py=mix(mix(215,306,u),mix(790,764,u),v);
  for(let k=0;k<3;k++)projected[3*(width*y+x)+k]=sample(wood,1178,px,py,k);
 }
 const image=sharp(projected,{raw:{width,height,channels:3}});
 const near=await image.clone().blur(1.85).raw().toBuffer();
 const far=await image.clone().blur(6.6).raw().toBuffer();
 const alpha=new Float32Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x;
  const lower=292+.533*x-y,upper=y-1.64*(x-537);
  alpha[i]=smooth((lower+3)/16)*smooth((upper+5)/26)*smooth((708-.07*(y-290)-x)/28);
  const depth=smooth((x-145)/510);
  for(let k=0;k<3;k++){
   const p=3*i+k;
   near[p]=byte(mix(near[p],far[p],depth));
  }
 }
 return {rgb:near,alpha};
}

// Increase separation only in the ivory, matching the receding pitch
// of the existing ebony key fronts. Use luma and chroma to protect skin.
function ivory(f){
 for(let y=918;y<1080;y++){
  const depth=(y-918)/162;
  const softness=1.15+8*depth;
  for(let x=270;x<1010;x++){
   const p=3*(y*W+x),r=f[p],g=f[p+1],b=f[p+2];
   const mask=smooth((g-118)/51)*smooth((b-78)/47)*smooth((84-r+g)/32);
   if(!mask)continue;
   const yy=y-(x-790)*.004;
   let shade=0;
   for(const line of [926,933,942,954,970,992,1024,1073]){
    const d=(yy-line)/softness;
    shade+=(.28*gauss(d)-.055*gauss(d-1.8))/(1+depth*3);
   }
   for(let k=0;k<3;k++)f[p+k]=byte(f[p+k]*(1-shade*mask));
  }
 }
}

module.exports=async function prepareReply(wood,sample){
 const panel=await buildPanel(wood,sample);
 return function finish(f){
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const i=y*width+x,a=panel.alpha[i];
   if(!a)continue;
   const p=3*(y*W+x);
   const reflection=.18*(1-smooth((x-285)/175))+.75*smooth((x-555)/140);
   const leftGlow=gauss(x/100)*gauss((y-56)/97);
   const sheen=gauss((x-504)/142)*gauss((y-331)/125);
   const lamp=gauss((x-539)/101)*gauss((y-54)/112);
   for(let k=0;k<3;k++){
    const grain=panel.rgb[i*3+k];
    const lit=grain*1.04+7+(leftGlow*63+lamp*71)*(1-k*.19)+sheen*(22+k*4);
    f[p+k]=byte(mix(f[p+k],lit,a*(1-reflection)));
   }
  }
  ivory(f);
 };
};
