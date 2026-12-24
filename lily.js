/* The ASCII lily bloom, ported from the standalone "ASCII lily bloom" project.
   Everything lives inside one function so its helper names (clamp, lerp, PAL...)
   cannot clash with the rest of the page. Lily.open() starts the bouquet from
   its first second inside #lilyStage, Lily.close() stops it. */
window.Lily = (() => {
"use strict";


const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-t,3);
const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const easeBack=t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const prog=(t,s,d)=>clamp((t-s)/d);
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const hash2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
const c8=v=>v<0?0:v>255?255:v|0;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const scl=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const css=(c,a=1)=>"rgba("+c8(c[0])+","+c8(c[1])+","+c8(c[2])+","+a+")";
const v3={
  norm:v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];},
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  mix:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
};

/* Renders any canvas drawing as coloured ASCII: the scene is drawn on a hidden
   canvas (3x3 samples per cell), each cell is averaged, then mapped to a
   character by brightness and tinted by its average colour. */
const RAMP=" .`,:;-~+=*xoO#%8@";
class AsciiView{
  constructor(canvas){
    this.cv=canvas;this.ctx=canvas.getContext("2d",{alpha:false});
    this.buf=document.createElement("canvas");
    this.bx=this.buf.getContext("2d",{willReadFrequently:true});
    this.SS=2;this.quality=1;this.dpr=1;this.groups=new Map();this.cstr=new Map();
    this.cols=0;this.rows=0;
  }
  resize(w,h,dpr){
    this.dpr=dpr||1;this.boxW=w;this.boxH=h;
    this.cellW=clamp(w/(240*this.quality),this.dpr>=1.5?3.8:4.6,8);
    this.ctx.font="100px monospace";
    const adv=this.ctx.measureText("M").width/100||.6;
    this.fs=this.cellW/adv;this.cellH=this.fs*1.12;
    this.cols=Math.max(20,Math.floor(w/this.cellW));this.rows=Math.max(10,Math.floor(h/this.cellH));
    this.cssW=this.cols*this.cellW;this.cssH=this.rows*this.cellH;
    const cv=this.cv;cv.style.width=this.cssW+"px";cv.style.height=this.cssH+"px";
    cv.width=Math.round(this.cssW*this.dpr);cv.height=Math.round(this.cssH*this.dpr);
    this.buf.width=this.cols*this.SS;this.buf.height=this.rows*this.SS;
    const n=this.cols*this.rows;this.code=new Uint16Array(n);this.col=new Int32Array(n);
  }
  put(c,r,ch,R,G,B,keepBrighter){
    if(c<0||r<0||c>=this.cols||r>=this.rows)return;
    const i=r*this.cols+c,v=(c8(R)<<16)|(c8(G)<<8)|c8(B);
    if(keepBrighter&&this.col[i]&&(this.col[i]>>16)+((this.col[i]>>8)&255)+(this.col[i]&255)>R+G+B)return;
    this.code[i]=ch.charCodeAt(0);this.col[i]=v||1;
  }
  frame(t,scene,fade){
    const {cols,rows,SS,bx}=this,W=cols*SS,H=rows*SS;
    bx.setTransform(1,0,0,1,0,0);bx.fillStyle="#000";bx.fillRect(0,0,W,H);
    bx.setTransform(W/this.cssW,0,0,H/this.cssH,0,0);
    scene.drawArt(bx,t);
    const px=bx.getImageData(0,0,W,H).data;
    this.code.fill(0);this.col.fill(0);
    scene.drawStars(this,t);
    const rl=RAMP.length-1,k=1/(SS*SS*255);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      let R=0,G=0,B=0;
      for(let j=0;j<SS;j++){let o=((r*SS+j)*W+c*SS)*4;for(let i=0;i<SS;i++){R+=px[o];G+=px[o+1];B+=px[o+2];o+=4;}}
      R*=k;G*=k;B*=k;
      const v=Math.max(R,G,B);if(v<.06)continue;
      const h=hash2(c,r);
      if(fade>0&&h<fade)continue;
      const idx=Math.max(1,Math.min(rl,Math.floor(Math.pow(v,.78)*rl+h*.55)));
      const br=(.5+.5*Math.pow(v,.6))*255/v;
      const i=r*cols+c;
      this.code[i]=RAMP.charCodeAt(idx);
      this.col[i]=(c8(R*br)<<16)|(c8(G*br)<<8)|c8(B*br)||1;
    }
    this.paint();
  }
  paint(){
    const ctx=this.ctx,d=this.dpr,{cols,rows,cellW,cellH}=this;
    ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle="#0b0a0c";ctx.fillRect(0,0,this.cssW,this.cssH);
    ctx.font="600 "+this.fs.toFixed(2)+"px ui-monospace,Menlo,Consolas,'DejaVu Sans Mono',monospace";
    ctx.textBaseline="alphabetic";
    const G=this.groups;for(const a of G.values())a.length=0;
    const n=cols*rows;
    for(let i=0;i<n;i++){
      const v=this.col[i];if(!v)continue;
      const q=(v&0xF8F8F8);let a=G.get(q);if(!a){a=[];G.set(q,a);}a.push(i);
    }
    for(const [q,a] of G){
      if(!a.length)continue;
      let s=this.cstr.get(q);if(!s){s="rgb("+(q>>16)+","+((q>>8)&255)+","+(q&255)+")";this.cstr.set(q,s);}
      ctx.fillStyle=s;
      for(let m=0;m<a.length;m++){const i=a[m],c=i%cols,r=(i/cols)|0;
        ctx.fillText(String.fromCharCode(this.code[i]),c*cellW,r*cellH+cellH*.8);}
    }
  }
}

