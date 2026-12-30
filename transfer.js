const examStart=/^(?![AO]L\s+[A-Za-z])(?:General Certificate of Education\s*|G\.?\s*C\.?\s*E\.?\s*)?\(?((?:O|A)\s*\/?\s*L|Ordinary Level|Advanced Level)\)?(?:\s|$|[:–-])/i
const fieldKeys=['summary','jobs','edu','projects','skills','certs','languages','customText','exams','refs',...professional.map(([k])=>k)]
const cleanPrompt=value=>value.replace(/\b(?:exam(?:ination)?\s*)?index\s*(?:number|no\.?|#)?\s*[:.\-–#]?\s*[A-Z]{0,4}\d[\d/-]*(?:[ ]+\d+)*[A-Z]?\b/gi,'[index omitted]')
function parseRefs(rows){
 const out=[]
 for(let line of rows){
 const next=/^Reference\s+\d+\s*:\s*/i
 if(next.test(line)){
 const name=line.replace(next,'')
 if(!/^(email|phone):/i.test(name)){out.push([name,'','','']);continue}
 out.push(['','','','']);line=name
 }
 const email=line.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0]||''
 const phone=line.replace(email,'').match(/(?:\+?\d|\(\d)[\d ().-]{5,}\d/)?.[0]||''
 const rest=line.replace(email,'').replace(phone,'').replace(/\b(?:telephone|e-?mail|phone|tel|mobile)\s*:/gi,'').split(/[·|]/).map(s=>s.trim()).filter(Boolean)
 const prev=out.at(-1)
 if(prev&&(!rest.length||(!prev[1]&&!prev[2]&&!prev[3]&&rest.length>=1))){
 if(rest.length)prev[1]=rest.join(' · ')
 if(email)prev[2]=email
 if(phone)prev[3]=phone
 }else out.push([rest.shift()||'',rest.join(' · '),email,phone])
 }
 return out
}
function splitExams(parts,v){
 const exams=examStart
 let group=null
 const start=(line,m)=>{
 const level=m[1][0].toLowerCase()+'l'
 const row=group={level,fields:{},count:0}
 let rest=line.slice(m[0].length).trim()
 const year=rest.match(/\b(?:19|20)\d{2}\b/)
 if(year){row.fields[level+'Year']=year[0];rest=rest.replace(year[0],'').trim()}
 if(rest)read(rest)
 }
 function read(str){
 const {fields:f,level:k}=group
 let line=str.replace(/^[-·|:–\s]+|[-·|:–\s]+$/g,'')
 if(!line)return
 if(/^results pending$/i.test(line)){f[k+"Pending"]=true;return}
 const inline=line.match(/(?:^|\s+|\|)Index\s*(?:No\.?|Number|#)\s*[:#]?\s*(.+)$/i)
 if(inline){
 f[k+'Index']=inline[1].trim()
 line=line.slice(0,inline.index).replace(/[ |·]+$/,'')
 if(!line)return
 }
 let m=line.match(/^(?:exam\s*)?index\s*(?:number|no\.?|#)?\s*[:.#-]?\s*(.+)/i)
 if(m){f[k+'Index']=m[1].trim();return}
 for(const [key,label] of examLabels)if(line.toLowerCase().startsWith(label.toLowerCase()+':')){f[key]=line.slice(label.length+1).trim();return}
 if(/^stream\s*:/i.test(line)){f.alStream=line.split(':').slice(1).join(':').trim();return}
 if(/^(?:overall )?results?\s*:/i.test(line)){f.olResults=line.split(':').slice(1).join(':').trim();return}
 if(k==='ol'&&/^(?:[ABCSF]\s*\d|\d\s*[ABCSF])/i.test(line)){f.olResults=line;return}
 if(k==='al'&&(m=line.match(/^(.+?)\s*(?:[–—:|-]|\s)\s*([ABCSF]|pending|absent)$/i))&&group.count<3){
 const n=++group.count;f['subject'+n]=m[1].trim();f['grade'+n]=m[2];return
 }
 const yr=line.match(/(?:^|\s|\|)((?:19|20)\d\d)$/)
 if(yr){f[k+'Year']=yr[1];line=line.slice(0,yr.index).replace(/[ |·–-]+$/,'')}
 if(line)f[k+'School']=[f[k+'School'],line].filter(Boolean).join(' · ')
 }
 const used=new Set()
 function finish(){
 if(!group)return
 const {level,fields}=group
 if(used.has(level))(v[level+'Extra']??=[]).push(fields)
 else Object.assign(v,fields)
 used.add(level);group=null
 }
 for(const key of ['edu','exams']){
 const other=[]
 for(const line of parts[key]||[]){
 const m=line.match(exams)
 if(m){finish();start(line,m)}
 else if(group&&/^(?:bachelor|master|higher diploma|diploma|BSc|MSc|BA |MA |NVQ |PhD)/i.test(line)){finish();other.push(line)}
 else if(group)read(line)
 else other.push(line)
 }
 finish();parts[key]=other
 }
}
let headingChoices=new Map()
function headingMap(raw,headers){
 const known=new Map()
 for(const obj of [d,...copies().map(x=>x.cv)]){
 for(let [i,title] of Object.entries(obj.headings||{}))if(title?.trim())known.set(title.trim().toLowerCase(),fieldKeys[i]||'customText')
 for(const x of obj.more||[])if(x.title)known.set(x.title.toLowerCase(),'customText')
 if(obj.customTitle)known.set(obj.customTitle.trim().toLowerCase(),'customText')
 }
 const categories=new Map(),rawLines=raw.split(/\r?\n/)
 for(let [i,s] of rawLines.entries()){
 s=s.trim().replace(/:$/,'').replace(/\s*\(continued\)$/i,'')
 if(!s||examStart.test(s)||s.length>78||/^page \d+ of \d+$/i.test(s))continue
 const h=s.toLowerCase()
 let k=known.get(h)||Object.keys(headers).find(k=>headers[k].test(h))
 if(!k&&/^(work history|professional journey|career highlights|employment record|career history|career experience)$/i.test(s))k='jobs'
 if(!k&&/^(who i am|professional overview|about|personal summary)$/i.test(s))k='summary'
 if(!k&&/^(academics|academic history|education & qualifications)$/i.test(s))k='edu'
 if(!k&&/^(toolkit|technologies|core strengths|technical toolkit|competencies)$/i.test(s))k='skills'
 if(!k&&i>1&&!/^(?:index|results?|stream)\b/i.test(s)&&!rawLines[i-1].trim()&&/^[A-Z][A-Za-z &/()-]{2,49}$/.test(s)&&rawLines[i+1]?.trim())k='customText'
 if(k||headingChoices.has(h))categories.set(h,{title:s,key:headingChoices.get(h)??k})
 }
 return categories
}
function mapUI(raw){
 const list=Array.from(detectedHeadings.entries())
 return '<details><summary>Check heading assignments ('+list.length+')</summary><div class=tune>'+list.map(([h,{title,key}],i)=>`<label>${esc(title)}<select onchange="assignHeading(${i},this.value)">${['',...fieldKeys].map((k,n)=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+esc(n?sectionNames[n-1]:'Treat as body text')+'</option>').join('')}</select></label>`).join('')+'<p>For an unrecognised heading, enter its exact text below.</p><input id=manualHead placeholder="Heading in the document"><button onclick="addMapping()">Add heading</button></div></details>'
}
let detectedHeadings=new Map()
function assignHeading(i,key){
 headingChoices.set([...detectedHeadings.keys()][i],key);mapping();$('#map details').open=true
}
function addMapping(){
 const s=$('#manualHead').value.trim().replace(/:$/,'').toLowerCase()
 if(s){headingChoices.set(s,'customText');mapping();$('#map details').open=true}
}
function backupPackage(){return {format:'FolioCV',version:12,draft:d,versions:copies()}}
function mergeCopies(old,backup,extras){
 const merged=old.slice()
 for(const item of backup){
 let title=item.title,n=1
 if(merged.some(x=>(x.title===title||x.title.startsWith(title+' ('))&&same23(x.cv,item.cv)))continue
 const linked=extras?.jobs.filter(j=>item.cv.package21?j.packageId===item.cv.package21.id:j.version===item.title)||[]
 if(item.cv.package21&&merged.some(x=>x.cv.package21?.id===item.cv.package21.id))item.cv.package21.id=crypto.randomUUID()
 while(merged.some(x=>x.title===title))title=item.title+' ('+(++n)+')'
 for(const j of linked){j.version=title;if(item.cv.package21)j.packageId=item.cv.package21.id}
 merged.push({...item,title})
 }
 return merged
}
async function loadBackup(input){
 const f=input.files[0],btn=$('#restoreBtn'),status=$('#backupStatus')
 btn.disabled=true;btn.onclick=null;if(!f)return
 try{
 if(f.size>64000000)throw Error()
 const packet=JSON.parse(await f.text()),locked=packet.format==='FolioEncrypted'
 const data=locked?await unseal20(packet,$('#restoreKey20').value):packet,next=cleanBackup(data)
 const extras=locked?validateCareer20(data.extras):null
 const saved=(data.versions||[]).map(x=>{
 if(typeof x.title!=='string'||typeof x.date!=='string'||!x.title.trim())throw Error()
 return {title:x.title,date:x.date,cv:cleanBackup({format:'FolioCV',version:12,draft:x.cv})}
 })
 if(input.files[0]!==f)return
 status.textContent=(next.name||'Untitled')+' · '+next.theme+' · '+saved.length+' saved versions. '+(extras?'Tracker entries and favourites will merge. A different incoming master is kept as a named version if you already have one. ':'')+'Restore replaces the current draft. Existing named versions are kept. Conflicting names get a suffix.'
 btn.disabled=false;btn.onclick=()=>{
 if(extras){
 if(extras.master){
 if(!careerData20.master)careerData20.master=extras.master
 else if(!same23(extras.master,careerData20.master))saved.push({title:'Imported Master CV',date:new Date().toLocaleDateString(),cv:extras.master})
 }
 }
 named18=mergeCopies(copies(),saved,extras)
 if(extras)mergeCareer20(extras)
 d=next;job=d.job||'';modal.close();panel(0);render()
 }
 }catch{status.textContent='Check the backup passphrase and file (up to 64 MB). Nothing has changed.'}
}
