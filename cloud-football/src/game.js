export const FIELD = Object.freeze({l:-480,r:480,t:-270,bt:270,gh:135,gd:36});
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const unit=(x,y)=>{const q=Math.hypot(x,y);return q>1e-8?{x:x/q,y:y/q}:{x:1,y:0}};
export class Match {
  constructor({random=Math.random}={}) {
    this.random=random;this.f=FIELD;this.p={r:21,s:270};this.a={r:21,s:205};this.b={r:12};this.reset();
  }
  resetPositions(){
    Object.assign(this.p,{x:-240,y:0,vx:0,vy:0});
    Object.assign(this.a,{x:240,y:0,vx:0,vy:0,cd:.45});
    Object.assign(this.b,{x:0,y:0,vx:0,vy:0});
  }
  reset(){this.time=60;this.you=0;this.aiScore=0;this.pause=0;this.ended=false;this.event='LOS!';this.resetPositions();}
  step(dt,input={}){
    if(this.ended)return;
    dt=clamp(dt,0,.033);
    const {p,a,b,f}=this;
    if(this.pause>0){this.pause-=dt;if(this.pause<=0)this.resetPositions();return;}
    this.time=Math.max(0,this.time-dt);
    if(this.time===0){this.ended=true;this.event=this.you>this.aiScore?'GEWONNEN!':this.you<this.aiScore?'KI GEWINNT':'UNENTSCHIEDEN';return;}
    let ix=Number(input.x)||0,iy=Number(input.y)||0;const len=Math.max(1,Math.hypot(ix,iy));ix/=len;iy/=len;
    const stay=o=>{o.x=clamp(o.x,f.l+o.r,f.r-o.r);o.y=clamp(o.y,f.t+o.r,f.bt-o.r)};
    p.vx=ix*p.s;p.vy=iy*p.s;p.x+=p.vx*dt;p.y+=p.vy*dt;stay(p);
    a.cd-=dt;let tx=b.x,ty=b.y;if(b.x<0&&b.vx<0)tx+=22;
    const n=unit(tx-a.x,ty-a.y),dist=Math.hypot(tx-a.x,ty-a.y),fac=dist<25?.25:1;
    a.vx=n.x*a.s*fac;a.vy=n.y*a.s*fac;a.x+=a.vx*dt;a.y+=a.vy*dt;stay(a);
    if(Math.hypot(b.x-a.x,b.y-a.y)<a.r+b.r+8&&a.cd<=0){
      const gy=(this.random()-.5)*f.gh*.55,k=unit(f.l-50-b.x,gy-b.y);b.vx=k.x*475;b.vy=k.y*475;a.cd=.72;
    }
    const dx=a.x-p.x,dy=a.y-p.y,d=Math.hypot(dx,dy),m=p.r+a.r;
    if(d<m){const n=unit(dx,dy),o=(m-d)/2;p.x-=n.x*o;p.y-=n.y*o;a.x+=n.x*o;a.y+=n.y*o;stay(p);stay(a);}
    const push=(o,fac)=>{const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy),m=o.r+b.r;if(d<m){const n=unit(dx,dy);b.x=o.x+n.x*m;b.y=o.y+n.y*m;b.vx+=o.vx*fac;b.vy+=o.vy*fac;}return d;};
    const pd=push(p,.72);
    if(input.kick&&pd<p.r+b.r+26){const n=Math.hypot(ix,iy)<.18?{x:1,y:0}:unit(ix,iy);b.vx=n.x*590;b.vy=n.y*590;}
    push(a,.45);
    b.x+=b.vx*dt;b.y+=b.vy*dt;const fr=Math.pow(.17,dt);b.vx*=fr;b.vy*=fr;
    if(b.y-b.r<f.t){b.y=f.t+b.r;b.vy=Math.abs(b.vy)*.8;}
    if(b.y+b.r>f.bt){b.y=f.bt-b.r;b.vy=-Math.abs(b.vy)*.8;}
    const inGoal=Math.abs(b.y)<f.gh/2;
    if(!inGoal){if(b.x-b.r<f.l){b.x=f.l+b.r;b.vx=Math.abs(b.vx)*.8;}if(b.x+b.r>f.r){b.x=f.r-b.r;b.vx=-Math.abs(b.vx)*.8;}}
    if(inGoal&&b.x>f.r+f.gd*.55){this.you++;this.pause=1;this.event='TOOOR!';}
    else if(inGoal&&b.x<f.l-f.gd*.55){this.aiScore++;this.pause=1;this.event='GEGENTOR!';}
  }
}
