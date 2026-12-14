/* Web Worker: runs the bot's search and the coach's analysis off the main thread. */
importScripts('engine.js');
onmessage=e=>{const{id,kind,s,bot,m}=e.data;
 if(kind==='coach'){postMessage({id,a:self.CE.analyse(s,m)});return}
 const r=self.CE.think(s,bot);postMessage({id,m:r&&{f:r.f,t:r.t,pr:r.pr||null}})};
