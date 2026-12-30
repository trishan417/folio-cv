'use strict'
// Local recovery is encrypted with a random key kept in the user's private cloud row.
let syncing23=false,applying23=false,loginStage23='',pending23=[],conflict23=false
const storageLimit23=23000000
const bytes23=s=>new Blob([s]).size
const mb23=n=>(n/1e6).toFixed(2)+' MB'
function unpack23(p){
 const clean=draft=>cleanBackup({format:'FolioCV',version:12,draft})
 const draft=clean(p.draft)
 const versions=(p.versions||[]).map(v=>({title:String(v.title),date:String(v.date),cv:clean(v.cv)}))
 const history=(p.history||[]).slice(0,10).map(h=>({time:Number(h.time),json:JSON.stringify(clean(JSON.parse(h.json)))}))
 const avatar=typeof p.avatar==='string'&&p.avatar.length<150000&&/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(p.avatar)?p.avatar:''
 return {draft,versions,history,avatar,extras:validateCareer20(p.extras),display:String(p.display||'').slice(0,80)}
}
async function openCloud22(){
 loginStage23='auth'
 const {data:{user},error}=await client22.auth.getUser()
 if(error||!user||ending18)throw Error()
 loginStage23='load'
 const profile={cloud:true,id:user.id,email:user.email,slot:'pending23:'+user.id+':'+crypto.randomUUID()}
 const row=await fetchRow23(profile)
 const p=row?.payload||{draft:fresh18(),versions:[],history:[],extras:{jobs:[],favs:[]}}
 loginStage23='data'
 const data=unpack23(p)
 profile.display=data.display;profile.avatar=data.avatar;profile.revision=row?.revision
 profile.secret=p.recovery23||b6420(random18(32))
 profile.key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(profile.secret),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt'])
 if(!p.recovery23){
 loginStage23='setup'
 await write22(profile,JSON.stringify(p))
 }
 if(ending18||vault18)return
 cloudError22='';conflict23=false
 replace18(data.draft,data.versions,data.history,data.extras)
 vault18=profile;lastWrite18=bundle18();profile.saved=Date.now()
 enter19();activity18();status18('Connected')
 try{pending23=await pendingList23(profile)}catch{profile.noDisk=true}
 if(!ending18)dashboard22()
}
async function fetchRow23(me,columns='revision,payload'){
 const {data,error}=await client22.from('folio_workspaces').select(columns).eq('owner_id',me.id).maybeSingle()
 if(error)throw error
 return data
}
async function pendingList23(me){
 const db=await database18(),prefix='pending23:'+me.id+':'
 const keys=await new Promise((resolve,reject)=>{
 const q=db.transaction('profiles').objectStore('profiles').getAllKeys()
 q.onsuccess=()=>resolve(q.result.filter(k=>typeof k==='string'&&k.startsWith(prefix)))
 q.onerror=()=>reject(q.error)
 })
 const list=[]
 for(const slot of keys){
 const row=await record18(null,null,slot)
 if(row&&slot!==me.slot)list.push({slot,time:row.time,revision:row.revision})
 }
 return list.sort((a,b)=>b.time-a.time)
}
async function checkpoint23(me,json){
 try{
 const iv=random18(12),revision=crypto.randomUUID()
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},me.key,encoder18.encode(JSON.stringify({json,display:me.display})))
 await record18({iv,bytes,revision,time:Date.now()},me.diskRev??null,me.slot)
 me.diskRev=revision;me.noDisk=false
 }catch{me.noDisk=true}
}
async function clearPending23(me){
 if(!me.diskRev)return
 try{await record18('erase',me.diskRev,me.slot);me.diskRev=null}catch{}
}
async function restorePending23(i){
 const me=vault18,item=pending23[i],notice=$('#recoveryMsg23')
 try{
 const row=await record18(null,null,item.slot)
 if(!row||row.revision!==item.revision)throw Error()
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},me.key,row.bytes)
 const data=JSON.parse(new TextDecoder().decode(raw))
 if(ending18||me!==vault18||!notice.isConnected)return
 if(!confirm('Restore this workspace? Your current draft will be kept in My CVs. Versions and applications will merge.'))return
 merge23(unpack23({...JSON.parse(data.json),display:data.display}))
 if(await flush18()){
 await record18('erase',row.revision,item.slot);pending23.splice(i,1);dashboard22()
 }else dashboard22()
 }catch{notice.textContent='Unable to open this recovery. It may have been updated in another tab. Sign in again to refresh.'}
}
async function discardPending23(i){
 const x=pending23[i]
 if(!confirm('Permanently remove this encrypted recovery from this device?'))return
 try{await record18('erase',x.revision,x.slot);pending23.splice(i,1);dashboard22()}
 catch{$('#recoveryMsg23').textContent='Recovery changed. Sign in again to refresh.'}
}
function merge23(incoming){
 if(vault18?.cloud){vault18.display=incoming.display;vault18.avatar=incoming.avatar}
 const current=structuredClone(d)
 if(JSON.stringify(current)!==JSON.stringify(incoming.draft))named18.unshift({title:unique21('Before recovery'),date:new Date().toLocaleDateString(),cv:current})
 if(incoming.extras.master){
 if(!careerData20.master)careerData20.master=incoming.extras.master
 else if(!same23(careerData20.master,incoming.extras.master))incoming.versions.push({title:'Recovered Master CV',date:new Date().toLocaleDateString(),cv:incoming.extras.master})
 }
 const versions=mergeCopies(copies(),incoming.versions,incoming.extras)
 mergeCareer20(incoming.extras)
 replace18(incoming.draft,versions,[...incoming.history,...snapshots18].slice(0,10),careerData20)
 save18()
}
function installRow23(me,row){
 if(!row||me.secret!==row.payload.recovery23)throw Error()
 const next=unpack23(row.payload)
 applying23=true
 try{
 replace18(next.draft,next.versions,next.history,next.extras)
 me.revision=row.revision;me.display=next.display;me.avatar=next.avatar;me.saved=Date.now()
 lastWrite18=bundle18();dirty18=false;conflict23=false;cloudError22=''
 status18('Synced')
 }finally{applying23=false}
}
async function sync23(manual=false){
 const me=vault18
 if(!me?.cloud||syncing23||ending18||writing18)return
 const safe=()=>manual||(!document.hidden&&!modal.open&&!document.activeElement?.matches('input,textarea,select,[contenteditable]'))
 if(!safe()||(!manual&&dirty18))return
 const rev=me.revision
 syncing23=true
 try{
 const marker=await fetchRow23(me,'revision')
 if(!marker)throw Error()
 if(marker.revision!==rev){
 const row=await fetchRow23(me)
 if(!safe()||me!==vault18||rev!==me.revision||writing18||ending18||(!manual&&dirty18))return
 const local=dirty18?unpack23(JSON.parse(bundle18())):null
 if(local&&!confirm('Merge changes? Your local draft will open in the editor and the cloud draft will be saved in My CVs.'))return
 installRow23(me,row)
 if(local){merge23(local);await flush18()}
 }else if(manual&&dirty18)await flush18()
 else if(!dirty18&&me===vault18&&!writing18)status18('Synced')
 if(manual&&modal.open)dashboard22()
 }catch{
 if(me===vault18&&!ending18){if(!conflict23)cloudError22='Could not refresh cloud data. Check your connection and retry.'
 status18('Sync paused',true);if(manual&&modal.open)dashboard22()}
 }finally{syncing23=false}
}
window.addEventListener('online',()=>dirty18?flush18():sync23())
window.addEventListener('focus',()=>sync23())
setInterval(()=>sync23(),60000)
function same23(a,b){
 const norm=draft=>JSON.stringify(cleanBackup({format:'FolioCV',version:12,draft}))
 try{return norm(a)===norm(b)}catch{return false}
}
function bin23(){return careerData20.bin23??=[]}
function trash23(x,master=false){
 const linked=[]
 careerData20.jobs.forEach(j=>{
 if(x.cv.package21?j.packageId===x.cv.package21.id:!master&&j.version===x.title){
 j.link23=crypto.randomUUID();linked.push(j.link23);delete j.packageId;j.version=''
 }
 })
 bin23().unshift({...structuredClone(x),master,linked,removed:Date.now()})
}
function removeCopy(i){
 const x=named18[i]
 if(!x||!confirm('Move this CV to the recycle bin? Linked applications will stay in the tracker.'))return
 trash23(x);named18.splice(i,1);save18();versions()
}
function restoreBin23(i){
 const [x]=bin23().splice(i,1)
 if(x.master&&!careerData20.master)careerData20.master=x.cv
 else{
 const title=unique21(x.title)
 if(x.cv.package21&&named18.some(v=>v.cv.package21?.id===x.cv.package21.id))x.cv.package21.id=crypto.randomUUID()
 named18.unshift({title,date:x.date,cv:x.cv})
 careerData20.jobs.forEach(j=>{
 if(x.linked.includes(j.link23)&&!j.version){delete j.link23;j.version=title;if(x.cv.package21)j.packageId=x.cv.package21.id}
 })
 }
 save18();recycle23()
}
function eraseBin23(i){
 if(!confirm('Permanently delete this copy from the recycle bin?'))return
 bin23().splice(i,1);save18();recycle23()
}
function recycle23(){
 openBox('Recycle bin',`<div class=account22><p>${vault18?'Deleted versions stay here until you delete them permanently.':'Guest items disappear when the session ends.'} Restoring a copy keeps any newer version.</p>
 ${bin23().map((x,i)=>'<div class=trash23><div><b>'+esc(x.title)+'</b><small>'+new Date(x.removed).toLocaleDateString()+'</small></div><button onclick="restoreBin23('+i+')">Restore</button><button class=danger onclick="eraseBin23('+i+')">Delete forever</button></div>').join('')||'<p>Your recycle bin is empty.</p>'}
 <button onclick="versions()">My CVs</button></div>`)
}
function dashboard22(){
 const me=vault18
 if(!me?.cloud)return
 const size=bytes23(bundle18()),ratio=Math.min(100,Math.round(100*size/storageLimit23))
 const name=me.display||d.name||me.email.split('@')[0]
 const tile=(label,detail,action,i)=>'<button onclick="'+action+'">'+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({12:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',4:'M12 2l3 7h7l-5 5 2 7-7-4-7 4 2-7-5-5h7Z',9:'M2 7h20v14H2zM8 7V3h8v4M2 12h20M12 11v3',2:'M2 5h20v14H2zM2 5l10 8 10-8',3:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',7:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7'})[i]+'"></path></svg><b>'+label+'</b><small>'+esc(detail)+'</small></button>'
 const saved=me.saved?new Date(me.saved).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''
 openBox('My dashboard',`<div class="account22 dash23">
 <div class=who23>${me.avatar?'<img class=avatar23 alt="Account photo" src="'+me.avatar+'">':'<span>'+esc(name.slice(0,1).toUpperCase())+'</span>'}<div><h3>${esc(name)}</h3><small>${esc(me.email)}</small></div><button onclick="settingsPanel22()">Profile &amp; privacy</button></div>
 <div class=sync23><div><b>${esc(cloudError22||(!navigator.onLine?'Offline':dirty18?'Changes pending':writing18?'Saving…':'Connected · '+saved))}</b><small>${me.noDisk?'Device recovery unavailable. Export a backup.':me.diskRev?'Encrypted recovery on this device':'Auto-sync on · checks every minute while idle'}</small></div><button onclick="sync23(true)">${conflict23?'Merge changes':dirty18?'Retry save':'Sync now'}</button></div>
 ${pending23.map((v,i)=>'<div class=trash23><div><b>Unsaved recovery</b><small>'+new Date(v.time).toLocaleString()+'</small></div><button onclick="restorePending23('+i+')">Restore</button><button onclick="discardPending23('+i+')">Discard</button></div>').join('')}<p id=recoveryMsg23 role=status></p>
 <button class="primary continue23" onclick="modal.close()">Continue editing <span>→</span></button>
 <div class=tiles22>
 ${tile('My CVs',named18.length+(named18.length===1?' version':' versions'),'versions()',12)}
 ${tile('Master CV',careerData20.master?.name||'Set up master','applications21()',4)}
 ${tile('Applications',careerData20.jobs.length+' tracked jobs','career20()',9)}
 ${tile('Cover letters','Review drafts','letters22()',2)}
 ${tile('Version history',snapshots18.length+(snapshots18.length===1?' snapshot':' snapshots'),'recoveries()',3)}
 ${tile('Recycle bin',bin23().length+' deleted','recycle23()',7)}
 </div>
 <div class=storage23><b>Cloud workspace</b><span>${mb23(size)} / 23 MB</span><progress max=100 value="${ratio}"></progress><small>Estimated size including photos, history and bin. Sign out on shared devices.</small></div>
 <div class=foot23><button onclick="backupDialog()">Backup &amp; restore</button><button onclick="end18()">Sign out</button></div></div>`)
}
function themes23(){return ['Editorial',...themes.filter(t=>t!=='Editorial')]}
function useTheme23(i){modal.close();enter19();choose(themes23()[i]);panel(0)}
function gallery23(){
 openBox('Choose a design','<div class=gallery23>'+themes23().map((t,i)=>'<button onclick="useTheme23('+i+')"><div inert aria-hidden="true"><article></article></div>'+esc(t)+'</button>').join('')+'</div>')
 modal.querySelectorAll('.gallery23 article').forEach((a,i)=>paint(a,structuredClone(sample),themes23()[i]))
}
function how23(){
 openBox('How it works','<div class=account22><h3>1. Start with your details</h3><p>Import your existing CV or start with a guided form. Guests can work without signing in.</p><h3>2. Choose a design</h3><p>Adjust the photo, page spacing and section order. Open Applications to tailor a copy to a job.</p><h3>3. Review and download</h3><p>Check each A4 page and export a PDF, Word document or plain text. Export before leaving a guest session.</p><button class=primary onclick="guide19(0)">Build my CV →</button></div>')
}
