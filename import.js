function startImport(){
 headingChoices.clear()
 openBox('Import a CV',`<p>Use a text PDF, Word (.docx) or TXT file up to 12 MB. Files are read on this device. For scans, paste the text below.</p><input aria-label="Select CV" type=file accept=".pdf,.docx,.txt" onchange="readFile(this)"><p id=readStatus role=status></p><label>Review or paste CV text<textarea id=raw rows=9 oninput="mapping()"></textarea></label><div id=map></div><button id=commit class=primary disabled onclick="importCV()">Use as new draft</button>`)
}
async function extractPDF(data){
 const pdfjs=await import('./pdf.min.mjs')
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',location.href).href
 const task=pdfjs.getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:true})
 let password
 const locked=new Promise((_,reject)=>password=()=>reject(Error('Use an unlocked PDF file.')))
 task.onPassword=password
 try{
 const doc=await Promise.race([task.promise,locked])
 if(doc.numPages>30)throw Error('Use a PDF of up to 30 pages.')
 const out=[]
 for(let i=1;i<=doc.numPages;i++){
 const pg=await doc.getPage(i),content=await pg.getTextContent()
 let line='',last
 for(const item of content.items){
 if(item.str==null)continue
 let [,,,,x,y]=item.transform
 if(last&&Math.abs(y-last.y)>3&&line){out.push(line);line=''}
 if(last&&line&&x-last.x>1.8&&!line.endsWith(' '))line+=' '
 line+=item.str;last={x:x+item.width,y}
 if(item.hasEOL){out.push(line);line=''}
 }
 if(line)out.push(line)
 }
 return out.join('\n')
 }finally{await task.destroy()}
}
function extractWord(data){
 const xml=fflate.unzipSync(data,{filter:f=>f.name==='word/document.xml'&&f.originalSize<8000000})['word/document.xml']
 if(!xml)throw Error('Use a valid, unencrypted DOCX file.')
 const tree=new DOMParser().parseFromString(new TextDecoder().decode(xml),'application/xml')
 return [...tree.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(x=>x.textContent).join('')).join('\n')
}
async function readFile(el){
 headingChoices.clear();const f=el.files[0],msg=$('#readStatus'),out=$('#raw')
 if(!f)return
 $('#commit').disabled=true;out.value='';$('#map').innerHTML='';el.disabled=true;out.disabled=true;msg.textContent='Reading file…'
 try{
 if(f.size>12*1024*1024)throw Error('Choose a file smaller than 12 MB.')
 let b=new Uint8Array(await f.arrayBuffer())
 let t=/\.pdf$/i.test(f.name)?await extractPDF(b):/\.docx$/i.test(f.name)?extractWord(b):/\.txt$/i.test(f.name)?new TextDecoder().decode(b):''
 if(!t.trim())throw Error('No readable text found. Paste the text instead.')
 if(t.length>100000)throw Error('Please use a shorter document.')
 out.value=t.trim();msg.textContent='Check line breaks and headings. You can edit the extracted text before importing.'
 if(out.isConnected)mapping()
 }catch(e){msg.textContent=/^(Choose|Use |No readable|Please)/.test(e.message)?e.message:'Could not read this file. Try an unlocked text PDF, DOCX or paste the text.'}
 finally{el.disabled=false;out.disabled=false}
}
function parseCV(raw){
 const v={name:'',role:'',email:'',phone:'',location:'',link:'',summary:'',jobs:[],edu:[],skills:'',theme:'Editorial',ink:'#106354'}
 const headers={summary:/^((professional|career|personal|executive) )?(profile|summary|objective|about me|statement)$/,jobs:/^((relevant|work|employment|career|professional) )?(experience|history|employment)$/,edu:/^(education( and training)?|academic (background|qualifications)|qualifications)$/,skills:/^((technical|key|core|professional|soft|hard) )?(skills|competencies|expertise)$/,projects:/^(personal |key )?projects$/,languages:/^languages?$/,certs:/^(certifications?|licenses and certifications|courses|training)$/,refs:/^(referees|references)$/,exams:/^(examination results|exam results)$/,customText:/^(awards|additional information|interests|volunteering|achievements|hobbies)$/}
 Object.assign(headers,{memberships:/^(professional )?memberships$/,awards:/^(awards|awards & achievements|achievements)$/,volunteering:/^(volunteering|volunteer experience)$/,training:/^(industrial training|internships)$/,research:/^(publications|publications & research|research)$/,interests:/^(personal interests|interests|hobbies)$/,declaration:/^declaration$/})
 headers.customText=/^additional information$/
 detectedHeadings=headingMap(raw,headers);v.headings={};let key='top',parts={top:[]}
 for(let s of lines(raw)){
 const head=s.replace(/:$/,'').replace(/\s*\(continued\)$/i,'').toLowerCase();if(/^Page \d+ of \d+$/i.test(s))continue
 if(examStart.test(s)&&!['edu','exams'].includes(key)){key='edu';parts.edu??=[]}
 const match=detectedHeadings.get(head)?.key
 if(match==='customText'&&v.customTitle&&v.customTitle!==detectedHeadings.get(head).title){
 const name=detectedHeadings.get(head).title
 const more=v.more??=[]
 let n=more.findIndex(x=>x.title===name)
 if(n<0)n=more.push({title:name,body:''})-1
 key='extra'+n;parts[key]??=[];continue
 }
 if(match){key=match;parts[key]??=[];const label=detectedHeadings.get(head).title;if(key==='customText')v.customTitle=label;v.headings[fieldKeys.indexOf(key)]??=label;continue}
 parts[key].push(s)
 }
 for(const [i,x] of (v.more||[]).entries())x.body=parts['extra'+i].join('\n')
 let rest=[]
 for(const line of parts.top){
 let s=line
 for(const [k,re] of [['email',/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i],['linkedin',/(?:https?:\/\/)?(?:[a-z]+\.)?linkedin\.com\/[^\s|]+/i],['github',/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|]+/i],['link',/(?:https?:\/\/|www\.|linkedin\.com\/)[^\s|]+/i],['phone',/\+?\d[\d\s().-]{6,}\d/]]){
 const m=s.match(re);if(m&&!v[k]){v[k]=m[0];s=s.replace(m[0],' ')}
 }
 s=s.replace(/^[\s|·,]+|[\s|·,]+$/g,'');if(s&&!/^(resume|cv|curriculum vitae)$/i.test(s))rest.push(s)
 }
 v.name=rest.shift()||'';v.role=rest.shift()||'';if(rest[0]?.length<65)v.location=rest.shift()
 v.summary=[...rest,...(parts.summary||[])].join('\n')
 for(let k of ['skills','projects','languages','certs','customText',...professional.map(([k])=>k)])v[k]=(parts[k]||[]).join(k==='skills'?', ':'\n')
 if(parts.edu)parts.edu=parts.edu.filter(line=>{
 for(const [k,label] of studyTypes)if(line.startsWith(label+' · ')){v[k]=[v[k],line.slice(label.length+3)].filter(Boolean).join('\n');return false}
 return true
 })
 splitExams(parts,v);v.refs=parseRefs(parts.refs||[]);v.exams=parts.exams.map(s=>s.split(' · ',4))
 for(let k of ['jobs','edu']){
 let a=parts[k]||[],entry
 const dateLine=/^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[. ]+)?(?:19|20)\d\d\b/i
 for(let i=0;i<a.length;i++){
 const s=a[i],next=a[i+1]||'',pair=/\s+\|\s+/.test(next)&&/\d{4}|present/i.test(next)
 const separate=entry&&entry.dates&&dateLine.test(a[i+2]||'')&&s.length<75&&next.length<80
 if(!entry||pair||separate){
 entry={title:s,place:'',dates:'',notes:''};v[k].push(entry)
 if(separate&&!pair){entry.place=next;entry.dates=a[i+2];i+=2}
 if(pair){const fields=next.split(/\s+\|\s+/);entry.dates=fields.pop();entry.place=fields.join(' | ');i++}
 }else if(!entry.dates&&dateLine.test(s))entry.dates=s
 else if(!entry.place)entry.place=s
 else if(k==='jobs')entry.notes+=(entry.notes?'\n':'')+s
 else entry.place+=' · '+s
 }
 }
 return v
}
function mapping(){
 const raw=$('#raw').value,cv=parseCV(raw)
 $('#commit').disabled=!raw.trim()
 $('#map').innerHTML=raw.trim()?mapUI(raw)+'<p><b>'+esc(cv.name||'No name detected')+'</b> · '+esc(cv.role)+'</p><p>'+esc(cv.email)+' '+esc(cv.phone)+'</p><p>Detected sections include '+(sections(cv).map(a=>esc(a[0])).join(', ')||'no standard headings')+'. Check grouped jobs, dates and contact details after import. Original formatting and images are omitted.</p><p>Replaces the current draft. Use Undo immediately to restore it, or save a copy in My versions first.</p>':''
}
function importCV(){
 const text=$('#raw').value;if(!text.trim())return
 d=parseCV(text);job='';modal.close();panel(0);render()
}
