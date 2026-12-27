import * as T from 'three'
import {clamp,lerp,seg,ease,sst,hs,PI,textW,glyD,wid,GAP} from './geo.js'
import {C,CLK,mat} from './mat.js'
import * as P from './props.js'
import {bowl} from './toy.js'
import * as snd from './sound.js'
import {SHOP} from './shop.js'

const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,rad=PI/180
const out=t=>1-(1-t)**3,back=t=>{t=clamp(t)-1;return 1+2.9*t*t*t+1.9*t*t},arc=t=>4*t*(1-t)
const bounce=t=>{t=clamp(t);if(t<.36)return 7.6*t*t;if(t<.73)return 7.6*(t-=.545)*t+.74;if(t<.91)return 7.6*(t-=.82)*t+.94;return 7.6*(t-=.955)*t+.985}
$('#shop').innerHTML=SHOP.map(([n,h,u])=>`<li><a href="https://www.boat-lifestyle.com/products/${u}" rel="noopener">${n} <small>${h}</small></a></li>`).join('')
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,depth:false,powerPreference:'high-performance'})}catch(e){}
if(gl)root.classList.add('live'),start()
else import('./still.js').then(m=>m.default())

function start(){
const coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700;if(coarse)root.classList.add('touchy')
let dpr=Math.min(devicePixelRatio,small?1.6:1.5),w=1,h=1,asp=1,W=16,tall=null
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const cpS=new T.Scene(),cp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(t,q).rgb,1.);}'}));cp.frustumCulled=false;cpS.add(cp)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NeutralToneMapping
const scene=new T.Scene(),FOV=30,TF=Math.tan(FOV/2*rad),cam=new T.PerspectiveCamera(FOV,1,.5,160)
{const s=new T.Scene(),q=(c,i,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#9a94a6');q('#fff',9,6,7,5,5,3);q('#fff',7,-8,1,4,1.4,9);q('#fff0dc',2.4,0,-8,4,14,4);q('#fff',2,0,2,12,12,2)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.025).texture;pm.dispose()}
const sun=new T.DirectionalLight('#fffaf0',2.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0006;sun.shadow.radius=1.5;scene.add(sun,sun.target)

/* the flat colour behind everything; the next one arrives as a sound wave */
const col=k=>new T.Color(C[k]),U={a:{value:col('red')},b:{value:col('red')},w:{value:0},c:{value:new T.Vector2(.5,.5)},asp:{value:1},r:{value:new T.Vector4(0,0,0,0)},ph:{value:0}}
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`uniform vec3 a,b;uniform float w,asp,ph;uniform vec2 c;uniform vec4 r;varying vec2 q;void main(){vec2 p=(q-c)*vec2(asp,1.);float d=length(p),m=max(asp,1.),R=w*1.9*m-.55*m,e=(d-R)/(.55*m),k=e<0.?1.:step(fract(e*5.),(1.-e)*.8)*step(e,1.);vec3 o=mix(a,b,w>0.?k:0.);if(r.w>0.){vec2 z=(q-.5)*vec2(asp,1.);float u=min(length(z-r.xy),length(z-vec2(r.z,-r.y)));float g=step(.5,fract(u*5.5-ph));o=mix(o,o*vec3(.62,.45,.5),g*r.w);}gl_FragColor=linearToOutputTexel(vec4(o,1.));}`}));bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg)
/* chai, all the way up the screen */
const FU={v:{value:-1},t:CLK,asp:U.asp},flood=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:FU,depthTest:false,depthWrite:false,transparent:true,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform float v,t,asp;varying vec2 q;void main(){float x=q.x*asp,s=1.-smoothstep(.9,1.2,v),y=v+s*(.045*sin(x*5.+t*5.)+.03*sin(x*11.-t*7.)+.02*sin(x*3.-t*3.));float d=y-q.y;if(d<0.)discard;vec3 c=d<.035?vec3(1.,.87,.64):d<.055?vec3(1.,.66,.3):vec3(.9098,.4745,.1098);float bb=fract(sin(floor(x*9.)*91.7)*437.),by=fract(q.y*1.3-t*(.12+.2*bb)+bb),bz=length(vec2(fract(x*9.)-.5,(by-.5)*7.))-.13-.16*bb;if(d>.09&&bb>.45&&bz<0.)c=mix(c,vec3(1.,.72,.38),s);gl_FragColor=linearToOutputTexel(vec4(pow(c,vec3(2.2)),1.));}`}));flood.frustumCulled=false;flood.renderOrder=90;scene.add(flood)
const shm=new T.ShadowMaterial({color:'#12002e',opacity:.4}),wall=new T.Mesh(new T.PlaneGeometry(200,200),shm),floor=new T.Mesh(new T.PlaneGeometry(200,200).rotateX(-PI/2),shm);for(const q of[wall,floor]){q.receiveShadow=true;q.renderOrder=-5;scene.add(q)}

/* ---------- cast ---------- */
const O1=P.driver([C.ink,C.pink,C.yellow,C.aqua,C.cream]),O2=P.driver([C.ink,C.pink,C.yellow,C.aqua,C.cream])
const cup=P.chai(),teaM=mat('#e8791c','plain',{roughness:.2}),drops=P.balls(small?120:220,teaM)
const cab=new T.Group;{const m=mat(C.violet,'flatmesh',{side:'#2a0c86'}),b=P.box(40,9,6,.5,m);b.position.set(-20,-4.5,0);const trim=P.box(40.2,.42,6.3,.16,mat(C.yellow,'plain'));trim.position.set(-20,-.02,0);cab.add(b,trim);cab.d=P.driver([C.yellow,C.ink,C.red,C.yellow,C.ink]);cab.add(cab.d)}
const plM=mat(C.violet,'plain',{roughness:.75,envMapIntensity:.45}),SN=small?13000:27000,grit=P.sand(SN);let PL=null
const dish=P.driver([C.violet,C.yellow,C.cobalt,C.red,C.cream]);dish.rotation.x=-PI/2;const JR=7.1,BW=bowl(small?64:104,JR),bm=[mat('#ff9a1f','laddoo',{roughness:.6}),mat(C.aqua,'plain',{roughness:.15}),mat(C.yellow,'plain',{roughness:.15}),mat(C.cream,'plain',{roughness:.15}),mat('#19d17a','plain',{roughness:.15})],BL=bm.map((m,i)=>P.balls(60,m,new T.SphereGeometry(1,i?28:44,i?18:30)))
const slab=new T.Group;{const a=P.box(80,.3,12,.06,mat(C.cream,'plain'));a.position.y=-.15;const b=P.box(80,.95,11.8,.05,mat(C.red,'plain'));b.position.y=-.77;const c=M(new T.PlaneGeometry(90,20),mat(C.pink,'plain'));c.position.set(0,-11.2,-5);slab.add(a,b,c)}
function M(g,m){const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;return q}
const br=P.broom(),bits=P.chips(70,C.cream),hole=M(new T.CircleGeometry(.62,9),new T.MeshBasicMaterial({color:C.ink}));hole.rotation.x=-PI/2;hole.castShadow=false
const HD=P.head(),bod=new T.Group;{const n=M(new T.CylinderGeometry(1.25,1.5,3,48),mat('#5a22d6','plain',{roughness:.5}));n.position.y=-4.4;const s=P.box(11,5,3.4,1.6,mat(C.yellow,'plain',{roughness:.6}),16);s.position.y=-7.6;bod.add(n,s)}const HW=new T.Group;HW.add(HD,bod)
const nails=[0,1,2,3].map(()=>P.nail()),sp=P.speaker(),BUD=[P.bud(),P.bud()]
const EYE=new T.Group;for(const s of[-1,1]){const e=new T.Group,a=new T.Mesh(new T.CircleGeometry(.62,48),new T.MeshBasicMaterial({color:'#fff'})),b=new T.Mesh(new T.CircleGeometry(.27,32),new T.MeshBasicMaterial({color:C.ink}));b.position.z=.02;e.add(a,b);e.b=b;e.position.x=s*.8;EYE.add(e)}
const tape=new T.Group;for(const r of[.7,-.6]){const q=P.box(2.1,.5,.04,.03,mat('#b7c0cf','plain',{roughness:.3}));q.rotation.set(-PI/2,0,r);q.position.y=.03+(r>0?.03:0);tape.add(q)}
const things=[O1,O2,cup,drops,cab,grit,dish,...BL,slab,br,bits,hole,HW,...BUD,...nails,sp,EYE,tape];scene.add(...things)
const eyeE=HD.eyes

/* words and boards depend on the shape of the screen */
let D={},dyn=[],grid=null
function build(){dyn.forEach(o=>scene.remove(o));dyn=[];const add=o=>{o.visible=false;scene.add(o);dyn.push(o);return o},w=(rows,c,o)=>rows.map(r=>add(P.word(r,c,o)))
  D.bm=w(['B','M'],C.cream,{side:'#120a24',depth:.4});D.stay=w(tall?['ST','AY.']:['STAY.'],'#ffb765',{kind:'biscuit',side:'#c06a1c',depth:.26,round:.06,rough:.7})
  D.jump=[w(['JUMP'],C.yellow,{side:'#c2002f'})[0],w(['AGAIN'],C.cream,{side:'#1226b8'})[0],w(['OW!'],C.cream,{side:'#c2002f'})[0]]
  D.sorry=w(tall?['SOR','RY.']:['SORRY.'],C.cobalt,{side:'#0a1259'});D.not=w(['NOT'],C.red,{side:'#7d0410',depth:.42})
  D.turn=w(['TURN','IT','DOWN!'],C.cream,{side:'#ff2f1f'})
  D.st=(tall?['STU','RDY.']:['STURDY.']).map(r=>P.word(r,C.cream,{side:'#8f1030'}));D.post=add(new T.Group);D.pin=new T.Group;const pb=P.box(W+1.8,11.6,.3,.12,mat(C.coral,'card',{side:C.cream,roughness:.7}));D.pin.add(pb,...D.st);D.post.add(D.pin)
  D.cute=w(['CUTE.'],'#000',{kind:'neon',side:'#000',depth:.4});D.cute[0].L.forEach(l=>{l.m.emissive=new T.Color('#ff1d1d');l.m.emissiveIntensity=1})
  D.sign=add(new T.Group);{const sw=tall?4.3:9,sh=tall?3.5:5.7,b=P.box(sw,sh,.24,.1,mat('#d9a064','card',{side:'#8a5a2a',roughness:.8}));D.sign.add(b);const rs=['SONG','NAME?'].map(r=>P.word(r,C.ink,{kind:'solid',side:C.ink,depth:.1,round:.04}));const k=Math.min(sw*.9/rs[1].w,sh*.44);rs.forEach((r,i)=>{r.at(0,i?-k*1.1:k*.08,.1,k);D.sign.add(r)});D.sign.rs=rs;D.sign.k=k}
  if(PL)scene.remove(PL);const pw=tall?W*.93:W*.93,ph=tall?8.7:8.5;PL=P.plate(pw,ph,plM);PL.w=pw;PL.h=ph;PL.add(grit);scene.add(PL);dyn.push(PL);PL.visible=false;sandInit()
  const cl=tall?7:23,c=W/(tall?12.4:25),nx=tall?19:37,ny=tall?35:21;if(grid){scene.remove(grid);grid.d.dispose()}grid=add(new T.Group);const d=P.drivers(nx*ny,[C.ink,C.violet,C.cobalt,C.aqua,C.ink],[C.red,C.red,C.yellow,C.red,C.ink],small?18:24);if(small)d.castShadow=false;grid.d=d;grid.c=c;grid.nx=nx;grid.ny=ny;const M4=new T.Matrix4;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)d.setMatrixAt(j*nx+i,M4.makeScale(c*.485,c*.485,c*.485).setPosition((i-(nx-1)/2)*c,((ny-1)/2-j)*c,0));const back=M(new T.PlaneGeometry(nx*c+30,ny*c+30),mat('#2f1fd0','plain'));back.castShadow=false;back.position.z=-.33*c;grid.add(back,d);grid.txt=tall?[['LO','UD'],['ER'],['11']]:[['LOUD'],['ER'],['11']]}
const fit=(ws,wd,mx)=>Math.min(mx,...ws.map(q=>wd/q.w))
const FNT={L:'1000010000100001000010000100001111 11'.replace(' ',''),O:'01110100011000110001100011000101110',U:'10001100011000110001100011000101110',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',R:'11110100011000111110101001001010001','1':'01100111000110001100011000110011110'};FNT.L='10000100001000010000100001000011111'
const lit=(rows,x,y)=>{/* x,y in cells from the middle */const n=rows.length,H=n*7+(n-1)*1.0;const yy=y+(H-1)/2,r=Math.floor(yy/8);if(r<0||r>=n)return 0;const ry=yy-r*8;if(ry>6.01||ry<-.01)return 0;const s=rows[r],L=s.length*6-1,xx=x+(L-1)/2,i=Math.floor((xx+.01)/6);if(xx<-.01||i<0||i>=s.length)return 0;const rx=Math.round(xx-i*6);return rx<5?+FNT[s[i]][Math.round(ry)*5+rx]:0}

/* ---------- shared state ---------- */
let tm=0,dt=.016,mouse={x:0,y:0,sx:0,sy:0,on:false},shake=0,shv=0,s=0,sT=0,trip=0,lamp=1
const PER=.6;let ph=0,E=0,th=0,vol=1,V1=.1,bn=0
const SP={},spr=(k,t,K=190,c=11)=>{const o=SP[k]??={x:t,v:0},n=dt>.02?2:1,d=dt/n;for(let i=0;i<n;i++){o.v+=((t-o.x)*K-o.v*c)*d;o.x+=o.v*d}return o.x}
const cs={},view=o=>Object.assign(cs,{x:0,y:0,z:0,az:0,el:0,vh:10,roll:0,mx:1},o),jig=(i,a)=>Math.sin(tm*37+i*2.4)*a
const kick=(a,k)=>{shv-=a*7;k&&snd.play(k)}
/* how loud the page is, by where you are */
const VOL=[[0,1],[.2,2],[.6,4],[1,3],[1.5,5],[2,4],[2.8,6],[3,7],[4,7],[4.6,8],[5,8],[6,9],[7,10],[7.5,11],[7.999,11],[8,0],[8.499,0],[8.5,8],[8.98,8],[9,1],[9.52,1],[9.7,5],[10,6]]
const loud=v=>{let i=0;while(i<VOL.length-2&&v>=VOL[i+1][0])i++;const a=VOL[i],b=VOL[i+1];return lerp(a[1],b[1],seg(v,a[0],b[0]))}
/* one beat, seen: push out fast, ring back. hop: feet off the floor for the first part of it */
const pulse=(o=0)=>{const p=(ph+o+1)%1;return Math.exp(-p*5.5)*Math.cos(p*15)},hop=(o=0,l=.62)=>{const p=(ph-o+1)%1;return p<l?arc(p/l):0}

/* ---------- 0. BOOM. Two of the letters are the speaker ---------- */
function boom(t){
  const a=lerp(.12,.8,sst(0,.5,t))*(1+th*.6),z=sst(.64,1,t),[B,Mm]=D.bm,wB=B.w,wM=Mm.w;let r,k,p1,p2,b1,b2;wall.position.z=-.4
  if(tall){r=W*.29;k=r*2.02;const y=2.05,x=W*.235;b1=[-x-.02,y-k/2];p1=[x,y];p2=[-x,-y];b2=[x+.05,-y-k/2];const kk=Math.min(k,W*.47/wM);D.k=[k*.98,kk*1.02]}else{const WW=W*lerp(1.09,1.2,sst(.05,.6,t)),q=WW/(wB*2.02+4+wM*2.02);r=q;k=2.02*r;let x=-WW/2;b1=[x+wB*k/2,-k/2];x+=wB*k;p1=[x+r,0];p2=[x+3*r,0];b2=[x+4*r+wM*k/2,-k/2];D.k=[k*.97,k*.97]}
  const wild=sst(.35,.75,t),pu=(i)=>pulse(i*.02)*a*1.3+wild*(.28+.5*Math.max(0,pulse()))
  const v1=pu(0)*(1-z)+z*0,v2=pu(1)*(1+z*1.6)+z*.9;[[O1,p1,v1],[O2,p2,v2]].forEach(([o,p,v])=>{o.visible=true;o.position.set(p[0],p[1],0);o.scale.setScalar(r*.985);o.push(v)})
  ;[[B,b1,0],[Mm,b2,1]].forEach(([q,p,i])=>{q.at(p[0],p[1],-.1,D.k[i]);const l=q.L[0],j=hop(.02+i*.06)*a*.55;l.u.x=Math.max(0,pulse())*a*.16;l.u.z=pulse(.1)*a*.07;l.p.position.y=j-.02;l.p.rotation.z=(i?-1:1)*Math.sin(bn*2.1+i)*j*.35;const pp=out(sst(.45,1,t));l.p.position.x=(i?1:-1)*pp*.6;l.p.rotation.z+=(i?-1:1)*pp*.4;l.p.position.z=j*.4})
  /* the second one keeps coming until it is all there is */
  const e=z*z*(3-2*z);U.r.value.set(p1[0]/10,p1[1]/10,p2[0]/10,(1-sst(.7,.9,t))*lerp(.35,1,sst(0,.4,t)));U.ph.value=bn+1-Math.exp(-ph*4);view({roll:Math.sin(tm*PI/PER)*a*1.4*(1-z),x:lerp(0,p2[0],Math.min(1,z*1.8)),y:lerp(0,p2[1],Math.min(1,z*1.8)),vh:lerp(10,.36*r,e),z:e*r*(v2-.08),az:lerp(-9,0,z)*(tall?.5:1),el:lerp(5,0,z),mx:1-z})}

/* ---------- 1. STAY. The chai does not ---------- */
function stay(t){
  const ex=W/2-(tall?.75:2.7),ty=tall?-2.05:-2.55,S=tall?1.5:2.35,go=seg(t,.12,.52),a=lerp(.35,1,sst(.05,.5,t))*(1+th),tip=seg(t,.5,.6),fa=seg(t,.58,.8),R=.6*S
  view({el:7,az:lerp(5,-4,t),vh:10,y:lerp(0,-.4,fa)})
  cab.visible=true;cab.position.set(ex,ty,0);const cr=tall?2.9:4.4;cab.d.scale.setScalar(cr);cab.d.position.set(-(tall?W*.42:W*.5),-cr-(tall?.8:.4),3.0);cab.d.push(pulse()*.24*a);cab.position.y+=pulse()*.04*a
  const x0=tall?-W/2+1.5:-W/2+2.6,u=ease(go),st=hop(.02),steps=9,x=lerp(x0,ex-.1,u),mv=go>0&&go<1
  cup.visible=true;cup.su.k.value=.25+a*.7;cup.su.t.value=tm*1.4;cup.scale.setScalar(S);cup.fill(1-seg(fa,.12,.5));const rk=Math.sin(tm*PI/PER)*.09*a*(tip>0?0:1)
  let px=x,py=ty+.2+st*.55*a*(1-tip),rz=rk;if(tip>0){const q=ease(tip);rz=lerp(rk,-.42,q)+Math.sin(tm*9)*.05*(1-fa);px=x+.25*q}if(fa>0){rz=-.42-fa*3.9;px=x+.25+out(fa)*(tall?.5:1.9);py=ty+.2+arc(clamp(fa*1.35))*1.0-fa*fa*11}
  cup.position.set(px+Math.sin(-rz)*0,py,tall?1.6:1.5);cup.rotation.set(0,tm*.0,rz)
  // the word, in biscuit, watching it leave
  const ws=D.stay,k=fit(ws,(ex+W/2)*(tall?.98:.86),tall?2.35:5.2),cx=(ex-W/2)/2+(tall?0:.1);ws.forEach((q,j)=>{q.at(cx,ty+.19+(ws.length-1-j)*k*.98,-.9,k);q.L.forEach((l,i)=>{const n=i+j*2,b=hop(.04+n*.035)*a*.13,lk=sst(.5+n*.012,.62+n*.012,t);l.p.position.y=b;l.p.rotation.z=Math.sin(bn*1.7+n*2)*b*.5-lk*.0;l.u.y=lk*.22*(1-sst(.8,.95,t)*.0);l.u.w=lk*.12;l.p.scale.y=1-Math.max(0,pulse(.35-n*.035))*.05*a})})
  // out it comes
  if(fa>.08){const q=(fa-.08)*1.25;for(let i=0;i<(small?110:200);i++){const e=hs(i)*.45,v=q-e*.55;if(v<=0)continue;const X=x+.7*S*.5+hs(i+9)*.7+v*(1.2+(tall?1.6:4.4)*hs(i+3)),Y=ty+S*2.1+v*(3.2+5*hs(i+5))-v*v*19;drops.put(X,Y,1.4+(hs(i+6)-.4)*2.4,(tall?.1:.17)*(.5+1.4*hs(i+8)**2)*(1+Math.sin(tm*8+i)*.08))}}
  FU.v.value=lerp(-.12,1.3,ease(seg(t,.76,.97)));wall.position.z=-3.2}

/* ---------- 2. Sand that hears ---------- */
const MODE=[[1,3],[2,3],[2,5],[3,4],[1,6],[3,7],[5,6]],tune={x:0,t:0};let sx,sy,sz,svz,tgt=null
function sandInit(){sx=new Float32Array(SN);sy=new Float32Array(SN);sz=new Float32Array(SN);svz=new Float32Array(SN);for(let i=0;i<SN;i++){sx[i]=(hs(i)-.5)*PL.w*.97;sy[i]=(hs(i+.37)-.5)*PL.h*.97}
  const rows=tall?['HM','MM']:['HMMM'],k=tall?PL.w*.93/textW('HM'):PL.w*.93/textW('HMMM'),pts=[];rows.forEach((r,j)=>{let a=-textW(r)*k/2;const y0=tall?(j?-k*1.06:k*.06):-k/2;for(const c of r){const n=Math.round((SN*.97)/(tall?4:4)*(c=='M'?1.08:.76));let got=0,q=0;while(got<n&&q<n*4){const u=hs(q*1.13+j*3.1+a)*wid(c),v=hs(q*2.71+.7+a);q++;if(glyD(c,u,v)>.012){pts.push(a+u*k,y0+v*k);got++}}a+=(wid(c)+GAP)*k}});tgt=pts;px()}
const px=()=>grit.px((tall?.05:.062)*(gl.domElement.height||800)/(2*TF)*(small?1.25:1))
function sands(t){
  const out0=seg(t,.93,1),inn=out((seg(t,-.02,.08)));view({el:lerp(-16,-24,t),az:lerp(-9,9,t),vh:tall?10.4:9.7,y:0});PL.visible=true;PL.position.set(0,(1-inn)*11,0);PL.rotation.set(-.1,0,(1-inn)*.2);wall.position.z=-2.4
  const wd=sst(.7,.76,t),fl=ease(out0);PL.rotation.x-=fl*2.4;PL.position.y+=fl*3-fl*fl*14
  const f=seg(t,.06,.68)*(MODE.length-1),i0=Math.min(MODE.length-2,Math.floor(f)),q=sst(.3,.7,f-i0);tune.x+=(tune.t-tune.x)*(1-Math.exp(-dt*9));const n=lerp(MODE[i0][0],MODE[i0+1][0],q)+tune.x*.7,m=lerp(MODE[i0][1],MODE[i0+1][1],q)+tune.x*1.3
  const Lx=tall?PL.w*1.0:PL.h,L=PI/Lx,ox=tall?PL.w/2:PL.w/2,oy=PL.h/2,A=(.5+.5*V1)*(1+th),bt=Math.max(0,pulse()),kick0=ph<dt/PER*1.5,p=grit.p,w2=PL.w/2-.12,h2=PL.h/2-.12,sp=20*dt,N=tgt.length/2,cn=Math.cos,sn=Math.sin,na=n*L,ma=m*L
  for(let i=0;i<SN;i++){let x=sx[i],y=sy[i],a=.0
    if(wd>0&&i<N){const r=1-Math.exp(-dt*(3+5*hs1[i&1023]));x+=(tgt[i*2]-x)*r;y+=(tgt[i*2+1]-y)*r;a=.25}
    else{const X=x+ox,Y=y+oy,c1=cn(na*X),c2=cn(ma*X),d1=cn(ma*Y),d2=cn(na*Y),v=c1*d1-c2*d2,gx=-na*sn(na*X)*d1+ma*sn(ma*X)*d2,gy=-ma*sn(ma*Y)*c1+na*sn(na*Y)*c2,g=1/(1+.3*(gx*gx+gy*gy));a=Math.min(1,Math.abs(v));x-=v*gx*g*sp*.42;y-=v*gy*g*sp*.42;rs=(rs*16807)%2147483647;const r1=rs/2147483647-.5;rs=(rs*16807)%2147483647;const r2=rs/2147483647-.5,j=(1.5+a*3.6)*dt*1.9;x+=r1*j;y+=r2*j}
    if(x>w2)x=w2;else if(x<-w2)x=-w2;if(y>h2)y=h2;else if(y<-h2)y=-h2;sx[i]=x;sy[i]=y
    if(kick0&&sz[i]<.02)svz[i]=(1.2+hs1[i&1023]*2.6)*A*(.35+a);svz[i]-=15*dt;let z=sz[i]+svz[i]*dt;if(z<0){z=0;svz[i]=0}sz[i]=z;p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z+.03+fl*(1.5+hs1[i&1023]*5)}
  grit.geo.attributes.position.needsUpdate=true;return bt}
let rs=48271;const hs1=Float32Array.from({length:1024},(_,i)=>hs(i*3.3))

/* ---------- 3. The rude one ---------- */
const jump={at:-9,n:-1,hold:0,down:false,next:0,big:0};BW.onHit=()=>{snd.play('splat');showHits()}
function doJump(f=1){BW.boom(f);if(tm-jump.at>.75){jump.at=tm;jump.n++}th=Math.min(1.4,th+.6);kick(1.3*f,'slam')}
const showHits=()=>{$('#hits').textContent=BW.hits?`${BW.hits} ${BW.hits>1?'sweets':'sweet'} on your screen.`:''}
function jumps(t){
  const inn=out(seg(t,-.03,.1)),of=seg(t,.93,1),vh=tall?13.5:12.4;view({el:52,az:mouse.sx*3,vh,y:tall?.6:.5,mx:.6});const sc=tall?.66:1.3;dish.visible=true;const R=JR*sc;dish.scale.setScalar(R);const dy=-(1-inn)*12-of*of*14;dish.position.set(0,dy,0);floor.visible=true;floor.position.y=-.12*R+dy
  // held down it gets worse
  if(jump.down){jump.hold+=dt;if(tm>jump.next){jump.next=tm+Math.max(.17,.42-jump.hold*.09);doJump(.55+Math.min(.75,jump.hold*.25))}}else jump.hold=0
  if(!jump.down&&tm-jump.at>PER*3.99&&ph<.05&&t>.06&&t<.9)doJump(.8)
  BW.push=jump.down?0:Math.max(0,pulse())*.35;BW.tx=mouse.sx*3.5;const F=NV.set(0,0,-1).applyQuaternion(cam.quaternion),K=1/sc,cp={x:cam.position.x*K,y:(cam.position.y-dy)*K,z:cam.position.z*K};BW.step(dt,cp,F,K*(tall?18.5:7));dish.push(BW.p/JR)
  BL.forEach(b=>b.begin());for(const b of BW.B){const g=BL[b.k];if(g.count>=60)continue;EU.set(b.rx,b.ry,0);let S=b.r*sc,q=Q.setFromEuler(EU);if(b.stuck>0){S*=1.25;VV.set(S,S*1.08,S*.34);q=Q.copy(cam.quaternion)}else VV.setScalar(S);g.setMatrixAt(g.count++,M4.compose(V.set(b.x*sc,b.y*sc+dy+of*of*(26+20*hs(b.i)),b.z*sc),q,VV))}BL.forEach(b=>b.end())
  // the word is in there with everybody else
  const o=D.jump[((jump.n%3)+3)%3],a=(tm-jump.at)/1.35;if(a<1&&jump.n>=0){const k=(vh*asp*(tall?.88:.72))/o.w*.62,Dc=vh/2/TF;o.at(0,0,0,k);o.quaternion.copy(cam.quaternion);const e=a<.3?out(a/.3):a<.62?1:1-((a-.62)/.38)**2;V.copy(cam.position).addScaledVector(F,Dc*.62);VV.set(0,.2+dy,0);o.position.lerpVectors(VV,V,e);V.set(0,1,0).applyQuaternion(cam.quaternion);o.position.addScaledVector(V,-k*.5*e+.0);o.L.forEach((l,i)=>{const z=1-e,w0=hs(i+3)-.5;l.p.rotation.set(z*w0*7,z*(hs(i+8)-.5)*7,z*w0*6+Math.sin(tm*7+i*1.8)*.07);l.p.position.y=Math.sin(tm*8+i*1.4)*.05*e;l.p.scale.setScalar(lerp(.35,1,e));l.p.position.z=-z*.4;l.u.x=.05*e})}}
const NV=new T.Vector3,V=new T.Vector3,VV=new T.Vector3,EU=new T.Euler,Q=new T.Quaternion,M4=new T.Matrix4

/* ---------- 4. The neighbour ---------- */
const POKE=[[.16,1,1.9],[.255,3,2.1],[.35,0,2.4],[.45,2,0]]
function broken(x,y,a,n=16){if(a<=0||a>=1)return;for(let i=0;i<n;i++){const b=hs(i+x)*6.28,v=1.5+3.5*hs(i+4);bits.bit(x+Math.cos(b)*v*a*1.1,y+(3.5+5*hs(i+2))*a-11*a*a,.8+Math.sin(b)*v*a,(tall?.1:.17)*(.6+hs(i+7)),i+a*9)}}
function sorry(t){
  const fl=tall?-2.9:-3.45,ws=D.sorry,nt=D.not[0],kS=fit(ws,W*(tall?.95:.9),tall?1.62:3.1),kN=tall?W*.93/nt.w:Math.min(3.9,W*.7/nt.w),sl=seg(t,.62,.695),on=t>=.68,rise=ease(seg(t,.52,.66));view({y:lerp(tall?-1.1:-1.35,0,rise),vh:lerp(tall?10.4:10.6,10,rise),el:lerp(3,5,rise),az:lerp(-3,3,t)});slab.visible=true;slab.position.set(0,fl,-3);wall.position.z=-4.2
  const L=[];ws.forEach((q,j)=>{const y=fl+(ws.length-1-j)*kS*1.0,land=1-bounce(seg(t,-.02+j*.02,.08+j*.02));q.at(0,y+land*9,0,kS);q.L.forEach(l=>L.push({l,x:l.x*kS,row:ws.length-1-j,n:L.length}))})
  const base=L.filter(q=>!q.row||!tall),X=i=>{const q=base[Math.min(i,base.length-1)];return tall?[q.x,base[0].x,base[1].x,base[0].x][i]:q.x}
  let bx=X(0),by=-3;POKE.forEach(([a,i,H],n)=>{const x=X(i);if(n<3){const u=seg(t,a-.03,a+.06);if(u>0&&u<1){bx=x;by=lerp(-2.4,H*(tall?.55:1),u<.33?out(u/.33):1-ease((u-.33)/.67))}broken(x,fl,seg(t,a-.01,a+.1))}else if(t>a-.03&&t<.74){bx=x;by=lerp(-2.4,tall?3.1:3.3,back(seg(t,a-.03,a+.04)))+Math.sin(tm*5)*.06;broken(x,fl,seg(t,a-.01,a+.12),26)}
    // everybody near it leaves the ground
    for(const q of L){const u=seg(t,a-.012+Math.abs(q.x-x)*.002,a+.085),g=Math.exp(-(((q.x-x)/(tall?1.3:3.1))**2));if(u>0&&u<1){q.l.p.position.y+=arc(u)*(n==3?.45:.95)*g;q.l.p.rotation.z+=Math.sin(u*PI*2)*(q.x>x?-1:1)*(.15+g*.5)*(1-u*.4);if(Math.abs(q.x-x)<.1&&n<3)q.l.p.rotation.z+=ease(u)*2*PI*(n%2?1:-1)}}})
  // one of them ends up on the stick
  if(t>.45&&t<.7){const q=tall?L.find(z=>z.row==0):L[2],u=seg(t,.44,.49)*(1-seg(t,.625,.685)),kY=(by+fl+.1-fl)/kS;q.l.p.position.y=Math.max(q.l.p.position.y,u*kY);q.l.p.rotation.set(0,u*tm*3.2,Math.sin(tm*5)*.12*u);q.l.p.position.z=.0}
  const snap=seg(t,.685,.84);if(t<.74||snap<1){br.visible=t>.125&&snap<1;const[a,b]=br.half;br.position.set(bx,fl+by,0);br.scale.setScalar(tall?.62:1);a.position.set(0,0,0);a.rotation.set(0,0,0);b.position.set(0,-br.L/2,0);b.rotation.set(0,0,0);if(t>.68){br.position.y=fl+1;a.position.set(snap*(tall?4:9),2.5+arc(clamp(snap*1.2))*3-snap*snap*9,1.6+snap*3);a.rotation.z=-snap*9;b.position.y=-1.2-snap*snap*22}}
  POKE.forEach(([a,i],n)=>{});if(t>.15){hole.visible=true;hole.position.set(X(t>.45?2:t>.35?0:t>.255?3:1),fl+.012,0);hole.scale.setScalar(tall?.55:1)}
  if(sl>0){nt.at(0,fl+kS*(tall?1.98:1.0)+(1-sl*sl)*11,.12,kN);const j=spr('nt',on?0:.0,200,8);nt.L.forEach((l,i)=>{const z=on?SQ*.5:0;l.p.scale.set(1+z*.25,1-z*.45,1);l.p.position.y=on?hop(.03+i*.05)*.08*V1:0;l.p.rotation.z=on?Math.sin(bn*2+i)*.04*V1:(1-sl)*(i-1)*.15})}
  const z=spr('sq4',on?.0:0,300,9);if(on&&!sorry.on)SP.sq4.v=9;sorry.on=on;SQ=clamp(z,-.3,.5);for(const q of L){q.l.p.scale.x*=1+SQ*.35;q.l.p.scale.y*=1-SQ;q.l.u.x=on?Math.max(0,pulse())*.035:0}
  trip=0}
let SQ=0

/* ---------- 5. In one ear ---------- */
const TR=[[-.12,.4],[.2,.58],[.3,.82]]
function ears(t){
  const S=tall?.63:.98,inn=back(seg(t,-.02,.1)),nod=pulse(.02)*.12,R=3.62*S;const pan=lerp(-1,1,ease(seg(t,.3,.62)))*(1-ease(seg(t,.8,.88)));view({vh:lerp(10.6,tall?10:10.2,seg(t,.8,.88)),x:tall?0:pan*4.1,y:tall?-pan*2.2:-.1,mx:1.6});wall.position.z=-3;HW.visible=true;HW.scale.setScalar(S);HW.position.set(tall?.1:0,tall?0:-.35-(1-inn)*9-nod*1.2,0);HW.rotation.set(0,0,tall?-PI/2:0);HD.rotation.set(nod*.9,mouse.sx*.12,Math.sin(tm*PI/PER)*.05);HD.position.set(0,nod*1.1,0)
  let sum=0,num=0,first=0,near=0;D.turn.forEach((o,j)=>{const k=tall?1.45:j==1?2.5:2.15,[a,b]=TR[j],u=(t-a)/(b-a);if(u<=0||u>=1)return;o.at(0,0,0,k);const n=o.L.length,len=tall?n*k*1.02:o.w*k,Dd=tall?7.6:W/2+4.4,q0=lerp(-Dd,Dd+len,u);o.L.forEach((l,i)=>{const q=tall?q0-(n-1-i)*k*1.02-k*.5:q0-(o.w/2-l.x)*k,r=Math.abs(q)
      const z=sst(R-.1,R+(tall?1.5:2.3),r);if(r<R+.05){l.p.visible=false;const wq=1-r/R;sum+=q*(.3+wq);num+=.3+wq;return}
      const e=Math.max(.1,z),wig=Math.sin(tm*6+i)*.04;l.p.scale.set(e*(tall?1:1+.3*(1-z)),e*(tall?1+.4*(1-z):1),e);const cy=tall?0:HW.position.y+.15*S,lx=tall?.0:q/k,ly=tall?(-q)/k-.5*e:lerp(cy/k-.5*e,cy/k-.5*e,z)+hop(i*.07)*.1*z;l.p.position.set(lx,ly,(.62*S+ .35)/k);l.p.rotation.z=(q>0?(1-z)*(hs(i+j)-.5)*2+Math.max(0,q-R)*.05*(hs(i)-.4):wig)})})
  const at=num?sum/num/S:0,bl=spr('bl',num?1:0,160,13);if(num)ears.x=at;HD.lump.set(ears.x||0,.85,.75*clamp(bl,0,1.3),0)
  const wide=clamp(bl*1.1),lx=x=>.75*clamp(bl,0,1.3)*Math.exp(-(((x-(ears.x||0))/1.15)**2)),pg=seg(t,.82,.9),pb=pg*pg*(3-2*pg),calm=seg(t,.89,.94);
  BUD.forEach((b,i)=>{const s=i?1:-1;b.visible=pg>0;const k=1.18*S,d=lerp(tall?9:13,4.3*S+1.72*k,pb)-(pg>=1?Math.max(0,pulse(.03))*.12:0);b.scale.set(k,k,k);if(tall){b.position.set(HW.position.x,-s*d,1.35*S);b.rotation.set(0,0,s*PI/2);b.scale.y=-s*k}else{b.position.set(s*d,HW.position.y+.15*S+nod,1.1*S);b.rotation.set(0,s>0?PI:0,(1-pb)*s*-.8)}});if(calm>0&&!ears.c)kick(1,'pop');ears.c=calm>0;HD.nose.position.z=2.85+lx(0);HD.mouth.position.z=2.68+Math.max(lx(0),lx(-.9)*.8,lx(.9)*.8);HD.brow.forEach(b=>b.position.z=2.55+lx(b.s*1.2));eyeE.forEach(e=>e.position.z=2.2+lx(e.s*1.2)*.9);eyeE.forEach(e=>{const nearE=Math.exp(-(((e.position.x-(ears.x||0))/1)**2))*wide,o=spr('ey'+e.s,lerp(.12,.62,wide)+nearE*.6,200,12);e.open(clamp(o,0,1.15)*(1-calm));e.look.rotation.set(-.05,clamp((ears.x||0)*.28,-.7,.7)*wide,0);e.scale.setScalar(1+nearE*.28)})
  HD.brow.forEach(b=>{b.position.y=2.0+.32*wide+.1*Math.max(0,pulse());b.rotation.z=b.s*(-.12+.1*wide)});HD.mouth.scale.set(1+.12*wide+.15*calm,1-.25*wide+.12*Math.max(0,pulse())+.1*calm,1);HD.mouth.position.x=clamp((ears.x||0)*.18,-.4,.4)*wide;HD.hair.forEach((q,i)=>{q.rotation.z=q.b*.5+pulse(.12+i*.03)*.35;q.scale.y=1+pulse(.1)*.12});HD.ears.forEach(e=>{const g=Math.exp(-(((e.s*3.4-(ears.x||0))/1.1)**2))*wide;e.scale.setScalar(1+g*.35);e.rotation.z=pulse(.08)*.1*e.s})}

/* ---------- 6. Nailed down ---------- */
const POP=[.24,.36,.46,.74]
function sturdy(t){
  const nx=W/2-(tall?.62:1.35),ny=tall?3.2:2.95,at=[[-nx,-ny],[nx,-ny],[nx,ny],[-nx,ny]],sh=V1*(1+sst(.1,.45,t)*1.2),f=seg(t,.75,.99),hang=-(PI/2-Math.atan2(ny,nx))
  const zo=ease(seg(t,.47,.62))*(1-ease(seg(t,.84,1)));view({mx:1.2,vh:lerp(10,tall?16.5:19,zo),x:(tall?-.9:-3.2)*zo,y:(tall?-1.6:-4.4)*zo,az:lerp(-3,3,t)});if(t>.42){wallOf(0,1);}wall.position.z=-.4;if(t>.42)wall.position.z=-9
  const loose=(t>POP[0]?.6:0)+(t>POP[1]?.9:0),tg=t>POP[2]?hang:(t>POP[1]?.035:t>POP[0]?-.025:0),a=spr('po',tg,t>POP[2]?46:240,t>POP[2]?3.1:9)+pulse()*.012*sh*(1+loose);trip=t>POP[2]&&f<1?a:0
  D.post.visible=f<1;const fz=t>.42?2.6:.2;D.post.position.set(-nx+jig(1,.02*sh),ny+jig(4,.02*sh)-f*f*19,fz);D.post.rotation.z=a-f*.9;D.post.rotation.x=t<POP[2]&&loose?Math.max(0,pulse())*.05*loose:0;D.pin.position.set(nx,-ny,0)
  const ws=D.st,k=fit(ws,W*(tall?.93:.88),4.2);ws.forEach((q,j)=>{q.at(0,tall?(j?-k*1.04:k*.04):-k/2,.2,k);q.L.forEach((l,i)=>{const n=i+j*3,b=hop(.03+n*.03)*.07*sh,g=t>POP[2]?1:0,up=spr('st'+n,g?-hang*(.75+.3*hs(n)):0,40+20*hs(n+2),2.6),dr=seg(t,.52+.05*hs(n*2+1),.72+.05*hs(n*2+1))*(hs(n+5)>.45?1:0);l.p.position.y=b;l.p.rotation.z=up+Math.sin(bn*2+n)*b;l.u.x=Math.max(0,pulse())*.04;
      if(dr>0){const d=dr*dr*16/k,c=Math.cos(a),s0=Math.sin(a);l.p.position.x-=d*s0;l.p.position.y-=d*c;l.p.position.z=dr*1.2;l.p.rotation.z+=dr*3*(hs(n)-.5)}})})
  nails.forEach((q,i)=>{const p=seg(t,POP[i],POP[i]+.14),pre=sst(POP[i]-.14,POP[i],t);if(p>=1)return;q.visible=true;const c=Math.cos(a),s0=Math.sin(a),dx=at[i][0]+nx,dy=at[i][1]-ny,X=-nx+dx*c-dy*s0,Y=ny+dx*s0+dy*c;q.scale.setScalar(tall?.8:1.3);q.position.set((p>0?at[i][0]:X)+jig(i,.05*pre),(p>0?at[i][1]:Y)+jig(i+5,.05*pre)+(p>0?arc(clamp(p*1.3))*1.6-p*p*8:0),fz+.2+pre*1.1+p*11);q.rotation.set(jig(i+2,.12*pre)+p*7,jig(i+8,.12*pre)+p*5,0)})}

/* ---------- 7. Every speaker at once ---------- */
function wallOf(t,Z){const g=grid,d=g.d,c=g.c,cx=(g.nx-1)/2,cy=(g.ny-1)/2,A=d.a.array,e1=seg(t,.34,.44),e2=seg(t,.58,.68),s0=seg(t,.1,.2);g.visible=true;d.castShadow=Z<.5&&!small;const k=lerp(1,(tall?4.6:8.6)/c,Z);g.scale.setScalar(k);g.position.set(0,0,0)
  for(let j=0;j<g.ny;j++)for(let i=0;i<g.nx;i++){const x=i-cx,y=j-cy,r=Math.hypot(x,y),n=(j*g.nx+i)*2,D0=(e)=>clamp(e*2.2-r*.07),a=lit(g.txt[0],x,y)*D0(s0)*(1-D0(e1)),b=lit(g.txt[1],x,y)*D0(e1)*(1-D0(e2)),q=lit(g.txt[2],x,y)*D0(e2),o=Math.max(a,b,q),u=((ph-r*.055)%1+1)%1,p=Math.exp(-u*5)*Math.cos(u*13);A[n]=p*.3*V1*(1+th)+o*(.62+.25*p)+ (Z>.5&&r<.5?p*.3:0);A[n+1]=o}d.a.needsUpdate=true}
function louder(t){const z=1-ease(seg(t,.02,.2));wallOf(t,z);wall.visible=false;const q=seg(t,.18,1),sw=Math.sin(q*PI*2.1)*(q<.4?.62:1);view({az:tall?sw*17:sw*24,el:lerp(0,Math.cos(q*5)*9,1-z),vh:tall?10.6:10.4,mx:1.6,roll:sw*3*(1-z)+jig(1,.12*V1)});wall.position.z=-30}

/* ---------- 8. Power cut ---------- */
function cut(t){
  const on=t>=.5,dark=!on;lamp=dark?0:1;const S=tall?.78:1.36,mv=ease(seg(t,.58,.68)),j=on?hop(.02)*V1:0;view({el:lerp(4,8,seg(t,.5,.6)),vh:10,mx:dark?.4:1.2,az:0});wall.visible=on;wall.position.z=-3.4;floor.visible=false
  const X=lerp(0,tall?.1:3.5,mv),Y=lerp(tall?-1.6:-1.7,tall?-2.55:-1.0,mv),bs=on?1+.12*Math.exp(-seg(t,.5,.6)*6)*Math.cos(seg(t,.5,.6)*30):1;sp.visible=true;sp.scale.setScalar(S*bs*(tall?1:lerp(1,.98,mv)));sp.position.set(X,Y+j*.4,0);sp.rotation.set(.12,(tall?-.35:-.45)+Math.sin(tm*1.1)*.05*(on?1:0)+(on?(1-out(seg(t,.5,.62)))*-2*PI:0),on?Math.sin(bn*1.9)*j*.09:0);sp.ends.forEach((e,i)=>e.push(on?.1+pulse(i*.03)*.32*(1+th):0));sp.led.visible=t>.13;sp.led.scale.setScalar(t>.13?1+.5*back(seg(t,.13,.17))*(dark?1:.4)+(dark?Math.sin(tm*3)*.12:0):.01);sp.handle.rotation.x=on?pulse(.1)*.12:0
  if(dark&&t<.47){const q=EYE;q.visible=true;const up=ease(seg(t,.2,.26));q.scale.setScalar(tall?.62:1.25);q.position.set(lerp(tall?-.9:-5,tall?0:-1.2,up),lerp(tall?2.4:.9,tall?3.1:3.3,up),2);const lk=sst(.13,.17,t);q.children.forEach(e=>{const bk=Math.max(Math.abs(Math.sin(tm*1.15))**60,1-seg(t,.02,.045));e.scale.y=Math.max(.05,1-bk);e.b.position.set(lerp(Math.sin(tm*.9)*.2,.24,lk),lerp(.05,-.24,lk),.02)})}
  // it finds this adorable
  const o=D.cute[0],a=seg(t,.24,.36);if(a>0&&t<.62){const k=fit([o],W*(tall?.88:.66),4.4),of=seg(t,.5,.62);o.at(0,tall?.3:-2.1,tall?1.6:3.9,k);o.L.forEach((l,i)=>{const q=back(clamp(a*2.6-i*.36));l.m.emissiveIntensity=on?0:1;l.m.color.set(on?C.red:'#000');l.p.scale.setScalar(Math.max(.001,q));l.p.position.y=Math.sin(tm*2+i)*.02+of*(3+3*hs(i));l.p.position.x+=of*(i-2)*.8;l.p.rotation.z=of*(hs(i)-.5)*8;l.p.position.z=of*3})}}

/* ---------- 9. The neighbour, again ---------- */
function song(t){
  const fl=tall?-3.7:-3.3,up=seg(t,.33,.42),B=back(up),pre=seg(t,.24,.33),fc=back(seg(t,.4,.54)),bx=tall?.9:3.7,S=tall?.5:1.18,sc=arc(seg(t,.33,.46));view({y:lerp(-.6,0,seg(t,.3,.5)),el:5,az:lerp(3,-3,t),vh:10});slab.visible=true;slab.position.set(0,fl,-3);wall.position.z=-4.2
  const hd=up>0?hop(.02):hop(0,.4)*.15,inn=bounce(seg(t,0,.1));sp.visible=true;sp.led.visible=true;sp.led.scale.setScalar(1);sp.scale.setScalar(S);sp.position.set(tall?-1.05:-4.6,fl+1.92*S+(1-inn)*9+hd*V1*.8+sc*(tall?1.4:2.4),tall?.6:.5);sp.rotation.set(.1,.5+sc*.6,Math.sin(bn*1.9)*hd*V1*.18+sc*.35);sp.ends.forEach(e=>e.push(pulse()*.3*V1*1.4+sc*.4));sp.handle.rotation.x=sc*-.5
  if(up<=0){tape.visible=true;tape.position.set(bx,fl+.03+Math.max(0,Math.sin(pre*PI*3))*.25*pre,.4);tape.scale.set(tall?.6:1.3,1+pre*6*Math.max(0,Math.sin(pre*PI*3)),tall?.6:1.3)}else{hole.visible=true;hole.position.set(bx,fl+.012,0);hole.scale.setScalar(tall?.7:1.25);broken(bx,fl,seg(t,.33,.5),40)
    const sw=Math.sin(tm*PI/PER)*.045*sst(.55,.65,t),top=tall?4.6:4.7;br.visible=true;br.half.forEach((q,i)=>{q.position.set(0,i?-br.L/2:0,0);q.rotation.set(0,0,0)});br.scale.setScalar(tall?.8:1.25);const y=lerp(-3,top,B)+hop(.0)*.14*sst(.55,.65,t);br.position.set(bx-Math.sin(sw)*2,fl+y,0);br.rotation.z=sw
    const g=D.sign;g.visible=true;const gx=tall?0:3.35,gy=tall?1.55:.95;g.position.set(lerp(bx,gx,clamp(fc)),lerp(fl+y-2,gy+(y-top),clamp(up*1.2)),.75);g.rotation.set(0,(1-fc)*PI*1.5,sw*1.5+.03);g.scale.set(lerp(.25,1,clamp(fc)),lerp(.4,1,clamp(fc)),1);g.rs.forEach((r,j)=>r.L.forEach((l,i)=>{l.p.position.y=hop(.05+i*.05+j*.1)*.07*sst(.6,.7,t);l.p.rotation.z=Math.sin(bn*2+i+j)*.035*sst(.6,.7,t)}))}}

const SC=[boom,stay,sands,jumps,sorry,ears,sturdy,louder,cut,song],LAST=9
const BG=[[0,'red'],[.985,'aqua',.5,.5,1],[1.965,'chai',.5,.5,1],[2.965,'pink'],[3.97,'yellow',.5,.3],[4.975,'green'],[5.975,'cobalt',.5,.5,1],[8,'ink',.5,.5,1],[8.5,'orange',.5,.3],[9,'yellow',.5,.4]]
const HITS=[[1.5,.2,'clink'],[1.58,.3,'fall'],[1.8,.7,'splash'],[2.72,.3,'sand'],[2.95,.8,'fall'],...POKE.slice(0,3).map(p=>[4+p[0],1.1,'thud']),[4.45,1.8,'crack'],[4.684,2.4,'slam'],[4.7,0,'crack'],[5.27,.2,'gulp'],[5.47,.2,'gulp'],[5.62,.2,'gulp'],[5.4,.2,'pop'],[5.57,.2,'pop'],[5.82,.3,'pop'],...POP.map(p=>[6+p,1,'ping']),[6.5,0,'creak'],[6.96,1.6,'slam'],[8,0,'off'],[8.14,0,'bip'],[8.5,2,'slam'],[9.27,.4,'thud'],[9.3,.5,'thud'],[9.335,2,'crack']]
const cur={k:'red'};let wt=0
function colour(s,d){let e=BG[0];for(const b of BG)if(s>=b[0])e=b;const k=e[1];if(wt>0){wt+=d;U.w.value=Math.min(1,wt/.55);if(wt>.6){U.a.value.copy(U.b.value);U.w.value=0;wt=0}}
  if(k!=cur.k){if(wt>0){U.a.value.copy(U.b.value);wt=0;U.w.value=0}cur.k=k;U.b.value.copy(col(k));U.c.value.set(e[2]??.5,e[3]??.5);if(e[4]||first||k=='ink')U.a.value.copy(U.b.value);else wt=.001}}

function aim(){const az=(cs.az+mouse.sx*2.4*cs.mx)*rad,el=(cs.el-mouse.sy*1.7*cs.mx)*rad,Dd=cs.vh/2/TF,jy=shake*cs.vh*.05;cam.position.set(cs.x+Math.sin(az)*Math.cos(el)*Dd,cs.y+Math.sin(el)*Dd-jy,cs.z+Math.cos(az)*Math.cos(el)*Dd);cam.up.set(0,1,0);cam.lookAt(cs.x,cs.y-jy,cs.z);cam.rotateZ(cs.roll*rad);cam.aspect=asp;cam.near=Math.min(.4,Dd*.3);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const k=Math.max(.8,cs.vh/10),X=Math.max(6,W/2+3)*k,Y=8.5*k,c=sun.shadow.camera;sun.target.position.set(cs.vh<8?0:cs.x,cs.vh<8?0:cs.y,0);sun.position.set(sun.target.position.x+7*k,sun.target.position.y+9*k,15*k);if(Math.abs(c.right-X)>.02*k){Object.assign(c,{left:-X,right:X,top:Y,bottom:-Y,near:1*k,far:60*k});c.updateProjectionMatrix();sun.shadow.normalBias=.022*k}
  sun.intensity=2.5*lamp;scene.environmentIntensity=.8*lamp}

/* page plumbing */
const secs=$$('main section'),tops=[],lens=[],timed=$$('[data-a]').map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,o:-1}));secs.forEach(q=>q.style.setProperty('--h',q.dataset.h))
let last=0,dirty=90,lastIn=performance.now(),extra=0,first=true
function read(){const y=scrollY;let i=0;while(i<LAST&&y>=tops[i+1])i++;sT=i+clamp((y-tops[i])/lens[i],0,.99999);extra=Math.max(0,y-tops[LAST]-lens[LAST]);gl.domElement.style.transform=extra?`translateY(${-extra}px)`:'';lastIn=performance.now();dirty=60}
function size(){w=innerWidth;h=gl.domElement.clientHeight||innerHeight;asp=w/h;const oW=W;W=10*asp;const was=tall;tall=asp<.85;gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(gl.domElement.width,gl.domElement.height);U.asp.value=asp;secs.forEach((q,i)=>{tops[i]=q.offsetTop;lens[i]=q.offsetHeight});lens[LAST]-=innerHeight
  if(was!==tall||Math.abs(oW-W)>.02)build();else px();read()}
const at=v=>{const i=Math.min(LAST,Math.floor(v));return tops[i]+lens[i]*(v-i)},goto=v=>scrollTo(0,at(v));window.__go=goto;window.__st=()=>({s,sT,dpr,vol:Math.round(vol),hits:BW.hits,jumps:jump.n,tune:+tune.x.toFixed(2),calls:gl.info.render.calls})
$$('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goto(+a.dataset.go);if(e.detail)a.blur()}))
const num=$('#num'),bars=$('#bars');for(let i=0;i<11;i++)bars.append(document.createElement('s'));const bar=[...bars.children]

/* hands */
const snB=$('#snd'),setSnd=v=>{snd.set(v);const on=snd.live();snB.textContent=on?'Sound on':'Sound off';snB.setAttribute('aria-pressed',on)};snB.onclick=()=>setSnd(!snd.live())
const nd=e=>[e.clientX/w*2-1,1-e.clientY/h*2],inJump=()=>s>3.03&&s<3.96,inSand=()=>s>2.04&&s<2.72
let grab=null
addEventListener('pointerdown',e=>{if(e.target.closest?.('a,button,footer'))return;lastIn=performance.now();dirty=200;[mouse.x,mouse.y]=nd(e);if(inJump()){jump.down=true;jump.hold=0;jump.next=tm+.42;doJump(1);document.body.style.userSelect='none'}else if(inSand()){grab={x:e.clientX,t:tune.t,id:e.pointerId};document.body.style.userSelect='none'}else thump()},{passive:true})
const thump=()=>{if(vol<.5&&lamp<1)return;th=Math.min(1.6,th+1);kick(1,'thud')}
addEventListener('pointermove',e=>{[mouse.x,mouse.y]=nd(e);mouse.on=e.pointerType!='touch';lastIn=performance.now();dirty=Math.max(dirty,30);if(grab&&grab.id==e.pointerId)tune.t=clamp(grab.t+(e.clientX-grab.x)/w*(coarse?5:4),-1.5,4)},{passive:true})
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>{jump.down=false;grab=null;document.body.style.userSelect=''},{passive:true})
document.addEventListener('pointerleave',()=>mouse.on=false)
/* keys: M mutes, B is bass, left and right tune the sand */
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;lastIn=performance.now();dirty=200;const k=e.key.toLowerCase();if(k=='m'&&!e.repeat)setSnd(!snd.live());else if(k=='b'&&!e.repeat)inJump()?doJump(1.1):thump();else if(inSand()&&(k=='arrowleft'||k=='arrowright')){e.preventDefault();tune.t=clamp(tune.t+(k=='arrowright'?.25:-.25),-1.5,4)}})

function frame(now){requestAnimationFrame(frame);if(document.hidden||extra>h*.98){last=now;return}
  const idle=now-lastIn;if(idle>90000&&dirty<=0){last=now;return}
  dt=Math.min(.05,(now-last)/1000||.016);last=now;dirty--;tm+=dt;CLK.value=tm
  const pr=s;if(Math.abs(sT-s)>1.3||first)s=sT;else{s+=(sT-s)*(1-Math.exp(-dt*10));if(Math.abs(sT-s)<.0003)s=sT}
  vol=loud(s);V1=vol/11;const p0=ph;ph=(tm/PER)%1;if(ph<p0){bn++;if(vol>.4){snd.beat(V1,PER);if(!inJump())shv-=V1*V1*2.4}}th*=Math.exp(-dt*3.4)
  if(Math.abs(s-pr)<1.2)for(const[a,k,n]of HITS)if(pr<a&&s>=a||pr>=a&&s<a)kick(k,n)
  shv+=(-shake*260-shv*15)*dt;shake+=shv*dt
  mouse.sx+=((mouse.on||jump.down?mouse.x:0)-mouse.sx)*(1-Math.exp(-dt*4));mouse.sy+=((mouse.on?mouse.y:0)-mouse.sy)*(1-Math.exp(-dt*4))
  colour(s,dt);first=false;U.r.value.w=0;things.forEach(o=>o.visible=false);dyn.forEach(o=>o.visible=false);grit.visible=true;br.rotation.set(0,0,0);wall.visible=true;wall.position.z=0;floor.visible=false;drops.begin();bits.begin();trip=0;lamp=1;FU.v.value=-1
  const i=Math.min(LAST,Math.floor(s)),t=s-i;SC[i](t);if(floor.visible)wall.visible=false;aim();drops.end();bits.end();flood.visible=FU.v.value>-.1
  const n=Math.round(vol);if(n!=frame.v){frame.v=n;num.textContent=n;bar.forEach((b,j)=>b.className=j<n?'on':'');root.classList.toggle('dark',n==0)}
  const ht=inJump()||inSand();if(ht!==frame.ht){frame.ht=ht;document.body.style.touchAction=ht?'pan-y pinch-zoom':''}
  const j=(shake*-60).toFixed(1);if(j!=frame.j){frame.j=j;root.style.setProperty('--j',j+'px')}const tr=(clamp(trip,-.5,.5)*28).toFixed(1);if(tr!=frame.tr){frame.tr=tr;root.style.setProperty('--trip',tr+'deg')}
  for(const o of timed){const v=clamp(Math.min((s-o.a)*40,(o.b-s)*40));if(v!=o.o){o.o=v;o.e.style.opacity=v;o.e.style.visibility=v>.01?'visible':'hidden'}}
  gl.setRenderTarget(buf);gl.render(scene,cam);window.__tri=gl.info.render.triangles;gl.setRenderTarget(null);gl.render(cpS,cam);tuneRes();window.__fr=(window.__fr||0)+1}
/* drop resolution before dropping frames */
let acc=0,cnt=0,slowN=0;function tuneRes(){if(dt>=.05)return;acc+=dt;if(++cnt<50)return;const ms=acc/cnt*1000;acc=cnt=0;if(ms>20.5&&performance.now()-lastIn<6000){if(++slowN>1&&dpr>.8){dpr=Math.max(.8,dpr*.86);slowN=0;size()}}else slowN=0}
addEventListener('scroll',read,{passive:true});let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,coarse?180:60)})
size();s=sT;requestAnimationFrame(frame)
}