/* Drawing primitives, all in design space (1000 x 900). */
const PAL={
  blue:{deep:[34,86,208],mid:[64,138,245],tip:[168,218,255],fr:[10,30,120]},
  white:{deep:[176,204,182],mid:[230,236,246],tip:[255,255,255],fr:[190,100,40]},
  bBlue:{deep:[24,64,180],mid:[62,132,245],tip:[140,196,255],fr:[10,30,120]},
  bWhite:{deep:[110,134,120],mid:[188,198,210],tip:[244,247,252],fr:[190,100,40]}
};
const LEAF=[[12,74,32],[36,132,56],[84,186,96]];
const LIGHT=v3.norm([-.4,-.6,.7]);

function bez(p0,p1,p2,p3,u){
  const m=1-u,a=m*m*m,b=3*m*m*u,c=3*m*u*u,d=u*u*u;
  return[a*p0[0]+b*p1[0]+c*p2[0]+d*p3[0],a*p0[1]+b*p1[1]+c*p2[1]+d*p3[1]];
}
function ribbon(ctx,pts,ws){
  const L=[],R=[],n=pts.length;
  for(let i=0;i<n;i++){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    const w=ws[i]*.5;
    L.push([pts[i][0]-dy*w,pts[i][1]+dx*w]);R.push([pts[i][0]+dy*w,pts[i][1]-dx*w]);
  }
  ctx.beginPath();ctx.moveTo(L[0][0],L[0][1]);
  for(let i=1;i<n;i++)ctx.lineTo(L[i][0],L[i][1]);
  for(let i=n-1;i>=0;i--)ctx.lineTo(R[i][0],R[i][1]);
  ctx.closePath();
}
function drawStem(ctx,st,t,g,pointAt){
  if(g<=.002)return;
  const n=Math.max(3,Math.ceil(30*g)),pts=[],ws=[];
  for(let i=0;i<=n;i++){const u=g*i/n;pts.push(pointAt(st,u,t));ws.push(lerp(st.w0,st.w1,u));}
  const a=pts[0],b=pts[n],k=st.shade,gr=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
  gr.addColorStop(0,css(scl([18,78,36],k)));gr.addColorStop(1,css(scl([60,150,72],k)));
  ribbon(ctx,pts,ws);ctx.fillStyle=gr;ctx.fill();
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<=n;i++)ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.lineWidth=2.2;ctx.lineCap="round";ctx.strokeStyle=css(scl([150,235,140],k),.5);ctx.stroke();
}
function drawLeaf(ctx,x,y,lf,t){
  const p=prog(t,lf.start,lf.dur);if(p<=.002)return;
  const e=easeOut(p),a=lerp(lf.a0,lf.a1+.05*Math.sin(t*.9+lf.ph),easeOut(clamp(p*1.2)));
  const len=lf.len*e,wid=lf.wid*(.3+.7*e),N=14,step=len/N,cl=[];
  let px=x,py=y;
  for(let i=0;i<=N;i++){
    const s=i/N,an=a+lf.bend*s*s*(.4+.6*e);
    cl.push([px,py,an]);px+=Math.cos(an)*step;py+=Math.sin(an)*step;
  }
  const Lp=[],Rp=[];
  for(let i=0;i<=N;i++){
    const s=i/N,f=Math.pow(Math.sin(Math.PI*Math.pow(s,.7)),.9)*wid*.5,c=cl[i],sn=Math.sin(c[2]),cs=Math.cos(c[2]);
    Lp.push([c[0]-sn*f,c[1]+cs*f]);Rp.push([c[0]+sn*f,c[1]-cs*f]);
  }
  const tip=cl[N],k=lf.shade,g=ctx.createLinearGradient(x,y,tip[0],tip[1]);
  g.addColorStop(0,css(scl(LEAF[0],k)));g.addColorStop(.45,css(scl(LEAF[1],k)));g.addColorStop(1,css(scl(LEAF[2],k)));
  ctx.beginPath();ctx.moveTo(x,y);
  for(let i=0;i<=N;i++)ctx.lineTo(Lp[i][0],Lp[i][1]);
  for(let i=N;i>=0;i--)ctx.lineTo(Rp[i][0],Rp[i][1]);
  ctx.closePath();ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=2.4;ctx.lineJoin="round";ctx.strokeStyle=css(scl(LEAF[0],k*.55),.95);ctx.stroke();
  ctx.lineWidth=2.4;ctx.strokeStyle=css(scl(LEAF[0],k*.9),.55);ctx.beginPath();
  for(let i=2;i<N-2;i+=2){const c=cl[i];
    ctx.moveTo(c[0],c[1]);ctx.lineTo(Lp[i+2][0],Lp[i+2][1]);
    ctx.moveTo(c[0],c[1]);ctx.lineTo(Rp[i+2][0],Rp[i+2][1]);}
  ctx.stroke();
  ctx.lineWidth=2.6;ctx.lineCap="round";ctx.strokeStyle=css(scl(LEAF[2],k),.55);ctx.beginPath();
  ctx.moveTo(cl[0][0],cl[0][1]);for(let i=1;i<N;i++)ctx.lineTo(cl[i][0],cl[i][1]);ctx.stroke();
}

