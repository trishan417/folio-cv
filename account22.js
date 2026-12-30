'use strict'
const enabled22=typeof settings22!=="undefined"&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(settings22.url)&&/^sb_publishable_[\w-]+$/.test(settings22.key)
let client22,cloudError22='',busy22=false
const home22=()=>location.origin+location.pathname
function connect22(callback=false){
 if(client22)return client22
 if(!enabled22)throw Error('Cloud sign-in is unavailable.')
 // Only the temporary PKCE verifier survives navigation. Never store login tokens on disk.
 const mem=new Map(),slot='folio22-flow'
 const id=callback?sessionStorage.getItem(slot):crypto.randomUUID()
 if(!id)throw Error('Open the link in the original tab.')
 const storage={
 getItem:k=>k.endsWith('-code-verifier')?sessionStorage.getItem(k):mem.get(k)??null,
 setItem(k,v){if(k.endsWith('-code-verifier')){sessionStorage.setItem(slot,id);sessionStorage.setItem(k,v)}else mem.set(k,v)},
 removeItem(k){mem.delete(k);if(k.endsWith('-code-verifier'))sessionStorage.removeItem(k)}
 }
 client22=supabase.createClient(settings22.url,settings22.key,{auth:{storage,storageKey:'folio22-'+id,flowType:'pkce',detectSessionInUrl:false,autoRefreshToken:true}})
 return client22
}
async function write22(profile,json){
 cloudError22=''
 if(new Blob([json]).size>23000000){cloudError22='Workspace too large. Export a backup and remove older copies.';throw Error()}
 const payload={...JSON.parse(json),display:profile.display,recovery23:profile.secret}
 const table=client22.from('folio_workspaces')
 const query=profile.revision?table.update({payload,revision:crypto.randomUUID()}).eq('owner_id',profile.id).eq('revision',profile.revision):table.insert({payload})
 const {data,error}=await query.select('revision').maybeSingle()
 if(error||!data){
 conflict23=(!error||error.code==='23505');cloudError22=conflict23?'Another device saved a newer version. Open Dashboard to merge both copies.':'Cloud save failed. Check your connection and retry or export your changes.'
 throw Error()
 }
 profile.revision=data.revision;profile.saved=Date.now();conflict23=false
}
function login22(view='login'){
 if(!enabled22||vault18||busy22)return
 const googleOnly=settings22.google&&settings22.email===false
 if(googleOnly)view='login'
 const signup=view==='signup',forgot=view==='forgot',reset=view==='reset'
 const title={login:'Sign in',signup:'Create account',forgot:'Reset password',reset:'Set new password'}[view]
 openBox(title,`<form id=auth22 class=account22><p>Cloud accounts save your CV, photos, history and applications to Supabase. Signing in replaces this temporary session. Export guest work first.</p>
 ${googleOnly?'<button type=button class=primary id=google22>Continue with Google</button><small>New to Folio? Your first sign-in creates your account. You can also close this window and continue as a guest.</small><p role=status></p>':`${reset?'':'<label>Email<input type=email autocomplete=email required name=email></label>'}
 ${forgot?'':'<label>Password<input type=password name=pass maxlength=128 required minlength="'+(signup||reset?10:1)+'" autocomplete="'+(signup||reset?'new':'current')+'-password"></label>'}
 ${signup||reset?'<small>Use at least 10 characters.</small>':''}
 <button class=primary>${title}</button><p role=status></p>
 ${view==='login'?`${settings22.google?'<button type=button id=google22>Continue with Google</button>':''}<button type=button onclick="login22('signup')">Create account</button><button type=button onclick="login22('forgot')">Forgot password?</button>`:reset?'':'<button type=button onclick="login22()">Back to sign in</button>'}`}
 <small>Sessions end on refresh, closing the tab or 15 minutes of inactivity. <a href="privacy.html" target="_blank" rel=noopener>Privacy notice</a></small></form>`)
 const form=$('#auth22'),msg=form.querySelector('[role=status]')
 async function submit(google){
 if(busy22||ending18)return
 if(!navigator.onLine){msg.textContent="Connect to the internet to sign in, or close this window to work as a guest.";return}
 if(!reset&&!forgot&&!document.body.classList.contains('welcome19')&&!confirm('Replace this guest session? Save a backup first.'))return
 busy22=true
 const lock=b=>modal.querySelectorAll('button,input').forEach(el=>el.disabled=b)
 lock(true);modal.oncancel=e=>e.preventDefault();msg.textContent='Connecting…'
 try{
 const auth=connect22().auth,email=form.elements.email?.value.trim(),password=form.elements.pass?.value,redirectTo=home22()
 const response=google?await auth.signInWithOAuth({provider:'google',options:{redirectTo}}):
 forgot?await auth.resetPasswordForEmail(email,{redirectTo:redirectTo+'?recover=1'}):
 reset?await auth.updateUser({password}):
 signup?await auth.signUp({email,password,options:{emailRedirectTo:redirectTo}}):
 await auth.signInWithPassword({email,password})
 if(response.error)throw response.error
 form.reset()
 if(google)return
 if(forgot||signup&&!response.data.session){
 msg.textContent=forgot?'If registered, check your inbox. Open the reset link in this same tab.':'Check your email to confirm your address, then sign in. Open the link in this same tab.'
 return
 }
 await openCloud22()
 }catch(err){msg.textContent=err.status===429?'Too many requests. Try again later.':err.code==='weak_password'?'Please choose a stronger password.':'Unable to connect. Check your login, verification email and connection.'}
 finally{busy22=false;modal.oncancel=null;if(form.isConnected)lock(false)}
 }
 form.onsubmit=e=>{e.preventDefault();submit(googleOnly)}
 if($('#google22'))$('#google22').onclick=()=>submit(true)
}
function letters22(){
 openBox('Cover letters','<div class=account22><button class=primary onclick="mode=2;writing()">Edit current letter</button>'+named18.map((x,i)=>x.cv.letter?'<button onclick="'+(x.cv.package21?'reopen21('+i+')':'restoreCopy('+i+')')+'">'+esc(x.title)+'</button>':'').join('')+'<small>Letters are saved with CV versions. Opening a regular version asks before replacing the draft.</small><button onclick="dashboard22()">Back to dashboard</button></div>')
}
function settingsPanel22(){
 if(!vault18?.cloud)return
 openBox('Profile & privacy',`<div class=account22><div id=profilePic23></div><label>Account photo<input type=file accept="image/png,image/jpeg,image/webp" id=avatarFile23></label><small>This picture appears on the dashboard only. Your CV photo is separate.</small><button id=removePic23>Remove photo</button><label>Display name<input maxlength=80 id=name22></label><button id=update22>Save profile</button><p role=status></p>
 <button id=export22>Export my account data (JSON)</button><small>This file includes personal details, application notes and history. Keep it private.</small>
 <button onclick="secureBackup20()">Encrypted CV backup</button><button onclick="dashboard22()">Back to dashboard</button>
 <button class=danger onclick="delete22()">Delete cloud account</button></div>`)
 $('#name22').value=vault18.display
 let pic=vault18.avatar
 const preview=$('#profilePic23'),save=$('#update22'),file=$('#avatarFile23'),del=$('#removePic23'),msg=modal.querySelector('[role=status]')
 const show=()=>{preview.innerHTML=pic?'<img class=avatar23 alt="Account photo" src="'+pic+'">':'';del.hidden=!pic}
 show()
 del.onclick=()=>{pic='';file.value='';show()}
 file.onchange=async()=>{
 const f=file.files[0];if(!f)return
 save.disabled=true;del.disabled=true
 try{
 if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>12000000)throw Error()
 const image=await createImageBitmap(f),canvas=document.createElement('canvas')
 canvas.width=canvas.height=192
 const size=Math.min(image.width,image.height)
 canvas.getContext('2d').drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,192,192);image.close()
 pic=canvas.toDataURL('image/jpeg',.86);show();msg.textContent='Select Save profile to apply.'
 }catch{msg.textContent='Choose a JPG, PNG or WebP photo under 12 MB.'}
 finally{save.disabled=false;del.disabled=false}
 }
 $('#update22').onclick=async()=>{const msg=modal.querySelector('[role=status]');vault18.avatar=pic;vault18.display=$('#name22').value.trim();lastWrite18='';save18();msg.textContent=await flush18()?'Profile saved':cloudError22||'Save failed'}
 $('#export22').onclick=()=>downloadFile(new Blob([JSON.stringify({email:vault18.email,display:vault18.display,...JSON.parse(bundle18())})],{type:'application/json'}),'json','account data')
}
function delete22(){
 if(!vault18?.cloud)return
 openBox('Delete cloud account',`<div class=account22><p>This permanently deletes your Folio login, cloud CVs, photos, history and application packages. Local profiles and downloaded files are separate. Sign in within five minutes before deleting.</p><label>Type DELETE to confirm<input id=confirm22></label><button class=danger id=erase22 disabled>Delete permanently</button><p role=status></p><button onclick="dashboard22()">Cancel</button></div>`)
 $('#confirm22').oninput=()=>$('#erase22').disabled=$('#confirm22').value!=='DELETE'
 $('#erase22').onclick=async()=>{
 if($('#confirm22').value!=='DELETE'||ending18)return
 const msg=modal.querySelector('[role=status]')
 ending18=true;clearTimeout(delay18);$('#erase22').disabled=true
 try{
 const {error}=await client22.rpc('folio_delete_self')
 if(error)throw error
 await clearPending23(vault18)
 await Promise.allSettled(pending23.map(x=>record18('erase',x.revision,x.slot)))
 channel18?.postMessage(vault18.id);resetTab18()
 }catch{ending18=false;msg.textContent='Deletion unconfirmed. Sign in again and retry.'}
 }
}
async function start22(){
 if(!enabled22){document.querySelector(".login23").hidden=true;return}
 const params=new URLSearchParams(location.search),code=params.get('code')
 if(!code&&!params.has('error'))return
 window.history.replaceState(null,'',location.pathname)
 try{
 loginStage23='auth'
 if(!code)throw Error()
 openBox('Connecting to Folio','<p>Opening your private workspace…</p>')
 modal.querySelector('button').disabled=true;modal.oncancel=e=>e.preventDefault()
 const {error}=await connect22(true).auth.exchangeCodeForSession(code)
 if(error)throw error
 if(params.get('recover')==='1')login22('reset')
 else await openCloud22()
  }catch{if(ending18||vault18)return;login22();
 if(loginStage23!=='auth'){
 const msg=$('#auth22 [role=status]')
 msg.textContent=loginStage23==='data'?'Signed in, but saved data could not be read. Export a copy before making changes.':'Signed in, but the cloud workspace could not be opened. Check your connection and retry.'
 const retry=document.createElement('button');retry.type='button';retry.textContent='Retry workspace';retry.onclick=async()=>{retry.disabled=true;try{await openCloud22()}catch{retry.disabled=false}}
 msg.after(retry)
 if(loginStage23==='data'){
 const raw=document.createElement('button');raw.type='button';raw.textContent='Export saved data';raw.onclick=async()=>{try{const {data:{user}}=await client22.auth.getUser();const row=await fetchRow23(user);const {recovery23,...clean}=row.payload;downloadFile(new Blob([JSON.stringify(clean)],{type:'application/json'}),'json','workspace')}catch{msg.textContent='Export unavailable. Try again online.'}}
 retry.after(raw)
 }
 return
 }
 const alert=$('#auth22 [role=status]');if(alert)alert.textContent=settings22.email===false?'Google sign-in could not finish. Try again in this tab or close to continue as a guest.':'If your email is confirmed, sign in below. For a password reset, request a new link and open it in the original tab.'}finally{modal.oncancel=null}
}
