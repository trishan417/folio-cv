'use strict'
let careerData20={jobs:[],favs:[]}
const stages20=['Saved','Applied','Interview','Offer','Rejected','Withdrawn']
const jobKeys20=['company','role','stage','date','notes','version']
function validateCareer20(source){
 const out={jobs:[],favs:[]}
 if(!source)return out
 if(Array.isArray(source.bin23))out.bin23=source.bin23.map(x=>({title:String(x.title),date:String(x.date),removed:Number(x.removed),master:!!x.master,linked:(x.linked||[]).filter(validId21),cv:cleanBackup({format:'FolioCV',version:12,draft:x.cv})}))
 if(!Array.isArray(source.jobs)||!Array.isArray(source.favs))throw Error()
 if(source.master)out.master=cleanBackup({format:"FolioCV",version:12,draft:source.master})
 out.favs=[...new Set(source.favs.filter(x=>themes.includes(x)))]
 out.jobs=source.jobs.map(x=>{
 const row={}
 for(const k of jobKeys20){
 if(typeof x[k]!=='string'||x[k].length>4000)throw Error()
 row[k]=x[k]
 }
 if(validId21(x.link23))row.link23=x.link23
 if(validId21(x.packageId))row.packageId=x.packageId
 if(!stages20.includes(row.stage))throw Error()
 return row
 })
 return out
}
function mergeCareer20(extra){
 for(const x of extra.bin23||[])if(!bin23().some(y=>y.removed===x.removed&&y.title===x.title))bin23().push(x)
 careerData20.favs=[...new Set([...careerData20.favs,...extra.favs])]
 const key=row=>row.packageId||JSON.stringify(jobKeys20.map(k=>row[k]))
 const known=new Set(careerData20.jobs.map(key))
 for(const row of extra.jobs)if(!known.has(key(row))){known.add(key(row));careerData20.jobs.push(row)}
}
function career20(){
 const rows=careerData20.jobs
 openBox('Career tools',`<div class=flow20><button class=primary onclick="applications21()">Master CV &amp; application packages</button><div class=pair20><button onclick="interview20()">Interview practice</button><button onclick="linkedin20()">LinkedIn writer</button></div><button onclick="email19()">Application email</button><h3>Job applications · ${rows.length}</h3>
 <small>${vault18?'Saved in this profile.':'Guest records expire with this session. Create an encrypted backup to keep them.'} These details stay off your CV.</small>
 <div class=pair20><select aria-label="Filter applications" onchange="filter20(this.value)"><option value="">All stages</option>${options17(stages20)}</select><button class=primary onclick="job20()">+ Add application</button></div>
 <div id=log20></div></div>`)
 filter20('')
}
function filter20(stage){
 $('#log20').innerHTML=careerData20.jobs.map((x,i)=>({x,i})).filter(({x})=>!stage||x.stage===stage).sort((a,b)=>(a.x.date||'9999').localeCompare(b.x.date||'9999')).map(({x,i})=>`<div class=card20><div class=row><b>${esc(x.role)}</b><button class=push onclick="job20(${i})">Edit</button></div><p>${esc(x.company)} · ${esc(x.stage)}${x.date?' · Next action '+esc(x.date):''}</p><small>${esc([x.version,x.notes].filter(Boolean).join(' · '))}</small>${packageLink21(x)}</div>`).join('')||'<p>No applications here yet.</p>'
}
function job20(i=-1){
 const x=careerData20.jobs[i]||{role:d.target||d.role,company:d.employer||''}
 openBox(i<0?'New application':'Edit application',`<form id=job20 class=flow20>
 <label>Company<input name=company required maxlength=180 value="${esc(x.company)}"></label><label>Position<input required maxlength=180 name=role value="${esc(x.role)}"></label>
 <div class=pair20><label>Status<select name=stage>${options17(stages20,x.stage)}</select></label><label>Next action date<input type=date name=date value="${esc(x.date)}"></label></div>
 <label>CV version<input list=versionList20 maxlength=140 name=version value="${esc(x.version)}"></label><datalist id=versionList20>${named18.map(y=>'<option value="'+esc(y.title)+'">').join('')}</datalist>
 <label>Notes<textarea rows=4 maxlength=4000 name=notes>${esc(x.notes)}</textarea></label><button class=primary>Save application</button><div class=row><button type=button onclick="career20()">Cancel</button>${i<0?'':'<button type=button id=remove20 class="danger push">Delete</button>'}</div></form>`)
 $('#job20').onsubmit=e=>{
 e.preventDefault()
 const row=Object.fromEntries(new FormData(e.target))
 if(x.link23&&!row.version)row.link23=x.link23
 if(x.packageId&&row.version===x.version)row.packageId=x.packageId
 if(i<0)careerData20.jobs.push(row);else careerData20.jobs[i]=row
 save18();career20()
 }
 if(i>=0)$('#remove20').onclick=()=>{if(confirm('Delete this application?')){careerData20.jobs.splice(i,1);save18();career20()}}
}
function writingBox20(title,text,tip){
 openBox(title,'<div class=flow20><small>'+esc(tip)+'</small><textarea id=careerText20 rows=15 aria-label="Editable draft">'+esc(text)+'</textarea><div class=pair20><button onclick="career20()">Career tools</button><button class=primary id=copy20>Copy text</button></div></div>')
 $('#copy20').onclick=async e=>{const a=$('#careerText20');try{await navigator.clipboard.writeText(a.value);e.target.textContent='Copied'}catch{a.select();e.target.textContent='Copy selected text'}}
}
function interview20(){
 const facts=evidence19(),needs=req19(job),role=d.target||d.role||'this position'
 const questions=['What makes you a good fit for '+role+'? Start with one relevant example.']
 for(const r of needs.sort((a,b)=>b.weight-a.weight).slice(0,5)){
 const proof=facts.find(x=>supported19(r.re,x.x))
 questions.push(proof?'How have you used '+r.label+'? Explain your contribution and the result.\nCV example — '+proof.x.slice(0,170):'This role mentions '+r.label+'. What related skills do you have, and what would you need to learn?')
 }
 for(const x of facts.filter(x=>x.label=== (d.headings?.[1]||'Work Experience')&&x.x.length>28).slice(0,2))questions.push('Your CV says “'+x.x.slice(0,140)+'”. What was the hardest part and how did you measure success?')
 if(!needs.length&&!d.hiddenSections?.includes(4))for(const s of lines(d.skills.replace(/,/g,'\n')).slice(0,3))questions.push('When did you last use '+s+' to solve a problem?')
 questions.push('Tell me about a time you disagreed with a team member. What changed after the discussion?','What would you prioritise in the first month of this role?')
 writingBox20('Interview practice',questions.map((q,i)=>(i+1)+'. '+q).join('\n\n'),'Use CV check to add a job description. Practise with a situation, your actions and a specific result.')
}
function linkedin20(){
 const visible=i=>!d.hiddenSections?.includes(i)
 const skills=visible(4)?ranked19(lines(d.skills.replace(/,/g,'\n'))).slice(0,5):[]
 const role=d.role||(visible(1)&&d.jobs[0]?.title)
 const work=visible(1)?ranked19(d.jobs.flatMap(o=>lines(o.notes))).slice(0,3):[]
 const summary=visible(0)&&d.summary?stripStyle(d.summary):[role?'My professional focus is '+role+'.':'',skills.length?'My skills include '+skills.join(', ')+'.':''].filter(Boolean).join(' ')
 const headline=[role,...skills.slice(0,3)].filter(Boolean).join(' | ')
 if(!headline&&!summary&&!work.length){openBox('LinkedIn writer','<p>Add a professional title, skills or experience to draft your profile.</p>');return}
 writingBox20('LinkedIn writer',[headline&&'Headline\n'+headline,summary&&'About\n'+summary,work.length?'Selected highlights\n'+work.map(x=>'• '+stripStyle(x)).join('\n'):'',skills.length?'Skills\n'+skills.join(' · '):''].filter(Boolean).join('\n\n'),'Drafted from visible CV details. Review any confidential work information before sharing.')
}
// Portable backups use a fresh key and nonce independent of the browser profile.
function b6420(bytes){
 let s=''
 for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return btoa(s)
}
const unpack20=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function lock20(data,pass){
 const salt=random18(16),iv=random18(12),key=await derive18(pass,salt)
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder18.encode(JSON.stringify(data)))
 return {format:'FolioEncrypted',version:1,salt:b6420(salt),iv:b6420(iv),payload:b6420(new Uint8Array(bytes))}
}
async function unseal20(packet,pass){
 if(packet.version!==1||!pass)throw Error()
 const salt=unpack20(packet.salt),iv=unpack20(packet.iv)
 if(salt.length!==16||iv.length!==12)throw Error()
 const key=await derive18(pass,salt)
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,unpack20(packet.payload))))
}
function secret20(change){
 openBox(change?'Change PIN or passphrase':'Encrypted backup',`<form id=key20 class=flow20 autocomplete=off><p>${change?'Your current draft, versions, tracker and recovery will use the new PIN. Existing downloaded backups keep their own passphrases.':'Protect this backup with a separate passphrase. Keep it safe. Folio cannot recover it.'}</p>
 ${change?'<label>Current PIN or passphrase<input type=password required id=current20 autocomplete=off></label>':''}
 <label>${change?'New PIN or passphrase':'Backup passphrase'}<input type=password maxlength=128 required id=new20 autocomplete=new-password></label><small>${change?'Use 8 or more digits or a passphrase with at least 12 characters.':'Use at least 12 characters.'}</small>
 <label>Confirm<input type=password maxlength=128 required id=confirm20 autocomplete=new-password></label><small role=status id=message20></small><button class=primary>${change?'Change PIN':'Encrypt and download'}</button></form>`)
 const form=$('#key20'),msg=$('#message20')
 form.onsubmit=async e=>{
 e.preventDefault()
 const pass=$('#new20').value,old=$('#current20')?.value
 if(pass.trim().length<12&&!(change&&/^\d{8,}$/.test(pass))){msg.textContent='Choose a longer passphrase.';return}
 if(pass!==$('#confirm20').value||old===pass){msg.textContent='Check that both entries match and the new secret is different.';return}
 const btn=form.querySelector('button');if(btn.disabled)return;btn.disabled=true;msg.textContent='Encrypting…'
 try{
 if(!change){
 const json=JSON.stringify(await lock20({...backupPackage(),extras:careerData20},pass))
 if(json.length>64000000){msg.textContent='Backup too large. Reduce photos or the number of saved versions.';return}
 if(form.isConnected&&modal.open)showFile(new File([json],'Folio-private.json',{type:'application/json'}),form,false).click()
 return
 }
 const profile=vault18
 if(!profile||!await flush18())throw Error()
 const row=await record18(null,null,profile.id)
 if(row.revision!==profile.revision)throw Error()
 const key=await derive18(old,row.salt)
 await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},key,row.bytes)
 const salt=random18(16),next={...profile,salt,key:await derive18(pass,salt)}
 if(!form.isConnected||!modal.open||ending18||profile!==vault18)return
 const json=bundle18()
 await seal18(next,json);vault18=next;lastWrite18=json
 if(json!==bundle18())save18()
 if(form.isConnected&&modal.open)openBox('PIN updated','<p>Use your new PIN or passphrase next time you unlock this profile.</p>')
 }catch{msg.textContent=change?'Could not update. Check your current PIN and close other profile tabs.':'Unable to encrypt. Check browser support or try a smaller backup.'}
 finally{btn.disabled=false}
 }
}
function changePin20(){if(vault18)secret20(true)}
function secureBackup20(){secret20(false)}
const olGrades20=['A','B','C','S','W','F']
const subjectNames20=['First Language','Religion','English','Mathematics','History','Science','Business and Accounting Studies','Geography','Civic Education','Art','Music','Drama','ICT','Health and Physical Education','Agriculture','Home Economics','Sinhala','Tamil','Buddhism','Christianity','Islam','Hinduism']
function olTotal20(row){
 const values=(row.olRows||[]).map(x=>x[1])
 return olGrades20.map(g=>{const n=values.filter(x=>x===g).length;return n?g+n:''}).filter(Boolean).join(' ')
}
function ol20(row,i){
 return `<div class="ol20 ${row.olAuto?'auto20':''}"><label class=row><input type=checkbox ${row.olAuto?'checked':''} onchange="olMode20(${i},this)">Calculate from individual subjects</label>
 <div class=subjects20><datalist id=subjects20_${i}>${options17(subjectNames20)}</datalist>
 ${Array.from({length:9},(_,j)=>{
 const [subject,grade]=row.olRows?.[j]||['','']
 return '<div class=pair20><input aria-label="O/L subject '+(j+1)+'" list="subjects20_'+i+'" placeholder="Subject '+(j+1)+'" value="'+esc(subject)+'" oninput="grade20('+i+','+j+',0,this)"><select aria-label="O/L grade '+(j+1)+'" onchange="grade20('+i+','+j+',1,this)"><option value="">Grade</option>'+options17(olGrades20,grade)+'</select></div>'
 }).join('')}
 <label class=row><input type=checkbox ${row.olShow?'checked':''} onchange="attempts(d,'ol')[${i}].olShow=this.checked;render()">Print subjects below the summary</label>
 <output aria-live=polite>${esc(olSummary20(row))}</output></div></div>`
}
function olSummary20(row){
 const names=(row.olRows||[]).map(x=>x[0].trim().toLowerCase()).filter(Boolean)
 const summary=olTotal20(row)
 return (summary?summary+' · '+countOL(summary):'Select your grades to calculate results.')+(new Set(names).size!==names.length?' Check duplicate subjects.':'')+((row.olRows||[]).some(([s,g])=>!!s.trim()!==!!g)?' Complete missing subjects or grades.':'')
}
function olMode20(i,input){
 const row=attempts(d,'ol')[i];row.olAuto=input.checked
 input.closest('.ol20').classList.toggle('auto20',row.olAuto);render()
}
function grade20(i,j,k,input){
 const row=attempts(d,'ol')[i]
 row.olRows??=Array.from({length:9},()=>['',''])
 row.olRows[j][k]=input.value
 input.closest('.ol20').querySelector('output').textContent=olSummary20(row);render()
}
const lists20=['Template','Disc','Circle','Square','Dash'],rules20=['Template','Solid','Dashed','Double','None'],fonts20=['Template','Arial','Georgia','Verdana','Tahoma','Times New Roman']
const validColor20=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)
function cleanExtras20(v,out){
 for(const [i,row] of attempts(v,'ol').entries()){
 const target=attempts(out,'ol')[i]
 if(row.olRows)target.olRows=Array.from({length:9},(_,j)=>{
 const [s,g]=row.olRows[j]||['','']
 return [typeof s==='string'?s.slice(0,250):'',olGrades20.includes(g)?g:'']
 })
 target.olAuto=row.olAuto===true;target.olShow=row.olShow===true
 }
 for(const [k,choices] of [['list20',lists20],['rule20',rules20],['edge20',['solid','dashed','double','dotted']]])if(choices.includes(v[k]))out[k]=v[k]
 if(validColor20(v.borderColor20))out.borderColor20=v.borderColor20
 if(Number.isInteger(v.border20)&&v.border20>=0&&v.border20<=10)out.border20=v.border20
 out.typography20={}
 for(let i=0;i<sectionCount(out);i++){
 const t=v.typography20?.[i]
 if(!t)continue
 const obj=out.typography20[i]={}
 if(fonts20.includes(t.font))obj.font=t.font
 if(validColor20(t.color))obj.color=t.color
 for(const k of ['body','heading'])if(Number.isInteger(t[k])&&t[k]>=12&&t[k]<=28)obj[k]=t[k]
 }
}
function border20(){
 return `<details class=wide><summary>Photo border</summary><div class=tune><label>Width <output>${d.border20||0} px</output><input type=range min=0 max=10 value="${d.border20||0}" oninput="d.border20=+this.value;this.previousElementSibling.value=this.value+' px';render()"></label><div class=pair20><label>Colour<input type=color value="${d.borderColor20||d.ink}" oninput="d.borderColor20=this.value;render()"></label><label>Line<select onchange="d.edge20=this.value;render()">${options17(['solid','dashed','double','dotted'],d.edge20)}</select></label></div></div></details>`
}
function design20(){
 return `<button class="wide galleryButton20" onclick="gallery20()">Browse all designs &amp; favourites</button><details><summary>Section fonts, bullets &amp; dividers</summary><div class=tune>
 <small>Visual templates only. ATS keeps its standard formatting.</small>
 <div class=pair20><label>Bullets<select onchange="d.list20=this.value;render()">${options17(lists20,d.list20)}</select></label><label>Divider<select onchange="d.rule20=this.value;render()">${options17(rules20,d.rule20)}</select></label></div>
 <label>Section<select id=sid20 onchange="type20(+this.value)">${Array.from({length:sectionCount(d)},(_,i)=>'<option value="'+i+'">'+esc(d.headings?.[i]||sectionNames[i]||d.more[i-17].title||'Custom')+'</option>').join('')}</select></label><div id=type20>${type20(0,true)}</div></div></details>`
}
function type20(id,initial=false){
 const obj=d.typography20?.[id]||{}
 const html=`<label>Font<select onchange="setType20('font',this.value)">${options17(fonts20,obj.font)}</select></label><div class=pair20>${['heading','body'].map(k=>'<label>'+ (k==='body'?'Body':'Heading')+' size<select onchange="setType20(&quot;'+k+'&quot;,+this.value)"><option value=0>Auto</option>'+Array.from({length:17},(_,i)=>'<option value="'+(12+i)+'" '+(obj[k]===12+i?'selected':'')+'>'+(12+i)+' px</option>').join('')+'</select></label>').join('')}</div><label class=row>Heading colour<input type=color value="${obj.color||d.ink}" oninput="setType20('color',this.value)"></label><button onclick="if(d.typography20)delete d.typography20[${id}];type20(${id});render()">Reset this section</button>`
 if(initial)return html
 $('#type20').innerHTML=html
}
function setType20(k,v){
 const styles=d.typography20??={}
 ;(styles[$('#sid20').value]??={})[k]=v;render()
}
function style20(el,v,t){
 if(t==='ATS')return
 const photo=el.querySelector('.portrait')
 if(photo&&v.border20)photo.style.setProperty('border',v.border20+'px '+(v.edge20||'solid')+' '+(v.borderColor20||v.ink),'important')
 for(const part of el.querySelectorAll('.part[data-sid]')){
 const obj=v.typography20?.[part.dataset.sid]||{},h=part.querySelector('h4')
 if(obj.font&&obj.font!=='Template')for(const x of [part,h])x.style.setProperty('font-family',obj.font,'important')
 if(obj.heading)h.style.setProperty('font-size',obj.heading+'px','important')
 if(obj.body)part.lastElementChild.style.setProperty('font-size',obj.body+'px','important')
 if(obj.color)h.style.setProperty('color',obj.color,'important')
 if(v.list20&&v.list20!=='Template')for(const ul of part.querySelectorAll('ul'))ul.style.setProperty('list-style-type',v.list20==='Dash'?'"–  "':v.list20.toLowerCase(),'important')
 if(v.rule20&&v.rule20!=='Template'){
 h.classList.add('customRule20')
 h.style.setProperty('border-bottom',v.rule20==='None'?'none':(v.rule20==='Double'?'3px ':'1px ')+v.rule20.toLowerCase()+' currentColor','important')
 }
 }
}
function gallery20(){
 wideDialog('Template gallery','<div class=bar20><label class=row><input type=checkbox id=favOnly20 onchange="tiles20()"> Favourites only</label><small>Sample content · select a design to apply it to your CV</small></div><div id=tiles20></div>')
 modal.classList.add('full20');modal.addEventListener('close',()=>modal.classList.remove('full20'),{once:true})
 tiles20()
}
function tiles20(){
 const box=$('#tiles20'),favs=careerData20.favs
 box.innerHTML=''
 for(const theme of themes.filter(t=>!$('#favOnly20').checked||favs.includes(t))){
 const tile=document.createElement('div');tile.className='tile20'
 tile.innerHTML='<div class=sample20><article inert></article></div><div class=row><button class=primary>'+theme+'</button><button class=push aria-label="Favourite '+theme+'" aria-pressed="'+favs.includes(theme)+'">'+(favs.includes(theme)?'★':'☆')+'</button></div>'
 box.append(tile);paint(tile.querySelector('article'),{...sample,theme},theme)
 tile.querySelector('.primary').onclick=()=>{modal.close();choose(theme)}
 tile.querySelector('.sample20').onclick=()=>tile.querySelector('button').click()
 tile.querySelector('.push').onclick=e=>{
 if(favs.includes(theme))favs.splice(favs.indexOf(theme),1);else favs.push(theme)
 e.currentTarget.setAttribute('aria-pressed',favs.includes(theme));e.currentTarget.textContent=favs.includes(theme)?'★':'☆'
 save18();if($('#favOnly20').checked)tiles20()
 }
 }
 if(!box.childElementCount)box.textContent='Star a design in the full gallery to see it here.'
}
function moreProof20(check){
 for(const k of ['languages','nvq','university','professionalStudy','customTitle','location'])check(d,k,k)
 for(const [i,x] of d.edu.entries())for(const k of ['title','place','notes','degreeClass'])check(x,k,'Education '+(i+1))
 d.jobs.forEach((x,i)=>check(x,'place','Company '+(i+1)))
 for(const level of ['al','ol'])for(const x of attempts(d,level)){
 for(const k of level==='al'?['alSchool','alStream','subject1','subject2','subject3','alDistrict']:['olSchool','olSubjects'])check(x,k,level==='al'?'A/L':'O/L')
 if(level==='ol')for(const row of x.olRows||[])check(row,0,'O/L subject')
 }
 for(const x of d.exams||[])for(const k of [0,1,2])check(x,k,'Other exam')
 for(const x of d.refs||[])check(x,1,'Referee role')
 for(const x of d.more||[]){check(x,'title','Custom heading');check(x,'body','Custom section')}
 for(const k of Object.keys(d.headings||{}))check(d.headings,k,'Heading')
}
async function proof20(){
 openBox('Proofread CV','<p id=waiting20>Checking English spelling, grammar and repeated text…</p>')
 const waiting=$('#waiting20')
 if(!lexicon)try{const r=await fetch('./words.json');if(r.ok)lexicon=new Set(await r.json())}catch{}
 if(!waiting.isConnected||!modal.open)return
 proofUI()
 const list=findings.slice()
 openBox('Proofread CV','<div class=flow20><p>'+list.length+' suggestions across CV fields and the cover letter, including hidden entries. '+(lexicon?'Review names and technical terms carefully.':'Dictionary unavailable. Basic rules only.')+'</p>'+qualityReport()+'<button class=primary id=fix20>Apply selected suggestions</button><small id=applied20 role=status></small><div>'+list.map((f,i)=>'<label class=issue20><input type=checkbox value="'+i+'"><span><small>'+esc(f.label)+' · '+esc(f.why)+'</small><br>'+esc(f.value.slice(Math.max(0,f.index-28),f.index))+'<del>'+esc(f.before)+'</del> <ins>'+esc(f.after)+'</ins>'+esc(f.value.slice(f.index+f.before.length,f.index+f.before.length+28))+'</span></label>').join('')+'</div></div>')
 $('#fix20').disabled=!list.length
 $('#fix20').onclick=()=>{
 let n=0
 const selected=[...modal.querySelectorAll('.issue20 input:checked')].map(x=>list[+x.value]).sort((a,b)=>b.index-a.index)
 const seen=new Map()
 for(const f of selected){
 const obj=f.object,val=obj[f.key]
 if(!seen.has(obj))seen.set(obj,new Map())
 const bound=seen.get(obj).get(f.key)??Infinity
 if(f.index+f.before.length>bound||val.slice(f.index,f.index+f.before.length)!==f.before)continue
 obj[f.key]=val.slice(0,f.index)+f.after+val.slice(f.index+f.before.length)
 seen.get(obj).set(f.key,f.index);n++
 }
 if(n){render();panel(page===3?3:0);openBox('Proofreading complete','<p>Applied '+n+' changes. Use Undo to revert the batch.</p><button onclick="proof20()">Check again</button>')}
 else $('#applied20').textContent='Select a suggestion first.'
 }
}
function spill20(){
 const last=stack.lastElementChild
 const small=totalSheets>1&&last&&[...last.querySelectorAll('.part')].every(e=>e.offsetTop+e.offsetHeight<410)
 const overflow=[...stack.children].some(s=>s.scrollWidth>795||s.scrollHeight>1124)
 $('#spill20').innerHTML=(small||overflow)?'<button class=wide onclick="fit20()">'+(overflow?'Check A4 overflow':'Short final page')+' · Review fit</button>':''
}
function fit20(){
 const original=d,base=totalSheets,margin=pads(d),last=stack.lastElementChild
 const words=last.innerText.trim().split(/\s+/).length
 const heading=last.querySelector('h4')?.textContent||'last section'
 let best
 try{
 const gaps=d.space||24,leading=d.leading||1.5
 for(const [space,line,trim] of [[20,1.48,0],[16,1.44,0],[14,1.4,8],[11,1.34,14]]){
 d={...original,smart:false,fit:false,space:Math.min(gaps,space),leading:Math.min(leading,line),margins:margin.map((x,i)=>i%2?x:Math.min(x,Math.max(38,x-trim)))}
 drawOptimized()
 if(totalSheets<base&&[...stack.children].every(s=>s.scrollWidth<=795&&s.scrollHeight<=1124)){
 best={space:d.space,leading:d.leading,margins:d.margins,count:totalSheets};break
 }
 }
 }finally{d=original;drawOptimized();size()}
 openBox('A4 fit review','<div class=flow20><p>Page '+base+' starts with '+esc(heading)+' and has roughly '+words+' words.</p>'+(best?'<b>'+base+' → '+best.count+' pages</b><p>Use '+best.space+' px section spacing, '+best.leading+' line height and '+best.margins[0]+' / '+best.margins[2]+' px top and bottom margins. All text and font sizes stay unchanged.</p><button class=primary id=fitAccept20>Apply spacing</button>':'<p>No safe reduction found with these settings. '+(d.breaks?.length?'Check your manual breaks first.':'Try shortening the longest entry or reducing photo size.')+'</p><button onclick="organize()">Review sections and breaks</button><button onclick="modal.close();panel(2)">Shorten a draft</button>')+'</div>')
 if(best)$('#fitAccept20').onclick=()=>{const {count,...settings}=best;Object.assign(d,settings,{fit:false,smart:false});modal.close();render();if(page===1)design()}
}
function compare20(){
 if(!named18.length){openBox('Compare versions','<p>Save at least one named version to compare it with the current draft.</p><button onclick="versions()">My versions</button>');return}
 const choices=[{title:'Current draft',cv:d},...named18]
 wideDialog('Compare versions','<div class=pair20>'+[0,1].map(i=>'<label>Version '+(i+1)+'<select id=pick20_'+i+'>'+choices.map((x,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+esc(x.title)+'</option>').join('')+'</select></label>').join('')+'</div><p id=diff20></p><div class=compareGrid id=compare20></div>')
 function run(){
 const original=d
 const pair=[0,1].map(i=>choices[$('#pick20_'+i).value].cv)
 let views
 try{views=pair.map(v=>{d=v;drawOptimized();return {lines:plain().split('\n').filter(Boolean),pages:[...stack.children].map(x=>x.cloneNode(true)),theme:v.theme}})}
 finally{d=original;drawOptimized();size()}
 const box=$('#compare20');box.replaceChildren()
 const diffs=views.map((view,i)=>{
 const other=[...views[1-i].lines]
 const diff=view.lines.filter(line=>{const n=other.indexOf(line);if(n===-1)return true;other.splice(n,1);return false})
 const div=document.createElement('div');div.innerHTML='<b>'+esc(view.theme)+' · '+view.pages.length+' A4</b><div class=diff20>'+diff.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div><div class=paperTray></div>'
 box.append(div);return diff.length
 })
 $('#diff20').textContent='Unique lines · first CV '+diffs[0]+' · second CV '+diffs[1]+'. Check order and appearance below.'
 views.forEach((v,i)=>showSheets(box.children[i].querySelector('.paperTray'),v.pages))
 }
 $('#pick20_0').onchange=$('#pick20_1').onchange=run;run()
}
let install20,ready20=false
function footer20(){
 return '<footer class=links20><b>Folio 23</b><button onclick="help20()">Install &amp; offline</button>'+['FAQ','Privacy','About'].map(x=>'<a href="'+x.toLowerCase()+'.html" target="_blank" rel="noopener">'+x+'</a>').join('')+'</footer>'
}
function help20(){
 openBox('Help & installation','<div class=flow20><p id=offline20>'+(ready20?'Offline files are ready in this browser.':'Offline readiness has not been confirmed. Open Folio online first and allow browser storage.')+'</p><p>In Chrome or Edge, use the browser menu to install Folio. In Safari on iPhone, use Share and Add to Home Screen. Availability depends on your browser.</p><p>Installed copies use Guest mode too. Save a protected profile or backup before you close the app. Some writing features need a browser model.</p>'+(install20?'<button class=primary id=install20>Install Folio</button>':'')+footer20().replace('<button onclick="help20()">Install &amp; offline</button>','')+'</div>')
 if(install20)$('#install20').onclick=async e=>{const prompt=install20;install20=null;e.target.remove();await prompt.prompt()}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install20=e})
window.addEventListener('load',async()=>{
 if(!('serviceWorker' in navigator))return
 try{
 await navigator.serviceWorker.register('./sw.js',{scope:'./'})
 await navigator.serviceWorker.ready
 ready20=true
 if($('#offline20'))$('#offline20').textContent='Offline files are ready in this browser.'
 }catch{}
})
