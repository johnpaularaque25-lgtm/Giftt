// 3D ASCII pink tulips - script.js (keep next to index.html)
const $=id=>document.getElementById(id),cv=$('c'),ctx=cv.getContext('2d');
let W,H,fs,cw,ch,cols,rows,F,F0,SX,SY,SY0,zb,cI,cS,cid,gid=0,zoom=1,XS=1,BK=1,ready=false;
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);
fs=Math.max(7,Math.min(12,Math.round(Math.min(W/100,H/62))));cw=fs*.6;ch=fs;cols=Math.ceil(W/cw);rows=Math.ceil(H/ch);
const Fh=H*.64/10.5,allow=.46*W/(Fh*1.2),bk=(allow-1.3)/4.1<.7?.8:1,xs=Math.max(.4,Math.min(1,(allow-1.3*bk)/4.1)),need=4.1*xs+1.3*bk;
F0=F=need>allow?.46*W/(1.2*need):Fh;XS=xs;BK=bk;SX=W/2;SY0=SY=H*.55;const n=cols*rows;zb=new Float32Array(n);cid=new Uint16Array(n);cI=new Uint8Array(n);cS=new Uint8Array(n);
ctx.font=fs+'px "Courier New",monospace';ctx.textBaseline='top';if(ready)build()}
addEventListener('resize',resize);resize();

const RAMP=' .:-=+*#%@01',nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// surface sampler: returns [x,y,z,nx,ny,nz,u,w] with w in -1..1 across the surface
function surf(fn,nu,nv,two){const o=[],e=1e-3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=fn(u,v),a=fn(u+e,v),b=fn(u,v+e);
let n=nrm(cross([a[0]-p[0],a[1]-p[1],a[2]-p[2]],[b[0]-p[0],b[1]-p[1],b[2]-p[2]]));
if(!two&&n[0]*p[0]+n[2]*p[2]<0)n=n.map(x=>-x);o.push([p[0],p[1],p[2],n[0],n[1],n[2],u,2*v-1])}return o}

// ---- tulip bloom: 6 separate petals (3 outer, 3 inner) ----
const SM=Math.min(innerWidth,innerHeight)<700,NS=SM?110:150;
const R=.9,HH=2.5;
function petal(ph0,hw,rs,hs){return(u,v)=>{const w=2*v-1,pr=Math.sqrt(Math.max(0,Math.sin(Math.PI*(.12+.88*Math.min(u,1.002)))));
const rc=R*rs*(.28+.72*Math.pow(Math.sin(Math.PI*(.05+.75*u)),.9));
const a=ph0+w*hw*pr,r=rc*(1-.16*w*w*pr)+.13*Math.pow(Math.max(0,u-.8)/.2,2)*rs+.012*Math.sin(w*9+u*7)*u;
return[r*Math.cos(a),HH*hs*u+.06*w*w*pr*u,r*Math.sin(a)]}}
const BLOOM=[];
[[.2,1.12,1],[2.3,1.12,1.035],[4.4,1.12,1.07]].forEach(([p,h,s],pi)=>surf(petal(p,h,s,1),SM?30:40,SM?15:20).forEach(q=>BLOOM.push([...q,0,pi])));
[[1.25,1.05,.86],[3.35,1.05,.88],[5.45,1.05,.9]].forEach(([p,h,s],pi)=>surf(petal(p,h,s,.97),SM?28:36,SM?14:18).forEach(q=>BLOOM.push([...q,1,pi+3])));

// ---- leaves ----
const LEAVES=[[.3,5.6,3.3],[2.5,4.7,3.1],[4.4,5.3,3.5],[5.6,4.3,2.7],[1.4,3.7,2.3],[3.4,3.9,2.4]].map(([a,h,r])=>surf((t,v)=>{const w=2*v-1,tt=Math.min(t,1),
wd=.5*Math.pow(Math.sin(Math.PI*Math.pow(tt,.55)),.9)*(1-.25*tt),k=Math.pow(tt,2.2),
c=[Math.cos(a)*r*k,-5+h*Math.pow(tt,.9),Math.sin(a)*r*k],rip=.09*Math.sin(tt*14+a*3)*w*w*wd*4;
return[c[0]-Math.sin(a)*w*wd,c[1]-.18*w*w*wd+rip,c[2]+Math.cos(a)*w*wd]},SM?44:56,SM?8:10,true));

