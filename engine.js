/* Chess rules + a small alpha-beta bot. Exposes window.CE (and module.exports for tests).
   Board: 64 squares, index = row*8+col, row 0 = rank 8. White pieces uppercase. */
(function(){
const N=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],
 K8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],
 RD=[[-1,0],[1,0],[0,-1],[0,1]],BD=[[-1,-1],[-1,1],[1,-1],[1,1]];
const col=p=>p===p.toUpperCase()?'w':'b',opp=t=>t==='w'?'b':'w';
const sq=i=>'abcdefgh'[i&7]+(8-(i>>3)),idx=n=>(8-+n[1])*8+'abcdefgh'.indexOf(n[0]);
function fromFEN(f){const[pl,t,c,ep,h,n]=f.split(' '),b=Array(64).fill(null);let i=0;
 for(const ch of pl){if(ch==='/')continue;if(/\d/.test(ch))i+=+ch;else b[i++]=ch}
 return{b,t,c:{K:c.includes('K'),Q:c.includes('Q'),k:c.includes('k'),q:c.includes('q')},ep:ep==='-'?-1:idx(ep),h:+h||0,n:+n||1}}
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function attacked(b,s,by){const r=s>>3,c=s&7,W=by==='w';
 const pr=W?r+1:r-1;if(pr>=0&&pr<8)for(const dc of[-1,1]){const cc=c+dc;if(cc>=0&&cc<8&&b[pr*8+cc]===(W?'P':'p'))return true}
 for(const[dr,dc]of N){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(W?'N':'n'))return true}
 for(const[dr,dc]of K8){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(W?'K':'k'))return true}
 for(const[ds,set]of[[RD,W?'RQ':'rq'],[BD,W?'BQ':'bq']])for(const[dr,dc]of ds){let rr=r+dr,cc=c+dc;
  while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(set.includes(p))return true;break}rr+=dr;cc+=dc}}
 return false}
const kingSq=(b,t)=>b.indexOf(t==='w'?'K':'k');
const inCheck=s=>attacked(s.b,kingSq(s.b,s.t),opp(s.t));
function gen(s){const b=s.b,t=s.t,ms=[];
 const add=(f,to,x={})=>ms.push({f,t:to,pc:b[f],cap:b[to],...x});
 for(let i=0;i<64;i++){const p=b[i];if(!p||col(p)!==t)continue;const r=i>>3,c=i&7,u=p.toLowerCase();
  if(u==='p'){const d=t==='w'?-1:1,st=t==='w'?6:1,last=t==='w'?0:7,r1=r+d;
   const push=(to,x)=>{if((to>>3)===last)for(const pr of'qrbn')add(i,to,{...x,pr});else add(i,to,x)};
   if(r1>=0&&r1<8&&!b[r1*8+c]){push(r1*8+c);if(r===st&&!b[(r+2*d)*8+c])add(i,(r+2*d)*8+c,{d:1})}
   for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7||r1<0||r1>7)continue;const to=r1*8+cc,q=b[to];
    if(q&&col(q)!==t)push(to);else if(to===s.ep)add(i,to,{ep:1,cap:t==='w'?'p':'P'})}}
  else if(u==='n'||u==='k'){for(const[dr,dc]of u==='n'?N:K8){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const q=b[rr*8+cc];if(!q||col(q)!==t)add(i,rr*8+cc)}}
  else{const ds=u==='r'?RD:u==='b'?BD:RD.concat(BD);for(const[dr,dc]of ds){let rr=r+dr,cc=c+dc;
   while(rr>=0&&rr<8&&cc>=0&&cc<8){const q=b[rr*8+cc];if(!q)add(i,rr*8+cc);else{if(col(q)!==t)add(i,rr*8+cc);break}rr+=dr;cc+=dc}}}
 }
 const o=opp(t),[e,ks,qs]=t==='w'?[60,'K','Q']:[4,'k','q'];
 if(b[e]===(t==='w'?'K':'k')&&!attacked(b,e,o)){
  if(s.c[ks]&&!b[e+1]&&!b[e+2]&&b[e+3]===(t==='w'?'R':'r')&&!attacked(b,e+1,o)&&!attacked(b,e+2,o))add(e,e+2,{k:'K'});
  if(s.c[qs]&&!b[e-1]&&!b[e-2]&&!b[e-3]&&b[e-4]===(t==='w'?'R':'r')&&!attacked(b,e-1,o)&&!attacked(b,e-2,o))add(e,e-2,{k:'Q'})}
 return ms}
