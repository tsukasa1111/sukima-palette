'use strict';
const $=query=>document.querySelector(query);
const sample=coast();
const card=$('#card');
let source=sample;
let points=samplePoints(source);
let count=5;
let rgbMode=false;
let palette=[];
let timer;

function notify(message) {
  $('#status').textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>$('#status').textContent='',2200);
}

function code(color) {
  return rgbMode?'rgb('+color.rgb.join(', ')+')':color.hex;
}
async function copy(text) {
  $('#manual').hidden=true;
  try {
    await navigator.clipboard.writeText(text);
    notify('色コードをコピーしました');
  } catch {
    const manual=$('#manual');
    manual.hidden=false;
    manual.value=text;
    manual.focus();
    manual.select();
    notify('選択した色コードをコピーしてください');
  }
}

function drawCard() {
  const ratio=source.width/source.height;
  const vertical=ratio<1.12;
  const gap=40;
  const n=palette.length;
  const areaW=vertical ? 872 : 1240;
  const areaH=vertical ? 1240 : Math.round(Math.min(1080,Math.max(450,1240/ratio)));
  const w=Math.min(areaW,areaH*ratio);
  const h=w/ratio;
  card.height=areaH+gap*2+(vertical?0:rgbMode?321:232);
  const c=card.getContext('2d');
  c.fillStyle='#fff';
  c.fillRect(0,0,card.width,card.height);
  c.fillStyle='#f3f3f2';
  c.fillRect(gap,gap,areaW,areaH);
  c.imageSmoothingQuality='high';
  c.drawImage(source,gap+(areaW-w)/2,gap+(areaH-h)/2,w,h);
  c.textAlign='center';
  palette.forEach((color,i)=>{
    const x=vertical?945:gap+Math.round(i*areaW/n);
    const y=vertical?gap+Math.round(i*areaH/n):gap+areaH+32;
    const width=vertical?335:Math.round((i+1)*areaW/n)-Math.round(i*areaW/n);
    const height=vertical?Math.round(areaH/n)-64:145;
    c.fillStyle=color.hex;
    c.fillRect(x,y,width,height);
    c.fillStyle='#243338';
    if (rgbMode && !vertical) {
      c.font='600 32px Menlo, Consolas, monospace';
      color.rgb.forEach((value,channel)=>{
        const label='RGB'[channel]+' '+String(value).padStart(3,' ');
        c.fillText(label,x+width/2,y+height+43+channel*39,width-10);
      });
    } else {
      c.font='600 '+(n>5 && !vertical?33:38)+'px Menlo, Consolas, monospace';
      c.fillText(code(color).replaceAll(' ',''),x+width/2,y+height+43,width-10);
    }
  });
  card.setAttribute('aria-label','画像と'+palette.map(code).join('、')+'の色見本');
}

function render() {
  $('#label').textContent=source===sample?'見本　夕暮れの海':'選んだ写真';
  $('#reset').hidden=source===sample;
  $('#manual').hidden=true;
  $('#warning').textContent=palette.length<count?'この画像からは'+palette.length+'色を抽出しました。':'';
  const list=$('#list');
  list.replaceChildren();
  palette.forEach(color=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',code(color)+' をコピー');
    button.innerHTML='<span class="sample"></span><span class="code"></span><small></small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h13v13H8zM5 16H3V3h13v2"/></svg>';
    button.querySelector('.sample').style.background=color.hex;
    button.querySelector('.code').textContent=code(color);
    button.querySelector('small').textContent=color.share+'%';
    button.onclick=()=>copy(code(color));
    list.append(button);
  });
  drawCard();
}
function refresh(){
  palette=extractColors(points,count);
  render();
}

for(const key of ['#count','#format']) {
  const buttons=[...$(key).children];
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    if(key==='#count'){count=3+i*2;refresh();}
    else{rgbMode=i===1;render();}
  });
}
$('#all').onclick=()=>copy(palette.map(code).join('  '));
$('#pick').onclick=()=>$('#file').click();
$('#reset').onclick=()=>{
  source=sample;
  $('#pick span').textContent='写真を選ぶ';
  points=samplePoints(sample);
  $('#error').textContent='';
  refresh();
};
$('#file').onchange=async event=>{
  const file=event.target.files[0];
  if(!file)return;
  event.target.value='';
  $('#error').textContent='';
  $('#pick').disabled=$('#reset').disabled=true;
  $('#pick span').textContent='色を抽出中…';
  const url=URL.createObjectURL(file);
  try {
    if(!/^image\/(jpeg|png|webp|avif|gif|hei[cf])$/i.test(file.type))throw Error();
    const img=new Image();
    img.src=url;
    await img.decode();
    const w=img.naturalWidth,h=img.naturalHeight;
    if(!w||!h)throw Error();
    const buffer=document.createElement('canvas');
    const scale=Math.min(1,2160/Math.max(w,h));
    buffer.width=Math.max(1,Math.round(w*scale));
    buffer.height=Math.max(1,Math.round(h*scale));
    const c=buffer.getContext('2d');
    c.imageSmoothingQuality='high';
    c.drawImage(img,0,0,buffer.width,buffer.height);
    points=samplePoints(buffer);
    source=buffer;
    refresh();
  } catch(error) {
    $('#error').textContent=error.message==='empty'?'画像が透明です。別の画像をお選びください。':'画像を読み込めませんでした。JPEGやPNGなど別の写真をお試しください。';
  } finally {
    URL.revokeObjectURL(url);
    $('#pick').disabled=$('#reset').disabled=false;
    $('#pick span').textContent=source===sample?'写真を選ぶ':'ほかの写真を選ぶ';
  }
};
attachExport(()=>card,'photo-palette.png',notify);
refresh();