/* Flower: six petals as 3D ribbons, projected to the screen. */
function drawFlower(ctx,f,t){
  const g=easeOut(f.grow);if(g<=.01)return;
  const b=f.bloom,be=easeInOut(b),sm=smooth(0,.55,b);
  const A=v3.norm(v3.mix(f.A0,f.A1,be));
  const hh=Math.abs(A[1])<.9?[0,1,0]:[1,0,0];
  const U=v3.norm(v3.cross(hh,A)),V=v3.cross(A,U);
  const Rr=f.R*(.5+.5*g)*(1+.012*Math.sin(t*1.4+f.seed));
  const pb=f.palBud,po=f.palOpen,ox=f.x,oy=f.y;
  const deep=mixc(pb.deep,po.deep,sm),mid=mixc(pb.mid,po.mid,sm),tipc=mixc(pb.tip,po.tip,sm),fr=po.fr;
  const N=10,petals=[];
  for(let k=0;k<6;k++){
    const phi=f.spin+k*Math.PI/3+.05*Math.sin(t*.8+k),co=Math.cos(phi),si=Math.sin(phi);
    const rad=[U[0]*co+V[0]*si,U[1]*co+V[1]*si,U[2]*co+V[2]*si];
    const tan=[-U[0]*si+V[0]*co,-U[1]*si+V[1]*co,-U[2]*si+V[2]*co];
    const inner=k&1,len=Rr*(inner?.96:1),hw=lerp(.2,.2,be)*(inner?1.14:1)*Rr;
    const P=[[0,0,0]];let cx=0,cy=0,cz=0;
    for(let i=1;i<=N;i++){
      const s=(i-.5)/N,ab=.36*(1-2.2*s),ao=(.25+1.05*be)*(.55+.45*s)+.45*be*s*s;
      const al=lerp(ab,ao,sm),ca=Math.cos(al),sa=Math.sin(al);
      cx+=(A[0]*ca+rad[0]*sa)*len/N;cy+=(A[1]*ca+rad[1]*sa)*len/N;cz+=(A[2]*ca+rad[2]*sa)*len/N;
      P.push([cx,cy,cz]);
    }
    const am=lerp(.36*(1-1.1),(.25+1.05*be)*.775+.11*be,sm);
    const n=[A[0]*Math.sin(am)-rad[0]*Math.cos(am),A[1]*Math.sin(am)-rad[1]*Math.cos(am),A[2]*Math.sin(am)-rad[2]*Math.cos(am)];
    const Lp=[],Rp=[],C=[];
    for(let i=0;i<=N;i++){
      const w=hw*Math.pow(Math.sin(Math.PI*Math.pow(i/N,.65)),.85),p=P[i];
      C.push([ox+p[0],oy+p[1]]);
      Lp.push([ox+p[0]+tan[0]*w,oy+p[1]+tan[1]*w]);Rp.push([ox+p[0]-tan[0]*w,oy+p[1]-tan[1]*w]);
    }
    petals.push({C,Lp,Rp,n,z:P[7][2],hw,tan,k});
  }
  petals.sort((a,b)=>a.z-b.z);
  for(const p of petals){
    const front=p.n[2]>0,nv=front?p.n:[-p.n[0],-p.n[1],-p.n[2]];
    const l=v3.dot(nv,LIGHT)*.5+.5;let kk=.62+.55*l;if(!front)kk*=.62;
    const a=p.C[0],e=p.C[N],gr=ctx.createLinearGradient(a[0],a[1],e[0],e[1]);
    if(front){gr.addColorStop(0,css(scl(deep,kk)));gr.addColorStop(.4,css(scl(mid,kk)));gr.addColorStop(1,css(scl(tipc,kk)));}
    else{gr.addColorStop(0,css(scl(mid,kk*.8)));gr.addColorStop(1,css(scl(tipc,kk*.8)));}
    ctx.beginPath();ctx.moveTo(p.Lp[0][0],p.Lp[0][1]);
    for(let i=1;i<=N;i++)ctx.lineTo(p.Lp[i][0],p.Lp[i][1]);
    for(let i=N;i>=0;i--)ctx.lineTo(p.Rp[i][0],p.Rp[i][1]);
    ctx.closePath();ctx.lineWidth=9;ctx.lineJoin="round";ctx.strokeStyle="rgba(0,0,0,.6)";ctx.stroke();
    ctx.fillStyle=gr;ctx.fill();
    ctx.lineWidth=3.4;ctx.lineJoin="round";ctx.strokeStyle=css(scl(deep,.5),.8);ctx.stroke();
    if(front){
      ctx.beginPath();ctx.moveTo(p.C[1][0],p.C[1][1]);for(let i=2;i<N;i++)ctx.lineTo(p.C[i][0],p.C[i][1]);
      ctx.lineWidth=Math.max(2.4,Rr*.04);ctx.lineCap="round";ctx.strokeStyle=css(scl(deep,.8),.6);ctx.stroke();
      if(b>.55){
        ctx.fillStyle=css(fr,.75*smooth(.55,.9,b));
        for(let j=0;j<5;j++){
          const i=2+(j>>1)+(j&1),s=(j%2?1:-1)*.45,pt=p.C[i],w=(p.Lp[i][0]-p.Rp[i][0])*.5,w2=(p.Lp[i][1]-p.Rp[i][1])*.5;
          ctx.beginPath();ctx.arc(pt[0]+w*s,pt[1]+w2*s,Rr*.018,0,6.3);ctx.fill();
        }
      }
    }
  }
  if(b>.5){
    const sb=smooth(.5,.95,b),sr=Rr*sb;
    for(let k=0;k<6;k++){
      const phi=f.spin+k*Math.PI/3+Math.PI/6+.3*Math.sin(t*.7+k),co=Math.cos(phi),si=Math.sin(phi);
      const rx=U[0]*co+V[0]*si,ry=U[1]*co+V[1]*si;
      const mx=ox+(A[0]*.3+rx*.05)*sr,my=oy+(A[1]*.3+ry*.05)*sr;
      const tx=ox+(A[0]*.52+rx*.19)*sr,ty=oy+(A[1]*.52+ry*.19)*sr;
      ctx.beginPath();ctx.moveTo(ox,oy);ctx.quadraticCurveTo(mx,my,tx,ty);
      ctx.lineWidth=2;ctx.strokeStyle="rgba(240,238,205,.9)";ctx.stroke();
      ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(ty-my,tx-mx)+1.2);
      ctx.beginPath();ctx.ellipse(0,0,Rr*.062*sb,Rr*.026*sb,0,0,6.3);ctx.fillStyle="rgb(255,142,34)";ctx.fill();ctx.restore();
    }
    const px=ox+A[0]*.64*sr,py=oy+A[1]*.64*sr;
    ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(px,py);ctx.lineWidth=2.4;ctx.strokeStyle="rgba(210,235,170,.95)";ctx.stroke();
    ctx.beginPath();ctx.arc(px,py,Rr*.03*sb,0,6.3);ctx.fillStyle="rgb(255,225,120)";ctx.fill();
  }
}

