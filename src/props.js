/* everything you can see that is not a letter. All drawn here in numbers. */
import * as T from 'three'
import {PI,clamp,lerp,seg,ease,sst,hs,skin,letterGeo,wid,GAP,textW,join} from './geo.js'
import {C,mat,depthOf,uni} from './mat.js'
const sh=(m,a=1,b=1)=>{m.castShadow=!!a;m.receiveShadow=!!b;return m},M=(g,m,a,b)=>sh(new T.Mesh(g,m),a,b)
const lathe=(P,n=96)=>new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),n)

/* ---------- words ---------- */
export function word(str,color,{side=C.ink,kind='grille',depth=.34,round=.075,rough=.42}={}){
  const g=new T.Group;g.L=[];g.w=textW(str);let a=-g.w/2
  for(const c of str){const w=wid(c);if(c!=' '){const m=mat(color,kind,{side,defs:{LETTER:1},roughness:rough}),q=M(letterGeo(c,depth,round,1.5),m);q.customDepthMaterial=depthOf(m.u,{LETTER:1});q.frustumCulled=false;q.position.x=a+w/2;g.add(q);g.L.push({p:q,x:a+w/2,w,u:m.u.uL.value,c,m})}a+=w+GAP}
  g.at=(x,y,z,k)=>{g.visible=true;g.position.set(x,y,z);g.scale.setScalar(k);g.rotation.set(0,0,0);g.quaternion.identity();for(const l of g.L){l.p.position.set(l.x,0,0);l.p.rotation.set(0,0,0);l.p.scale.set(1,1,1);l.u.set(0,0,0,0);l.p.visible=true}return g}
  return g}

/* ---------- the driver: basket, rubber, cone, cap. Radius 1, faces +z ---------- */
function ring(P,slot,W,n){const g=lathe(P,n);g.rotateX(PI/2);const N=g.attributes.position.count,p=g.attributes.position,s=new Float32Array(N).fill(slot),w=new Float32Array(N);for(let i=0;i<N;i++)w[i]=typeof W=='number'?W:W(Math.hypot(p.getX(i),p.getY(i)));g.deleteAttribute('uv');g.setAttribute('aS',new T.BufferAttribute(s,1));g.setAttribute('aW',new T.BufferAttribute(w,1));return g}
function merge(gs){const K=['position','normal','aS','aW'],o=new T.BufferGeometry;for(const k of K){const sz=gs[0].attributes[k].itemSize,n=gs.reduce((a,g)=>a+g.attributes[k].array.length,0),A=new Float32Array(n);let i=0;for(const g of gs){A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(A,sz))}
  const ix=[];let b=0;for(const g of gs){for(const v of g.index.array)ix.push(v+b);b+=g.attributes.position.count}o.setIndex(ix);return o}
const DG={};export const driverGeo=(n=96,q=1)=>DG[n]??=(()=>{const R0=.64,R1=.82,sr=[],cap=[],k=Math.round(12*q)+2;for(let i=0;i<=k;i++){const t=i/k;sr.push([lerp(R1,R0,t),.03+Math.sin(t*PI)*.085])}
  for(let i=0;i<=k;i++){const a=i/k*PI/2;cap.push([.27*Math.cos(a),-.25+.17*Math.sin(a)])}
  const cone=[];for(let i=0;i<=5;i++){const t=i/5;cone.push([lerp(R0,.255,t),.03-.31*t**.85])}
  const gs=[ring([[1,-.75],[1.005,.03],[.985,.06],[.84,.06],[.82,.03],[.82,-.1]],0,0,n),ring(sr,1,r=>clamp((R1-r)/(R1-R0)),n),ring(cone,2,1,n),ring(cap,3,1,n)]
  if(n>40)for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI,c=new T.CylinderGeometry(.032,.036,.03,18).toNonIndexed();c.rotateX(PI/2);c.translate(Math.cos(a)*.91,Math.sin(a)*.91,.07);const N=c.attributes.position.count;c.deleteAttribute('uv');c.setAttribute('aS',new T.BufferAttribute(new Float32Array(N).fill(4),1));c.setAttribute('aW',new T.BufferAttribute(new Float32Array(N),1));c.setIndex([...Array(N).keys()]);gs.push(c)}
  return merge(gs)})()
