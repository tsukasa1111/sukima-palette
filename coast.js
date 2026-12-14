'use strict';
function coast() {
  const image=document.createElement('canvas');
  image.width=1440;
  image.height=960;
  const c=image.getContext('2d');
  c.scale(2,2);
  let seed=493;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  const path=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d));};
  const stroke=(d,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(d));};
  const circle=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill();};
  const sky=c.createLinearGradient(0,0,0,282);
  sky.addColorStop(0,'#304c72');sky.addColorStop(.36,'#85729a');sky.addColorStop(.68,'#f3978d');sky.addColorStop(.97,'#ffcf87');
  fill(0,0,720,295,sky);
  const glow=c.createRadialGradient(476,218,20,476,218,190);
  glow.addColorStop(0,'#ffeab4fa');glow.addColorStop(.5,'#ffb96d60');glow.addColorStop(1,'#fd975400');
  fill(240,0,480,295,glow);
  for(let i=0;i<44;i++)circle(random()*720,random()*96,random()*.7+.15,'#ffe9d9be');
  // Streaks of cloud.
  for(const [cx,cy,w,h] of [[81,99,134,20],[274,153,85,10],[692,110,140,23],[508,59,94,6],[24,186,92,13],[367,204,66,4],[640,175,71,8]]) {
    const shade=c.createLinearGradient(0,cy-h,0,cy+h);
    shade.addColorStop(0,'#645d8670');
    shade.addColorStop(.7,'#d4869caa');
    shade.addColorStop(1,'#ffbe94d9');
    for(let i=0;i<100;i++) {
      const d=random()*2-1;
      const x=cx+d*w,y=cy+(random()*h*2-h)*(1-d*d)-d*7;
      fill(x,y,random()*53,random()*3+.2,shade);
    }
  }
  circle(476,217,34,'#fff4bd');
  for(let i=0;i<16;i++){
    const x=136+i*16,y=124+Math.sin(i*.42)*21+random()*17,r=2+random()*3.5;
    stroke('M'+x+' '+y+'q'+r+' 0 '+r*1.2+' '+r+'q2 -4 '+r*2+' -3','#563d58',1.2);
  }
  path('M0 185L62 194L93 207L122 201L169 217L207 221L234 216L293 245L338 250L355 260L432 273L492 267L547 274L630 250L720 234V310H0Z','#a27483');
  path('M0 202L93 232L114 222L178 248L211 236L255 257L289 256L362 278L432 280L474 286L581 273L630 261L696 239L720 240V315H0Z','#635c80');
  const sea=c.createLinearGradient(0,284,0,478);
  sea.addColorStop(0,'#b9849b');sea.addColorStop(.32,'#7b7398');sea.addColorStop(1,'#244367');
  fill(0,284,720,196,sea);
  for(let i=0;i<1800;i++){
    const x=random()*720,y=random()*196;
    fill(x,284+y,random()*(y/12+6),random()*y/220+.35,random()>.45?'#e991a641':'#34365c40');
  }
  for(let i=0;i<220;i++){
    const y=random()*196;
    const x=(random()+random()-1)*(20+y*.55);
    fill(475+x,284+y,random()*28+2,random()*2+.5,y<63?'#ffcd8bbd':'#ff967b7d');
  }
  const coast='#263752', dark='#142c44';
  path('M0 246L68 233L109 249L182 246L225 255L243 268L292 275L302 290L366 295L285 306L237 305L138 333L0 341Z',coast);
  for(let i=0;i<85;i++) {
    const x=random()*294, y=239+x*.16+random()*9;
    const h=random()*12+4;
    fill(x,y-h,5+random()*16,h+10,coast);
    if(random()>.35)fill(x+2,y-h+3,random()*4+1,1.5,'#ffbd63');
  }
  path('M720 252L672 257L627 289L594 290L574 303L720 307Z',coast);
  path('M0 318L132 315L185 344L264 350L348 373L358 396L412 410L450 440L519 463L720 425V480H0Z',dark);
  for(let i=0;i<155;i++){
    const x=random()*426, y=293+x*.32+random()*38;
    const h=random()*30+5;
    fill(x,y-h,random()*22+9,h+32,dark);
    if(random()>.45){
      fill(x+2,y-h+4,5,3,'#ffa461');
      fill(x+9,y-h+4,4,3,'#ffd78a');
    }
  }
  // Foreground signal pole, wires, lighthouse and sailing boats.
  fill(58,83,9,397,dark);
  fill(36,108,55,5,dark);
  fill(43,142,39,4,dark);
  for(const x of [43,60,77])fill(x,100,4,8,dark);
  fill(66,153,12,26,dark);
  stroke('M-10 91Q38 101 45 103Q338 169 744 -4M-10 67Q61 110 78 104Q315 146 742 -57',dark,1.6);
  stroke('M-15 121L52 141Q230 196 723 60',dark,1.1);
  path('M624 286L630 236H638L645 286Z','#f8ccaf');
  path('M631 238H638L645 286H637Z','#b36b68');
  fill(627,232,14,5,dark);fill(630,225,8,7,'#fff6ab');
  path('M626 225L634 217L642 225Z',dark);
  fill(633,211,1,9,dark);
  for(const [x,y,r] of [[535,350,1],[384,325,.5],[652,406,1.2]]) {
    c.save();c.translate(x,y);c.scale(r,r);
    path('M0 0H28L22 5H5ZM4 -2L13 -25V-2ZM15 -22V-2H24Z',dark);
    fill(10,8,11,1,'#3b3b60');c.restore();
  }
  const imageData=c.getImageData(0,0,image.width,image.height);
  for(let i=0;i<imageData.data.length;i+=4){
    const noise=(random()-.5)*13;
    for(let j=0;j<3;j++)imageData.data[i+j]+=noise;
  }
  c.putImageData(imageData,0,0);
  return image;
}