function drawButterfly(ctx,b,t){
  const s=b.size,flap=.18+.82*Math.abs(Math.cos(b.phase));
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.ang);
  for(const side of[1,-1]){
    ctx.save();ctx.scale(1,side*flap);
    const g=ctx.createLinearGradient(0,0,0,s);
    g.addColorStop(0,"rgb(16,40,170)");g.addColorStop(.55,"rgb(44,112,240)");g.addColorStop(1,"rgb(150,210,255)");
    ctx.fillStyle=g;ctx.strokeStyle="rgba(8,16,90,.9)";ctx.lineWidth=1.8;
    ctx.beginPath();ctx.moveTo(.08*s,.02*s);
    ctx.bezierCurveTo(.55*s,.1*s,.7*s,.92*s,.1*s,1.02*s);
    ctx.bezierCurveTo(-.2*s,.92*s,-.14*s,.38*s,0,.02*s);ctx.closePath();ctx.lineWidth=8;ctx.strokeStyle="rgba(0,0,0,.6)";ctx.stroke();ctx.lineWidth=1.8;ctx.strokeStyle="rgba(8,16,90,.9)";ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,.04*s);
    ctx.bezierCurveTo(-.18*s,.3*s,-.62*s,.46*s,-.74*s,.7*s);
    ctx.bezierCurveTo(-.5*s,.88*s,-.12*s,.5*s,.02*s,.06*s);ctx.closePath();
    ctx.fillStyle=g;ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(190,230,255,.55)";ctx.lineWidth=1.4;ctx.beginPath();
    ctx.moveTo(.02*s,.05*s);ctx.lineTo(.3*s,.6*s);ctx.moveTo(.02*s,.05*s);ctx.lineTo(.05*s,.9*s);ctx.moveTo(0,.06*s);ctx.lineTo(-.5*s,.66*s);
    ctx.stroke();
    ctx.fillStyle="rgba(230,245,255,.85)";
    for(const q of[[.22,.78],[.03,.93],[-.4,.72]]){ctx.beginPath();ctx.arc(q[0]*s,q[1]*s,.028*s,0,6.3);ctx.fill();}
    ctx.restore();
  }
  ctx.fillStyle="rgb(10,18,70)";ctx.beginPath();ctx.ellipse(-.05*s,0,.46*s,.065*s,0,0,6.3);ctx.fill();
  ctx.strokeStyle="rgba(120,180,255,.9)";ctx.lineWidth=1.3;ctx.beginPath();
  ctx.moveTo(.4*s,0);ctx.quadraticCurveTo(.62*s,-.1*s,.74*s,-.2*s);
  ctx.moveTo(.4*s,0);ctx.quadraticCurveTo(.62*s,.1*s,.74*s,.2*s);ctx.stroke();
  ctx.restore();
}