function make(s,m){const b=s.b.slice(),t=s.t,W=t==='w';
 b[m.t]=m.pr?(W?m.pr.toUpperCase():m.pr):m.pc;b[m.f]=null;
 if(m.ep)b[m.t+(W?8:-8)]=null;
 if(m.k){if(m.k==='K'){b[m.t-1]=b[m.t+1];b[m.t+1]=null}else{b[m.t+1]=b[m.t-2];b[m.t-2]=null}}
 const c={...s.c};
 if(m.pc==='K'){c.K=c.Q=false}if(m.pc==='k'){c.k=c.q=false}
 for(const x of[m.f,m.t]){if(x===63)c.K=false;if(x===56)c.Q=false;if(x===7)c.k=false;if(x===0)c.q=false}
 return{b,t:opp(t),c,ep:m.d?(m.f+m.t)/2:-1,h:(m.pc==='p'||m.pc==='P'||m.cap)?0:s.h+1,n:s.n+(W?0:1)}}
function legal(s){return gen(s).filter(m=>{const ns=make(s,m);return!attacked(ns.b,kingSq(ns.b,s.t),ns.t)})}
function san(s,m,ls){ls=ls||legal(s);const u=m.pc.toUpperCase();let out;
 if(m.k)out=m.k==='K'?'O-O':'O-O-O';
 else if(u==='P')out=(m.cap?'abcdefgh'[m.f&7]+'x':'')+sq(m.t)+(m.pr?'='+m.pr.toUpperCase():'');
 else{const amb=ls.filter(x=>x.pc===m.pc&&x.t===m.t&&x.f!==m.f);let d='';
  if(amb.length){const sf=amb.some(x=>(x.f&7)===(m.f&7)),sr=amb.some(x=>(x.f>>3)===(m.f>>3));d=!sf?'abcdefgh'[m.f&7]:!sr?String(8-(m.f>>3)):sq(m.f)}
  out=u+d+(m.cap?'x':'')+sq(m.t)}
 const ns=make(s,m);if(inCheck(ns))out+=legal(ns).length?'+':'#';return out}
const key=s=>s.b.map(p=>p||'.').join('')+s.t+(s.c.K?'K':'')+(s.c.Q?'Q':'')+(s.c.k?'k':'')+(s.c.q?'q':'')+s.ep;
function insufficient(b){const ps=b.filter(p=>p&&p.toLowerCase()!=='k');
 if(!ps.length)return true;if(ps.length===1&&/[nbNB]/.test(ps[0]))return true;
 if(ps.every(p=>/[bB]/.test(p))){const cs=new Set(b.map((p,i)=>p&&/[bB]/.test(p)?((i>>3)+(i&7))%2:null).filter(x=>x!==null));return cs.size===1}
 return false}
/* status(state, keyHistory) -> null | {r:'w'|'b'|'d', why} */
function status(s,hist){const ls=legal(s);
 if(!ls.length)return inCheck(s)?{r:opp(s.t),why:'checkmate'}:{r:'d',why:'stalemate'};
 if(s.h>=100)return{r:'d',why:'the 50-move rule'};
 if(insufficient(s.b))return{r:'d',why:'insufficient material'};
 if(hist){const k=key(s);if(hist.filter(x=>x===k).length>=3)return{r:'d',why:'threefold repetition'}}
 return null}

/* ---- Bot ---- */
const V={p:100,n:320,b:330,r:500,q:900,k:0};
const PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
ke:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
function evaluate(s){const b=s.b;let sc=0,npm=0;
 for(const p of b)if(p&&!/[pPkK]/.test(p))npm+=V[p.toLowerCase()];
 const end=npm<=1300;
 for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const u=p.toLowerCase(),w=p!==u,j=w?i:(7-(i>>3))*8+(i&7);
  const v=V[u]+PST[u==='k'&&end?'ke':u][j];sc+=w?v:-v}
 return s.t==='w'?sc:-sc}
