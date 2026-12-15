/* Web Worker: runs the bot's search, the coach's analysis and the puzzle maker off the main thread. */
importScripts('engine.js');
onmessage=e=>{const{id,kind,s,bot,m,opt}=e.data;
 if(kind==='coach'){postMessage({id,a:self.CE.analyse(s,m)});return}
 if(kind==='gen'){let p=null;const t0=Date.now();while(!p&&Date.now()-t0<60000)p=self.CE.genPuzzle(opt||{});postMessage({id,p});return}
 const r=self.CE.think(s,bot);postMessage({id,m:r&&{f:r.f,t:r.t,pr:r.pr||null}})};