export function driver(C5,o={}){const m=mat('#fff','driver',{C5,defs:{DRIVER:1},side:'#000',roughness:.38,...o}),g=M(driverGeo(),m);m.side=T.DoubleSide;g.customDepthMaterial=depthOf(m.u,{DRIVER:1});g.customDepthMaterial.side=T.DoubleSide;g.frustumCulled=false;g.push=v=>m.u.uP.value=v;return g}
/* hundreds of them, one draw call */
export function drivers(n,C5,D5,seg=30){const geo=driverGeo(seg,.4).clone(),m=mat('#fff','driver',{C5,D5,defs:{DRIVER:1,MANY:1}}),g=new T.InstancedMesh(geo,m,n);m.side=T.DoubleSide;const a=new T.InstancedBufferAttribute(new Float32Array(n*2),2);a.setUsage(T.DynamicDrawUsage);geo.setAttribute('aP',a);sh(g);g.customDepthMaterial=depthOf(m.u,{DRIVER:1,MANY:1});g.customDepthMaterial.side=T.DoubleSide;g.frustumCulled=false;g.a=a;return g}

export function box(w,h,d,r,m,s=6){const q=new T.Shape,x=w/2-r,y=h/2-r;q.absarc(x,y,r,0,PI/2);q.absarc(-x,y,r,PI/2,PI);q.absarc(-x,-y,r,PI,1.5*PI);q.absarc(x,-y,r,1.5*PI,2*PI);const b=Math.min(r*.5,.12),g=new T.ExtrudeGeometry(q,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:4,curveSegments:s});g.translate(0,0,-d/2+b);return M(g,m)}

