/* Sounds (synthesised with Web Audio, no files) and haptics. Exposes window.FX. */
(function(){
let ctx=null,master=null;
let pref={sound:true,haptic:true};try{pref={...pref,...JSON.parse(localStorage.getItem('yc.fx')||'{}')}}catch(e){}
const savePref=()=>{try{localStorage.setItem('yc.fx',JSON.stringify(pref))}catch(e){}};
function session(){try{if(navigator.audioSession)navigator.audioSession.type=pref.sound?'playback':'ambient'}catch(e){}}
function make(){if(ctx)return ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination);return ctx}
function ac(){if(!pref.sound)return null;try{const c=make();if(!c)return null;if(c.state!=='running')c.resume().catch(()=>{});return c.state==='running'?c:null}catch(e){return null}}
function unlock(){if(!pref.sound)return;try{session();const c=make();if(!c)return;if(c.state!=='running')c.resume().catch(()=>{});
  const b=c.createBuffer(1,1,22050),src=c.createBufferSource();src.buffer=b;src.connect(c.destination);src.start(0)}catch(e){}}
['touchstart','touchend','pointerdown','click','keydown'].forEach(t=>addEventListener(t,unlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&ctx&&pref.sound&&ctx.state!=='running')ctx.resume().catch(()=>{})});
session();
function tone(f,t0,dur,type='sine',vol=.25,f2){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;
  o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)}
let noiseBuf=null;
function noise(t0,dur,freq,vol=.35,q=1.2){const c=ac();if(!c)return;if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+t0;s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*.3);s.stop(t+dur+.02)}
let sw=null;function iosTap(){try{if(!sw){const l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0';
  const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;l.appendChild(i);document.body.appendChild(l);sw=l}sw.click()}catch(e){}}
function buzz(p){if(!pref.haptic)return;try{if(navigator.vibrate&&navigator.vibrate(p))return}catch(e){}iosTap()}
window.FX={
  get sound(){return pref.sound},get haptic(){return pref.haptic},
  set(k,v){pref[k]=!!v;savePref();if(k==='sound'){session();if(v)unlock()}},
  move(me){noise(0,.06,me?1400:1100,me?.45:.32,1.4);noise(.01,.05,400,.25,2);if(me)buzz(10)},
  capture(me){noise(0,.05,1800,.5,1.2);noise(.04,.08,700,.45,1.6);buzz(me?18:12)},
  check(){tone(988,0,.1,'square',.08);tone(740,.09,.14,'square',.07);buzz([15,40,15])},
  castle(){this.move(true);setTimeout(()=>this.move(false),110)},
  start(){tone(523,0,.1,'triangle',.15);tone(784,.08,.16,'triangle',.15)},
  bad(){tone(330,0,.18,'triangle',.18,262);buzz([30,60,30])},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.28,'triangle',.18));buzz([20,40,20,40,40])},
  lose(){tone(294,0,.3,'triangle',.18,220);tone(220,.25,.45,'triangle',.16,165)},
  draw(){tone(523,0,.2,'triangle',.15);tone(523,.2,.25,'triangle',.12)}
};
})();
