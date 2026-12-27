/* a small drum loop and some noises, all made here from waves and hiss. Silent until asked, and never loud. */
let ac=null,out=null,noise=null,on=false,last=0
export const live=()=>on
export function set(v){if(v&&!ac){try{ac=new(window.AudioContext||webkitAudioContext)()}catch(e){return}
    const c=ac.createDynamicsCompressor();c.threshold.value=-20;c.ratio.value=8;out=ac.createGain();out.gain.value=.3;out.connect(c);c.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  on=!!v;if(ac){ac.state=='suspended'&&ac.resume();out.gain.setTargetAtTime(on?.3:0,ac.currentTime,.02)}}
const env=(t,a,dur)=>{const g=ac.createGain();g.gain.setValueAtTime(.0008,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+dur);g.connect(out);return g}
const hiss=(t,f,q,a,dur,type='bandpass',f1)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=noise;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);b.Q.value=q;s.connect(b);b.connect(env(t,a,dur));s.start(t,Math.random()*.3);s.stop(t+dur+.02)}
const tone=(t,f0,f1,a,dur,type='sine')=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.connect(env(t,a,dur));o.start(t);o.stop(t+dur+.02)}
const N=[55,55,65.4,49];let n=0
/* one beat: a kick, an off-beat bass note, a little tick. v is 0..1 */
export function beat(v,per){if(!on||v<=0)return;const t=ac.currentTime+.005,f=N[(n>>2)%4];tone(t,150,44,.35+.55*v,.24);tone(t,f*4,f*3.9,.05*v,.05,'triangle');if(v>.2){tone(t+per/2,f*2,f*2,.14+.2*v,per*.42,'triangle');hiss(t+per/2,7800,1,.07,.04)}if(v>.45&&n%2)hiss(t,1700,.8,.22*v,.1);if(v>.6)hiss(t+per*.75,8600,1,.05,.03);n++}
const S={
  clink(t,r){for(const f of[2100,3370,5210])tone(t,f*r,f*r*.99,.12,.16)},
  fall(t){tone(t,900,160,.22,.5,'triangle')},
  splash(t){hiss(t,900,.5,.7,1,'lowpass',180);hiss(t,2600,.7,.3,.6,'bandpass',500)},
  sand(t){hiss(t,5200,.8,.2,.4)},
  thud(t){tone(t,170,60,.9,.13);hiss(t,500,.9,.4,.05)},
  crack(t){for(let i=0;i<6;i++)hiss(t+i*.014,900+Math.random()*2600,1.4,.5,.05);tone(t,240,60,.6,.14)},
  slam(t){tone(t,120,32,1,.4);hiss(t,300,.6,.7,.16)},
  gulp(t,r){tone(t,190*r,520*r,.3,.12);tone(t+.09,420*r,130*r,.25,.1)},
  pop(t,r){hiss(t,1500,.8,.4,.04);tone(t,320*r,900*r,.3,.08)},
  ping(t,r){for(const f of[1240,2790])tone(t,f*r,f*r*.98,.16,.3);tone(t,300,900,.12,.09)},
  creak(t){for(let i=0;i<7;i++)hiss(t+i*.05,400+i*35,9,.3,.05)},
  off(t){tone(t,320,28,.5,.7,'triangle')},
  bip(t){tone(t,880,880,.12,.09);tone(t+.12,1320,1320,.12,.14)},
  splat(t,r){hiss(t,800*r,.7,.6,.08);tone(t,230*r,60,.5,.12)}}
export function play(k){if(!on)return;const t=ac.currentTime;if(t-last<.035)return;last=t;S[k]&&S[k](t+.001,.9+Math.random()*.2)}
