const headerOptions19=['Off','Name','Name and title','Name and contact details']
function headerTools19(){
 return '<details><summary>Header on later pages '+icon(5)+'</summary><div class=tune><label>From page 2 onward<select onchange="d.repeatHeader=this.value;render()">'+options17(headerOptions19,d.repeatHeader)+'</select></label><small>Applies to the A4 preview, PDF and print. Word and text keep their simple reading order.</small></div></details>'
}
function addHeader19(sheet){
 const i=headerOptions19.indexOf(d.repeatHeader)
 if(i<1)return
 const second=i===2?d.role:i===3?[d.email,d.phone].filter(Boolean).join(' · '):''
 if(!d.name&&!second)return
 const row=document.createElement('div')
 row.className='running19';row.innerHTML='<b>'+esc(d.name)+'</b><span>'+esc(second)+'</span>'
 sheet.append(row)
}
function clock19(left){
 const sec=Math.max(0,Math.ceil(left/1000)),clock=$('#clock19')
 clock.textContent=(vault18?'Locks in ':'Ends in ')+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 clock.classList.toggle('near19',sec<=60)
}
function shade19(){
 const dark=document.body.classList.toggle('night19')
 $('#shade19').setAttribute('aria-pressed',dark)
 $('#shade19').title=dark?'Switch to light mode':'Switch to dark mode'
}
function home19(){
 if(location.hash==='#receive'){enter19();return}
 $('#home19').innerHTML=`<div class=hero19><div class=copy19>
 <div class=kicker19><i></i> Free CV builder</div>
 <h1>Build a CV that<br><em>feels like you.<svg viewBox="0 0 350 22" aria-hidden="true"><path d="M4 18Q154 -6 343 10" fill="none" stroke="#f58065" stroke-width="6" stroke-linecap="round"/></svg></em></h1>
 <p>Choose a design, tailor your experience to the job and download a polished A4 CV.</p>
 <div class=start19><button class=primary onclick="guide19(0)">Build my CV <span>→</span></button><button onclick="enter19();startImport()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>Import a CV</button></div>
 <div class=quick19><button onclick="enter19()">Open blank editor</button><button onclick="pin18(false)">Unlock saved CV</button></div>
 </div><div class=stage19>
 <svg class=swirl23 viewBox="0 0 540 560" aria-hidden="true"><g fill="none" stroke="#afe8d1" opacity=".38">${Array.from({length:10},(_,i)=>'<ellipse cx="239" cy="273" rx="'+(220+8*i)+'" ry="'+(258+8*i)+'" transform="rotate(45 239 273)"/>').join('')}</g><path fill="#ff9171" d="M448 16Q449 67 495 70Q450 72 448 122Q445 73 402 70Q446 67 448 16"/><path fill="#ffe6a3" d="M494 96Q495 117 515 119Q496 121 494 142Q492 121 473 119Q493 118 494 96"/></svg>
 <div class=paper19 aria-hidden=true inert><article></article></div>
 <button class=badge23 onclick="useTheme23(exIndex19)"><span>＋</span> Use this design</button>
 <div class=switch19><button aria-label="Previous design" onclick="example19(-1)">←</button><button id=style19 onclick="gallery23()" aria-label="Browse all designs"></button><button aria-label="Next design" onclick="example19(1)">→</button></div>
 </div></div><div class=links23><button onclick="gallery23()">Browse all designs</button><button onclick="how23()">How it works</button></div><div class=perks19><div>${icon(12)}<b>39 CV designs</b><span>Explore classic, creative and ATS layouts.</span></div><div>${icon(4)}<b>Writing help</b><span>Turn your experience into clear bullet points.</span></div><div>${icon(9)}<b>PDF, Word and text</b><span>Preview your pages before exporting.</span></div></div>`
 $('#home19').insertAdjacentHTML('beforeend',footer20())
 example19(0)
}
let exIndex19=0
function example19(delta){
 const styles=themes23()
 exIndex19=(exIndex19+delta+styles.length)%styles.length
 const t=styles[exIndex19]
 $('#style19').textContent=t+'  ·  '+(exIndex19+1)+' / '+styles.length
 paint($('.paper19 article'),{...sample,skills:sample.skills+', Accessibility',projects:'Created a mobile booking prototype and tested it with five participants.'},t)
}
function enter19(){
 if(!document.body.classList.contains('welcome19'))return
 document.body.classList.remove('welcome19');$('#home19').replaceChildren()
 window.scrollTo(0,0);activity18();clock19(limit18);size()
}
function guide19(step){
 enter19()
 if(step===0)modal.addEventListener('close',()=>{if(page===0)panel(0)},{once:true})
 const titles=['Introduce yourself','Add your experience','Choose your layout']
 const content=[
 field('name','Full name')+field('role','Professional title')+field('email','Email')+field('phone','Phone'),
 field('skills','Skills, separated by commas')+field('summary','A short introduction',true,true)+'<p>Starting your career? Include coursework, placement experience or a project.</p>'+field('projects','Projects and results',true,true),
 '<label>Template<select onchange="choose(this.value)">'+options17(themes,d.theme)+'</select></label><label>Target vacancy (optional)<textarea rows=5 oninput="job=this.value;render()">'+esc(job)+'</textarea></label><p>Use Content for education and work history, then CV check to review your application.</p>'
 ]
 openBox(titles[step],'<div class=wizard19><small>Step '+(step+1)+' of 3 · Guest mode</small><progress value="'+(step+1)+'" max=3></progress>'+content[step]+'<div class=row><button onclick="'+(step?'guide19('+(step-1)+')':'modal.close()')+'">'+(step?'Back':'Skip guide')+'</button><button class="primary push" onclick="'+(step===2?'modal.close();panel(0)':'guide19('+(step+1)+')')+'">'+(step===2?'Open my CV':'Continue')+'</button></div></div>')
 modal.scrollTop=0;panel(0)
}
function grip19(k,i){
 if(d[k].length<2)return ''
 return `<div class="wide grip19" data-kind="${k}" data-index="${i}" draggable=true><b>⠿ &nbsp;${k==='jobs'?'Experience':'Qualification'} ${i+1}</b><button aria-label="Move entry up" ${i?'':'disabled'} onclick="move19('${k}',${i},${i-1})">↑</button><button aria-label="Move entry down" ${i+1===d[k].length?'disabled':''} onclick="move19('${k}',${i},${i+1})">↓</button></div>`
}
let drag19
document.addEventListener('dragstart',e=>{
 const g=e.target.closest('.grip19')
 if(!g)return
 drag19=g;e.dataTransfer.setData('text/plain',g.dataset.index);e.dataTransfer.effectAllowed='move'
})
document.addEventListener('dragover',e=>{
 const g=e.target.closest('.grip19')
 if(!drag19||!g||g.dataset.kind!==drag19.dataset.kind)return
 e.preventDefault();g.classList.add('over19')
})
document.addEventListener('dragleave',e=>e.target.closest('.grip19')?.classList.remove('over19'))
document.addEventListener('dragend',()=>{drag19=null;document.querySelectorAll('.over19').forEach(x=>x.classList.remove('over19'))})
document.addEventListener('drop',e=>{
 const g=e.target.closest('.grip19')
 if(!drag19)return
 e.preventDefault()
 if(g&&g.dataset.kind===drag19.dataset.kind)move19(g.dataset.kind,+drag19.dataset.index,+g.dataset.index)
 drag19=null
})
function move19(k,a,b){
 if(!['jobs','edu'].includes(k)||!d[k][a]||!d[k][b]||a===b)return
 const selected=d.jobs[writerJob]
 d[k].splice(b,0,d[k].splice(a,1)[0]);writerJob=Math.max(0,d.jobs.indexOf(selected))
 const box=k==='edu'?$('#otherEdu'):document.querySelectorAll('.fields')[2]
 box.innerHTML=entries(k);render();box.querySelectorAll('.grip19')[b]?.scrollIntoView({block:'nearest'})
}
function grammar19(add){
 add(/\b(experience|expertise|proficiency) on (using |managing |building |maintaining )/gi,m=>m[1]+' in '+m[2],'Preposition')
 add(/\b([Ss]killed|[Pp]roficient) (?:with using|in using|at using)\b/g,m=>m[1]+' in','Concise wording')
 add(/\b([Ii]) (?:am|was) responsible to (manage|prepare|lead|support|create|maintain)\b/g,m=>m[1]+' '+(m[0].includes('was')?({manage:'managed',prepare:'prepared',lead:'led',support:'supported',create:'created',maintain:'maintained'})[m[2]]:m[2]),'Direct verb')
 add(/\b([Mm]anaged|[Ll]ed|[Ss]upervised) team of\b/g,m=>m[1]+' a team of','Missing article')
 add(/\b([2-9]|\d{2,}) (project|report|customer|record|employee|client|team|month|week|department)\b/gi,m=>m[1]+' '+m[2]+'s','Check plural')
 add(/\b([Ee]ach|[Ee]very) (days|weeks|months|years)\b/g,m=>m[1]+' '+m[2].slice(0,-1),'Singular after each or every')
 add(/\b([Hh]ave|[Hh]as|[Hh]ad) (went|did|wrote|took|gave|ran|began)\b/g,m=>m[1]+' '+({went:'gone',did:'done',wrote:'written',took:'taken',gave:'given',ran:'run',began:'begun'})[m[2]],'Past participle')
 add(/\b([Ww]orking|[Ww]orked) as (engineer|analyst|officer|assistant|intern|developer|designer|manager|consultant)\b/g,m=>m[1]+' as '+(/^[aeiou]/.test(m[2])?'an ':'a ')+m[2],'Missing article')
 add(/\b([Ii]) have been (work|manage|develop|support|maintain)\b/g,m=>m[1]+' have been '+m[2].replace(/e$/,'')+'ing','Continuous verb')
 add(/\b([Ii]) (?:am|was) having (\d+ years)/g,m=>m[1]+' '+(m[0].includes('was')?'had':'have')+' '+m[2],'Verb form')
}
function writingTools19(){
 return '<div class=actions19><button onclick="shorten19()">Shorten draft</button><button onclick="email19()">Application email</button><button onclick="tailor19()">Tailor CV</button></div>'
}
function concise19(s){
 return s.replace(/\bin order to\b/gi,'to').replace(/\bon a (daily|weekly|monthly|yearly) basis\b/gi,'$1').replace(/\bdue to the fact that\b/gi,'because').replace(/\bfor the purpose of\b/gi,'for').replace(/\ba total of (?=\d)/gi,'').replace(/\b(?:various different|a variety of different)\b/gi,'various').replace(/\butiliz(ed|ing|e)\b/gi,(_,x)=>x==='ing'?'using':x==='ed'?'used':'use').replace(/\bparticipated in the development of\b/gi,'helped develop').replace(/\bin collaboration with\b/gi,'with').replace(/\bprovided assistance to\b/gi,'assisted').replace(/\bin the event that\b/gi,'if').replace(/\bat the present time\b/gi,'currently').replace(/\bwith regard to\b/gi,'about').replace(/\bprior to\b/gi,'before').replace(/(^|[.!?]\s+)([a-z])/g,(_,a,b)=>a+b.toUpperCase())
}
function shorten19(){
 const r=$('#result'),old=r.value
 if(!old.trim()){$('#msg').textContent='Write or generate a draft first.';return}
 const parts=old.split('\n').map(concise19)
 let next=parts.join('\n')
 if(mode!==2){
 const units=mode===1?parts:next.split(/(?<=[.!?])\s+(?=[A-Z])/)
 if(units.length>2){
 const priority=ranked19(units),keep=new Set([units[0],...units.filter(s=>/\d/.test(s)),...priority.slice(0,Math.ceil(units.length*.65))])
 next=units.filter(s=>keep.has(stripStyle(s).trim())||keep.has(s)).join(mode===1?'\n':' ')
 }
 }
 if(next.length>=old.length){$('#msg').textContent='No shorter wording found. Try Short length and Draft from CV.';return}
 const b=$('#revertDraft');b.prior=old;b.disabled=false
 r.value=next;keepDraft(next);updateDraftStats();$('#msg').textContent='Removed '+(old.length-next.length)+' characters. Check the shortened draft or undo.'
}
// Weight recognised requirements and show the source of every match.
const skills19=[...concepts,'Microsoft Office|MS Office','WordPress','HTML','CSS','React','Node[.]js','Java','C\\+\\+','C#','TypeScript','AWS','Azure','Linux','Git','AutoCAD','Salesforce','Figma','Photoshop','SAP QM','SAP FI','SAP SD','SAP S/4HANA','data entry','data governance','material master','financial reporting','payroll','budgeting','logistics','supply chain','customer relations','digital marketing','sales','technical support','troubleshooting','networking','quality control','time management','problem solving','English','Sinhala','Tamil']
function req19(post){
 const requests=[]
 const lines=post.slice(0,30000).split(/[;\n!?]|\.\s+/).map(s=>s.trim()).filter(Boolean)
 for(const group of skills19){
 const re=new RegExp('(?:^|[^a-z0-9])(?:'+group+')(?![a-z0-9])','i')
 let chosen
 for(const s of lines){
 if(!re.test(s)||/not required|not necessary|no need for/i.test(s))continue
 const weight=/preferred|desirable|bonus|nice to have|advantage/i.test(s)?1:/required|must|essential|mandatory|minimum/i.test(s)?3:2
 if(!chosen||chosen.weight<weight)chosen={label:group.split('|')[0].replaceAll('\\','').replace('[.]','.'),weight,re}
 }
 if(chosen)requests.push(chosen)
 }
 if(requests.some(x=>x.label==='SAP PP'))return requests.filter(x=>x.label!=='production planning')
 return requests
}
function supported19(re,s){
 const m=re.exec(s)
 return !!m&&!/\b(no|not|without|lack of|never|learning|unfamiliar with)\b[^.;]{0,40}$/i.test(s.slice(0,m.index+1))
}
function evidence19(){
 return reviewSections().flatMap(([label,items,id])=>id===9?[]:items.flatMap(o=>[...(o.bullets||[]),o.body,o.title].filter(x=>typeof x==='string'&&x.trim()).map(x=>({label,x:stripStyle(x)}))))
}
function matchUI19(){
 return '<div class=match19><b>Job match</b><label>Job description<textarea rows=4 placeholder="Paste the vacancy, including requirements" oninput="job=this.value;render();matchTerms()">'+esc(job)+'</textarea></label><div id=score19></div><div class=actions19><button class=primary onclick="tailor19()">Tailor a copy</button><button onclick="email19()">Application email</button></div></div>'
}
function refreshMatch19(){
 const node=$('#score19')
 if(!node)return
 const needs=req19(job),facts=[{label:'Professional title',x:d.role||''},...evidence19()]
 if(!needs.length){node.textContent=job.trim()?'No recognised requirements to score. See keyword coverage below.':'Paste a job description to compare it with your visible CV.';return}
 let hit=0,total=0
 const proof=needs.map(({label,re,weight})=>{
 const item=facts.find(f=>supported19(re,f.x))
 total+=weight;if(item)hit+=weight
 return '<li><b>'+esc(label)+'</b> · '+['','Preferred','Mentioned','Required'][weight]+'<br>'+ (item?esc(item.label+' — '+item.x.slice(0,150)):'No example found')+'</li>'
 }).join('')
 node.innerHTML='<strong>'+Math.round(100*hit/total)+'% job match</strong><progress value="'+hit+'" max="'+total+'"></progress><p>'+hit+' of '+total+' points. Required skills count 3, other mentions 2 and preferred skills 1. Only recognised terms are scored. This estimate cannot judge proficiency or hiring chances.</p><details><summary>See evidence for '+needs.length+' terms</summary><ul>'+proof+'</ul></details>'
}
function ranked19(items){
 const needs=req19(job)
 const score=s=>needs.reduce((n,r)=>n+(supported19(r.re,s)?r.weight:0),0)
 const ordered=ranked(items)
 return items.slice().sort((a,b)=>score(b)-score(a)||ordered.indexOf(stripStyle(a).trim())-ordered.indexOf(stripStyle(b).trim()))
}
function tailor19(){
 if(!job.trim()){openBox('Target vacancy','<label>Job description<textarea id=post19 rows=7></textarea></label><button class=primary onclick="usePost19()">Compare with my CV</button>');return}
 const work=structuredClone(d),changes=[],visible=i=>!d.hiddenSections?.includes(i)
 const rankBlock=(obj,k,label,separator='\n')=>{
 const old=obj[k]||'',list=old.split(separator===', '?/[,;\n]/:'\n').map(s=>s.trim()).filter(Boolean)
 if(list.length<2)return
 const order=ranked19(list)
 if(order.some((s,i)=>s!==list[i])){
 obj[k]=order.join(separator);changes.push([label,obj[k]])
 }
 }
 if(visible(4))rankBlock(work,'skills','Skills',', ')
 if(visible(1))work.jobs.forEach((o,i)=>rankBlock(o,'notes',o.title||'Job '+(i+1)))
 if(visible(3))rankBlock(work,'projects','Projects')
 const source=visible(0)?(d.summary||'').trim():''
 let summary=''
 if(source){
 const sentences=source.split(/(?<=[.!?])\s+(?=[A-Z])/)
 summary=ranked19(sentences).map(concise19).join(' ')
 }else if(visible(0)){
 const skills=visible(4)?(work.skills||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).slice(0,4):[]
 const role=d.role||(visible(1)?work.jobs[0]?.title:'')
 if(role&&skills.length)summary=role+' with skills in '+(skills.length===1?skills[0]:skills.slice(0,-1).join(', ')+' and '+skills.at(-1))+'.'
 }
 if(summary&&summary!==source){work.summary=summary;delete work.summaryDraft;changes.unshift(['Summary',summary])}
 if(!changes.length){openBox('Tailor a copy','<p>No useful reordering found. Add relevant skills, projects or experience, or try a more detailed job description.</p><button onclick="modal.close();panel(0)">Edit CV</button>');return}
 openBox('Review tailored CV','<div class=wizard19><p>These sections were reordered or shortened using your visible CV. Check the wording. Your current CV stays unchanged.</p>'+changes.map(([label,value])=>'<div class=change19><b>'+esc(label)+'</b><p>'+esc(value)+'</p></div>').join('')+'<label>Version name<input id=title19 maxlength=65 value="'+esc((d.target||d.role||'Application').slice(0,40)+' · tailored '+(named18.length+1))+'"></label><small>'+(vault18?'Saved in your profile.':'Guest copies expire when the session ends. Export before leaving.')+'</small><button id=apply19 class=primary>Save to My versions</button><small id=reply19 role=status></small></div>')
 $('#apply19').onclick=()=>{
 const title=$('#title19').value.trim()
 if(!title||named18.some(v=>v.title===title)){$('#reply19').textContent='Choose a unique version name.';return}
 named18.unshift({title,date:new Date().toLocaleDateString(),cv:work});save18()
 openBox('Tailored copy ready','<p>Find it in My versions. To try it now, open the copy. You can undo to return to your draft.</p><button class=primary id=try19>Open tailored CV</button>')
 $('#try19').onclick=()=>{d=structuredClone(work);job=d.job||'';modal.close();panel(0);render()}
 }
}
function usePost19(){
 const text=$('#post19').value.trim()
 if(!text)return
 job=text;render();modal.close();panel(3)
}
function email19(){
 openBox('Application email','<div class=wizard19><label>Position<input id=position19 value="'+esc(d.target||d.role)+'"></label><label>Employer<input id=company19 value="'+esc(d.employer)+'"></label><label>Recipient name (optional)<input id=person19></label><button id=draft19>Generate draft</button><label>Subject<input id=subject19></label><label>Email<textarea rows=9 id=message19></textarea></label><small id=mailnote19>Check the facts and attach your CV before sending. Folio does not send email.</small><div class=actions19><button class=primary id=copy19>Copy email</button><button id=saveMail19>Save text</button></div></div>')
 const result=$('#message19'),subject=$('#subject19'),note=$('#mailnote19')
 $('#draft19').onclick=()=>{
 const position=$('#position19').value.trim(),company=$('#company19').value.trim(),name=$('#person19').value.trim()
 if(!position){note.textContent='Enter a position to generate your draft.';return}
 const work=d.hiddenSections?.includes(1)?[]:d.jobs.flatMap(x=>lines(x.notes))
 const example=stripStyle(ranked19(work)[0]||'').trim()
 const past=/^(?:managed|maintained|developed|handled|created|coordinated|supported|led|wrote|built|improved|reduced|implemented|prepared|tested|delivered|provided|designed|redesigned|translated|helped|processed|analysed|analyzed|oversaw|automated|organised|trained|monitored)\b/i.test(example)
 const exampleLine=!example?'':past?'In my previous work, I '+example[0].toLowerCase()+example.slice(1).replace(/[.!?]+$/,'')+'.':/^I /i.test(example)?example:'Relevant experience\n• '+example
 const skills=d.hiddenSections?.includes(4)?[]:ranked19((d.skills||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean)).slice(0,3)
 subject.value='Application for '+position+(d.name?' — '+d.name:'')
 result.value=['Dear '+(name||'Hiring Manager')+',','I am applying for the '+position+' position'+(company?' at '+company:'')+'.'+(skills.length?' My skills include '+skills.join(', ')+'.':''),exampleLine,'I have attached my CV and would welcome the opportunity to discuss the role. Thank you for your time.', 'Kind regards,\n'+[d.name,d.phone,d.email].filter(Boolean).join('\n')].filter(Boolean).join('\n\n')
 note.textContent='Review this draft and attach your CV. Nothing has been sent.'
 }
 if($('#position19').value)$('#draft19').click()
 const text=()=> 'Subject: '+subject.value+'\n\n'+result.value
 $('#copy19').onclick=async()=>{try{await navigator.clipboard.writeText(text());note.textContent='Subject and email copied.'}catch{result.select();note.textContent='Copy the selected text manually.'}}
 $('#saveMail19').onclick=()=>downloadFile(new Blob([text()],{type:'text/plain;charset=utf-8'}),'txt','Application email')
}
