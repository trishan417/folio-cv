const refModes=['Side by side','Stacked','Compact','On request']
function options17(list,current){return list.map(x=>'<option '+(x===current?'selected':'')+'>'+esc(x)+'</option>').join('')}
function refChoice(){return '<label class=wide>Reference layout<select onchange="d.refStyle=this.value;render()">'+options17(refModes,d.refStyle)+'</select><small>ATS and Word stack individual contacts. On request hides all referee details.</small></label>'}
function studyStatus(o,i){
 return '<label class=wide>Qualification status<select onchange="d.edu['+i+'].status=this.value;render()"><option value="">Omit status</option>'+options17(['Completed','In progress','Reading','Pending','Discontinued'],o.status)+'</select></label>'+field('gpa','GPA (optional)',false,false,o,'d.edu['+i+']')+field('degreeClass','Degree class',false,false,o,'d.edu['+i+']')
}
function countOL(value){
 const s=(value||'').toUpperCase().replace(/[\s,;/]+/g,'')
 if(!s)return 'Enter grades as A9 or A5 B3 C1.'
 const groups=s.match(/[ABCSFW]\d+/g)||[]
 if(groups.join('')!==s)return 'Check format · use A5 B3 C1.'
 const n=groups.reduce((a,x)=>a+Number(x.slice(1)),0)
 return (n===9?'':'Check total · ')+n+' of 9 subjects'+(n<9?' · partial results are allowed.':'')
}
document.addEventListener('input',e=>{
 if(e.target.matches('#olList input[oninput*="olResults"]'))e.target.closest('fieldset').querySelector('.count17').textContent=countOL(e.target.value)
})
function achievementUI(o){
 const items=lines(o.notes)
 return '<details class=guide17 open><summary>Achievement builder</summary><div class=tune><label>Start with a duty<select id=duty17 onchange="pickDuty()"><option value="">New achievement</option>'+items.map((x,i)=>'<option value="'+i+'" '+(!i?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><label>What did you do?<input id=action17 placeholder="Maintaining SAP material records" value="'+esc(items[0])+'"></label><label>Scope or frequency (optional)<input id=scope17 placeholder="for two production lines"></label><label>Verified outcome (optional)<input id=impact17 placeholder="Reduced duplicate entries by 12%"></label><small>Use only facts you can support. Leave unknown figures out.</small><div id=example17 aria-live=polite></div><button onclick="insertExample()">Add to draft</button></div></details>'
}
function achievementText(){
 const a=$('#action17')?.value.trim()
 if(!a)return ''
 const strip=s=>s.replace(/[.,;!]+$/,'')
 const scope=strip($('#scope17').value.trim()),result=strip($('#impact17').value.trim())
 return strip(polishLine(a))+(scope?' '+scope:'')+'.'+(result?' '+polishLine(result)+'.':'')
}
function pickDuty(){
 $('.guide17').dataset.changed='1'
 const i=$('#duty17').value
 $('#action17').value=i===''?'':lines(d.jobs[writerJob].notes)[i]
 $('#scope17').value=$('#impact17').value=''
 $('#example17').textContent=achievementText()
}
document.addEventListener('input',e=>{if(e.target.closest('.guide17')){e.target.closest('.guide17').dataset.changed='1';$('#example17').textContent=achievementText()}})
function verified17(){return mode===1&&$('.guide17')?.dataset.changed?achievementText():''}
function mergeExample(body,example){
 if(!example)return body
 const list=lines(body),i=$('#duty17').value
 const original=i===''?'':lines(d.jobs[writerJob].notes)[i]
 const candidates=[original,original&&polishLine(original)].filter(Boolean)
 const at=list.findIndex(x=>candidates.includes(x)||x===example)
 if(at<0)list.unshift(example);else list[at]=example
 return [...new Set(list)].join('\n')
}
function insertExample(){
 const r=$('#result'),ex=achievementText()
 if(!ex){$('#action17').focus();return}
 const undo=$('#revertDraft')
 undo.prior=r.value;undo.disabled=false
 r.value=mergeExample(r.value,ex);keepDraft(r.value);updateDraftStats()
 $('#msg').textContent='Draft updated. Review it before applying to your CV.'
 r.scrollIntoView({block:'center'})
}
// Keep recoverable revisions separate from the live draft and named copies.
let historyDB,lastCheckpoint='',lastStamp=0,historyError=false
function revisions(){
 return historyDB??=new Promise((resolve,reject)=>{
 const open=indexedDB.open('FolioRecovery',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('drafts',{autoIncrement:true})
 open.onerror=()=>reject(open.error);open.onsuccess=()=>resolve(open.result)
 })
}
async function snapshot17(json){
 if(!json||json===lastCheckpoint)return
 lastCheckpoint=json;lastStamp=Date.now()
 try{
 const db=await revisions(),tx=db.transaction('drafts','readwrite'),store=tx.objectStore('drafts')
 tx.onabort=()=>historyError=true
 const latest=store.openCursor(null,"prev")
 latest.onsuccess=()=>{if(latest.result?.value.json===json)return
 store.add({time:Date.now(),json})
 const keys=store.getAllKeys()
 keys.onsuccess=()=>keys.result.slice(0,-10).forEach(k=>store.delete(k))
 }
 }catch{historyError=true}
}
function checkpoint(){
 if(!previous){snapshot17(JSON.stringify(d));return}
 if(previous!==JSON.stringify(d)&&(Date.now()-lastStamp>60000||!document.activeElement?.matches('input,textarea,select')))snapshot17(previous)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)snapshot17(previous)})
async function recoveries(){
 try{
 const db=await revisions(),q=db.transaction('drafts').objectStore('drafts').getAll()
 q.onsuccess=()=>{
 const rows=q.result.reverse()
 openBox('Draft recovery','<p>Up to 10 automatic snapshots on this browser, including photos and private details. Clearing site data removes them.</p>'+(historyError?'<p>Some snapshots could not be saved.</p>':'')+rows.map(({time,json},i)=>{
 const x=JSON.parse(json)
 return '<div class="row restore17"><div><b>'+esc(x.name||'Untitled')+'</b><br>'+esc(x.role)+'<br><small>'+new Date(time).toLocaleString()+' · '+x.jobs.length+' jobs</small></div><button class=push data-recover="'+i+'">Restore</button></div>'
 }).join('')+'<button id=clear17>Clear recovery history</button>')
 modal.querySelectorAll('[data-recover]').forEach(b=>b.onclick=()=>{
 if(!confirm('Restore this snapshot? You can undo this change.'))return
 snapshot17(JSON.stringify(d));d=JSON.parse(rows[b.dataset.recover].json);job=d.job||'';modal.close();panel(0);render()
 })
 $('#clear17').onclick=()=>{if(confirm('Delete all recovery snapshots on this browser? Your current CV and named versions stay saved.')){
 db.transaction('drafts','readwrite').objectStore('drafts').clear();lastCheckpoint='';modal.close()}}
 }
 q.onerror=()=>openBox('Draft recovery','History unavailable. Use Backup &amp; restore.')
 }catch{openBox('Draft recovery','Browser storage unavailable. Use Backup &amp; restore.')}
}
// Move intact sections only when the final pair becomes more evenly filled.
function balancePages(){
 const [a,b]=[...stack.children].slice(-2)
 if(!a||a.querySelector('.columns')||b.querySelector('.columns')||d.breaks?.length)return false
 const bottom=s=>{const p=s.querySelectorAll('.part');return p.length?p[p.length-1].offsetTop+p[p.length-1].offsetHeight:0}
 let moved=false
 while(bottom(a)-bottom(b)>160){
 const parts=a.querySelectorAll('.part'),item=parts[parts.length-1],next=b.querySelector('.part')
 if(parts.length<2||!next||item.querySelector('.continuation')||next.dataset.sid===item.dataset.sid)break
 const diff=bottom(a)-bottom(b),anchor=item.nextSibling
 b.insertBefore(item,next)
 if(Math.abs(bottom(a)-bottom(b))>=diff||bottom(b)>1123-pads(d)[2]||b.scrollHeight>1124){a.insertBefore(item,anchor);break}
 moved=true
 }
 return moved
}
let formScroll=0
function mobileView(){
 const on=document.body.classList.toggle('show')
 $('#mobile').textContent=on?'Edit':'Preview'
 if(on){formScroll=scrollY;z=0;size()}
 window.scrollTo(0,on?0:formScroll)
}
function edit17(node,hit){
 const id=Number(node.dataset.sid??-1)
 if(document.body.classList.contains('expanded'))expandView()
 if(document.body.classList.contains('show'))mobileView()
 panel(0)
 const fields=['summary','jobs[','edu[','projects','skills','certs','languages','customTitle','exams[','refs[',...professional.map(x=>x[0])]
 let target=id===2?$('#alList input'):id===9?$('#refs').closest('details').querySelector('select'):id===8?$('#exams input'):id>=17?$('#moreBlocks').children[id-17]?.querySelector('input'):$('#form [oninput*="d.'+(fields[id]||'name')+'"]')
 if(id===2){
 const part=hit.closest('.part>div>div')||hit
 const label=part.textContent
 if(label.includes(examTitles.ol)||label.includes(examTitles.al)){
 const level=label.includes(examTitles.ol)?'ol':'al'
 target=$('#'+level+'List input')
 }else if($('#otherEdu input'))target=$('#otherEdu input')
 }
 if(id===1||id===2){
 const key=id===1?'jobs':'edu'
 const heading=hit.closest('.row')?.querySelector('b')?.textContent
 const index=d[key].findIndex(x=>x.title===heading)
 if(index>=0)target=$('#form [oninput*="d.'+key+'['+index+'].title"]')
 }
 if(id===9&&hit.closest('.refCard')){
 const i=[...stack.querySelectorAll('.refCard')].indexOf(hit.closest('.refCard'))
 target=$('#refs fieldset:nth-of-type('+(i+1)+') input')||target
 }
 if(!target)return
 for(let p=target;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
 target.focus({preventScroll:true});target.scrollIntoView({block:'center'})
}
stack.addEventListener('click',e=>{
 const part=e.target.closest('.part,.mast')
 if(part&&!e.target.closest('a')&&!window.getSelection().toString())edit17(part,e.target)
})
const pdfPresets={Standard:[1.6,.89],'High quality':[2,.96],Compressed:[1.15,.76]}
function exportControls(){
 return '<div class=export17><label>PDF quality<select id=quality17 onchange="estimate17()">'+options17(Object.keys(pdfPresets),'Standard')+'</select></label><small id=estimate17></small><details><summary>Privacy · hide from this export</summary><div>'+['Exam index numbers','References','Signature','Photo','Contact details and links','Full name'].map((x,i)=>'<label><input type=checkbox data-hide="'+i+'" onchange="estimate17()"> '+x+'</label>').join('')+'</div><small>Only structured fields are hidden. Review free text for personal details. Your draft is unchanged.</small></details><button id=test17 onclick="export17(\'check\')">Check PDF text for ATS</button></div>'
}
function exportCopy(){
 const original=d,hide=i=>modal.querySelector('[data-hide="'+i+'"]')?.checked
 try{
 d=structuredClone(original)
 if(hide(0))for(const level of ['al','ol'])for(const row of attempts(d,level))row[level+'Index']=''
 if(hide(1)){d.refs=[];delete d.refStyle}
 if(hide(2))d.showSignature=false
 if(hide(3))d.showPhoto=false
 if(hide(4))for(const k of ['phone','email','linkedin','github','location','link'])d[k]=''
 if(hide(5))d.name=''
 drawOptimized()
 return {sheets:[...stack.children].map(x=>x.cloneNode(true)),text:plain(),rows:paragraphs(),name:d.name,headings:sections(d).map(x=>x[0])}
 }finally{d=original;drawOptimized();size()}
}
function estimate17(){
 const n=modal.querySelector('[data-hide]:checked')?exportCopy().sheets.length:totalSheets
 const [scale,q]=pdfPresets[$('#quality17').value]
 $('#estimate17').textContent='Rough estimate · '+Math.round(n*scale*scale*(q>.92?80:56))+' KB. Photos and text density affect size.'
 $('[data-file=pdf]').textContent='PDF · '+d.theme+' · '+n+' A4 '+(n===1?'page':'pages')
 $('#saveStatus').replaceChildren()
}
function printCopy(){
 const copy=exportCopy(),old=[...stack.children]
 modal.close();stack.replaceChildren(...copy.sheets);size()
 const restore=()=>{stack.replaceChildren(...old);size()}
 window.addEventListener('afterprint',restore,{once:true})
 try{window.print()}catch{restore()}
}
async function verify17(file,copy){
 const raw=await extractPDF(await file.arrayBuffer())
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const actual=norm(raw)
 const words=[...new Set(copy.text.replace(/^Reference [0-9]+: /gm,'').match(/[\p{L}\p{N}]{2,}/gu)||[])].filter(x=>!/^reference$/i.test(x))
 const lost=words.filter(x=>!actual.includes(norm(x)))
 let cursor=0,order=true
 for(const title of copy.headings){
 const key=norm(title),idx=actual.indexOf(key,cursor)
 if(idx<0){order=false;break}
 cursor=idx+key.length
 }
 return '<div class=report17><b>'+(!actual?'No readable text':lost.length||!order?'Check the extracted text':'PDF text checks passed')+'</b><p>'+ (words.length-lost.length)+' of '+words.length+' distinct terms found · '+(order?'Headings in order':'Check heading order')+'</p>'+(lost.length?'<p>Review missing terms · '+esc(lost.slice(0,12).join(', '))+'</p>':'')+'<details><summary>Extracted PDF text</summary><pre>'+esc(raw)+'</pre></details><small>This checks text and headings, not employer software or hiring outcomes.</small></div>'
}
async function export17(ext){
 const box=$('#saveStatus'),quality=pdfPresets[$('#quality17').value]
 const controls=[...modal.querySelectorAll('button:not(.plain),input,select')]
 controls.forEach(b=>b.disabled=true)
 try{
 const copy=exportCopy(),check=ext==='check',pdf=ext==='pdf'||check
 const file=pdf?await visualPDF(copy.sheets,(i,n)=>box.textContent='Preparing page '+i+' of '+n+'…',quality):ext==='txt'?new Blob([copy.text],{type:'text/plain;charset=utf-8'}):new Blob([docx(copy.rows,true)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
 let report=''
 if(check){
 box.textContent='Reading the generated PDF…'
 try{report=await verify17(file,copy)}catch{report='<p>Could not check this PDF. Review the file manually or try Word.</p>'}
 }
 if(!box.isConnected||!modal.open)return
 const format=pdf?'pdf':ext
 const name=safeName((copy.name||'My')+' CV').slice(0,125)+'.'+format
 const link=showFile(new File([file],name,{type:file.type}),box)
 if(check){box.insertAdjacentHTML('afterbegin',report);box.scrollIntoView({block:'nearest'})}
 else if(window===window.top)link.click()
 else link.classList.add('explicitDownload')
 }catch(e){box.textContent='Export failed. Try a smaller PDF or use Print / Save as PDF.';console.error(e)}
 finally{controls.forEach(b=>b.disabled=false)}
}