const order=ms=>ms.sort((a,b)=>((b.cap?10*V[b.cap.toLowerCase()]-V[b.pc.toLowerCase()]/10:0)+(b.pr?800:0))-((a.cap?10*V[a.cap.toLowerCase()]-V[a.pc.toLowerCase()]/10:0)+(a.pr?800:0)));
let deadline=0,nodes=0,stop=false;
const MATE=100000;
function quiesce(s,a,bt,qd){nodes++;const sp=evaluate(s);if(sp>=bt)return sp;if(sp>a)a=sp;if(qd>6)return a;
 for(const m of order(gen(s).filter(m=>m.cap||m.pr))){const ns=make(s,m);if(attacked(ns.b,kingSq(ns.b,s.t),ns.t))continue;
  const v=-quiesce(ns,-bt,-a,qd+1);if(v>=bt)return v;if(v>a)a=v}
 return a}
function search(s,d,a,bt,ply){if((++nodes&1023)===0&&Date.now()>deadline)stop=true;if(stop)return 0;
 if(d<=0)return quiesce(s,a,bt,0);
 let any=false,best=-Infinity;
 for(const m of order(gen(s))){const ns=make(s,m);if(attacked(ns.b,kingSq(ns.b,s.t),ns.t))continue;any=true;
  const v=-search(ns,d-1,-bt,-a,ply+1);if(stop)return 0;if(v>best)best=v;if(v>a)a=v;if(a>=bt)break}
 if(!any)return inCheck(s)?-MATE+ply:0;
 if(s.h>=100)return 0;
 return best}
/* bot: {d:max depth, ms:time, noise:centipawns, blunder:chance of a random move} */
function think(s,bot){const ls=legal(s);if(!ls.length)return null;
 if(Math.random()<(bot.blunder||0))return ls[Math.random()*ls.length|0];
 deadline=Date.now()+bot.ms;stop=false;nodes=0;
 let scored=ls.map(m=>({m,v:0}));
 for(let d=1;d<=bot.d;d++){const cur=[];let a=-Infinity;
  for(const x of scored){const v=-search(make(s,x.m),d-1,-Infinity,-a+1,1);if(stop)break;cur.push({m:x.m,v});if(v>a)a=v}
  if(stop&&cur.length<scored.length){if(cur.length){const done=new Set(cur.map(x=>x.m));scored=cur.concat(scored.filter(x=>!done.has(x.m)).map(x=>({m:x.m,v:x.v-1})))}break}
  scored=cur.sort((p,q)=>q.v-p.v);if(scored[0].v>MATE-1000)break}
 const nz=bot.noise||0;let best=null,bv=-Infinity;
 for(const x of scored){const v=x.v+(nz?(Math.random()*2-1)*nz:0);if(v>bv){bv=v;best=x.m}}
 return best}

/* ---- Coach helpers ---- */
function attackers(b,s,by){const r=s>>3,c=s&7,W=by==='w',out=[];
 const pr=W?r+1:r-1;if(pr>=0&&pr<8)for(const dc of[-1,1]){const cc=c+dc;if(cc>=0&&cc<8&&b[pr*8+cc]===(W?'P':'p'))out.push(pr*8+cc)}
 for(const[dr,dc]of N){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(W?'N':'n'))out.push(rr*8+cc)}
 for(const[dr,dc]of K8){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(W?'K':'k'))out.push(rr*8+cc)}
 for(const[ds,set]of[[RD,W?'RQ':'rq'],[BD,W?'BQ':'bq']])for(const[dr,dc]of ds){let rr=r+dr,cc=c+dc;
  while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(set.includes(p))out.push(rr*8+cc);break}rr+=dr;cc+=dc}}
 return out}