/* Dotted spiral tendril: starts at (x,y), curls around a centre D away. */
function drawSwirl(ctx,x,y,sw,p,alpha){
  if(p<=0||alpha<=.01)return;
  const D=sw.D,cx=x+Math.cos(sw.a)*D,cy=y+Math.sin(sw.a)*D,ph0=sw.a+Math.PI,K=.42,TH=sw.turns*Math.PI*2;
  const n=Math.max(4,Math.ceil(90*p));
  ctx.beginPath();
  for(let i=0;i<=n;i++){
    const th=TH*p*i/n,r=D*Math.exp(-K*th),an=ph0+sw.dir*th;
    const px=cx+Math.cos(an)*r,py=cy+Math.sin(an)*r;
    if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
  }
  ctx.lineCap="round";ctx.lineJoin="round";ctx.setLineDash([9,9]);
  ctx.lineWidth=sw.w;ctx.strokeStyle=css(sw.col,alpha);ctx.stroke();
  ctx.setLineDash([]);
}

function drawBerries(ctx,bc,t,pointAt){
  const p=prog(t,bc.start,bc.dur);if(p<=.01)return;
  const e=easeOut(p),dx=sway(bc.x,bc.y,t);
  const sx=bc.sx,sy=bc.sy;
  ctx.beginPath();ctx.moveTo(sx,sy);
  ctx.quadraticCurveTo(lerp(sx,bc.x,.2)+dx*.2,lerp(sy,bc.y,.7),bc.x+dx,bc.y+10);
  ctx.lineWidth=5;ctx.lineCap="round";ctx.strokeStyle="rgb(40,130,60)";
  if(e<1){ctx.setLineDash([1e4]);ctx.lineDashOffset=1e4*(1-e);}ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
  for(const q of bc.dots){
    const k=easeBack(clamp((p-q.d)/(1-q.d)));if(k<=0)continue;
    const x=bc.x+dx+q.x,y=bc.y+q.y,r=q.r*k;
    const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
    g.addColorStop(0,"rgb(170,215,255)");g.addColorStop(.5,"rgb(50,110,235)");g.addColorStop(1,"rgb(14,36,140)");
    ctx.beginPath();ctx.arc(x,y,r,0,6.3);ctx.fillStyle=g;ctx.fill();
  }
}

/* Ribbon tie with a bow, wrapped around the stems. */
function drawTie(ctx,x,y,p){
  if(p<=.01)return;
  const e=easeBack(p),w=64*e;
  ctx.save();ctx.translate(x,y);ctx.lineJoin="round";ctx.lineCap="round";
  const g=ctx.createLinearGradient(-w/2,0,w/2,0);
  g.addColorStop(0,"rgb(70,170,226)");g.addColorStop(.5,"rgb(206,244,255)");g.addColorStop(1,"rgb(70,170,226)");
  const band=()=>{ctx.beginPath();ctx.moveTo(-w/2,-12);ctx.quadraticCurveTo(0,-4,w/2,-12);ctx.lineTo(w/2,12);ctx.quadraticCurveTo(0,20,-w/2,12);ctx.closePath();};
  band();ctx.lineWidth=9;ctx.strokeStyle="rgba(0,0,0,.6)";ctx.stroke();ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2.6;ctx.strokeStyle="rgb(18,92,150)";ctx.stroke();
  const lg=ctx.createLinearGradient(0,-50*e,0,20*e);lg.addColorStop(0,"rgb(228,250,255)");lg.addColorStop(1,"rgb(96,196,244)");
  for(const s of[-1,1]){
    ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(s*18*e,34*e,s*34*e,78*e);ctx.lineWidth=11;ctx.strokeStyle="rgba(0,0,0,.6)";ctx.stroke();
    ctx.lineWidth=7;ctx.strokeStyle="rgb(150,224,252)";ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(s*10*e,-46*e,s*78*e,-58*e,s*72*e,-8*e);ctx.bezierCurveTo(s*68*e,22*e,s*20*e,12*e,0,0);ctx.closePath();
    ctx.lineWidth=9;ctx.strokeStyle="rgba(0,0,0,.6)";ctx.stroke();ctx.fillStyle=lg;ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle="rgb(18,92,150)";ctx.stroke();
  }
  ctx.beginPath();ctx.arc(0,0,10*e,0,6.3);ctx.fillStyle="rgb(178,234,255)";ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle="rgb(18,92,150)";ctx.stroke();
  ctx.restore();
}

const DW=1000,DH=900;
let SWAY_AMP=1;
function sway(x,y,t){
  const h=clamp((880-y)/760);
  return(Math.sin(t*.8+y*.003)*7+Math.sin(t*1.7+x*.01)*2.2)*h*h*SWAY_AMP;
}
function pointAt(st,u,t){
  const p=bez(st.p[0],st.p[1],st.p[2],st.p[3],u);
  return[p[0]+sway(p[0],p[1],t),p[1]];
}
const PALS={blue:[PAL.bBlue,PAL.blue],white:[PAL.bWhite,PAL.white]};
const STAR_COLS=[[255,255,255],[255,255,255],[255,255,255],[110,150,255],[110,150,255],[130,220,255],[255,90,80],[190,150,255]];

