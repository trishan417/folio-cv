function wordRuns(t,k,size,links){
 const xml=s=>esc(s).replaceAll('>','&gt;').replace(/[\x00-\x08\x0b-\x1f]/g,'')
 const run=(s,style='')=>'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'+(k!=='text'||style==='**'?'<w:b/>':'')+(style==='*'?'<w:i/>':'')+'<w:sz w:val="'+size+'"/>'+(style==='__'?'<w:u w:val="single"/>':'')+'</w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r>'
 if(k!=='text'||t!==contact(d))return styledParts(t).map(([style,text])=>run(text,style)).join('')
 return contactValues(d).map((s,i)=>{
 if(!s)return ''
 const href=linkFor(s,i),ns='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 if(!href)return run(s)
 const id='rLink'+links.length
 links.push('<Relationship Id="'+id+'" Type="'+ns+'/hyperlink" Target="'+xml(href)+'" TargetMode="External"/>')
 return '<w:hyperlink xmlns:r="'+ns+'" r:id="'+id+'">'+run(s)+'</w:hyperlink>'
 }).filter(Boolean).join(run(' | '))
}
function employmentRange(value){
 const halves=value.trim().toLowerCase().split(/\s*(?:[–—]|\bto\b|\s-\s|(?<=\d)-(?=\d{4}\b|present|current))\s*/)
 if(halves.length!==2)return null
 const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
 const dates=halves.map((x,i)=>{
 if(i&&/^(present|now|current|ongoing|today)$/.test(x))return new Date().getFullYear()*12+new Date().getMonth()
 const m=x.match(/^(?:([a-z]+|\d{1,2})\.?[ /-]+)?((?:19|20)\d\d)(?:[-/](\d{1,2}))?$/)
 if(!m||m[1]&&m[3])return NaN
 const a=m[1]||m[3],n=!a?i*11:/^\d+$/.test(a)?Number(a)-1:months.indexOf(a.slice(0,3))
 return n<0||n>11?NaN:Number(m[2])*12+n
 })
 return dates.every(Number.isFinite)?dates:null
}
function qualityReport(){
 const notes=[],jobs=d.hiddenSections?.includes(1)?[]:d.jobs,ranges=[]
 jobs.forEach((o,i)=>{
 if(!o.dates)return
 const dates=employmentRange(o.dates),title='Job '+(i+1)
 if(!dates)return notes.push(title+' · use dates like Jan 2021 – Mar 2024 or 2024 – Present.')
 const [start,end]=dates
 if(start>end)return notes.push(title+' · end date precedes start date.')
 if(ranges.length&&start>ranges.at(-1).start)notes.push(title+' · consider listing your newest role first.')
 ranges.push({start,end,title})
 })
 ranges.sort((a,b)=>a.start-b.start)
 let last
 for(const x of ranges){
 if(last&&last.end>x.start)notes.push(last.title+' and '+x.title+' may overlap. Check dates if these were consecutive roles.')
 if(last&&x.start-last.end>7)notes.push('Possible gap of '+(x.start-last.end-1)+' months between '+last.title+' and '+x.title+'. Check the dates.')
 if(!last||last.end<x.end)last=x
 }
 const seen=new Set(),repeated=new Set()
 function mark(s,short=false){
 const key=stripStyle(s).toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu,' ').trim()
 if(!key||(!short&&key.length<12))return
 if(seen.has(key))repeated.add(key)
 seen.add(key)
 }
 for(const [title,rows,id] of sections(d))for(const o of rows){
 if(id===4)o.body.split(/[,;•]/).forEach(x=>mark(x,true))
 else if(o.body)mark(o.body)
 else{
 if(o.title&&o.place)mark([o.title,o.place,o.dates].join(' '),true)
 if(id!==2)o.bullets.forEach(x=>mark(x))
 }
 }
 for(const x of repeated)notes.push('Repeated content · '+x.slice(0,85))
 if(contactValues(d).some((s,i)=>i>=3&&s?.trim()&&!linkFor(s,i)))notes.push('Check your website or social links. Enter a complete domain.')
 if(/\b(?:lorem ipsum|your name|insert here|TBD|XX%|example\.com)\b/i.test(plain()))notes.push('Check for placeholder text.')
 if(plain()!==cleanPrompt(plain())||(!d.hiddenSections?.includes(9)&&(d.refs||[]).some(r=>r.some(Boolean))))notes.push('Review exam numbers and referee details before sharing.')
 if(d.showSignature&&d.signature)notes.push(d.theme==='ATS'?'Signature omitted in ATS mode.':'Your signature image will appear in the visual PDF.')
 if(!sections(d).length)notes.push('Add at least one visible section.')
 return '<details open><summary>Timeline, duplicates &amp; privacy · '+notes.length+icon(5)+'</summary><div class=tune>'+(notes.length?notes.map(n=>'<p>'+esc(n)+'</p>').join(''):'<p>No additional issues detected.</p>')+'</div></details>'
}
const concepts=['SAP MM|SAP materials management|SAP material management','SAP PP|SAP production planning','BOM|bills? of materials?','ERP|enterprise resource planning','QA|quality assurance','SQL|structured query language','Excel|spreadsheets?','master data|MDM','production planning|SAP PP','inventory management|stock control','customer service|customer support','Power BI|PowerBI','JS|JavaScript','project management','data analysis|data analytics','Python','accounting','leadership|team management','communication','procurement|purchasing']
function contextMatch(post){
 const evidence=reviewSections().flatMap(([label,items,id])=>items.flatMap(o=>[o.body,o.title,...(o.bullets||[])].filter(Boolean).map(x=>({label,id,x:stripStyle(x)}))))
 const result=[]
 for(const group of concepts){
 const re=new RegExp('\\b(?:'+group+')\\b','i')
 const line=post.split(/[.\n;]/).find(x=>re.test(x))
 if(!line)continue
 const priority=/required|must|essential|mandatory/i.test(line)?'Required':/preferred|bonus|plus|desirable/i.test(line)?'Preferred':'Mentioned'
 const hits=evidence.filter(({x})=>re.test(x)&&!/(?:\bno\b|\bnot\b|without|lack of|never)\s+[^.;]{0,35}$/i.test(x.slice(0,x.search(re))))
 const best=hits.find(h=>[1,3].includes(h.id))||hits[0]
 result.push('<p><b>'+priority+' · '+esc(group.split('|')[0])+'</b><br>'+(best?esc(best.label+' — '+best.x.slice(0,145)):'No supporting example found')+'</p>')
 }
 return result.length?'<h3>Job requirements and CV evidence</h3>'+result.join(''):''
}
let lexicon
async function enableDictionary(btn){
 btn.disabled=true;btn.textContent='Loading…'
 try{const resp=await fetch('./words.json');lexicon=new Set(await resp.json());if(btn.isConnected)review()}
 catch{btn.disabled=false;btn.textContent='Dictionary unavailable · retry'}
}
Object.assign(spellings,{resposible:'responsible',responsiblities:'responsibilities',succesfully:'successfully',experiance:'experience',achievments:'achievements',commited:'committed',knowlege:'knowledge',managment:'management',recieved:'received',proffesional:'professional',developement:'development'})
function suggestWord(w){
 if(!lexicon||w.length<5||w.length>24||lexicon.has(w))return w
 for(let i=0;i<=w.length;i++){
 const a=w.slice(0,i),b=w.slice(i),tail=b.slice(1)
 if(b.length>1&&lexicon.has(a+b[1]+b[0]+b.slice(2)))return a+b[1]+b[0]+b.slice(2)
 if(lexicon.has(a+tail))return a+tail
 for(const c of 'abcdefghijklmnopqrstuvwxyz'){
 if(lexicon.has(a+c+b))return a+c+b
 if(lexicon.has(a+c+tail))return a+c+tail
 }
 }
 return w
}