const PV={p:1,n:3,b:3,r:5,q:9,k:99};
/* Pieces of colour t that can be won: attacked and undefended, or attacked by something cheaper. */
function hanging(b,t){const out=[];for(let i=0;i<64;i++){const p=b[i];if(!p||col(p)!==t||/[kK]/.test(p))continue;
 const at=attackers(b,i,opp(t));if(!at.length)continue;const def=attackers(b,i,t),v=PV[p.toLowerCase()],mn=Math.min(...at.map(x=>PV[b[x].toLowerCase()]));
 if(!def.length||mn<v)out.push({sq:i,p,by:at.reduce((a,x)=>PV[b[x].toLowerCase()]<PV[b[a].toLowerCase()]?x:a)})}
 return out.sort((a,b2)=>PV[b2.p.toLowerCase()]-PV[a.p.toLowerCase()])}
/* Grade move m from position s: best move, its score, the played move's score, and the opponent's best reply. */
function analyse(s,m){const ls=legal(s);
 for(const d of[4,3,2]){deadline=Date.now()+(d===4?2500:1500);stop=false;nodes=0;
  let best=null,bv=-Infinity;
  for(const x of order(ls.slice())){const v=-search(make(s,x),d-1,-Infinity,-bv,1);if(stop)break;if(v>bv){bv=v;best=x}}
  if(stop)continue;
  const ns=make(s,m),pv=-search(ns,d-1,-Infinity,Infinity,1);if(stop)continue;
  let rep=null,rv=-Infinity;const rl=legal(ns);
  for(const x of order(rl)){const v=-search(make(ns,x),d-2,-Infinity,-rv,1);if(stop)break;if(v>rv){rv=v;rep=x}}
  if(stop)rep=null;
  // Second-best score, only when the played move was the best one (used for "Great" moves)
  let sv=null;
  if(best&&best.f===m.f&&best.t===m.t&&(best.pr||null)===(m.pr||null)&&ls.length>1){
   deadline=Math.max(deadline,Date.now()+1200);let v2=-Infinity;
   for(const x of order(ls.slice()))if(x!==best){const v=-search(make(s,x),d-1,-Infinity,-v2,1);if(stop)break;if(v>v2)v2=v}
   if(!stop)sv=v2}
  const sm=x=>x&&{f:x.f,t:x.t,pr:x.pr||null};
  return{best:sm(best),bv,pv,rep:sm(rep),d,sv}}
 return null}

/* ---- Puzzles: made from games the engine plays against itself ---- */
function toFEN(s){let f='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=s.b[r*8+c];if(!p)e++;else{if(e){f+=e;e=0}f+=p}}if(e)f+=e;if(r<7)f+='/'}
 const c=(s.c.K?'K':'')+(s.c.Q?'Q':'')+(s.c.k?'k':'')+(s.c.q?'q':'')||'-';
 return`${f} ${s.t} ${c} ${s.ep<0?'-':sq(s.ep)} ${s.h} ${s.n}`}
const uci=m=>sq(m.f)+sq(m.t)+(m.pr||'');
function fromUci(s,u){return legal(s).find(m=>uci(m)===u)}
/* Exact scores for every move at depth d (no time limit beyond ms). */
function scoreAll(s,d,ms){deadline=Date.now()+ms;stop=false;
 const out=[];for(const m of order(legal(s))){const v=-search(make(s,m),d-1,-Infinity,Infinity,1);if(stop)return null;out.push({m,v})}
 return out.sort((a,b)=>b.v-a.v)}
function bestOf(s,d,ms){deadline=Date.now()+ms;stop=false;let best=null,bv=-Infinity;
 for(const m of order(legal(s))){const v=-search(make(s,m),d-1,-Infinity,-bv,1);if(stop)return null;if(v>bv){bv=v;best=m}}
 return best&&{m:best,v:bv}}