class Scene{
  constructor(){this.END=44;this.build();this.reset();this.setView(1000,625);}
  setView(W,H){this.W=W;this.H=H;this.S=Math.min(W/660,H/DH);this.ox=(W-DW*this.S)/2;this.oy=(H-DH*this.S)*(H>W?.5:1);}
  build(){
    const R=mulberry(11);this.items=[];this.stems=[];this.stars=[];
    for(let i=0;i<170;i++){
      const r=R();
      this.stars.push({x:R(),y:R(),ph:R()*6.28,sp:.5+R()*2,kind:r<.62?0:r<.92?1:2,col:STAR_COLS[(R()*STAR_COLS.length)|0]});
    }
    const mkLeaf=(side,len,wid,spread,bend,start,dur,u)=>({u,side,a0:-Math.PI/2+side*.18,a1:-Math.PI/2+side*spread,len,wid,bend:side*bend,start,dur,ph:R()*6.28,shade:1});
    const addStem=o=>{
      const tip=o.hero?o.tip:[500+(o.tip[0]-500)*.88,470+(o.tip[1]-470)*.92],A0=o.A0||[o.lean||0,-1,.2],l=Math.hypot(A0[0],A0[1])||1;
      const bx=500-(tip[0]-500)*.03+(R()-.5)*16,by=884,d=by-tip[1];
      const st={p:[[bx,by],[bx+(tip[0]-500)*.03,by-Math.min(190,d*.5)],[0,0],[0,0]],tipT:tip,dir:[A0[0]/l,A0[1]/l],by,
        t0:o.t0,dur:o.dur||3.2,w0:16,w1:9,z:o.z,shade:.6+.4*((o.z+1)/2),leaves:[]};
      this.stems.push(st);
      const lv=o.leaves||[[.3+R()*.1,(this.items.length%2)?1:-1]];
      lv.forEach(q=>{
        const u=q[0],side=q[1],ls=st.t0+st.dur*(1-Math.pow(1-u,1/3))+.15;
        const lf=mkLeaf(side,q[2]||90+R()*40,q[3]||24+R()*6,q[4]||.5+R()*.4,.5+R()*.5,ls,1.9+R()*.6,u);lf.shade=st.shade;st.leaves.push(lf);
      });
      const pp=PALS[o.col];
      st.flower={x:0,y:0,R:o.R*1.08,A0:o.bud?o.A:[o.lean||0,-1,.2],A1:o.bud?o.A:o.A1,spin:R()*1.05,seed:R()*6.28,
        palBud:pp[0],palOpen:o.bud?pp[0]:pp[1],grow:0,bloom:0,tStart:st.t0+st.dur-.3,bloomAt:o.bloomAt||999,bloomDur:o.bloomDur||3.4};
      st.draw=ctx=>0;this.items.push(st);return st;
    };
    this.hero=addStem({hero:true,tip:[500,470],col:"blue",R:126,A1:[.15,-.25,.95],z:0,t0:.7,dur:4.8,bloomAt:10.2,bloomDur:3.4,
      leaves:[[.3,-1,170,40,.95],[.56,1,190,44,1.0]]});
    this.hero.flower.tStart=5.2;
    const L=(x,y,col,R_,A1,z,t0,bl)=>addStem({tip:[x,y],col,R:R_,A1,z,t0,bloomAt:bl});
    const B=(x,y,col,R_,A,z,t0)=>addStem({tip:[x,y],col,R:R_,bud:true,A0:A,A,z,t0});
    B(500,238,"blue",128,[0,-1,.1],-.7,8.6);
    B(350,320,"white",118,[-.5,-.86,.1],-.55,9.2);
    B(650,316,"blue",124,[.5,-.86,.12],-.6,9.8);
    const FL=[[420,404,"white",100,-.2],[588,400,"blue",104,-.2],[322,480,"white",104,.1],[684,484,"blue",108,.1],
      [404,588,"blue",100,.3],[598,594,"white",100,.35],[296,590,"white",88,.25],[706,596,"blue",88,.25],
      [500,650,"white",94,.5],[432,706,"blue",80,.6],[570,710,"white",80,.65]];
    FL.forEach((q,i)=>L(q[0],q[1],q[2],q[3],[(q[0]-500)/380,-.15+(q[1]>600?.12:0),.85],q[4],10+i*.55,16+i*.95));
    // a few leaves peeking between the flowers
    [[-2.35,190],[-.8,190],[-1.95,150],[-1.2,150]].forEach((q,i)=>{
      const side=Math.cos(q[0])>0?1:-1,bx=500+(i-1.5)*10,by=720;
      const lf={u:0,side,a0:-Math.PI/2,a1:q[0],len:q[1],wid:30,bend:side*.35,start:13.5+i*.5,dur:2.6,ph:i*1.7,shade:.5};
      this.items.push({z:-.85,draw:(ctx,t)=>drawLeaf(ctx,bx+sway(bx,by,t),by,lf,t)});
    });
    // leaves flaring out below the flowers, at the tie
    const n=6;
    for(let i=0;i<n;i++){
      const an=-Math.PI+.32+i*(Math.PI-.64)/(n-1)+(R()-.5)*.1,side=Math.cos(an)>0?1:-1;
      const bx=500+(R()-.5)*20,by=806,z=i%2?.75:-.8;
      const lf={u:0,side,a0:an*.3+(-Math.PI/2)*.7,a1:an,len:130+R()*50,wid:28+R()*8,bend:side*(.5+R()*.5),
        start:12+i*.4,dur:2.5,ph:R()*6.28,shade:.6+.4*((z+1)/2)};
      this.items.push({z,draw:(ctx,t)=>drawLeaf(ctx,bx+sway(bx,by,t),by,lf,t)});
    }
    [[352,756,27.2],[652,760,28],[284,716,28.8]].forEach(q=>{
      const dots=[];for(let i=0;i<7;i++){const a=R()*6.28,d=R()*26;dots.push({x:Math.cos(a)*d,y:Math.sin(a)*d*.8,r:9+R()*5,d:R()*.45});}
      const bc={x:q[0],y:q[1],sx:500+(R()-.5)*16,sy:800,start:q[2],dur:1.8,dots};
      this.items.push({z:.7,draw:(ctx,t)=>drawBerries(ctx,bc,t)});
    });
    this.items.push({z:.9,draw:(ctx,t)=>drawTie(ctx,500+sway(500,800,t),800,prog(t,20.5,1.6))});
    // swirls around the hero flower
    this.swirls=[];
    const sa=[-2.75,-2.1,-1.1,-.4,2.75,.4];
    sa.forEach((a,i)=>this.swirls.push({a,D:95+R()*50,dir:i%2?1:-1,turns:1.15+R()*.35,w:8,col:i%2?[96,166,255]:[238,246,255],start:10.5+i*.22}));
    this.items.sort((a,b)=>a.z-b.z);this.gather(0);
    for(const st of this.items){
      if(!st.p)continue;
      st.draw=(ctx,t)=>{
        const g=easeOut(prog(t,st.t0,st.dur));
        drawStem(ctx,st,t,g,pointAt);
        for(const lf of st.leaves){if(g<lf.u)continue;const a=pointAt(st,lf.u,t);drawLeaf(ctx,a[0],a[1],lf,t);}
        const fl=st.flower;fl.grow=prog(t,fl.tStart,1.5);
        if(fl.grow>0){const tp=pointAt(st,1,t);fl.x=tp[0];fl.y=tp[1];fl.bloom=prog(t,fl.bloomAt,fl.bloomDur);drawFlower(ctx,fl,t);}
      };
    }
  }
  gather(t){
    const g=easeInOut(prog(t,16.5,4)),k=lerp(1.18,1,g),k2=lerp(1.06,1,g);
    for(const st of this.stems){
      const T=st.tipT,tip=[500+(T[0]-500)*k,470+(T[1]-470)*k2],L=Math.min(170,(st.by-tip[1])*.4);
      st.p[3]=tip;st.p[2]=[tip[0]-st.dir[0]*L,tip[1]-st.dir[1]*L];
    }
  }
  reset(){
    this.bf={on:false,x:0,y:0,vx:0,vy:0,ang:Math.PI,phase:0,size:46,acc:0};
    this.parts=[];this.ptr=null;this.pacc=0;this.rnd=mulberry(5);
  }
  toDesign(px,py){return[(px-this.ox)/this.S,(py-this.oy)/this.S];}
  setPointer(px,py){const d=this.toDesign(px,py);this.ptr={x:d[0],y:d[1],at:performance.now()};}
  burst(px,py){
    const d=this.toDesign(px,py),r=this.rnd,cols=[[255,255,255],[120,180,255],[170,225,255]];
    for(let i=0;i<30;i++){const a=r()*6.28,s=60+r()*190;
      this.parts.push({x:d[0],y:d[1],vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1.1+r()*.6,max:1.7,size:2.5+r()*3,col:cols[(r()*3)|0],drag:2.2});}
  }
  seek(t){this.reset();for(let s=0;s<t;s+=1/30)this.update(s,1/30);this.update(t,0);}
  fade(t){return smooth(41,44,t);}
  update(t,dt){
    const b=this.bf,r=this.rnd;
    if(t<5.5){b.on=false;}
    else if(!b.on){b.on=true;b.x=1100;b.y=-70;b.vx=-190;b.vy=150;}
    if(dt>0){
      if(b.on){
        let tx,ty,sp=250;
        const live=this.ptr&&performance.now()-this.ptr.at<2500&&t>7;
        if(live){tx=this.ptr.x;ty=this.ptr.y-10;sp=420;}
        else{
          const w=smooth(9,16,t);
          tx=lerp(500+85*Math.sin(t*1.9),500+350*Math.sin(.33*t+1.2),w);
          ty=lerp(250+42*Math.cos(t*2.3),330+190*Math.sin(.51*t),w);
        }
        const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1,k=Math.min(sp,d*2.2)/d;
        const bob=Math.sin(b.phase*.5)*70;
        b.vx+=(dx*k-b.vx)*Math.min(1,2.6*dt);b.vy+=(dy*k+bob-b.vy)*Math.min(1,2.6*dt);
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        const spd=Math.hypot(b.vx,b.vy);
        if(spd>30){let da=Math.atan2(b.vy,b.vx)-b.ang;da=Math.atan2(Math.sin(da),Math.cos(da));b.ang+=da*Math.min(1,5*dt);}
        b.phase+=dt*Math.PI*2*Math.min(12,5.5+spd/55);
        b.acc+=dt*50;
        while(b.acc>=1){b.acc-=1;
          this.parts.push({x:b.x-Math.cos(b.ang)*14+(r()-.5)*14,y:b.y-Math.sin(b.ang)*14+(r()-.5)*14,vx:(r()-.5)*22,vy:(r()-.5)*22+8,
            life:.9+r()*.7,max:1.6,size:1.6+r()*2.6,col:r()<.5?[170,220,255]:[255,255,255],drag:1});}
      }
      if(t>18&&t<41){
        this.pacc+=dt*7;
        while(this.pacc>=1){this.pacc-=1;
          this.parts.push({x:230+r()*540,y:280+r()*520,vx:(r()-.5)*10,vy:-14-r()*26,life:3+r()*2,max:5,size:1.8+r()*1.4,col:[200,225,255],drag:0});}
      }
      for(let i=this.parts.length-1;i>=0;i--){
        const p=this.parts[i];p.life-=dt;if(p.life<=0){this.parts[i]=this.parts[this.parts.length-1];this.parts.pop();continue;}
        const dr=Math.max(0,1-p.drag*dt);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;
      }
      if(this.parts.length>420)this.parts.splice(0,this.parts.length-420);
    }
  }
  drawArt(ctx,t){
    SWAY_AMP=.25+.75*prog(t,1,10);this.gather(t);
    ctx.save();ctx.translate(this.ox,this.oy);ctx.scale(this.S,this.S);
    for(const it of this.items)it.draw(ctx,t);
    const hf=this.hero.flower,al=1-smooth(15,19.5,t);
    if(al>0)this.swirls.forEach((sw,i)=>{
      const ox=hf.x+Math.cos(sw.a)*hf.R*.55,oy=hf.y+Math.sin(sw.a)*hf.R*.55;
      drawSwirl(ctx,ox,oy,sw,easeInOut(prog(t,sw.start,2.4)),al);
    });
    for(const p of this.parts){
      const a=clamp(p.life/p.max*1.6),rr=p.size*(.55+.45*a);
      ctx.beginPath();ctx.arc(p.x,p.y,rr,0,6.3);ctx.fillStyle=css(p.col,a);ctx.fill();
    }
    if(this.bf.on)drawButterfly(ctx,this.bf,t);
    ctx.restore();
  }
  drawStars(view,t){
    const fa=smooth(0,1.6,t)*(1-.6*this.fade(t)),cols=view.cols,rows=view.rows;
    for(const s of this.stars){
      const a=(.2+.8*(.5+.5*Math.sin(t*s.sp+s.ph)))*fa,c=(s.x*cols)|0,r=(s.y*rows)|0,C=s.col;
      const k=.3+.7*a,R=C[0]*k,G=C[1]*k,B=C[2]*k;
      if(s.kind===0){if(a>.3)view.put(c,r,".",R,G,B,true);}
      else if(s.kind===1){view.put(c,r,a>.82?"*":a>.45?"+":".",R,G,B,true);}
      else{
        view.put(c,r,a>.7?"*":"+",R,G,B,true);
        if(a>.55){const k2=.55;view.put(c-1,r,"-",R*k2,G*k2,B*k2,true);view.put(c+1,r,"-",R*k2,G*k2,B*k2,true);
          view.put(c,r-1,"|",R*k2,G*k2,B*k2,true);view.put(c,r+1,"|",R*k2,G*k2,B*k2,true);}
      }
    }
  }
}


