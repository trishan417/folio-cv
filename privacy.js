// Only an explicitly enabled, encrypted profile is written to browser storage.
let named18=[],vault18=null,db18,dirty18=false,writing18=null,delay18,ending18=false
let idle18=Date.now(),lastWrite18='',pending18=false
const random18=n=>crypto.getRandomValues(new Uint8Array(n))
const encoder18=new TextEncoder()
const channel18=typeof BroadcastChannel==='function'?new BroadcastChannel('Folio18-privacy'):null
function database18(){
 return db18??=new Promise((resolve,reject)=>{
 const r=indexedDB.open('FolioPrivate',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('profiles')
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
}
async function record18(change,revision,id='owner'){
 const db=await database18()
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('profiles',change?'readwrite':'readonly')
 const store=tx.objectStore('profiles'),q=store.get(id)
 tx.oncomplete=()=>resolve(q.result)
 tx.onabort=()=>reject(Error('Storage changed or unavailable'))
 q.onsuccess=()=>{
 if(!change)return
 
 if((q.result?.revision??null)!==revision){tx.abort();return}
 if(change==='erase')store.delete(id);else store.put(change,id)
 }
 })
}
async function derive18(pin,salt){
 const material=await crypto.subtle.importKey('raw',encoder18.encode(pin),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
function bundle18(){return JSON.stringify({draft:d,versions:named18,history:snapshots18,extras:careerData20,...(vault18?.cloud?{display:vault18.display,avatar:vault18.avatar}:{})})}
async function seal18(profile,json){
 const iv=random18(12),revision=crypto.randomUUID()
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},profile.key,encoder18.encode(json))
 await record18({iv,bytes,salt:profile.salt,revision},profile.revision,profile.id)
 profile.revision=revision
}
function status18(text,failed=false){
 if(vault18?.cloud){
 $('#save').textContent=text
 $('#session18').classList.toggle('syncFail23',failed)
 $('#warning').hidden=!failed
 if(failed)$('#warning').textContent=cloudError22||'Cloud save failed. Export a backup before leaving.'
 $('#mode18').textContent='Cloud · '+text
 $('#note18').textContent='Auto-sync · signs out after 15 minutes idle.'
 $('#manage18').textContent='Dashboard'
 $('#manage18').onclick=dashboard22
 return
 }
 $('#save').textContent=text
 $('#warning').hidden=!failed
 if(failed)$('#warning').textContent='Changes not saved. Another tab may have updated the profile, or browser storage is unavailable. Download a backup before leaving.'
 $('#mode18').textContent=vault18?'Private profile · '+text:'Guest mode'
 $('#note18').textContent=vault18?'Locks after 15 minutes idle. Lock before sharing this device.':'Closing, refreshing or 15 minutes idle clears this session. Export before leaving.'
 $('#manage18').textContent=vault18?'Lock now':'Save or resume'
 $('#manage18').onclick=vault18?()=>end18():privacyMenu
}
function save18(){
 if(ending18||applying23)return
 if(!vault18){status18('Guest · temporary');return}
 dirty18=true;status18('Saving…')
 clearTimeout(delay18);delay18=setTimeout(flush18,300)
}
async function flush18(){
 clearTimeout(delay18)
 if(writing18)return writing18
 if(!vault18||!dirty18)return true
 const profile=vault18
 writing18=(async()=>{
 try{
 while(dirty18&&profile===vault18){
 dirty18=false
 const json=bundle18()
 if(profile.cloud){
 if(json!==lastWrite18){
 await checkpoint23(profile,json)
 if(!navigator.onLine){cloudError22='Offline. Folio will retry when connected.';throw Error()}
 await write22(profile,json)
 }
 await clearPending23(profile)
 }else if(json!==lastWrite18)await seal18(profile,json)
 lastWrite18=json
 }
 status18('Saved');return true
 }catch{dirty18=true
 if(profile.cloud){await checkpoint23(profile,bundle18());cloudError22=(cloudError22||'Cloud save failed.')+(profile.noDisk?' Export a backup now.':' Recovery saved on this device.')}
 status18('Save failed',true);return false}
 finally{queueMicrotask(()=>{writing18=null})}
 })()
 return writing18
}
function legacy18(){
 try{return !!(localStorage.getItem('folioV1')||localStorage.getItem('folioCopies'))}catch{return false}
}
function privacyMenu(){
 if(vault18?.cloud)return dashboard22()
 const guest=!vault18
 openBox('Privacy & sessions','<div class=private18><div class=intro18><b>'+(guest?'Guest mode · temporary':'Private profile · unlocked')+'</b><p>'+(guest?'Your CV, versions and recovery stay in this tab. Closing, refreshing or 15 minutes of inactivity clears them. Download a copy before leaving.':'Your CV, versions and recovery are encrypted on this browser. Lock before someone else uses this device. The editor locks after 15 minutes of inactivity.')+'</p></div>'+
 (guest&&enabled22?'<button onclick="login22()">Sign in or register for cloud saving</button>':'')+
 (guest?'<button class=primary onclick="pin18(false)">Continue previous CV</button><label class=choice18><input type=checkbox onchange="if(this.checked)pin18(true)"> Remember my CV on this browser</label><small>Use a separate profile ID for each person. Keep Guest mode on shared computers.</small>':'')+
 (guest?'':'<button onclick="changePin20()">Change PIN or passphrase</button>')+'<button onclick="end18()">'+(guest?'End guest session':'Lock and return to Guest mode')+'</button>'+
 (legacy18()?'<div class=legacy18>Older Folio data on this browser is unencrypted. It stays hidden at startup. On a shared computer, remove it after saving your own backup.'+(guest?'<button onclick="older18()">Recover my older draft</button>':'')+'<button onclick="oldMenu18()">Clear older unencrypted data</button></div>':'')+
 (guest?'':'<button class="plain danger" onclick="eraseMenu18()">Delete this profile</button>')+'<small>Local profiles and guest drafts remain on this device. Downloads, browser autofill, clipboard contents and copies you share are separate.</small></div>')
}
function pin18(create){
 openBox(create?'Remember my CV':'Continue previous CV','<form id=pinForm18 class=private18 autocomplete=off><p>'+(create?'Choose a PIN of at least 8 digits or a longer passphrase. Use a unique passphrase for better protection. There is no PIN reset. This saves your draft, versions and recovery on this browser.':'Enter your profile ID and PIN or passphrase. Opening the saved CV replaces this temporary session.')+'</p><label>Profile ID<input id=alias19 maxlength=64 autocomplete=off placeholder="Choose a private nickname" '+(create?'required':'')+'></label><small>'+(create?'Remember this ID. Profiles stay on this browser.':'For a Version 18 profile, leave the ID empty.')+'</small><label>PIN or passphrase<input type=password required maxlength=128 autocomplete=off id=secret18></label>'+
 (create?'<label>Confirm PIN or passphrase<input type=password required autocomplete=off maxlength=128 id=repeat18></label>':'')+
 '<p id=error18 role=status></p><button class=primary>'+(create?'Encrypt and save':'Unlock CV')+'</button><button type=button onclick="privacyMenu()">Back</button></form>')
 const form=$('#pinForm18')
 form.onsubmit=async e=>{
 e.preventDefault()
 if(pending18)return
 const pin=$('#secret18').value,msg=$('#error18'),submit=form.querySelector('.primary')
 if(create&&(pin.trim().length<8||(!/^\d+$/.test(pin)&&pin.trim().length<12))){msg.textContent='Use 8 or more digits or a passphrase of at least 12 characters.';return}
 if(create&&pin!==$('#repeat18').value){msg.textContent='The two entries do not match.';return}
 if(!crypto.subtle){msg.textContent='Encrypted storage needs a secure browser connection.';return}
 pending18=true;submit.disabled=true;msg.textContent='Checking protected storage…'
 try{
 const alias=$('#alias19').value.trim().normalize('NFKC').toLowerCase()
 if(create&&!alias){msg.textContent='Choose a profile ID.';return}
 const id=alias?'profile-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder18.encode(alias))),v=>v.toString(16).padStart(2,'0')).join(''):'owner'
 const row=await record18(null,null,id)
 if(create&&row){msg.textContent='This ID is taken. Choose another or continue your saved CV.';return}
 if(!create&&!row){msg.textContent='Check your profile ID and browser. Leave the ID blank for Version 18.';return}
 const salt=row?.salt||random18(16),key=await derive18(pin,salt)
 if(!modal.open||!form.isConnected||ending18)return
 const profile={id,salt,key,revision:row?.revision??null}
 if(create){
 const json=bundle18()
 await seal18(profile,json)
 if(!modal.open||!form.isConnected||ending18)return
 lastWrite18=json
 }else{
 let decoded
 try{decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},key,row.bytes)}
 catch{msg.textContent='Unable to unlock. Check your PIN or passphrase.';$('#secret18').value='';return}
 if(!modal.open||!form.isConnected||ending18)return
 const data=JSON.parse(new TextDecoder().decode(decoded))
 if((JSON.stringify(d)!==JSON.stringify({...fresh18(),job:''})||named18.length||careerData20.master||careerData20.jobs.length||careerData20.favs.length)&&!confirm('Replace your guest draft, versions and history? Download a backup first if needed.'))return
 replace18(data.draft,data.versions,data.history,data.extras)
 lastWrite18=bundle18()
 }
 vault18=profile;enter19();modal.close();form.remove();status18('Saved');if(create&&legacy18())oldMenu18()
 }catch{msg.textContent='Could not access protected storage. Keep a backup and try again.'}
 finally{pending18=false;submit.disabled=false}
 }
 $('#alias19').focus()
}
function replace18(draft,versions,history,extras){
 careerData20=validateCareer20(extras)
 d=draft;job=d.job||'';named18=versions;snapshots18=history
 previous='';past=[];future=[];editKey=null;mode=0;writerJob=0
 panel(0);render()
}
function older18(){
 openBox('Older draft','<form class=private18 id=older18 autocomplete=off><p>Enter the email and full name from your previous CV to locate that draft. This is a local lookup, not identity verification. Older files have no PIN. Other versions and recovery history stay hidden.</p><label>Full name<input required id=oldName18></label><label>Email<input type=email required id=oldEmail18></label><p role=status id=error18></p><button class=primary>Open as guest</button></form>')
 $('#older18').onsubmit=e=>{
 e.preventDefault()
 try{
 const cv=JSON.parse(localStorage.getItem('folioV1'))
 const same=(a,b)=>a?.trim()&&a.trim().toLowerCase()===b.trim().toLowerCase()
 if(!same(cv.name,$('#oldName18').value)||!same(cv.email,$('#oldEmail18').value))throw Error()
 if(!confirm('Open this previous draft? This replaces this guest session. The old unencrypted copy remains until cleared.'))return
 replace18(cv,[],[]);enter19();modal.close()
 }catch{$('#error18').textContent='No matching older draft with both fields was found.'}
 }
}
async function clearOld18(status){
 localStorage.removeItem('folioV1');localStorage.removeItem('folioCopies')
 await new Promise((resolve,reject)=>{
 const req=indexedDB.deleteDatabase('FolioRecovery')
 req.onsuccess=resolve;req.onerror=()=>reject(req.error)
 req.onblocked=()=>{status.textContent='Close older Folio tabs to finish clearing recovery.'}
 })
}
function oldMenu18(){
 openBox('Clear older data','<div class=private18><p>Delete all unencrypted drafts, saved versions and recovery snapshots from earlier releases in this browser? The current session and PIN-protected profile will remain. Close older Folio tabs first.</p><button id=oldDelete18 class=danger>Delete older data permanently</button><button onclick="privacyMenu()">Cancel</button><small role=status id=oldState18></small></div>')
 $('#oldDelete18').onclick=async e=>{
 const msg=$('#oldState18');e.target.disabled=true
 try{await clearOld18(msg);msg.textContent='Older Folio data removed.'}
 catch{msg.textContent='Could not confirm removal. Check browser storage settings.'}
 }
}
function eraseMenu18(){
 openBox('Delete this profile','<div class=private18><p>This permanently removes the unlocked profile, including its drafts, photos, named versions and recovery history. Other profiles and older unencrypted data are kept.</p><p>Close any other Folio tabs first. Downloaded files are not deleted.</p><label>Type DELETE to confirm<input id=erase18 autocomplete=off></label><button class="danger" id=delete18 disabled>Delete this profile</button><button onclick="privacyMenu()">Cancel</button><small role=status id=eraseStatus18></small></div>')
 $('#erase18').oninput=e=>$('#delete18').disabled=e.target.value!=='DELETE'
 $('#delete18').onclick=async()=>{
 if($('#erase18').value!=='DELETE')return
 const status=$('#eraseStatus18')
 $('#delete18').disabled=true;ending18=true;clearTimeout(delay18)
 try{
 if(writing18)await writing18
 if(!vault18)throw Error()
 await record18('erase',vault18.revision,vault18.id)
 channel18?.postMessage(vault18.id==='owner'?'erase':vault18.id);vault18=null
 resetTab18()
 }catch{ending18=false;status.textContent='Could not confirm complete removal. Reopen your profile and try again.'}
 }
}
function conceal18(){document.documentElement.classList.add('concealed18')}
function resetTab18(){ending18=true;conceal18();location.reload()}
async function end18(automatic=false){
 if(ending18)return
 if(!automatic&&!vault18&&!confirm('End this guest session? Unsaved details, versions and recovery will be lost.'))return
 ending18=true;conceal18()
 if(vault18){
 const saved=await Promise.race([flush18(),new Promise(resolve=>setTimeout(()=>resolve(false),5000))])
 if(!saved&&vault18.cloud)await checkpoint23(vault18,bundle18())
 if(!saved&&!automatic&&!confirm('Latest changes might not be saved. Lock anyway?')){
 ending18=false;document.documentElement.classList.remove('concealed18');return
 }
 }
 if(vault18?.cloud)await Promise.race([client22.auth.signOut({scope:'local'}).catch(()=>{}),new Promise(done=>setTimeout(done,1800))])
 resetTab18()
}
channel18?.addEventListener('message',e=>{if(vault18&&e.data===(vault18.id==='owner'?'erase':vault18.id)&&!ending18)resetTab18()})
const limit18=15*60*1000
function checkIdle18(){
 if(ending18||document.body.classList.contains('welcome19')&&!modal.open){idle18=Date.now();return}
 const left=limit18-(Date.now()-idle18)
 clock19(left);if(left<=0){end18(true);return}
 const notice=$('#idle18')
 if(left<=60000&&!notice){
 const b=document.createElement('button');b.id='idle18';b.textContent=(vault18?'Locking':'Guest session ending')+' in under a minute · Keep editing'
 ;(modal.open?modal:document.body).prepend(b)
 b.onclick=activity18
 }else if(left>60000)notice?.remove()
}
function activity18(){
 if(Date.now()-idle18>=limit18){end18(true);return}
 idle18=Date.now();$('#idle18')?.remove()
}
for(const event of ['pointerdown','keydown','input','wheel','touchstart'])document.addEventListener(event,activity18,{capture:true,passive:true})
setInterval(checkIdle18,1000)
document.addEventListener('visibilitychange',()=>{if(document.hidden){conceal18();flush18()}else{checkIdle18();if(!ending18)document.documentElement.classList.remove('concealed18')}})
window.addEventListener('pagehide',()=>{conceal18();flush18()})
window.addEventListener('pageshow',e=>{if(e.persisted)resetTab18()})
window.addEventListener('beforeunload',e=>{if(!ending18&&vault18&&(dirty18||writing18)){flush18();e.preventDefault();e.returnValue=true}})
const blockAutofill18=root=>{
 for(const el of root.querySelectorAll('input:not([autocomplete]),textarea:not([autocomplete])'))el.autocomplete='off'
}
new MutationObserver(records=>{for(const r of records)for(const el of r.addedNodes)if(el.nodeType===1&&!el.closest('article,#rack,#sheets,#layoutSource')){if(el.matches('input,textarea'))el.autocomplete='off';blockAutofill18(el)}}).observe(document.body,{childList:true,subtree:true})
document.addEventListener('close',e=>{if(e.target===modal&&!modal.open)modal.querySelectorAll('input[type=password],#alias19,#oldName18,#oldEmail18').forEach(x=>x.value='')},true)
