/* materials that swell, sway and wobble when the bass goes through them */
import * as T from 'three'
export const C={red:'#ff2f1f',aqua:'#25c7ff',chai:'#e8791c',pink:'#ff4fae',yellow:'#ffd000',green:'#00b566',violet:'#6a2cf5',cobalt:'#1c3cff',ink:'#120a24',cream:'#fff4de',orange:'#ff8412',tan:'#e9a24c',lav:'#a98bff',coral:'#ff5a4a'}
export const CLK={value:0}
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`
/* uL: swell, sway, wobble, bend. uB: a lump travelling through (x, width, size). uP: how far a cone is pushed */
const HEAD=`uniform vec4 uL,uB;uniform float uClk,uP;
#ifdef LETTER
attribute float fd;varying float vFD;
#endif
#ifdef DRIVER
attribute float aS,aW;varying float vS;varying float vOn;
#ifdef MANY
attribute vec2 aP;
#endif
#endif
`
const BODY=`
#ifdef LETTER
 vFD=fd;{float y=clamp(transformed.y,0.,1.);transformed.xy=vec2(0.,.5)+(transformed.xy-vec2(0.,.5))*(1.+uL.x*1.6);transformed.z*=1.+uL.x*5.;transformed.x+=uL.y*y*y+uL.z*sin(y*9.+uClk*24.)*(.25+y);transformed.z+=uL.w*y*y;}
#endif
#ifdef LUMP
 {vec3 q=position*uS;float g=exp(-pow((q.x-uB.x)/uB.y,2.));vec3 d=normalize(vec3(0.,q.y,q.z)+1e-4);transformed+=d*g*uB.z/uS;}
#endif
#ifdef DRIVER
 vS=aS;
 #ifdef MANY
 transformed.z+=aP.x*aW;vOn=aP.y;
 #else
 transformed.z+=uP*aW;vOn=0.;
 #endif
#endif
`
export const uni=()=>({uL:{value:new T.Vector4},uB:{value:new T.Vector4(0,1,0,0)},uP:{value:0},uS:{value:new T.Vector3(1,1,1)}})
export function patch(m,u,defs={},frag){
  m.defines={...m.defines,...defs}
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uClk:CLK},u)
    const H=HEAD+(defs.LUMP?'uniform vec3 uS;':'')
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vLN;'+H).replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position;vLN=normal;\n'+BODY)
    if(frag)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vLN;uniform float uClk;uniform vec3 uSide;'+(defs.LETTER?'varying float vFD;':'')+(defs.DRIVER?'varying float vS,vOn;uniform vec3 uC[5],uD[5];':'')+NOISE)
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat bmp=0.,rgh=0.;'+frag)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rgh,.05,1.);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float bx=dFdx(bmp),by=dFdy(bmp);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(bx*r1+by*r2);normal=normalize(abs(dt)*normal-gr);}')}
  const key=JSON.stringify(defs)+(frag||'');m.customProgramCacheKey=()=>key;return m}
export const F={
  plain:'',
  /* a speaker grille you can read */
  grille:'float sd=smoothstep(.62,.5,vLN.z);diffuseColor.rgb=mix(diffuseColor.rgb,uSide,sd);{vec2 g=vLP.xy*17.;g.x+=.5*mod(floor(g.y),2.);float d=length(fract(g)-.5),on=smoothstep(.085,.12,vFD)*(1.-sd),h=(1.-smoothstep(.24,.31,d))*on;diffuseColor.rgb=mix(diffuseColor.rgb,uSide*.55,h);bmp=-h*.012;}',
  solid:'float sd=smoothstep(.62,.5,vLN.z);diffuseColor.rgb=mix(diffuseColor.rgb,uSide,sd);',
  neon:'float sd=smoothstep(.62,.5,vLN.z);diffuseColor.rgb=mix(diffuseColor.rgb,uSide,sd);totalEmissiveRadiance*=mix(1.,.3,sd);',
  biscuit:'{float n=vn(vLP.xy*26.)*.6+vn(vLP.xy*70.)*.4,e=1.-smoothstep(.0,.13,vFD);diffuseColor.rgb*=.86+.24*n;diffuseColor.rgb=mix(diffuseColor.rgb,uSide,e*.75);vec2 g=vLP.xy*6.;g.x+=.5*mod(floor(g.y),2.);float h=(1.-smoothstep(.1,.17,length(fract(g)-.5)))*smoothstep(.1,.14,vFD)*step(.5,vLN.z);diffuseColor.rgb=mix(diffuseColor.rgb,uSide*.6,h);bmp=n*.012-h*.03;rgh=.2;}',
  card:'{vec2 q=vLP.xy;float n=vn(vec2(q.x*2.,q.y*60.));diffuseColor.rgb*=.95+.07*n;float sd=step(abs(vLN.z),.5);diffuseColor.rgb=mix(diffuseColor.rgb,uSide,sd);}',
  wood:'{float n=vn(vec2(vLP.x*9.+vLP.z*9.,vLP.y*.9))*.7+vn(vec2(vLP.x*40.,vLP.y*2.))*.3;diffuseColor.rgb*=.82+.3*n;}',
  mesh:'{float a=atan(vLP.z,vLP.x);vec2 g=vec2(a*13.,vLP.y*8.5);g.x+=.5*mod(floor(g.y),2.);float h=1.-smoothstep(.26,.33,length(fract(g)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,uSide,h);bmp=-h*.02;}',
  flatmesh:'{vec2 g=vLP.xy*3.4;g.x+=.5*mod(floor(g.y),2.);float h=(1.-smoothstep(.25,.31,length(fract(g)-.5)))*step(.5,vLN.z);diffuseColor.rgb=mix(diffuseColor.rgb,uSide,h);bmp=-h*.03;}',
  laddoo:'{float n=(vn(vLP.xy*8.)+vn(vLP.yz*8.+3.)+vn(vLP.zx*8.+7.))/3.;n=smoothstep(.25,.75,n);bmp=n*.04;diffuseColor.rgb*=.78+.4*n;rgh=.15;}',
  driver:'{int k=int(vS+.5);vec3 a=uC[k],b=uD[k];diffuseColor.rgb*=mix(a,b,vOn);float r=length(vLP.xy);if(k==2){bmp=sin(r*95.)*.0022;diffuseColor.rgb*=.93+.07*sin(r*95.);}rgh=k==2?.18:k==1?.1:0.;}'}
const c3=v=>new T.Color(v)
/* every material of ours: colour, surface, options {side,defs,u} */
export function mat(color,kind='plain',o={}){const{u=uni(),defs={},side='#000',C5,D5,...r}=o;u.uSide={value:c3(side)};if(C5){u.uC={value:C5.map(c3)};u.uD={value:(D5||C5).map(c3)}}
  const m=patch(new T.MeshStandardMaterial({color,roughness:.42,metalness:0,envMapIntensity:.8,...r}),u,defs,F[kind]);m.u=u;return m}
export const depthOf=(u,defs)=>patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),u,defs)
