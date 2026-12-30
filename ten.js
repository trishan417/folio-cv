const professional=[
 ['memberships','Organisation, membership level and dates'],
 ['awards','Award, issuer and year'],
 ['volunteering','Role, organisation, dates and impact'],
 ['training','Placement, employer, dates and skills'],
 ['research','Title, journal or event, year and link'],
 ['interests','Interests and activities'],
 ['declaration','Declaration and date']
]
function professionalFields(){
 return block(2,'Professional & personal sections',professional.map(([key,hint],i)=>
 `<label class=wide>${esc(d.headings?.[10+i]?.trim()||sectionNames[10+i])}<textarea rows=2 placeholder="${hint}" oninput="d.${key}=this.value;render()">${esc(d[key])}</textarea></label>${toolbar()}`).join(''))
}
function organize(){
 const y=modal.open?modal.scrollTop:0
 const filled=new Set(sections({...d,hiddenSections:[]}).map(s=>s[2]))
 openBox('Manage sections',`<p>Drag the handle or use Up and Down. Edit a title to rename it, or clear it to restore the original. Only sections with content appear on your CV.</p><p>Page breaks apply before a section in PDF and Word. In a two-column design each column flows independently.</p>`+
 ordering(d).map((id,i)=>{
 const label=id===7&&d.customTitle||sectionNames[id]||d.more[id-sectionNames.length].title||'Custom section'
 return `<div class="sorter manage" draggable=true data-index="${i}" ondragstart="dragStart(event)" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="dropPart(event)">
 <div class=row><span class=handle title="Drag to move" onpointerdown="touchMove(event)">⠿</span><input type=text maxlength=70 aria-label="${esc(label)} heading" placeholder="${esc(label)}" value="${esc(d.headings?.[id])}" oninput="(d.headings??={})[${id}]=this.value;render()"><button ${i?'':'disabled'} onclick="movePart(${i},-1)">Up</button><button ${i===sectionCount(d)-1?'disabled':''} onclick="movePart(${i},1)">Down</button></div>
 <div class="row flags"><label class=row><input type=checkbox ${d.hiddenSections?.includes(id)?'':'checked'} onchange="toggleSection(${id})">Show</label>
 <label class=row><input type=checkbox ${d.breaks?.includes(id)?'checked':''} onchange="toggleBreak(${id})">New page</label>${filled.has(id)?'':'<small>Empty</small>'}</div></div>`
 }).join('')+'<button class="primary stickyDone" onclick="modal.close();if(page===0)panel(0)">Done</button>')
 modal.scrollTop=y
}
function toggleBreak(id){
 const active=new Set(d.breaks)
 if(active.has(id))active.delete(id);else active.add(id)
 d.breaks=[...active];d.fit=false;render()
}
const sideNames=['Top','Right','Bottom','Left']
function pads(v){return v.margins|| (v.margin?[v.margin,v.margin,v.margin,v.margin]:[63,66,63,66])}
function wordMargins(numbered){
 const margins=numbered&&(d.margins||d.margin)?pads(d).map(n=>Math.round(n*15)):[880,960,880,960]
 return sideNames.map((name,i)=>'w:'+name.toLowerCase()+'="'+margins[i]+'"').join(' ')
}
function marginUI(){
 return `<details id=margins><summary>Page margins ${icon(5)}</summary><div class=tune><p>Adjust each A4 edge in millimetres. Custom margins also apply to Word CVs.</p><div class=edgeGrid>${sideNames.map((name,i)=>{
 const mm=Math.round(pads(d)[i]*25.4/96)
 return `<label>${name}<output>${mm} mm</output><input type=range aria-label="${name} margin" min=10 max=28 value=${mm} oninput="this.previousElementSibling.value=this.value+' mm';setMargin(${i},this.value)"></label>`
 }).join('')}</div><button onclick="delete d.margins;delete d.margin;render();design();$('#margins').open=true">Reset margins</button></div></details>`
}
function setMargin(i,mm){d.margins=[...pads(d)];d.margins[i]=Math.round(mm*96/25.4);render()}
let spacingMessage='',savedZoom=0
function optimize(){d.smart=!d.smart;d.fit=false;render()}
function drawOptimized(){
 const b=$('#smart')
 b.setAttribute('aria-pressed',String(!!d.smart))
 b.textContent=d.smart?'Auto spacing on':'Optimize spacing'
 paint(paper,d,d.theme);paginate()
 if(!d.smart)return
 const base=totalSheets
 let best=d
 // Prefer normal spacing. Tighten only enough to remove overflow, respecting margins and breaks.
 if(base>1){
 const baseGap=d.space||24,baseLeading=d.leading||(d.compact?1.4:d.theme==='ATS'?1.45:1.54)
 for(const [gap,leading] of [[18,1.47],[13,1.4],[9,1.32]]){
 const trial={...d,space:Math.min(baseGap,gap),leading:Math.min(baseLeading,leading)}
 paint(paper,trial,trial.theme);paginate()
 if(totalSheets<base){best=trial;break}
 }
 if(best===d){paint(paper,d,d.theme);paginate();if(balancePages()){spacingMessage='Auto spacing · Balanced the last two pages.';return}}
 }
 spacingMessage=best===d?'Auto spacing · Original spacing fits best.':'Auto spacing · '+base+' pages reduced to '+totalSheets+(totalSheets===1?' page.':' pages.')
}
function expandView(){
 const on=document.body.classList.toggle('expanded')
 if(on){savedZoom=z;z=0}else z=savedZoom
 $('#live').innerHTML=icon(10)+(on?'Exit full screen':'Full screen')
 $('#live').setAttribute('aria-label',on?'Exit full screen':'Full-screen preview')
 size()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&document.body.classList.contains('expanded'))expandView()})
