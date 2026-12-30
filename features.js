const themes=['ATS','Editorial','Modern','Classic','Executive','Studio','Minimal','Metro','Harbor','Vista','Journal','Outline','Canvas','Nordic','Summit','Atlas','Indigo','Muse','Beacon','Grid','Ledger','Crest','Pulse','Terrace','Aurora', 'Quill', 'Slate', 'Meridian', 'Linen', 'Arc', 'Prism', 'Foundry', 'Willow', 'Capital', 'Sienna', 'Blueprint', 'Horizon', 'Strand', 'Monogram']
function choose(t){
 if(t==='ATS'&&d.theme!=='ATS')d.previous=d.theme
 d.theme=t;render();refreshPhoto();if(page===1)design();if(page===3)review()
}
const lines=s=>(s||'').split('\n').map(x=>x.trim().replace(/^[-•]\s*/, '')).filter(Boolean)
function sections(v){
 const items=k=>v[k].map(({draft,...o})=>o).filter(o=>Object.values(o).some(x=>x?.trim())).map(o=>({...o,bullets:[...lines(o.notes),...(k==='edu'?[o.status,o.gpa&&'GPA '+o.gpa,o.degreeClass].filter(Boolean):[])]}))
 const text=t=>(t||'').split('\n').map(x=>x.trim()).filter(Boolean).map(body=>({body}))
 const edu=['Education',[...items('edu'),...schoolEntries(v),...studyRows(v)]],exp=['Work Experience',items('jobs')]
 const all=[['Professional Summary',text(v.summary)],exp,edu,['Projects',text(v.projects)],['Skills',text(v.skills)],['Certifications',text(v.certs)],['Languages',text(v.languages)],[v.customTitle?.trim()||'Additional Information',text(v.customText)],['Examination Results',records(v.exams)],['References',v.refStyle==='On request'?[{body:'References available upon request.'}]:refEntries(v.refs)],...professional.map(([key],i)=>[sectionNames[i+10],text(v[key])])]
 for(const x of v.more||[])all.push([x.title.trim()||'Custom section',text(x.body)])
 return ordering(v).filter(i=>!v.hiddenSections?.includes(i)).map(i=>[v.headings?.[i]?.trim()||all[i][0],all[i][1],i]).filter(x=>x[1].length)
}
const contact=v=>[v.email,v.phone,v.location,v.link,v.linkedin,v.github].filter(Boolean).join(' | ')
function refEntries(rows=[]){
 return (rows||[]).map(row=>{
 const fields=Array.from({length:4},(_,i)=>row[i]?.trim()||'')
 return {fields,body:fields.filter(Boolean).join(' · ')}
 }).filter(r=>r.body)
}
function refLayout(items,ats,style){
 if(style==='On request')return '<div>References available upon request.</div>'
 if(!ats&&style==='Compact')return items.map(o=>'<div class=compact17><b>'+esc(o.fields[0])+'</b> '+esc(o.fields.slice(1).filter(Boolean).join(' · '))+'</div>').join('')
 const single=ats||style==='Stacked'
 const rows=[]
 const contactLine=(text,i)=>{
 if(!text)return ''
 const href=linkFor(text,i),label=i?'Phone':'Email'
 return '<div class="refLine">'+(ats?label+': ':icon(6+i))+(href?'<a href="'+esc(href)+'">'+esc(text)+'</a>':'<span>'+esc(text)+'</span>')+'</div>'
 }
 const card=({fields:[name,role,email,phone]})=>'<div class="refCard">'+
 (name?'<b>'+esc(name)+'</b>':'')+(role?'<div class="refRole">'+esc(role)+'</div>':'')+
 contactLine(email,0)+contactLine(phone,1)+'</div>'
 for(let i=0;i<items.length;i+=single?1:2){
 const pair=items.slice(i,i+(single?1:2))
 rows.push('<div class="refPair'+(pair.length===2?' two':'')+'">'+pair.map(card).join('')+'</div>')
 }
 return rows.join('')
}
function placeLine(o,ats){
 const left=ats?[o.place,o.dates].filter(Boolean).join(' | '):o.place
 if(!o.examIndex)return ats?'<div>'+esc(left)+'</div>':'<em>'+esc(left)+'</em>'
 return '<div class="schoolIndex"><span>'+esc(left)+'</span><span>Index No. '+esc(o.examIndex)+'</span></div>'
}
function bulletMarkup(o){
 return o.bullets.map((x,i)=>{
 const row=o.results?.find(r=>r.index===i)
 if(!row)return '<li>'+formatted(x)+'</li>'
 if(row!==o.results[0])return ''
 return '<li class="gradeGroup">'+o.results.map(r=>'<div class="subjectRow"><span>'+esc(r.name)+'</span><span class="examGrade">'+(r.grade?'<span aria-hidden="true">—</span> '+esc(r.grade):'')+'</span></div>').join('')+'</li>'
 }).join('')
}
function paint(el,v,t){
 const ats=t==='ATS'
 el.className=t.toLowerCase()+(v.compact?' compact':'');el.style.setProperty('--ink',v.ink)
 const info=contactLayout(v,ats)
 el.innerHTML='<div class=mast><h2>'+esc(v.name)+'</h2><h3>'+esc(v.role)+'</h3><address>'+info+'</address></div>'+sections(v).map(([name,items,sid])=>'<div class=part data-sid="'+sid+'"'+(v.breaks?.includes(sid)?' data-break="yes"':'')+'><h4>'+esc(name)+'</h4><div>'+(sid===9?refLayout(items,ats,v.refStyle):items.map(o=>{
 if(o.body)return sid===4&&!ats?o.body.split(',').filter(x=>x.trim()).map(x=>'<span class=chip>'+esc(x.trim())+'</span>').join(''):'<div>'+formatted(o.body)+'</div>'
 return (ats?'<div><b>'+esc(o.title)+'</b></div>':'<div class=row><b>'+esc(o.title)+'</b><small class=push>'+esc(o.dates)+'</small></div>')+placeLine(o,ats)+'<ul>'+bulletMarkup(o)+'</ul>'
 }).join(''))+'</div></div>').join('')
 addSignature(el,v,t)
 finishLayout(el,v,t)
 for(const part of el.querySelectorAll('.part[data-sid]')){
 const gap=v.gaps?.[part.dataset.sid]
 if(gap!=null)part.querySelector('h4').style.marginTop=gap+'px'
 }
 if(!ats)arrangeContacts(el)
 tuneTemplate(el,v,t);style20(el,v,t);balanceColumns(el,v,t)
}
function design(){
 $('#form').innerHTML='<div class=row><b>CV templates</b><label class="row push"><input type=checkbox '+(d.compact?'checked':'')+' onchange="d.compact=this.checked;render()">Compact spacing</label></div><p>Choose ATS for application portals. It uses plain text, standard headings and a single column.</p><div class=gallery></div>'
 const grid=$('.gallery')
 grid.insertAdjacentHTML('beforebegin',design20()+headerTools19()+compareTools()+designTools())
 for(const t of themes){
 const button=document.createElement('button');button.className='tile'+(d.theme===t?' on':'');button.onclick=()=>choose(t)
 button.innerHTML='<div class=mini aria-hidden=true><article></article></div>'+(t==='ATS'?'ATS friendly':t)+(t===d.theme?icon(11):'')
 paint(button.querySelector('article'),{...sample,ink:d.ink,photo:d.photo,showPhoto:d.showPhoto,shape:d.shape,photoSize:d.photoSize,photoPosition:d.photoPosition,contactBelow:d.contactBelow,font:d.font},t);grid.append(button)
 }
 if(d.theme!=='ATS')grid.insertAdjacentHTML('beforebegin','<div class=row>Accent '+['#106354','#234887','#1e2431','#773d67','#9e482c'].map((c,i)=>'<button aria-label="'+['Green','Blue','Charcoal','Plum','Copper'][i]+'" style="background:'+c+';color:white;width:30px;height:30px;padding:0" onclick="d.ink=\''+c+'\';render();design()">'+(d.ink===c?icon(11):'')+'</button>').join('')+'</div>')
}
function paragraphs(){
 let rows=[['name',d.name],['role',d.role],['text',contact(d)]]
 for(let [title,entries,id] of sections(d)){
 rows.push(['heading',title,d.breaks?.includes(id)&&rows.some(r=>r[1])])
 for(let o of entries)if(o.fields){
 const [name,role,email,phone]=o.fields
 const parts=[name,role,email&&'Email: '+email,phone&&'Phone: '+phone].filter(Boolean)
 parts.forEach((p,i)=>rows.push([!i&&name?'role':'text',p,false,{ref:true,first:i===0,keep:i<parts.length-1}]))
 }else if(o.body)rows.push(['text',o.body]);else{
 const location=[o.place,o.dates].filter(Boolean).join(' | ')
 const idx=o.examIndex?'Index No. '+o.examIndex:''
 rows.push(['role',o.title],['text',[location,idx].filter(Boolean).join('    '),false,idx?{location,idx}:null],...o.bullets.map((x,i)=>['text','- '+x,false,o.results?.find(r=>r.index===i)]))}
 }
 return rows.filter(r=>r[1])
}
function plain(){let ref=0;return paragraphs().map(([k,t,,meta])=>(meta?.first?'\nReference '+(++ref)+': ':k==='heading'?'\n':'')+stripStyle(t)).join('\n')}
function review(){
 const jobs=d.jobs,checks=[
 [d.theme==='ATS','ATS layout selected','Use ATS mode for a plain, single-column layout.'],
 [d.name.trim()&&d.role.trim(),'Name and professional title included','Add your name and target title.'],
 [/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)&&d.phone.replace(/\D/g,'').length>=7,'Email and phone look complete','Check your email and phone number.'],
 [jobs.length&&jobs.every(x=>x.title?.trim()&&x.place?.trim()&&x.dates?.trim()&&x.notes?.trim()),'Every job has a title, employer, dates and details',jobs.length?'Complete missing job details, dates or achievements.':'No work history yet? Highlight projects and education.'],
 educationCheck(d),
 [d.skills.trim(),'Skills included','List skills relevant to the role.'],
 [/\d/.test(jobs.map(x=>x.notes).join(' ')+(d.projects||'')),'Numbers found in achievements or projects','Include measurable results when you have evidence.'],
 [d.email!=='amaya@example.com'&&!plain().includes('Forma Studio')&&!plain().includes('Westbridge College'),'No known sample contacts or employers found','Replace the sample CV details before applying.']]
 $('#form').innerHTML='<h2>Application review</h2><p>These checks run in your browser. They cannot predict a hiring decision or confirm how a particular system reads your file.</p><div class=row>'+(d.theme==='ATS'?'':'<button class=primary onclick="choose(\'ATS\')">Use ATS layout</button>')+'<button onclick="showText()">View plain text</button></div><div class=checks>'+checks.filter((_,i)=>![3,4,5,6].includes(i)||!d.hiddenSections?.includes(({3:1,4:2,5:4,6:1})[i])).map(([ok,a,b])=>'<div class="check '+(ok?'ok':'warn')+'">'+(ok?icon(11):'<b>•</b>')+'<span>'+esc(ok?a:b)+'</span></div>').join('')+'</div><p>Check selected English skill phrases and aliases against visible CV examples, then compare up to 40 literal terms. Only add skills you actually have. These rules can miss context.</p><div id=matches></div>'
 $('#form').insertAdjacentHTML('afterbegin','<button class=wide onclick="proof20()">Proofread the full CV</button>'+matchUI19()+completion()+layoutReport()+qualityReport()+proofUI())
 matchTerms()
}
function matchTerms(){
 refreshMatch19()
 const words=s=>s.toLowerCase().match(/(?:\.net|[a-z0-9][a-z0-9+#]*(?:[.-][a-z0-9]+)*)/g)||[]
 const skip=new Set('the and with to or for of from years year will a at be your you our their is this in are have as that work an can on we by who has his her across good job role must should skills skill experience strong ability working team including other responsibilities requirements required preferred knowledge looking all also such us within ensuring ensure using ideal candidate company position please apply relevant minimum excellent related need able more about into business new day hire degree'.split(' '))
 let cv=new Set(words([d.role,...reviewSections().map(([,a])=>a.map(o=>Object.values(o).join(' ')).join(' '))].join(' '))),counts=new Map()
 for(let term of words(job))if(!skip.has(term)&&term.length>1&&!/^\d+$/.test(term))counts.set(term,(counts.get(term)||0)+1)
 let terms=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).slice(0,40)
 $('#matches').innerHTML=terms.length?coverage(terms,cv)+[true,false].map(found=>{let group=terms.filter(x=>cv.has(x)===found);return '<h3>'+(found?'Found in CV':'Worth reviewing')+' ('+group.length+')</h3>'+group.map(x=>'<span class="tag '+(found?'ok':'warn')+'">'+esc(x)+'</span>').join('')}).join(''):''
 if(job.trim())$('#matches').insertAdjacentHTML('afterbegin',contextMatch(job))
}
const modal=$('#dlg')
function openBox(title,html){modal.oncancel=null;modal.innerHTML='<div class=row><h2>'+title+'</h2><button class="push plain" onclick="modal.close()">Close</button></div>'+html;if(!modal.open)modal.showModal()}
function showText(){openBox('Reading order','<p>Plain-text version of your content. Check names, dates and section order.</p><pre>'+esc(plain())+'</pre>')}
function docx(rows,numbered=false){
 const links=[]
 const body=rows.map(([k,t,pageBreak,gradeRow])=>{
 if(gradeRow?.idx){
 const w=11906-(numbered&&(d.margins||d.margin)?Math.round((pads(d)[1]+pads(d)[3])*15):1920)-60
 return '<w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="'+w+'"/></w:tabs><w:spacing w:after="65"/></w:pPr>'+wordRuns(gradeRow.location,'text',22,links)+'<w:r><w:tab/></w:r>'+wordRuns('   '+gradeRow.idx,'text',21,links)+'</w:p>'
 }
 const aligned=gradeRow?.grade
 const runs=aligned?wordRuns(gradeRow.name,'text',22,links)+'<w:r><w:tab/></w:r>'+wordRuns(' — '+gradeRow.grade,'text',22,links):wordRuns(t,k,{name:34,role:23,heading:25,text:22}[k],links)

 return '<w:p><w:pPr>'+((gradeRow?.ref?gradeRow.keep:k!=='text')?'<w:keepNext/>':'')+(pageBreak?'<w:pageBreakBefore/>':'')+(aligned?'<w:tabs><w:tab w:val="left" w:pos="5900"/></w:tabs>':'')+'<w:spacing w:before="'+(gradeRow?.first?165:k==='heading'?210:k==='role'?95:0)+'" w:after="65"/></w:pPr>'+runs+'</w:p>'
 }).join('')
 const files={
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
 'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar '+wordMargins(numbered)+' w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>'}
 if(numbered){
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 files['[Content_Types].xml']=files['[Content_Types].xml'].replace('</Types>','<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>')
 files['word/_rels/document.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdFooter" Type="'+rel+'/footer" Target="footer1.xml"/></Relationships>'
 files['word/document.xml']=files['word/document.xml'].replace('<w:sectPr>','<w:sectPr><w:footerReference xmlns:r="'+rel+'" w:type="default" r:id="rIdFooter"/>').replace('w:footer="0"','w:footer="280"')
 files['word/footer1.xml']='<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">Page </w:t></w:r><w:fldSimple w:instr="PAGE" w:dirty="true"><w:r><w:t>1</w:t></w:r></w:fldSimple><w:r><w:t xml:space="preserve"> of </w:t></w:r><w:fldSimple w:instr="NUMPAGES" w:dirty="true"><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>'
 }
 if(links.length){
 const path='word/_rels/document.xml.rels'
 files[path]=(files[path]||'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>').replace('</Relationships>',()=>links.join('')+'</Relationships>')
 }
 const count=Object.keys(files).length
 const enc=new TextEncoder(),start=[],end=[],u=n=>[n&255,n>>>8&255],l=n=>[...u(n),...u(n>>>16)]
 for(let [key,val] of Object.entries(files)){
 let name=enc.encode(key),bytes=enc.encode(val),crc=-1
 for(let b of bytes){crc^=b;for(let i=0;i<8;i++)crc=crc>>>1^((crc&1)?0xedb88320:0)}
 let head=[...u(20),...u(0),...u(0),...u(0),...u(33),...l(~crc),...l(bytes.length),...l(bytes.length),...u(name.length),...u(0)]
 end.push(...l(0x02014b50),...u(20),...head,...u(0),...u(0),...u(0),...l(0),...l(start.length),...name)
 start.push(...l(0x04034b50),...head,...name);for(let b of bytes)start.push(b)
 }
 return new Uint8Array([...start,...end,...l(0x06054b50),...l(0),...u(count),...u(count),...l(end.length),...l(start.length),...u(0)])
}
function word(){downloadFile(new Blob([docx(paragraphs(),true)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'docx')}
panel(0);render();home19()
