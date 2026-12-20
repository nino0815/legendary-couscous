import * as THREE from 'three/webgpu';
import {FIELD as f} from './game.js';
const color = c=>new THREE.MeshStandardMaterial({color:c,roughness:.88});
const basic = c=>new THREE.MeshBasicMaterial({color:c});
const box=(w,h,d,mat,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);return o;};
const ballGeo=new THREE.SphereGeometry(12,18,12);
export async function makeArena(host,{forceWebGL=false,quality='auto'}={}){
  // Avoid attempting GPU initialization on browsers without a usable context.
  forceWebGL=forceWebGL||!navigator.gpu;
  const canvas=document.createElement('canvas');
  const opts={canvas,antialias:false,forceWebGL};
  if(forceWebGL){
    const context=canvas.getContext('webgl2',{antialias:false,alpha:true,depth:true,stencil:false});
    if(!context)throw new Error('WebGL 2 ist in diesem Browser nicht verfügbar.');
    opts.context=context;
  }
  const renderer=new THREE.WebGPURenderer(opts);
  // Three.js r180 dispose() re-enters initialization after a failed init.
  // Keep the failed, detached canvas out of the document instead.
  await renderer.init();
  host.replaceChildren(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#0e2422');
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,3500);
  camera.position.set(0,1050,470);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xe0f5ff,0x476e47,2.4));
  const sun=new THREE.DirectionalLight(0xffe6c4,2.2);sun.position.set(-300,700,-400);scene.add(sun);
  const fill=new THREE.DirectionalLight(0x9fcaff,1.1);fill.position.set(500,400,500);scene.add(fill);
  const grass=[color(0x228447),color(0x267b43)],line=basic(0xe5f3dc),dark=color(0x1b302d),concrete=color(0x425653);
  scene.add(box(1110,8,690,color(0x1c5137),0,-7,0));
  for(let i=0;i<10;i++)scene.add(box(96,2,540,grass[i%2],-432+i*96,0,0));
  const mark=(x,z,w,d)=>scene.add(box(w,.5,d,line,x,1.4,z));
  mark(0,0,3,540);mark(0,f.t,960,3);mark(0,f.bt,960,3);mark(f.l,0,3,540);mark(f.r,0,3,540);
  const ring=new THREE.Mesh(new THREE.RingGeometry(72,75,48),line);ring.rotation.x=-Math.PI/2;ring.position.y=1.6;scene.add(ring);mark(0,0,8,8);
  for(const side of [-1,1]){
    for(const z of [-108,108])mark(side*410,z,140,3);mark(side*340,0,3,216);
    for(const z of [-66,66])mark(side*454,z,52,3);mark(side*428,0,3,132);
    const gx=side*(480+18),post=basic(0xf2f9f2),net=basic(0x9cbbb4);
    for(const z of [-f.gh/2,f.gh/2]){
      scene.add(box(5,43,5,post,side*480,22,z),box(5,43,5,post,side*516,22,z),box(36,3,3,post,gx,43,z));
      for(let i=0;i<4;i++)scene.add(box(36,1,1,net,gx,5+i*10,z));
    }
    scene.add(box(5,5,f.gh,post,side*480,43,0),box(3,3,f.gh,post,side*516,43,0));
    for(let z=-f.gh/2;z<=f.gh/2;z+=10)scene.add(box(1,42,1,net,side*516,21,z));
    for(let y=5;y<43;y+=10)scene.add(box(1,1,f.gh,net,side*516,y,0));
  }
  // Low-poly grandstands; crowds rendered in one instanced draw.
  const seats=new THREE.InstancedMesh(new THREE.BoxGeometry(9,13,8),color(0xffffff),240);
  const transform=new THREE.Object3D();const palette=[0x9ba9ac,0x224f75,0x435c55,0xdca568,0xa54d49];let k=0;
  for(const s of [-1,1]){
    for(let row=0;row<3;row++){
      const z=s*(326+row*21),y=6+row*11;scene.add(box(1060,12,21,row%2?dark:concrete,0,y,z));
      for(let i=0;i<40;i++){transform.position.set(-507+i*26,y+13,z);transform.updateMatrix();seats.setMatrixAt(k,transform.matrix);seats.setColorAt(k,new THREE.Color(palette[(i*7+row*3+(s+1))%palette.length]));k++;}
    }
    scene.add(box(1060,5,4,basic(0x89aa93),0,40,s*383));
    scene.add(box(16,38,525,dark,s*554,15,0));
  }
  scene.add(seats);
  for(const x of [-505,505])for(const z of [-359,359]){
    scene.add(box(5,95,5,concrete,x,49,z),box(42,10,8,basic(0xd9efff),x,98,z));
  }
  function athlete(shirt,skin){
    const root=new THREE.Group(),body=new THREE.Group();root.add(body);
    const top=color(shirt),shorts=color(0x15262f),face=color(skin),boots=color(0x12191e);
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(10,17,3,8),top);torso.position.y=30;body.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(7,10,8),face);head.position.y=51;body.add(head);
    const hair=new THREE.Mesh(new THREE.SphereGeometry(7.1,10,6,0,Math.PI*2,0,Math.PI*.5),color(0x33271f));hair.position.y=52;body.add(hair);
    const legs=[],arms=[];
    for(const side of [-1,1]){
      const leg=new THREE.Group();leg.position.set(side*5,22,0);leg.add(box(8,10,9,shorts,0,-5,0),box(6,10,6,face,0,-14,0),box(7,5,11,boots,0,-19,3));body.add(leg);legs.push(leg);
      const arm=new THREE.Group();arm.position.set(side*12,38,0);arm.add(box(7,9,7,top,0,-4,0),box(5,11,5,face,0,-13,0));body.add(arm);arms.push(arm);
    }
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(21,20),new THREE.MeshBasicMaterial({color:0x09251b,transparent:true,opacity:.38,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=1.8;root.add(shadow);
    const selection=new THREE.Mesh(new THREE.RingGeometry(22,25,24),basic(shirt));selection.rotation.x=-Math.PI/2;selection.position.y=2;root.add(selection);
    scene.add(root);return{root,body,legs,arms};
  }
  const player=athlete(0x377bff,0xd4a47e),opponent=athlete(0xe74b45,0xa8714f);
  const football=new THREE.Mesh(ballGeo,color(0xf7f6ea));scene.add(football);
  const patches=[];for(const v of [[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){
    const patch=new THREE.Mesh(new THREE.CircleGeometry(4.3,5),basic(0x152023));patch.position.set(...v).multiplyScalar(11.65);patch.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...v));football.add(patch);patches.push(patch);
  }
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(12,18),new THREE.MeshBasicMaterial({color:0x09251b,transparent:true,opacity:.35,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=2;scene.add(shadow);
  let q=quality,ratio=1,frameMs=0,count=0,lastAdjust=0;
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const aspect=w/h;
    ratio=q==='eco'?1:q==='high'?Math.min(devicePixelRatio,1.8):Math.min(devicePixelRatio,1.35);
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    const half=Math.max(410,590/aspect);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
  }
  function place(actor,o,t){actor.root.position.set(o.x,0,o.y);const speed=Math.hypot(o.vx,o.vy);if(speed>5)actor.body.rotation.y=Math.atan2(o.vx,o.vy);const swing=Math.sin(t*12)*Math.min(speed/270,1)*.62;actor.legs[0].rotation.x=swing;actor.legs[1].rotation.x=-swing;actor.arms[0].rotation.x=-swing*.8;actor.arms[1].rotation.x=swing*.8;actor.body.position.y=Math.abs(swing)*2;}
  function draw(match,t,dt){place(player,match.p,t);place(opponent,match.a,t);const b=match.b;football.position.set(b.x,13,b.y);shadow.position.set(b.x,2,b.y);football.rotation.x+=b.vy*dt/12;football.rotation.z-=b.vx*dt/12;renderer.render(scene,camera);
    if(q==='auto'&&dt>0){frameMs+=dt;count++;if(t-lastAdjust>3&&count>30){if(frameMs/count>.025&&ratio>1){ratio=Math.max(1,ratio-.15);renderer.setPixelRatio(ratio);renderer.setSize(host.clientWidth,host.clientHeight,false);}frameMs=0;count=0;lastAdjust=t;}}
  }
  resize();return {mode:renderer.backend.isWebGPUBackend?'WebGPU':'WebGL 2',draw,resize,setQuality(v){q=v;resize();},dispose(){scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});renderer.dispose();renderer.domElement.remove();}};
}
