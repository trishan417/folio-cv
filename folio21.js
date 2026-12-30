'use strict'
// The master is profile data. A named version is an independent application snapshot.
function validId21(value){return typeof value==='string'&&/^[a-f0-9-]{36}$/i.test(value)}
function validatePackage21(raw){
 if(!validId21(raw.id))throw Error('Invalid package ID')
 const result={id:raw.id}
 for(const k of ['subject','email','interview','report']){
 if(typeof raw[k]!=='string'||raw[k].length>64000000)throw Error('Invalid package text')
 result[k]=raw[k]
 }
 return result
}
function base21(cv){
 const value=structuredClone(cv)
 for(const k of ['package21','letter','target','employer','why','job','summaryDraft'])delete value[k]
 for(const item of value.jobs)delete item.draft
 return value
}
function usable21(cv){
 return !!(cv&&cv.name.trim()&&sections(cv).some(([,items,id])=>id!==9&&items.length))
}
function packageLink21(x){
 const i=named18.findIndex(y=>x.packageId&&y.cv.package21?.id===x.packageId)
 return i<0?'':'<button class="linked21" onclick="reopen21('+i+')">Review package →</button>'
}
function applications21(){
 const master=careerData20.master
 const stored=named18.map((x,i)=>x.cv.package21?`<button class=item21 onclick="reopen21(${i})"><span>${esc(x.title)}<small>${esc(x.date)} · ${esc(x.cv.theme)}</small></span>→</button>`:'').join('')
 openBox('Applications',`<div class="flow20 app21">
 <div class=master21><small>MASTER CV</small><h3>${master?esc(master.name):'Keep one complete CV'}</h3>
 <p>${master?esc([master.role,master.jobs.length+' work entries',master.edu.length+' qualifications'].filter(Boolean).join(' · ')):'Build or import a CV with your full experience, then save it here. Each vacancy gets its own copy.'}</p>
 <div class=actions19><button onclick="saveMaster21()">${master?'Update from editor':'Save current CV as master'}</button>
 ${master?'<button onclick="loadMaster21()">Edit a copy</button><button class="plain danger" onclick="removeMaster21()">Remove</button>':'<button onclick="modal.close();panel(0)">Edit CV</button><button onclick="startImport()">Import CV</button>'}</div><small id=masterMsg21 role=status></small></div>
 <button class=primary onclick="create21()">Create application from job ad →</button>
 <small>${vault18?'Saved with your profile.':'Guest session only. Use a protected profile or encrypted backup before leaving.'}</small>
 <div class=row><b>Saved packages</b><button class=push onclick="career20()">Job tracker</button></div>${stored||'<p>No packages saved yet.</p>'}
 <button onclick="backupDialog()">Backup &amp; restore</button></div>`)
}
function saveMaster21(){
 if(!usable21(d)){$('#masterMsg21').textContent='Enter your name and at least one CV section in the editor first.';return}
 if(careerData20.master&&!confirm('Replace your Master CV with the current editor content? Saved applications stay unchanged.'))return
 careerData20.master=base21(d);save18();applications21()
 $('#masterMsg21').textContent='Master updated. The vacancy, letter and unfinished writing drafts were excluded.'
}
function loadMaster21(){
 if(!confirm('Load a working copy into the editor? Save your current edits first if needed. Use Update from editor to change the master.'))return
 editCopy21(careerData20.master)
}
function removeMaster21(){
 if(confirm('Move the Master CV to the recycle bin? Your editor, versions and packages stay unchanged.')){
 trash23({title:'Master CV',cv:careerData20.master,date:new Date().toLocaleDateString()},true);delete careerData20.master;save18();applications21()
 }
}
function editCopy21(cv){
 d=structuredClone(cv);job=d.job||'';modal.close();panel(0);render()
}
function guess21(text){
 const label=(re)=>text.match(re)?.[1]?.trim().slice(0,160)||''
 let role=label(/^(?:job title|position|vacancy|role)\s*[:–-]\s*(.+)$/im)
 let company=label(/^(?:company|employer|organi[sz]ation)\s*[:–-]\s*(.+)$/im)
 const head=text.trim().split('\n')[0]?.match(/^(?:we(?:'re| are) hiring:?\s*)?(.{2,85}?)\s+(?:at|@|–|—|\|)\s+(.{2,85})$/i)
 if(head){role||=head[1].trim();company||=head[2].trim()}
 return {role,company}
}
function create21(prior){
 const hasMaster=!!careerData20.master,src=prior?.source||(hasMaster?'master':'editor')
 if(!hasMaster&&!usable21(d)){$('#masterMsg21').textContent='Add your name and some experience, education or skills before creating an application.';return}
 const post=prior?.post??job,guess=guess21(post)
 openBox('New application',`<form class="flow20 app21" id=newApp21>
 <label>Start from<select name=source>${hasMaster?'<option value=master>Master CV</option>':''}<option value=editor ${src==='editor'?'selected':''}>Current editor</option></select></label>
 <label>Job advertisement<textarea required rows=7 name=post maxlength=30000 placeholder="Paste the full job description here">${esc(post)}</textarea></label>
 <div class=pair20><label>Position<input name=role required maxlength=160 value="${esc(prior?.role??guess.role)}"></label><label>Company<input name=company required maxlength=160 value="${esc(prior?.company??guess.company)}"></label></div>
 <small>Check the position and company. The advert guides relevance. New qualifications are never copied from it.</small>
 <label>Why this employer? (optional)<textarea rows=2 name=why maxlength=1000 placeholder="Add one specific reason in your own words.">${esc(prior?.why)}</textarea></label>
 <label class=row><input type=checkbox name=private ${prior&&!prior.private?'':'checked'}> Omit references, exam index numbers and signature</label>
 <small id=newMsg21 role=status>Your original CV stays unchanged. Nothing is sent.</small>
 <div class=row><button type=button onclick="applications21()">Back</button><button class="primary push">Prepare package</button></div></form>`)
 const form=$('#newApp21'),fields=form.elements
 let previousGuess=guess
 fields.post.oninput=()=>{
 const fresh=guess21(fields.post.value)
 for(const k of ['company','role'])if(!fields[k].value||fields[k].value===previousGuess[k])fields[k].value=fresh[k]
 previousGuess=fresh
 }
 form.onsubmit=e=>{
 e.preventDefault()
 const input=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
 const source=input.source==='master'?careerData20.master:d
 if(!usable21(source)||!input.post||!input.company||!input.role){$('#newMsg21').textContent='Check the CV source, vacancy, role and company.';return}
 review21(build21(source,input),input)
 }
}
function terms21(text){
 return [...new Set(text.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g)||[])].filter(t=>!('the and for with who this are our from about your have should will can years required skills experience work role team job must ability strong company their into working duties using responsibilities looking position requirements including preferred such that you has candidate'.split(' ').includes(t)))
}
function build21(source,input){
 const cv=base21(source),{role,company,post,why}=input
 Object.assign(cv,{target:role,employer:company,job:post,why:why||''})
 if(input.private){
 cv.refs=[];delete cv.refStyle;delete cv.signature;cv.showSignature=false
 for(const level of ['ol','al'])for(const row of attempts(cv,level))delete row[level+'Index']
 }
 const visible=id=>!cv.hiddenSections?.includes(id)
 const needs=req19(post),terms=new Set(terms21(role+' '+post)),priority=new Set(terms21(role))
 const score=text=>{
 const s=stripStyle(text)
 return needs.reduce((n,r)=>n+(supported19(r.re,s)?r.weight*4:0),0)+terms21(s).reduce((n,w)=>n+(priority.has(w)?3:terms.has(w)?1:0),0)
 }
 const rank=list=>list.filter(x=>x.trim()).sort((a,b)=>score(b)-score(a))
 const skills=visible(4)?rank(cv.skills.split(/[,;\n]/).map(x=>x.trim())):[]
 if(skills.length)cv.skills=skills.join(', ')
 if(visible(1))for(const x of cv.jobs)if(x.notes)x.notes=rank(x.notes.split('\n')).join('\n')
 for(const [k,id] of [['projects',3],['certs',5]])if(visible(id)&&cv[k])cv[k]=rank(cv[k].split('\n')).join('\n')
 const evidence=rank([...(visible(1)?cv.jobs.flatMap(x=>lines(x.notes)):[]),...(visible(3)?lines(cv.projects):[])]).map(stripStyle)
 const listed=sections(cv).filter(([,a,id])=>id!==9).flatMap(([,items])=>items.flatMap(x=>[x.title,x.body,...(x.bullets||[])].filter(Boolean))).map(stripStyle)
 if(cv.role)listed.push(cv.role)
 const keySkills=skills.filter(x=>score(x)>0).slice(0,4).map(stripStyle)
 const join=xs=>xs.length>1?xs.slice(0,-1).join(', ')+' and '+xs.at(-1):xs[0]||''
 const intro=keySkills.length?'My relevant skills include '+join(keySkills)+'.':''
 const education=visible(2)?cv.edu.find(x=>x.title)?.title:''
 const identity=cv.role||(visible(1)&&cv.jobs.find(x=>x.title)?.title)||''
 if(visible(0)){
 const original=cv.summary.trim()
 const focus=keySkills.length?'Relevant skills include '+join(keySkills)+'.':''
 cv.summary=original?[original,focus&&!keySkills.every(s=>original.toLowerCase().includes(s.toLowerCase()))?focus:''].filter(Boolean).join(' '):[identity&&identity+'.',education&&!identity?'Education includes '+education+'.':'',focus].filter(Boolean).join(' ')
 }
 const report=[],questions=['Why are you applying for the '+role+' role at '+company+'?']
 for(const r of [...needs].sort((a,b)=>b.weight-a.weight)){
 const example=[...evidence,...listed].find(x=>supported19(r.re,x))
 report.push((example?'Found':'Review')+' · '+r.label+' — '+(example?example.slice(0,220):'No supporting example found. Only add it if you have this experience.'))
 if(questions.length<6)questions.push(example?'Describe a time you used '+r.label+'. What was your contribution and what changed?':'How would you approach a task involving '+r.label+'? What related experience could you draw on?')
 }
 if(!report.length)report.push('No recognised skill phrases found. Review the job advertisement manually.')
 if(evidence.length)questions.push('Walk through this example from your CV. What was the outcome?\n“'+evidence[0]+'”')
 if(questions.length<4)questions.push('Which project best demonstrates your readiness for this role?','Describe how you dealt with competing priorities.')
 questions.push('What would you want to learn during your first month at '+company+'?')
 const proof=evidence.slice(0,2).map(x=>'• '+x).join('\n')
 const background=identity?'My background is in '+identity+'.':education?'My education includes '+education+'.':''
 cv.letter=['Dear Hiring Manager,','I am applying for the '+role+' position at '+company+'.'+(why?' '+why:''),[intro||(!proof?background:''),proof?'Examples of my work include\n'+proof:''].filter(Boolean).join('\n\n'),'I would welcome the opportunity to discuss how I could contribute to your team. Thank you for considering my application.','Kind regards,\n'+cv.name].filter(Boolean).join('\n\n')
 cv.package21={id:crypto.randomUUID(),subject:'Application for '+role+' — '+cv.name,email:['Dear Hiring Manager,','Please find attached my CV and cover letter for the '+role+' position at '+company+'.'+(intro?' '+intro:''),'Thank you for your time. I look forward to hearing from you.','Kind regards,\n'+[cv.name,cv.phone,cv.email].filter(Boolean).join('\n')].join('\n\n'),interview:questions.map((q,i)=>(i+1)+'. '+q).join('\n\n'),report:report.join('\n\n')}
 return cv
}
// Rendering uses Folio's existing layout engine synchronously. Never persist the temporary view.
function capture21(cv,letter=false){
 const current=d
 try{
 d=cv
 if(letter)return snapshot(cv.theme,cv.letter)
 drawOptimized()
 return {pages:[...stack.children].map(x=>x.cloneNode(true)),word:docx(paragraphs(),true),text:plain()}
 }finally{d=current;drawOptimized();size()}
}
function reopen21(i){
 const x=named18[i]
 if(x?.cv.package21)review21(structuredClone(x.cv),null,i)
}
function unique21(label){
 const base=label.slice(0,59)
 let title=base,n=2
 while(named18.some(x=>x.title===title))title=base+' '+n++
 return title
}
function store21(cv,title,index){
 const saved=structuredClone(cv),record={cv:saved,title,date:new Date().toLocaleDateString()}
 if(index<0){named18.unshift(record);index=0}else named18[index]=record
 const existing=careerData20.jobs.find(x=>x.packageId===cv.package21.id)
 if(existing)existing.version=title
 else careerData20.jobs.unshift({company:cv.employer,role:cv.target,stage:'Saved',date:'',notes:'',version:title,packageId:cv.package21.id})
 save18()
 return index
}
function review21(cv,input,index=-1){
 const kit=cv.package21,active=i=>!cv.hiddenSections?.includes(i)
 const label=index<0?unique21(cv.target+' · '+cv.employer):named18[index].title
 const box=(name,key,value,n=4)=>'<label>'+esc(name)+'<textarea data-edit="'+key+'" rows="'+n+'" maxlength=150000>'+esc(value)+'</textarea></label>'
 const titles=['CV','Cover letter','Email','Interview','Skills review']
 const panels=[
 `<div class=flow20><div class=pair20><label>Template<select id=theme21>${options17(themes,cv.theme)}</select></label><label>Professional title<input data-edit=role value="${esc(cv.role)}"></label></div>
 ${active(0)?box('Summary','summary',cv.summary):''}
 ${active(4)?box('Skills','skills',cv.skills,3):''}
 ${active(1)?cv.jobs.map((x,i)=>box(x.title||'Experience '+(i+1),'job'+i,x.notes)).join(''):''}
 ${active(3)&&cv.projects?box('Projects','projects',cv.projects):''}
 <small>${input?.private?'References, exam index numbers and signatures omitted. ':''}Check contact details, photo, dates and free text in the preview.</small></div>`,
 box('Letter to '+cv.employer,'letter',cv.letter,15),
 '<label>Subject<input data-edit=subject maxlength=300 value="'+esc(kit.subject)+'"></label>'+box('Application email','email',kit.email,10)+'<button type=button id=copyEmail21>Copy subject and email</button>',
 box('Private practice questions','interview',kit.interview,16),
 '<p>Based on recognised terms in the original CV and vacancy. Check the evidence after editing.</p>'+box('Private notes','report',kit.report,12)+'<details><summary>Original job advertisement</summary><p class=ad21>'+esc(cv.job)+'</p></details>'
 ]
 wideDialog('Application package',`<div class="app21 review21"><div class=heading21><b>${esc(cv.target)}</b> · ${esc(cv.employer)}</div>
 <div class=tabs21>${titles.map((x,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===0)+'">'+x+'</button>').join('')}</div>
 <div class=split21><div><div id=edit21>${panels.map((x,i)=>'<div class="flow20" '+(i?'hidden':'')+'>'+x+'</div>').join('')}</div>
 <label>Package name<input id=title21 maxlength=65 value="${esc(label)}"></label>
 <div class=actions19><button class=primary id=commit21>${index<0?'Save & track':'Save changes'}</button><button id=zip21>Download ZIP</button><button id=return21>${input?'Change job ad':'All applications'}</button></div>
 <small>${vault18?'Saved packages stay in your profile.':'Guest packages expire when the session ends. Keep a backup.'} Review every document. Send only the intended attachments. Nothing is sent automatically.</small>
 <div id=progress21 role=status></div><div id=files21></div></div>
 <div class=preview21><div class=row><b id=pageTitle21>CV preview</b><span class=push id=count21></span></div><div class=paperTray id=tray21></div></div></div></div>`)
 const area=$('.review21'),status=$('#progress21'),tray=$('#tray21'),files=$('#files21'),button=$('#commit21')
 let tab=0,timer,dirty=index<0
 const allowClose=()=>!dirty||confirm("Discard unsaved package edits?")
 const closeBtn=modal.querySelector("button.push.plain")
 if(closeBtn)closeBtn.onclick=()=>{if(allowClose())modal.close()}
 modal.oncancel=e=>{if(area.isConnected&&!allowClose())e.preventDefault()}
 const preview=()=>{
 if(!area.isConnected||!modal.open)return
 const letter=tab===1&&cv.letter.trim()
 const pages=letter?capture21(cv,true):capture21(cv).pages
 $('#pageTitle21').textContent=letter?'Cover letter':'CV preview'
 $('#count21').textContent=pages.length+' A4 '+(pages.length===1?'page':'pages')
 showSheets(tray,pages)
 }
 const change=()=>{
 dirty=true;status.textContent='Unsaved edits';files.replaceChildren();clearTimeout(timer);timer=setTimeout(preview,240)
 }
 area.querySelectorAll('[data-edit]').forEach(el=>el.oninput=()=>{
 const k=el.dataset.edit
 if(k.startsWith('job'))cv.jobs[+k.slice(3)].notes=el.value
 else if(Object.hasOwn(kit,k))kit[k]=el.value
 else cv[k]=el.value
 change()
 })
 $('#theme21').onchange=e=>{cv.theme=e.target.value;change()}
 $('#title21').oninput=change
 area.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 tab=+b.dataset.tab
 area.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 Array.from($('#edit21').children).forEach((x,i)=>x.hidden=i!==tab)
 preview()
 })
 $('#return21').onclick=()=>{
 if(dirty&&!confirm('Discard unsaved package edits and go back?'))return
 if(input)create21(input);else applications21()
 }
 $('#copyEmail21').onclick=async e=>{
 try{await navigator.clipboard.writeText('Subject: '+kit.subject+'\n\n'+kit.email);e.target.textContent='Copied'}
 catch{area.querySelector('[data-edit=email]').select();e.target.textContent='Copy selected text'}
 }
 const valid=()=>{
 if(!cv.letter.trim()||!kit.email.trim()||!kit.subject.trim()){status.textContent='Complete the letter, email and subject before continuing.';return false}
 return true
 }
 button.onclick=async()=>{
 const title=$('#title21').value.trim()
 if(!title||named18.some((x,i)=>i!==index&&x.title===title)){status.textContent='Choose a unique package name.';return}
 if(!valid())return
 index=store21(cv,title,index);dirty=false;button.textContent='Save changes'
 const ok=!vault18||await flush18()
 if(!dirty)status.textContent=ok?'Saved in My versions and linked to the job tracker.':'Storage unavailable. Download a backup before leaving.'
 }
 $('#zip21').onclick=async()=>{
 if(!valid())return
 const controls=area.querySelectorAll('button,input,textarea,select')
 controls.forEach(x=>x.disabled=true);files.replaceChildren()
 try{
 const zip=await archive21(cv,s=>status.textContent=s)
 if(!area.isConnected||!modal.open)return
 const name=safeName([cv.name,cv.target,cv.employer].join(' - ')).slice(0,125)
 status.textContent='ZIP includes private notes. Attach only the CV and cover letter files you choose.'+(dirty?' Use Save & track to keep this package in Folio.':'')
 showFile(new File([zip],name+'.zip',{type:'application/zip'}),files,false).click()
 }catch(e){status.textContent='Package export failed. Save the package and try a simpler template.'}
 finally{controls.forEach(x=>x.disabled=false)}
 }
 modal.scrollTop=0;preview()
}
async function archive21(cv,progress){
 const kit=cv.package21,cvView=capture21(cv),letterPages=capture21(cv,true)
 const pdf=async(pages,label)=>new Uint8Array(await (await visualPDF(pages,(i,n)=>progress(label+' · '+i+' of '+n),[1.6,.89])).arrayBuffer())
 const text=s=>encoder18.encode(s)
 return fflate.zipSync({
 'Attachments/CV.pdf':await pdf(cvView.pages,'CV'),
 'Attachments/CV.docx':cvView.word,
 'Attachments/Cover-letter.pdf':await pdf(letterPages,'Cover letter'),
 'Email-draft.txt':text('Subject: '+kit.subject+'\n\n'+kit.email),
 'Private/Interview-questions.txt':text(kit.interview),
 'Private/Skills-review.txt':text(kit.report)
 },{level:1})
}
