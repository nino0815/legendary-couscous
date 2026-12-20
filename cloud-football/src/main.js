import {Match,FIELD as f} from './game.js';
import {makeArena} from './arena.js';
const $=id=>document.getElementById(id),host=$('view'),status=$('status'),notice=$('notice'),match=new Match();
const params=new URLSearchParams(location.search),forceWebGL=params.get('renderer')==='webgl';
let quality='auto',graphics,qualityIndex=0,ready=false,recovering=false,noticeTimeout,point=null,kickPending=false,lastPadKick=false;
let touch={x:0,y:0},keys=new Set();
const joy=$('joystick'),knob=$('knob');
function setJoy(e){const r=joy.getBoundingClientRect(),max=r.width*.31;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const d=Math.max(max,Math.hypot(x,y));touch={x:x/d,y:y/d};knob.style.transform='translate('+touch.x*max+'px,'+touch.y*max+'px)';}
function release(){point=null;touch={x:0,y:0};knob.style.transform='none';}
joy.onpointerdown=e=>{if(point!==null)return;point=e.pointerId;joy.setPointerCapture(point);setJoy(e);};
joy.onpointermove=e=>{if(e.pointerId===point)setJoy(e);};
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{if(e.pointerId===point)release();};
$('shoot').onpointerdown=e=>{e.preventDefault();kickPending=true;};
$('restart').onclick=()=>{match.reset();kickPending=false;};
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='Space'&&!e.repeat)kickPending=true;}});
addEventListener('keyup',e=>keys.delete(e.code));
function clearInput(){keys.clear();release();kickPending=false;lastPadKick=false;}
addEventListener('blur',clearInput);document.addEventListener('visibilitychange',clearInput);
function readInput(){
  let x=touch.x,y=touch.y;
  x+=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  y+=Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW'));
  const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
  if(pad){const px=pad.axes[0]||0,py=pad.axes[1]||0,d=Math.hypot(px,py);if(d>.18){x=px;y=py;}const pressed=!!pad.buttons[0]?.pressed;if(pressed&&!lastPadKick)kickPending=true;lastPadKick=pressed;}else lastPadKick=false;
  const d=Math.max(1,Math.hypot(x,y));const input={x:x/d,y:y/d,kick:kickPending};kickPending=false;return input;
}
function flash(s){notice.textContent=s;clearTimeout(noticeTimeout);noticeTimeout=setTimeout(()=>notice.textContent='',1100);}
function hud(){const s=Math.ceil(match.time);$('goals').textContent=match.you+' : '+match.aiScore;$('clock').textContent='0'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(match.event){flash(match.event);match.event='';}}
function make2D(){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');host.replaceChildren(canvas);
  let w,h,d,scale;
  function resize(){w=host.clientWidth;h=host.clientHeight;d=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);scale=Math.min(w/1150,h/760);}
  function draw(m){ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#102a24';ctx.fillRect(0,0,w,h);ctx.translate(w/2,h/2);ctx.scale(scale,scale);
    for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#287a43':'#238647';ctx.fillRect(f.l+i*96,f.t,96,540);}
    ctx.strokeStyle='#d8eddb';ctx.lineWidth=3;ctx.strokeRect(f.l,f.t,960,540);ctx.strokeRect(f.l-f.gd,-f.gh/2,f.gd,f.gh);ctx.strokeRect(f.r,-f.gh/2,f.gd,f.gh);ctx.beginPath();ctx.moveTo(0,f.t);ctx.lineTo(0,f.bt);ctx.stroke();ctx.beginPath();ctx.arc(0,0,73,0,Math.PI*2);ctx.stroke();
    for(const [o,c] of [[m.p,'#377bff'],[m.a,'#e74b45'],[m.b,'#f7f6ea']]){ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.stroke();}
  }
  resize();return{mode:'2D-Notmodus',draw,resize,setQuality(){},dispose(){canvas.remove();}};
}
async function initialize(){
  try{graphics=params.get('renderer')==='2d'?make2D():await makeArena(host,{forceWebGL,quality});}
  catch(e){console.warn('Grafikstart nicht möglich',e);if(!forceWebGL&&navigator.gpu){try{graphics=await makeArena(host,{forceWebGL:true,quality});}catch{graphics=make2D();}}else graphics=make2D();}
  status.textContent=graphics.mode;ready=true;match.reset();
}
$('quality').onclick=()=>{quality=['auto','eco','high'][++qualityIndex%3];$('quality').textContent=quality==='auto'?'AUTO':quality==='eco'?'SPAREN':'HOCH';graphics?.setQuality(quality);};
let resizeTimer;const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>graphics?.resize(),100);};new ResizeObserver(resize).observe(host);window.visualViewport?.addEventListener('resize',resize);
let last=0,acc=0;
function loop(ms){
  requestAnimationFrame(loop);const dt=last?Math.min(.1,(ms-last)/1000):0;last=ms;
  if(!ready||document.hidden){acc=0;return;}
  acc+=dt;while(acc>=1/120){match.step(1/120,readInput());acc-=1/120;}
  hud();
  try{graphics.draw(match,ms/1000,dt);}catch(e){console.warn('Grafikfehler',e);recoverGraphics();}
}
async function recoverGraphics(){
  if(recovering)return;
  recovering=true;ready=false;
  const attemptWebGL=graphics.mode==='WebGPU';
  try{graphics.dispose();}catch{}
  try{graphics=attemptWebGL?await makeArena(host,{forceWebGL:true,quality}):make2D();}
  catch{graphics=make2D();}
  status.textContent=graphics.mode;recovering=false;ready=true;
}
initialize();requestAnimationFrame(loop);