/* ---------- a cutting chai ---------- */
export function chai(){const g=new T.Group,H=2.3,R=y=>lerp(.62,.95,(y/H)**1.1),rib=(geo,k)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),u=sst(.12,.3,y/H)*(1-sst(.62,.72,y/H)),f=1-k*u*(.5+.5*Math.cos(a*12));p.setXYZ(i,x*f,y,z*f)}geo.computeVertexNormals();return geo}
  const prof=(o,y0,y1,n=40)=>Array.from({length:n+1},(_,i)=>{const y=lerp(y0,y1,i/n);return[R(y)+o,y]})
  const gl=new T.MeshStandardMaterial({color:'#dff6ff',roughness:.04,metalness:0,transparent:true,opacity:.3,envMapIntensity:2.2,depthWrite:false}),shell=M(rib(lathe([[0,0],[.55,0],...prof(0,.05,H)],144),.09),gl,1,0);shell.renderOrder=3
  const base=M(lathe([[0,.02],[.56,.02],[.6,.1],[.55,.2],[0,.22]],72),new T.MeshStandardMaterial({color:'#bfeaf5',roughness:.08,envMapIntensity:1.6}),1,0)
  const rim=M(new T.TorusGeometry(.95,.032,14,120).rotateX(PI/2).translate(0,H,0),new T.MeshStandardMaterial({color:'#f2fdff',roughness:.05,envMapIntensity:2}),1,0)
  const cm=mat('#d9731f','plain',{roughness:.3}),top=1.72,tea=M(rib(lathe([[0,.22],...prof(-.05,.22,top,26)],144),.09),cm);
  const su=new T.ShaderMaterial({uniforms:{k:{value:0},t:{value:0},fogc:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float k,t;varying vec2 q;void main(){float r=length(q),w=sin(r*26.-t*16.),s=smoothstep(.0,.5,w*k);vec3 c=mix(vec3(.93,.55,.22),vec3(1.,.8,.5),s);c=mix(c,vec3(.72,.33,.08),smoothstep(.0,.5,-w*k)*.8);float f=smoothstep(.8,.87,r);c=mix(c,vec3(1.,.86,.62),f);gl_FragColor=linearToOutputTexel(vec4(pow(c,vec3(2.2)),1.));}`})
  const face=new T.Mesh(new T.CircleGeometry(R(top)-.05,72),su);face.rotation.x=-PI/2;face.position.y=top+.005;g.add(base,tea,face,rim,shell);g.tea=tea;g.face=face;g.su=su.uniforms;g.H=H;g.fill=v=>{tea.scale.y=Math.max(.02,v);tea.position.y=.22*(1-v);face.visible=v>.2;face.position.y=.22+(top-.22)*v}
  return g}

/* loose round things: chai, sweets */
export function balls(n,m,geo=new T.SphereGeometry(1,20,14)){const g=sh(new T.InstancedMesh(geo,m,n)),M4=new T.Matrix4;g.frustumCulled=false;g.begin=()=>g.count=0;g.put=(x,y,z,a,b=a,c=a)=>{if(g.count<n)g.setMatrixAt(g.count++,M4.makeScale(a,b,c).setPosition(x,y,z))};g.end=()=>{g.instanceMatrix.needsUpdate=true;g.visible=g.count>0};g.begin();return g}

/* ---------- a plate and its sand ---------- */
export function plate(w,h,m){const g=new T.Group,b=box(w,h,.32,.35,m);b.position.z=-.17;g.add(b);const bolt=mat(C.yellow,'plain',{roughness:.25});for(const x of[-1,1])for(const y of[-1,1]){const s=M(new T.CylinderGeometry(.2,.22,.14,6).rotateX(PI/2),bolt);s.position.set(x*(w/2-.5),y*(h/2-.5),.06);g.add(s)}return g}
export function sand(n){const geo=new T.BufferGeometry,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++)s[i]=hs(i+.5);geo.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('s',new T.BufferAttribute(s,1))
  const mk=(shd)=>new T.ShaderMaterial({uniforms:{px:{value:3},off:{value:new T.Vector2}},transparent:shd,depthWrite:!shd,vertexShader:`uniform float px;uniform vec2 off;attribute float s;varying float v;void main(){v=s;vec3 p=position;${shd?'p.xy+=vec2(.07,-.085)*(1.+p.z*2.2);p.z=.012;':''}vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.75+.6*s)/-q.z;gl_Position=projectionMatrix*q;}`,
   fragmentShader:shd?'varying float v;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(.05,0.,.16,.42);}':'varying float v;void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q);if(r>.25)discard;vec3 c=mix(vec3(1.,.8,.2),vec3(1.,.95,.72),v);c=mix(c,vec3(1.,.38,.55),step(.93,v));c*=.72+.55*smoothstep(.45,-.35,q.x+q.y);gl_FragColor=linearToOutputTexel(vec4(pow(c,vec3(2.2)),1.));}'})
  const g=new T.Group,a=new T.Points(geo,mk(true)),b=new T.Points(geo,mk(false));a.frustumCulled=b.frustumCulled=false;a.renderOrder=1;b.renderOrder=2;g.add(a,b);g.p=p;g.n=n;g.geo=geo;g.px=v=>{a.material.uniforms.px.value=v*1.15;b.material.uniforms.px.value=v};return g}

/* ---------- the neighbour's broom ---------- */
export function broom(){const g=new T.Group,L=9;g.half=[];const cv=[C.red,C.cream];for(const s of[0,1]){const q=new T.Group;for(let i=0;i<5;i++){const c=M(new T.CylinderGeometry(.27,.27,L/10,28),mat(cv[(i+s*5)%2],'plain',{roughness:.3}));c.position.y=-(i+.5)*L/10;q.add(c)}if(!s){const e=M(new T.SphereGeometry(.27,28,14,0,2*PI,0,PI/2),mat(cv[0],'plain',{roughness:.3}));q.add(e)}
   // splinters where it will snap
   const sp=new T.ConeGeometry(.09,.55,6);for(let i=0;i<6;i++){const c=M(sp,mat(C.tan,'wood'));const a=i/6*2*PI;c.position.set(Math.cos(a)*.15,s?.1+.15*hs(i):-L/2-.1-.15*hs(i+4),Math.sin(a)*.15);if(!s)c.rotation.x=PI;c.scale.y=.6+hs(i+s*7);q.add(c)}
   q.position.y=s?-L/2:0;g.add(q);g.half.push(q)}
  g.L=L;return g}
export function chips(n,color){const g=balls(n,mat(color,'plain'),new T.TetrahedronGeometry(1,0)),M4=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S=new T.Vector3;g.bit=(x,y,z,s,r)=>{if(g.count<n)g.setMatrixAt(g.count++,M4.compose(V.set(x,y,z),Q.setFromEuler(E.set(r,r*1.7,r*.6)),S.setScalar(s)))};return g}

/* ---------- somebody who is not listening ---------- */
export function head(){const g=new T.Group,S=new T.Vector3(3.15,3.55,2.6),u=uni();u.uS.value.copy(S);const skinC=C.violet,m=mat(skinC,'plain',{u,defs:{LUMP:1},roughness:.5})
  const geo=new T.SphereGeometry(1,120,90),p=geo.attributes.position;for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],n=Math.pow(Math.abs(v[0])**2.7+Math.abs(v[1])**2.7+Math.abs(v[2])**2.7,1/2.7),j=1+.1*sst(0,-1,v[1]);p.setXYZ(i,v[0]/n*j,v[1]/n,v[2]/n)}geo.computeVertexNormals()
  const sk=M(geo,m);sk.scale.copy(S);sk.customDepthMaterial=depthOf(u,{LUMP:1});g.add(sk);g.lump=u.uB.value
  const flat=(c,r=.45)=>mat(c,'plain',{roughness:r})
  g.ears=[-1,1].map(s=>{const e=new T.Group,b=M(new T.SphereGeometry(1,48,32),flat(skinC,.5));b.scale.set(1.15,1.6,.42);const h=M(new T.TorusGeometry(.86,.22,20,64),flat(skinC,.5));h.scale.set(1.05,1.5,1);h.position.z=.2;const in1=M(new T.SphereGeometry(.8,40,24),flat(C.coral,.5));in1.scale.set(1,1.5,.28);in1.position.z=.2;const hole=M(new T.CircleGeometry(.34,40),new T.MeshBasicMaterial({color:'#2a0630'}),0,0);hole.scale.set(.85,1.15,1);hole.position.set(-s*.28,-.05,.475);e.add(b,h,in1,hole);e.position.set(s*3.75,.15,.35);e.s=s;g.add(e);return e})
  g.eyes=[-1,1].map(s=>{const e=new T.Group,b=M(new T.SphereGeometry(.78,48,32),flat('#fff',.2),0),pu=M(new T.SphereGeometry(.34,32,20),flat(C.ink,.1),0,0),gl=M(new T.SphereGeometry(.09,16,12),new T.MeshBasicMaterial({color:'#fff'}),0,0);pu.scale.z=.35;pu.position.z=.7;gl.position.set(.12,.14,.74);const look=new T.Group;look.add(pu,gl);const lid=M(new T.SphereGeometry(.84,48,24,0,2*PI,0,PI/2),flat('#4d17c9',.5),0),low=M(new T.SphereGeometry(.83,48,24,0,2*PI,0,PI/2),flat('#4d17c9',.5),0);e.add(b,look,lid,low);e.position.set(s*1.2,.75,2.2);e.s=s;e.look=look;e.open=v=>{lid.rotation.x=lerp(PI/2*.98,-.55,v);low.rotation.x=lerp(PI-.5,PI+.75,v)};g.add(e);return e})
  g.brow=[-1,1].map(s=>{const b=M(new T.CapsuleGeometry(.2,1.25,8,20).rotateZ(PI/2),flat(C.ink,.6));b.position.set(s*1.2,2,2.55);b.s=s;g.add(b);return b})
  const nose=M(new T.SphereGeometry(.5,32,24),flat('#7d45ff',.45));nose.scale.set(1.25,.8,.9);nose.position.set(0,-.35,2.85);g.add(nose);g.nose=nose
  const mo=new T.Group,sp=new T.Shape;sp.moveTo(-1.35,.32);sp.quadraticCurveTo(0,.02,1.35,.32);sp.quadraticCurveTo(1.15,-1,0,-1.02);sp.quadraticCurveTo(-1.15,-1,-1.35,.32);const mg=new T.ShapeGeometry(sp,32),dk=M(mg,new T.MeshBasicMaterial({color:'#2a0630'}),0,0);mo.add(dk);const pts=sp.getPoints(24).map(q=>new T.Vector3(q.x,q.y,0)),lip=M(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),120,.11,12,true),flat('#4d17c9',.45),0);mo.add(lip)
  for(const x of[-.72,-.34,.34,.72]){const t=box(.36,Math.abs(x)>.5?.32:.42,.12,.06,flat('#fff',.2));t.castShadow=false;t.position.set(x,(Math.abs(x)>.5?.0:-.1),.05);mo.add(t)}
  const tg=M(new T.SphereGeometry(.5,28,20),flat(C.pink,.4),0);tg.scale.set(1.2,.5,.2);tg.position.set(0,-.78,.02);mo.add(tg);mo.position.set(0,-1.6,2.68);g.add(mo);g.mouth=mo
  g.hair=[-.5,-.2,.12,.42].map((x,i)=>{const h=M(new T.ConeGeometry(.34,1.5+.4*hs(i),20),flat(C.ink,.6));h.geometry.translate(0,.7,0);h.position.set(x*1.7,3.25,.3);h.b=-x*1.1;g.add(h);return h})
  return g}

/* ---------- an earbud, bigger than your head. Tip points to +x ---------- */
export function bud(){const g=new T.Group,wh=mat(C.red,'plain',{roughness:.22}),dk=mat(C.ink,'plain',{roughness:.3}),ti=mat(C.yellow,'plain',{roughness:.5});const b=M(new T.SphereGeometry(1.25,64,44),wh);b.scale.set(.95,1,1);const nk=M(new T.CylinderGeometry(.55,.75,.9,48).rotateZ(-PI/2),wh);nk.position.x=1.25;const tip=M(lathe([[.3,1.0],[.45,.98],[.62,.78],[.86,.2],[.92,-.12],[.82,-.2],[.4,-.1]].reverse(),64),ti);tip.rotation.z=-PI/2;tip.position.x=1.8;const cp=new T.CapsuleGeometry(.52,3.1,12,40),st=M(cp,wh);st.position.set(-.55,-1.9,0);const ring=M(new T.CylinderGeometry(.545,.545,.3,48),ti);ring.position.set(-.55,-2.9,0);const pad=M(new T.CylinderGeometry(.72,.72,.12,48).rotateZ(PI/2),dk);pad.position.x=-1.17;const slit=box(.2,.75,.1,.09,dk);slit.position.set(-.55,-1.7,.5);g.add(b,nk,tip,st,ring,pad,slit);return g}

/* ---------- nails and a poster ---------- */
export function nail(){const g=new T.Group,m=mat('#dfe6f2','plain',{roughness:.22,metalness:.35}),hd=M(lathe([[0,.16],[.4,.15],[.52,.06],[.52,-.02],[.46,-.08],[0,-.08]].reverse(),56).rotateX(PI/2),m),r=M(new T.CylinderGeometry(.13,.13,1.9,24).rotateX(PI/2).translate(0,0,-1),m),t=M(new T.ConeGeometry(.13,.42,24).rotateX(-PI/2).translate(0,0,-2.15),m);g.add(hd,r,t);return g}

/* ---------- the thing itself: a fat portable speaker, nobody's model in particular ---------- */
export function speaker(){const g=new T.Group,b=new T.Group;const body=M(new T.CylinderGeometry(1.7,1.7,5,96,1).rotateZ(PI/2),mat(C.cobalt,'plain'));body.geometry=new T.CylinderGeometry(1.7,1.7,5,96);body.material=mat(C.cobalt,'mesh',{side:'#0b1a8c',roughness:.5});const roll=new T.Group;roll.rotation.z=PI/2;roll.add(body);b.add(roll)
  const cap=C.yellow;for(const s of[-1,1]){const c=M(lathe([[1.2,.5],[1.72,.5],[1.92,.32],[1.96,0],[1.92,-.32],[1.72,-.42]].reverse(),96),mat(cap,'plain',{roughness:.3}));c.rotation.z=-s*PI/2;c.position.x=s*2.65;b.add(c)}
  g.ends=[-1,1].map(s=>{const d=driver([C.cream,C.red,C.cream,C.red,C.ink]);d.scale.setScalar(1.55);d.rotation.y=s*PI/2;d.position.x=s*2.98;b.add(d);return d})
  const hp=new T.CatmullRomCurve3([[-2.3,1.2],[-2.15,2.35],[-1.3,2.95],[0,3.05],[1.3,2.95],[2.15,2.35],[2.3,1.2]].map(p=>new T.Vector3(p[0],p[1],0))),h=M(new T.TubeGeometry(hp,90,.24,18),mat(C.red,'plain',{roughness:.4}));h.scale.z=1.5;b.add(h);g.handle=h
  const band=box(3.3,1.0,.3,.28,mat(cap,'plain',{roughness:.3}));band.position.set(0,.15,1.62);b.add(band);const bm=mat(C.red,'plain',{roughness:.35}),bar=(x,w,hh)=>{const q=box(w,hh,.16,.05,bm);q.position.set(x,.15,1.83);b.add(q)};bar(-1.05,.5,.16);bar(1.05,.5,.16);bar(1.05,.16,.5)
  const led=M(new T.SphereGeometry(.13,24,16),new T.MeshBasicMaterial({color:'#ff2f1f'}),0,0);led.position.set(0,.15,1.8);b.add(led);g.led=led
  for(const x of[-1.7,1.7]){const f=box(.7,.35,1.6,.12,mat(C.ink,'plain'));f.position.set(x,-1.72,.1);b.add(f)}
  g.add(b);g.b=b;return g}