// ---- red ribbon band + bow ----
const tube=(cx,cy,cz,A,Bb,tr)=>surf((u,v)=>{const th=u*6.2832,ph=v*6.2832,N=nrm([Bb*Math.cos(th),A*Math.sin(th),0]);
return[cx+A*Math.cos(th)+tr*Math.cos(ph)*N[0],cy+Bb*Math.sin(th)+tr*Math.cos(ph)*N[1],cz+tr*Math.sin(ph)]},44,6,true);
const RIB=[...surf((u,v)=>[.6*Math.cos(v*6.2832),-3.95+.5*u,.6*Math.sin(v*6.2832)],6,60,true),
...tube(-.5,-3.55,.62,.5,.3,.07),...tube(.5,-3.55,.62,.5,.3,.07),...tube(0,-3.7,.66,.09,.09,.09)];

// ---- tulips: stem curve + bloom position ----
const bz=(B,C,T,t)=>[0,1,2].map(q=>(1-t)*(1-t)*B[q]+2*(1-t)*t*C[q]+t*t*T[q]);
const tips=[[0,4,.4,0,0,0],[-2.5,3,.5,2,-.2,.1],[2.5,3.1,.3,3,.2,-.1],[-4.1,1.8,-.3,5,-.1,-.15],[4.1,2,-.4,6,.15,.1],[-1.3,1.9,2.2,1,-.1,.2],[1.4,1.5,2.3,4,.12,.18],[-1.9,4.5,-1.8,7,.1,-.12],[2,4.4,-2,8,-.12,-.1]];
const HUE=[338,332,342,328,345,335,340,333,343];
let TUL=[];function build(){TUL=tips.map(([x0,y,z0,ord,jx,jz],k)=>{const x=x0*XS,z=z0*Math.max(XS,.6),T=[x,y,z],B=[jx,-5,jz],d=nrm([x*.3,1.6,z*.3]),L=.45*Math.hypot(x,y+5,z),C=[x-d[0]*L,y-d[1]*L,z-d[2]*L],st=[];
for(let i=0;i<=NS;i++)for(let a=0;a<4;a++)st.push([i/NS,a*1.5708,(i+a)&1]);
return{T,B,C,d0:.6+ord*1.3,st,k,bez:t=>bz(B,C,T,t),tan:t=>nrm([0,1,2].map(q=>2*(1-t)*(C[q]-B[q])+2*t*(T[q]-C[q])))}})}
build();ready=true;

// palette: 0-89 pink tulips, 90-94 stems, 95-104 leaves, 105-114 ribbon
const PAL=[];for(let k=0;k<9;k++)for(let l=0;l<10;l++)PAL.push(`hsl(${HUE[k]},${82-l*4}%,${32+l*6.2}%)`);
for(let l=0;l<5;l++)PAL.push(`hsl(130,48%,${26+l*8}%)`);
for(let l=0;l<10;l++)PAL.push(`hsl(125,48%,${20+l*5.5}%)`);
for(let l=0;l<10;l++)PAL.push(`hsl(352,85%,${16+l*5.5}%)`);

const LV=nrm([-.45,.55,.7]),HV=nrm([LV[0],LV[1],LV[2]+1]);
const ease=t=>1-Math.pow(1-clamp(t,0,1),3),back=t=>{t=clamp(t,0,1);return 1+3.2*Math.pow(t-1,3)+2.2*Math.pow(t-1,2)};
const END=.6+8*1.3+3.2;let started=false,t0=0,cyw=1,syw=0,shown=false,drag=false,lx=0,yawOff=0;