const M1=MATE-1000;
/* Try to build a puzzle from position s, reached by the opponent's move last (from position prev). */
function tryPuzzle(prev,last,s){
 if(!legal(s).length)return null;
 const base=evaluate(s);
 if(Math.abs(base)>350)return null;
 const quick=bestOf(s,2,400);if(!quick)return null;
 if(quick.v<M1&&quick.v-base<220)return null;           // nothing worth a puzzle
 const sc=scoreAll(s,4,4000);if(!sc||sc.length<2)return null;
 const [b1,b2]=sc,me=s.t;
 const mate=b1.v>M1;
 if(mate){const n=Math.ceil((MATE-b1.v)/2);if(n>3||b2.v>=b1.v-1&&b2.v>M1)return null}
 else{if(b1.v-base<250||b1.v<180||b1.v-b2.v<200)return null}
 // reject the plain recapture
 if(!mate&&last.cap&&b1.m.t===last.t&&b1.m.cap)return null;
 // build the solution line
 const line=[b1.m];let cur=make(s,b1.m),solverMoves=1;
 const matDone=st=>{const e=st.t===me?evaluate(st):-evaluate(st);return e-base>=220};
 while(true){
  if(!legal(cur).length)break;                           // mate delivered
  if(!mate&&matDone(cur)&&quiesceGain(cur,me)<120)break;  // gain banked, nothing hanging back
  if(solverMoves>=(mate?3:3))return null;
  const r=bestOf(cur,3,2000);if(!r)return null;line.push(r.m);cur=make(cur,r.m);
  const sc2=scoreAll(cur,mate?3:3,3000);if(!sc2||!sc2.length)return null;
  if(!mate&&sc2.length>1&&sc2[0].v-sc2[1].v<150)return null;
  if(mate&&sc2[0].v<=M1)return null;
  line.push(sc2[0].m);cur=make(cur,sc2[0].m);solverMoves++;
 }
 // difficulty
 const first=b1.m,check=inCheck(make(s,first)),quiet=!first.cap&&!check&&!first.pr;
 let r=mate?[0,600,1150,1550][Math.ceil((MATE-b1.v)/2)]:[0,650,1100,1450][solverMoves];
 if(quiet)r+=200;if(check&&!mate)r-=50;
 if(!mate&&first.cap&&solverMoves===1&&!attackers(s.b,first.t,opp(me)).length)r-=200; // free piece
 if(quick.v<M1&&quick.v-base<220)r+=150;                 // only visible to a deeper look
 r=Math.max(300,Math.round(r+(Math.random()*120-60)));
 // theme
 let theme;
 if(mate)theme=`Mate in ${Math.ceil((MATE-b1.v)/2)}`;
 else{const a1=make(s,first),hits=attackers0(a1.b,first.t,me);
  if(first.cap&&!attackers(s.b,first.t,opp(me)).length&&solverMoves===1)theme='Hanging piece';
  else if(hits>=2)theme='Fork';
  else theme='Win material'}
 return{fen:toFEN(prev),pre:uci(last),sol:line.map(uci),r,theme}}
function quiesceGain(st,me){deadline=Date.now()+500;stop=false;const q=quiesce(st,-Infinity,Infinity,0),e=evaluate(st);return st.t===me?q-e:e-q}
/* How many enemy pieces (knight or better, or the king) the piece on square t attacks. */
function attackers0(b,t,me){let n=0;for(let i=0;i<64;i++){const p=b[i];if(!p||col(p)===me||/[pP]/.test(p))continue;
 if(attackers(b,i,me).includes(t))n++}return n}
/* Play a casual game and return the first puzzle found, or null. */
function genPuzzle(opt={}){
 let s=fromFEN(START);const plies=16+Math.floor(Math.random()*50);
 for(let ply=0;ply<plies+40;ply++){
  const ls=legal(s);if(!ls.length||s.h>=60)return null;
  let m;
  if(ply<3)m=ls[Math.random()*ls.length|0];
  else if(Math.random()<(opt.rand??.07))m=ls[Math.random()*ls.length|0];
  else m=think(s,{d:opt.d||2,ms:200,noise:opt.noise??45,blunder:0});
  if(!m)return null;
  const ns=make(s,m);
  if(ply>=Math.min(plies,12)){const p=tryPuzzle(s,m,ns);if(p&&p.r>=(opt.min||0)&&p.r<=(opt.max||9999))return p}
  s=ns;
 }
 return null}
const api={toFEN,uci,fromUci,genPuzzle,tryPuzzle,hanging,attackers,analyse,MATE,START,fromFEN,legal,make,san,status,key,inCheck,sq,idx,think,evaluate,V};
if(typeof module!=='undefined')module.exports=api;else (typeof window!=='undefined'?window:self).CE=api;
})();