/* ---------- the player (from the original main.js) ---------- */

const stage = document.getElementById("lilyStage"), cv = document.getElementById("lily-canvas");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let view = null, scene = null, ro = null, raf = 0, running = false;
const st = { t: 0, playing: true, speed: 1 };
let last = 0, slow = 0, warm = 0, avg = 8;

function fit() {
  /* layout size, so it is right even while the paper is mid-flip */
  const w = stage.clientWidth, h = stage.clientHeight;
  if (w < 10 || h < 10 || !view) return;
  view.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
  scene.setView(view.cssW, view.cssH);
}

function loc(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

function build() {
  if (view) return;
  view = new AsciiView(cv); scene = new Scene();
  ro = new ResizeObserver(fit); ro.observe(stage);
  stage.addEventListener("pointermove", e => { const p = loc(e); scene.setPointer(p[0], p[1]); });
  stage.addEventListener("pointerdown", e => { const p = loc(e); scene.setPointer(p[0], p[1]); scene.burst(p[0], p[1]); });
}

function tick(now) {
  if (!running) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (st.playing) { st.t += dt * st.speed; if (st.t >= scene.END) { st.t = 0; scene.reset(); } }
  const c0 = performance.now();
  scene.update(st.t, st.playing ? dt * st.speed : 0);
  view.frame(st.t, scene, scene.fade(st.t));
  const ms = performance.now() - c0; avg = avg * .95 + ms * .05;
  if (++warm > 90) {
    if (avg > 13) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 60 && view.quality > .55) { view.quality *= .85; slow = 0; warm = 30; fit(); }
  }
  raf = requestAnimationFrame(tick);
}

/* start from the very first second (the stage must be visible) */
function open() {
  build(); close(); fit();
  st.t = 0; st.playing = true; scene.reset(); warm = 0; slow = 0;
  if (reduce) { st.t = 30; st.playing = false; scene.seek(30); }
  running = true; last = performance.now();
  raf = requestAnimationFrame(tick);
}

function close() { running = false; cancelAnimationFrame(raf); }

return { open, close };
})();