// project one point, shade it (soft light + silky highlight + rim + depth), keep nearest in each cell
let PT=.28,cp=Math.cos(PT),sp0=Math.sin(PT);function setPitch(p){PT=clamp(p,-.1,.75);cp=Math.cos(PT);sp0=Math.sin(PT)}
function plot(X,Y,Z,nx,ny,nz,base,range,e,chr){const x=X*cyw+Z*syw,z1=-X*syw+Z*cyw,y=Y*cp-z1*sp0,z=Y*sp0+z1*cp,s=24/(24-z),c=((SX+x*F*s)/cw)|0,r=((SY-y*F*s)/ch)|0;
if(c<0||r<0||c>=cols||r>=rows)return;const i=r*cols+c;if(z<=zb[i])return;
const ax=nx*cyw+nz*syw,a1=-nx*syw+nz*cyw,ay=ny*cp-a1*sp0,az=ny*sp0+a1*cp,ndl=ax*LV[0]+ay*LV[1]+az*LV[2],
d=base<90?clamp((ndl+.4)/1.4,0,1):Math.abs(ndl),nh=Math.abs(ax*HV[0]+ay*HV[1]+az*HV[2]),sp=Math.pow(nh,10)*.12+Math.pow(nh,50)*.3;
let I=(.14+.7*d+.24*Math.pow(1-Math.abs(az),3)+sp+e)*(.78+.22*clamp((z+4)/8,0,1));I=clamp(I,0,.999);
zb[i]=z;cid[i]=gid;cS[i]=base+((I*range)|0);cI[i]=chr>=0?chr:1+((I*8.99)|0)}

function proj(X,Y,Z){const x=X*cyw+Z*syw,z1=-X*syw+Z*cyw,y=Y*cp-z1*sp0,z=Y*sp0+z1*cp,s=24/(24-z);return[SX+x*F*s,SY-y*F*s,s]}
const snow=Array.from({length:90},(_,i)=>({x:Math.random(),y:Math.random(),v:.04+Math.random()*.1,c:'.*·'[i%3]}));
const ptrs=new Map();
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY,0])};
cv.onpointermove=e=>{const p=ptrs.get(e.pointerId);if(!p)return;
if(ptrs.size===2){const o=[...ptrs.entries()].find(([k])=>k!==e.pointerId)[1],d0=Math.hypot(p[0]-o[0],p[1]-o[1]);p[0]=e.clientX;p[1]=e.clientY;p[2]+=20;
const d1=Math.hypot(p[0]-o[0],p[1]-o[1]);if(d0>0)zoom=clamp(zoom*d1/d0,.7,2.6)}
else{p[2]+=Math.abs(e.clientX-p[0])+Math.abs(e.clientY-p[1]);yawOff+=(e.clientX-p[0])*.01;setPitch(PT+(e.clientY-p[1])*.004);p[0]=e.clientX;p[1]=e.clientY}};
let lastTap=0;cv.onpointercancel=e=>ptrs.delete(e.pointerId);
cv.onpointerup=e=>{const p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);const n=performance.now();if(p&&p[2]<8){if(n-lastTap<320){zoom=1;yawOff=0;setPitch(.28)}lastTap=n}};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*(e.deltaY<0?1.1:.9),.7,2.6)},{passive:false});

let last=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;ctx.clearRect(0,0,W,H);
ctx.fillStyle='rgba(255,230,242,.45)';
for(const f of snow){f.y+=f.v*dt;if(f.y>1){f.y=0;f.x=Math.random()}ctx.fillText(f.c,(f.x+Math.sin(f.y*9+f.v*50)*.01)*W,f.y*H)}
if(!started)return;const t=(now-t0)/1000;if(t<0)return;
F=F0*zoom;SY=SY0+(zoom-1)*F0*2.2;const yaw=.6*Math.sin(now/2800)+yawOff;cyw=Math.cos(yaw);syw=Math.sin(yaw);zb.fill(-1e9);

const lg=ease((t-.1)/2.6);
for(const lf of LEAVES)for(const p of lf){if(p[6]>lg)continue;plot(p[0]*XS,p[1],p[2]*XS,p[3],p[4],p[5],95,10,.12*Math.exp(-p[7]*p[7]*40)-.05*Math.abs(p[7]),-1)}

const rs=back((t-.5)/1.4);
if(rs>0)for(const p of RIB)plot(p[0]*rs,-3.7+(p[1]+3.7)*rs,p[2]*rs,p[3],p[4],p[5],105,10,.04,-1);

