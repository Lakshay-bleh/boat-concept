/* a cone full of things that would rather be elsewhere. Units are the world's; the cone faces up at y=0. */
import {clamp,lerp,hs} from './geo.js'
export function bowl(n,R){
  const B=[];for(let i=0;i<n;i++){const k=i%9==0?.72:i%3==0?.5:.36,a=hs(i)*6.283,q=Math.sqrt(hs(i+99))*R*.5;B.push({x:Math.cos(a)*q,y:.5+hs(i+44)*5,z:Math.sin(a)*q,vx:0,vy:0,vz:0,r:k*R/7*(.85+.35*hs(i+7)),k:i%9==0?0:1+i%4,rx:hs(i)*6,ry:hs(i+3)*6,w:0,stuck:0,i})}
  const s={B,p:0,v:0,push:0,hits:0,tx:0,tz:0,R}
  /* height of the cone under a point, and which way it leans */
  const H=r=>{const q=r/R;return q>.82?.06*R:q>.64?lerp(.03,.06,(q-.64)/.18)*R+Math.sin((q-.64)/.18*3.14)*.06*R+s.p*(1-(q-.64)/.18):q>.255?(.03-.31*((.64-q)/.385)**.85)*R+s.p:(-.25+.17*Math.sqrt(Math.max(0,1-(q/.27)**2)))*R+s.p}
  s.boom=(f=1)=>{s.v+=30*f}
  s.step=(dt,cam,near,slam)=>{const n=dt>.02?3:2,d=Math.min(dt,.033)/n;for(let it=0;it<n;it++){
    s.v+=((s.push-s.p)*520-s.v*16)*d;s.p+=s.v*d;s.p=clamp(s.p,-.16*R,.34*R)
    for(const b of B){if(b.stuck>0){b.stuck-=d;b.y-=d*1.1*b.r;if(b.stuck<=0){b.vx=(b.x>0?-1:1)*.5;b.vy=0;b.vz=-3}continue}
      b.vy-=24*d;b.vx+=s.tx*d;b.vz+=s.tz*d;b.x+=b.vx*d;b.y+=b.vy*d;b.z+=b.vz*d
      const r=Math.hypot(b.x,b.z)||1e-4,h=H(r),e=.04*R,sl=clamp((H(r+e)-H(Math.max(0,r-e)))/(2*e),-1.4,1.4),nl=1/Math.hypot(1,sl),nx=-sl*b.x/r*nl,nz=-sl*b.z/r*nl,ny=nl,pen=b.r-(b.y-h)*nl
      if(pen>0){b.x+=nx*pen;b.y+=ny*pen;b.z+=nz*pen;const cv=s.v,rv=b.vx*nx+(b.vy-cv)*ny+b.vz*nz;if(rv<0){const j=-(1+(rv<-3?.3:0))*rv;b.vx+=nx*j;b.vy+=ny*j;b.vz+=nz*j;if(cv>6){b.vx+=(hs(b.i+s.p)-.5)*3.4;b.vz+=(hs(b.i*3+s.p)-.5)*3.4}}b.vx*=1-1.5*d;b.vz*=1-1.5*d}
      const m=R*.97-b.r;if(r>m&&b.y<R*3){b.x*=m/r;b.z*=m/r;const o=(b.vx*b.x+b.vz*b.z)/m;if(o>0){b.vx-=1.4*o*b.x/m;b.vz-=1.4*o*b.z/m}}
      b.rx+=(b.vz/b.r)*d*.8;b.ry-=(b.vx/b.r)*d*.8
      /* the sweets are sticky, and there is glass between us */
      if(b.k==0&&b.vy>0){const q=(b.x-cam.x)*near.x+(b.y-cam.y)*near.y+(b.z-cam.z)*near.z;if(q<slam){b.stuck=.9+.7*hs(b.i);b.vx=b.vy=b.vz=0;s.hits++;s.onHit?.()}}}
    for(let i=0;i<B.length;i++){const a=B[i];if(a.stuck>0)continue;for(let j=i+1;j<B.length;j++){const b=B[j],q=a.r+b.r,dx=b.x-a.x;if(dx>q||dx<-q||b.stuck>0)continue;const dz=b.z-a.z;if(dz>q||dz<-q)continue;const dy=b.y-a.y,l2=dx*dx+dy*dy+dz*dz;if(l2>=q*q||l2<1e-8)continue;const l=Math.sqrt(l2),o=(q-l)*.5/l;a.x-=dx*o;a.y-=dy*o;a.z-=dz*o;b.x+=dx*o;b.y+=dy*o;b.z+=dz*o;const rv=((b.vx-a.vx)*dx+(b.vy-a.vy)*dy+(b.vz-a.vz)*dz)/l;if(rv<0){const k=rv*.62/l;a.vx+=dx*k;a.vy+=dy*k;a.vz+=dz*k;b.vx-=dx*k;b.vy-=dy*k;b.vz-=dz*k}}}}}
  return s}
