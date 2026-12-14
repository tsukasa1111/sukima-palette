'use strict';

// Perceptual distance in OKLab keeps similar shades together.
function oklab(r,g,b) {
  const linear=c=>c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
  r=linear(r/255);g=linear(g/255);b=linear(b/255);
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [
    .2104542553*l+.793617785*m-.0040720468*s,
    1.9779984951*l-2.428592205*m+.4505937099*s,
    .0259040371*l+.7827717662*m-.808675766*s
  ];
}
const distance=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;

function samplePoints(image) {
  const sample=document.createElement('canvas');
  const scale=Math.min(1,194/Math.max(image.width,image.height));
  sample.width=Math.max(1,Math.round(image.width*scale));
  sample.height=Math.max(1,Math.round(image.height*scale));
  const context=sample.getContext('2d');
  context.imageSmoothingEnabled=false;
  context.drawImage(image,0,0,sample.width,sample.height);
  const data=context.getImageData(0,0,sample.width,sample.height).data;
  const bins=new Map();
  for(let i=0;i<data.length;i+=4) {
    if(data[i+3]<8)continue;
    const key=((data[i]>>3)<<10)+((data[i+1]>>3)<<5)+(data[i+2]>>3);
    if(!bins.has(key)) bins.set(key,{rgb:[0,0,0],weight:0});
    const item=bins.get(key);
    const weight=data[i+3]/255;
    item.weight+=weight;
    for(let j=0;j<3;j++)item.rgb[j]+=data[i+j]*weight;
  }
  if(!bins.size)throw Error('empty');
  return [...bins.values()].map(item=>{
    const rgb=item.rgb.map(value=>value/item.weight);
    return {rgb,lab:oklab(...rgb),weight:item.weight};
  }).sort((a,b)=>b.weight-a.weight);
}

function extractColors(points,count) {
  const centers=[points[0].lab];
  while(centers.length<count) {
    let best=null,score=0;
    for(const p of points){
      const d=Math.min(...centers.map(c=>distance(c,p.lab)));
      const quality=d*Math.pow(p.weight,.45);
      if(d>.0012 && quality>score){best=p.lab;score=quality;}
    }
    if(!best)break;
    centers.push(best);
  }
  let groups;
  for(let iteration=0;iteration<15;iteration++) {
    groups=centers.map(()=>({weight:0,lab:[0,0,0],rgb:[0,0,0]}));
    for(const p of points) {
      let match=0,best=Infinity;
      centers.forEach((c,index)=>{
        const d=distance(p.lab,c);
        if(d<best){match=index;best=d;}
      });
      const g=groups[match];
      g.weight+=p.weight;
      for(let j=0;j<3;j++){
        g.lab[j]+=p.lab[j]*p.weight;
        g.rgb[j]+=p.rgb[j]*p.weight;
      }
    }
    let shift=0;
    groups.forEach((g,i)=>{
      if(!g.weight)return;
      const next=g.lab.map(v=>v/g.weight);
      shift+=distance(next,centers[i]);
      centers[i]=next;
    });
    if(shift<1e-7)break;
  }
  const visible=groups.filter(g=>g.weight>0).sort((a,b)=>b.weight-a.weight);
  const total=visible.reduce((sum,g)=>sum+g.weight,0);
  const parts=visible.map(g=>g.weight/total*100);
  const rounded=parts.map(Math.floor);
  const remaining=100-rounded.reduce((sum,v)=>sum+v,0);
  parts.map((v,i)=>({i,tail:v-rounded[i]})).sort((a,b)=>b.tail-a.tail)
    .slice(0,remaining).forEach(piece=>rounded[piece.i]++);
  return visible.map((g,i)=>{
    const rgb=g.rgb.map(v=>Math.round(v/g.weight));
    const hex='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
    return {rgb,hex,share:rounded[i]};
  });
}