for(const T of TUL){T.bs=0;gid=0;const sg=ease((t-T.d0)/1.2);if(sg<=0)continue;
for(const [s,a,bit] of T.st){if(s>sg)continue;const p=T.bez(s),r=.1-.03*s;plot(p[0]+Math.cos(a)*r,p[1],p[2]+Math.sin(a)*r,Math.cos(a),0,Math.sin(a),90,5,0,10+bit)}
const bs=BK*back((t-T.d0-.5)/1.2)*Math.min(1,Math.max(0,(t-T.d0-.5)/.2)),op=ease((t-T.d0-.9)/1.8);if(bs<=0)continue;
const P=T.bez(sg),D=T.tan(sg),U=nrm(cross(D,[0,0,1])),Wv=cross(U,D),h=T.k*10,gl=(.55+.45*Math.sin(t*2+T.k*1.3)+.35*clamp(1-(t-T.d0-1)/1.2,0,1))*op;T.cen=[P[0]+D[0]*bs,P[1]+D[1]*bs,P[2]+D[2]*bs];T.bs=bs;T.gl=gl;
for(const p of BLOOM){gid=T.k*8+p[9]+1;const u=p[6],w=p[7],k=(1-(1-op)*.45*u)*(1+.2*op*u*u),lx=p[0]*k*bs,ly=(p[1]-.15)*bs,lz=p[2]*k*bs,
nx=p[3]*U[0]+p[4]*D[0]+p[5]*Wv[0],ny=p[3]*U[1]+p[4]*D[1]+p[5]*Wv[1],nz=p[3]*U[2]+p[4]*D[2]+p[5]*Wv[2];
// edges paler, centre veins deeper, base fades to pale, tips glow
const e=.1*Math.pow(Math.abs(w),3)+.035*Math.sin(w*16)-.16*(1-u)*(1-u)-.05*p[8]*(1-u*.5)+.09*Math.pow(u,5)-.04*Math.exp(-w*w*30)+gl*(.13*Math.exp(-(u-.3)*(u-.3)*12)+.05*u*u*u);
plot(P[0]+lx*U[0]+ly*D[0]+lz*Wv[0],P[1]+lx*U[1]+ly*D[1]+lz*Wv[1],P[2]+lx*U[2]+ly*D[2]+lz*Wv[2],nx,ny,nz,h,10,e,-1)}}

// petal outlines
const edge=(i,j)=>{if(zb[j]<-1e8||cid[i]<1||cid[j]<1||cid[i]===cid[j]||Math.abs(zb[i]-zb[j])<.12)return;const f=zb[j]<zb[i]?j:i;if(cS[f]<90&&cS[f]%10>2)cS[f]-=3};
for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){const i=r*cols+c;if(zb[i]<-1e8)continue;edge(i,i+1);edge(i,i+cols)}
// soft glow behind each bloom
for(const T of TUL){if(T.bs<=.2)continue;const q=proj(T.cen[0],T.cen[1],T.cen[2]),rad=F*q[2]*1.7*T.bs,g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],rad);
g.addColorStop(0,`rgba(255,160,205,${(.1+.16*T.gl).toFixed(3)})`);g.addColorStop(1,'rgba(255,160,205,0)');ctx.fillStyle=g;ctx.fillRect(q[0]-rad,q[1]-rad,rad*2,rad*2)}
let cur=-1;for(let i=0;i<cols*rows;i++){if(zb[i]<=-1e8)continue;if(cS[i]!==cur){cur=cS[i];ctx.fillStyle=PAL[cur]}
ctx.fillText(RAMP[cI[i]],(i%cols)*cw,((i/cols)|0)*ch)}
// twinkling sparkles rising around each bloom
for(const T of TUL){if(T.bs<=.5)continue;for(let j=0;j<12;j++){const a=j*2.4+t*.5*(j%2?1:-1),ph=(t*.18+j/12)%1,r=.5+.25*Math.sin(j*3.1)+ph*.5,
q=proj(T.cen[0]+Math.cos(a)*r*1.1,T.cen[1]+.2+ph*2.2,T.cen[2]+Math.sin(a)*r*1.1),al=Math.sin(Math.PI*ph)*(.5+.5*Math.sin(t*6+j*2));
ctx.fillStyle=`rgba(255,240,210,${al.toFixed(2)})`;ctx.fillText(j%3?'+':'*',q[0],q[1])}}
if(t>END&&!shown){shown=true;$('note').classList.add('show')}}

function start(delay){started=true;shown=false;$('note').classList.remove('show');t0=performance.now()+delay}
$('env').onclick=()=>{if(started)return;$('env').classList.add('open');setTimeout(()=>$('intro').classList.add('gone'),1100);start(1300)};
$('again').onclick=()=>start(300);
requestAnimationFrame(frame);