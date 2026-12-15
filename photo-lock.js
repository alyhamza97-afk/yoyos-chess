/* Photo lock (offline copy only): photos are stored encrypted (AES-GCM, key from a passphrase via PBKDF2).
   The passphrase is asked once and remembered on this device. */
(function(){
const K='yc.pass',$=id=>document.getElementById(id);
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const norm=p=>p.trim().toLowerCase().replace(/\s+/g,'-');
let meta=null;
async function unlock(pass){
  if(!meta)meta=await (await fetch('photos/meta.json')).json();
  const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(norm(pass)),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(meta.salt),iterations:meta.it,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt']);
  const out={};
  for(const n of meta.files){const buf=new Uint8Array(await (await fetch(`photos/${n}.bin`)).arrayBuffer());
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
    out[n]=URL.createObjectURL(new Blob([plain],{type:'image/jpeg'}))}
  return out}
function done(ph){Object.assign(window.PHOTOS,ph);$('lockbtn').hidden=true;window.refreshPhotos&&window.refreshPhotos()}
function ask(){
  $('lockov').classList.add('on');const i=$('lockin');i.value='';$('lockerr').textContent='';setTimeout(()=>i.focus(),50)}
const ui=document.createElement('div');
ui.innerHTML=`<div class="ov" id="lockov"><form class="pop" id="lockf" role="dialog" aria-modal="true" aria-labelledby="lockh"><div class="tx">
<h2 id="lockh">Photos are locked</h2><p>Enter the passphrase to show the photos in the game. You only need to do this once on this phone. If you skip, you can tap Unlock photos at the top, and this box comes back next time you open the app.</p>
<input id="lockin" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Passphrase" placeholder="Passphrase">
<p id="lockerr" role="alert"></p>
<div class="row"><button class="btn go" type="submit">Unlock</button><button class="btn" type="button" id="locknot">Play without photos</button></div></div></form></div>`;
document.body.appendChild(ui);
const st=document.createElement('style');
st.textContent=`#lockin{width:100%;min-height:48px;margin-top:14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:16px Inter,sans-serif;padding:0 14px}
#lockin:focus-visible{outline:3px solid var(--fl2);outline-offset:1px}#lockerr{color:var(--bad)!important;min-height:1.4em;margin-top:8px!important}
#lockbtn{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--fl);background:transparent;color:var(--fl2);font-size:14px;font-weight:600;cursor:pointer}`;
document.head.appendChild(st);
const btn=document.createElement('button');btn.id='lockbtn';btn.textContent='Unlock photos';btn.onclick=ask;
document.querySelector('.fxc').appendChild(btn);
try{localStorage.removeItem(K+'.skip')}catch(e){}
$('locknot').onclick=()=>{$('lockov').classList.remove('on');try{sessionStorage.setItem(K+'.skip','1')}catch(e){}};
$('lockf').onsubmit=async e=>{e.preventDefault();const p=$('lockin').value;if(!p.trim())return;$('lockerr').textContent='Unlocking…';
  try{const ph=await unlock(p);try{localStorage.setItem(K,norm(p))}catch(e){}$('lockov').classList.remove('on');done(ph)}
  catch(err){$('lockerr').textContent=meta?'That\'s not the passphrase. Try again.':'Couldn\'t load the photos. Open the app once while online.'}};
if(!window.crypto||!crypto.subtle){btn.hidden=true;return}
let saved=null;try{saved=localStorage.getItem(K)}catch(e){}
if(saved)unlock(saved).then(done).catch(()=>{if(meta){try{localStorage.removeItem(K)}catch(e){}ask();$('lockerr').textContent='The passphrase has changed. Enter the new one.'}});
else{let skip=null;try{skip=sessionStorage.getItem(K+'.skip')}catch(e){}if(!skip)ask()}
})();