function backupDialog(){
 openBox('Backup & restore',`<p>Save this draft and all named versions, including photos, signatures, job descriptions, letters and hidden entries.</p>
 <button class=primary onclick="secureBackup20()">Create encrypted backup</button>
 <details><summary>Unencrypted backup</summary><button onclick="saveBackup()">Download unencrypted CV backup (.json)</button>
 <p>The file contains personal information and is unencrypted. Keep it private. Career tracker and favourites are only included in encrypted backups.</p></details><p>Encrypted backups include the Master CV, application tracker and favourites. Recovery history is excluded from CV backups. Signed-in accounts sync history to the cloud. The recycle bin is included in encrypted backups.</p><label>Backup passphrase for encrypted files<input type=password autocomplete=off id=restoreKey20></label>
 <label>Restore a Folio backup<input id=backupFile20 type=file accept=".json,application/json" onchange="loadBackup(this)"></label>
 <button onclick="loadBackup(document.querySelector(' #backupFile20'))">Check file again</button><p id=backupStatus role=status></p><button id=restoreBtn disabled>Restore draft</button>`)
}
function saveBackup(){downloadFile(new Blob([JSON.stringify(backupPackage())],{type:'application/json'}),'json','CV backup')}
function cleanBackup(data){
 if(data?.format!=='FolioCV'||![10,11,12].includes(data.version)||!data.draft)throw Error()
 const v=data.draft,clean={}
 const text=(s)=>{if(typeof s!=='string'||s.length>64000000)throw Error();return s}
 const examKeys=('olSchool olYear olIndex olResults alSchool alYear alIndex alStream subject1 subject2 subject3 grade1 grade2 grade3 '+extraExamKeys.join(' ')).split(' ')
 const select=(o,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(o,k)).map(k=>[k,text(o[k])]))
 Object.assign(clean,select(v,['name','role','email','phone','location','link','linkedin','github','summary','skills','projects','certs','languages','customText','customTitle','letter','employer','why','target','job','summaryDraft',...examKeys,...professional.map(x=>x[0])]))
 for(const k of ['name','role','email','phone','location','summary','skills'])text(clean[k])
 if(!themes.includes(v.theme)||!/^#[a-f0-9]{6}$/i.test(text(v.ink)))throw Error()
 if(headerOptions19.includes(v.repeatHeader))clean.repeatHeader=v.repeatHeader;clean.theme=v.theme;clean.ink=v.ink
 const choices={refStyle:refModes,previous:themes,font:fonts,shape:['round','soft','square'],photoPosition:['auto','top','left','right']}
 for(const [k,options] of Object.entries(choices))if(options.includes(v[k]))clean[k]=v[k]
 if(v.photo){
 if(typeof v.photo!=='string'||v.photo.length>2000000||!/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(v.photo))throw Error()
 clean.photo=v.photo
 }
 for(const k of ['fit','compact','smart','showPhoto','contactBelow','olHidden','alHidden','alPending','olPending'])if(typeof v[k]==='boolean')clean[k]=v[k]
 for(const [key,min,max] of [['margin',34,106],['photoSize',60,180],...metrics.map(([k,l,a,b])=>[k,a,b])]){
 if(v[key]!=null){if(!Number.isFinite(v[key])||v[key]<min||v[key]>max)throw Error();clean[key]=v[key]}
 }
 if(v.margins){if(!Array.isArray(v.margins)||v.margins.length!==4||v.margins.some(n=>!Number.isInteger(n)||n<34||n>106))throw Error();clean.margins=v.margins}
  clean.more=(v.more||[]).map(x=>({title:text(x.title),body:text(x.body)}))
 for(const k of ['headFont','nameFont'])if(fonts.includes(v[k]))clean[k]=v[k]
 if(Number.isInteger(v.railWidth)&&v.railWidth>=170&&v.railWidth<=275)clean.railWidth=v.railWidth
 for(const k of ['nvq','university','professionalStudy'])if(v[k])clean[k]=text(v[k])
 const list=(a)=>{if(!Array.isArray(a)||a.length>Math.max(500,sectionCount(clean)))throw Error();return a}
 for(const key of ['order','hiddenSections','breaks'])if(v[key]){
 clean[key]=list(v[key]).filter(n=>Number.isInteger(n)&&n>=0&&n<sectionCount(clean))
 }
 for(const key of ['jobs','edu'])clean[key]=list(v[key]).map(row=>select(row,['title','dates','place','notes','draft','status','gpa','degreeClass']))
 for(const key of ['refs','exams'])clean[key]=list(v[key]||[]).map(row=>list(row).map(x=>x==null?'':text(x)))
 for(const level of ['al','ol'])clean[level+'Extra']=list(v[level+'Extra']||[]).map(o=>({...select(o,examKeys),[level+'Pending']:o[level+'Pending']===true,[level+'Hidden']:o[level+'Hidden']===true}))
 if(v.signature){
 if(typeof v.signature!=='string'||v.signature.length>1800000||!/^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(v.signature))throw Error()
 clean.signature=v.signature
 }
 clean.showSignature=v.showSignature===true
 clean.balance=v.balance!==false
 clean.gaps={}
 for(let i=0;i<sectionCount(clean);i++)if(Number.isInteger(v.gaps?.[i])&&v.gaps[i]>=0&&v.gaps[i]<=64)clean.gaps[i]=v.gaps[i]
 clean.headings={}
 for(let i=0;i<sectionCount(clean);i++)if(v.headings?.[i])clean.headings[i]=text(v.headings[i])
 cleanExtras20(v,clean)
 if(v.package21)clean.package21=validatePackage21(v.package21)
 return clean
}
const spellings={managment:'management',mangement:'management',sucessfully:'successfully',succesfully:'successfully',experiance:'experience',expereince:'experience',responsibile:'responsible',responcible:'responsible',responsiblities:'responsibilities',develope:'develop',developement:'development',recieved:'received',recieve:'receive',acheived:'achieved',achievments:'achievements',maintainance:'maintenance',communciation:'communication',proffesional:'professional',profesional:'professional',knowlege:'knowledge',efficent:'efficient',efficency:'efficiency',organisaton:'organisation',assitant:'assistant',assistand:'assistant',seperate:'separate',teh:'the',implemeted:'implemented',buisness:'business',oppertunity:'opportunity',analysys:'analysis',softwear:'software',sucess:'success',improvment:'improvement',collabrated:'collaborated'}
function corrections(s){
 const out=[],add=(re,replace,why)=>{
 for(const m of s.matchAll(re)){
 const replacement=replace(m)
 if(replacement!==m[0])out.push({index:m.index,before:m[0],after:replacement,why})
 }}
 add(/\b[a-z]+\b/gi,m=>{let w=spellings[m[0].toLowerCase()];if(typeof w!=='string')return m[0];return /^[A-Z]/.test(m[0])?w[0].toUpperCase()+w.slice(1):w},'Spelling')
 add(/\b([a-z]+)[ \t]+\1\b/gi,m=>m[1],'Repeated word')
 add(/\b[Ii] (?:has|is|was been)\b/g,m=>m[0].endsWith('has')?'I have':m[0].endsWith('is')?'I am':'I was','Subject and verb')
 add(/\b([2-9]|[1-9]\d+) year (?:of )?experience\b/gi,m=>m[1]+' years of experience','Plural form')
 add(/\b[Rr]esponsible of\b/g,m=>m[0].slice(0,-2)+'for','Preposition')
 add(/\b[Ii] am work\b/g,()=> 'I work','Verb form')
 add(/\bi\b/g,()=> 'I','Capitalisation')
 add(/\b([aA]) (engineer|analyst|officer|intern|executive|assistant|administrator)\b/gi,m=>m[1]+'n '+m[2],'Article')
 add(/\b([aA])n (developer|designer|manager|consultant|specialist|technician)\b/gi,m=>m[1]+' '+m[2],'Article')
 add(/[ \t]+([,.;!?])/g,m=>m[1],'Punctuation spacing')
 add(/([,;])(?=[A-Za-z])/g,m=>m[1]+' ','Missing space')
 add(/\b([2-9]|[1-9]\d+) years experience\b/gi,m=>m[1]+' years of experience','Possessive form')
 grammar19(add)
 if(lexicon)add(/\b[a-z]{5,24}\b/g,m=>spellings[m[0]]?m[0]:suggestWord(m[0]),'Possible spelling')
 return out
}
let findings=[]
function proofUI(){
 findings=[]
 const check=(object,key,label)=>{
 const value=object[key];if(!value)return
 for(const issue of corrections(value))findings.push({...issue,object,key,label,value})
 }
 for(const [k,label] of [['summary','Summary'],['role','Professional title'],['projects','Projects'],['skills','Skills'],['customText','Custom section'],['letter','Cover letter'],...professional.map(([k],i)=>[k,sectionNames[i+10]])])check(d,k,label)
 d.jobs.forEach((o,i)=>{check(o,'title','Job '+(i+1));check(o,'notes','Job '+(i+1))})
 moreProof20(check)
 return `<details open id=writingCheck><summary>${icon(12)}English writing check · ${findings.length}${icon(5)}</summary><div class=tune>Checks common spelling and grammar errors locally. ${lexicon?'Extended dictionary enabled. Check suggestions for names and technical terms.':'<button onclick="enableDictionary(this)">Check with extended dictionary</button>'}
 ${findings.length?findings.slice(0,12).map((f,i)=>`<div class=fix><small>${f.label} · ${f.why}</small><div>${esc(f.value.slice(Math.max(0,f.index-24),f.index))}<del>${esc(f.before)}</del> <ins>${esc(f.after)}</ins>${esc(f.value.slice(f.index+f.before.length,f.index+f.before.length+24))}</div><button onclick="acceptFix(${i})">Apply suggestion</button></div>`).join(''):'<p>No common issues found.</p>'}</div></details>`
}
function acceptFix(i){
 const f=findings[i]
 if(f.object[f.key]===f.value){f.object[f.key]=f.value.slice(0,f.index)+f.after+f.value.slice(f.index+f.before.length);render()}
 review()
}
