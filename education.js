const examTitles={ol:'General Certificate of Education (Ordinary Level)',al:'General Certificate of Education (Advanced Level)'}
function schoolFields(){
 return `<div class="wide schoolForm">
 <p>Use one entry for each sitting. Hide an attempt to keep it in your draft without including it on your CV. Index numbers are optional.</p>
 <datalist id=alGrades>${['A','B','C','S','F'].map(g=>'<option value="'+g+'"></option>').join('')}</datalist>
 ${['ol','al'].map(level=>`<div id="${level}List">${attemptUI(level)}</div>`).join('')}
 ${studyFields()}<b>Other qualifications</b></div>`
}
function attempts(v,level){return [v,...(v[level+'Extra']||[])]}
function attemptUI(level){
 const title=level==='al'?'A/L':'O/L'
 return attempts(d,level).map((row,i)=>{
 const path=i?'d.'+level+'Extra['+(i-1)+']':'d'
 const input=(key,label,hint='',attrs='')=>`<label>${label}<input value="${esc(row[key])}" placeholder="${hint}" ${attrs} oninput="${path}.${key}=this.value;render()"></label>`
 return `<fieldset><legend>${examTitles[level]} · Attempt ${i+1}</legend>
 <div class=schoolPair>${input(level+'School','School name')}${input(level+'Year','Exam year','YYYY','maxlength=4 inputmode=numeric')}</div>
 <label class=row><input type=checkbox ${row[level+'Pending']?'checked':''} onchange="${path}.${level}Pending=this.checked;this.closest('fieldset').querySelector('.results17').disabled=this.checked;render()">Results pending</label>
 ${level==='al'?input('alStream','Stream','e.g. Technology'):''}
 <fieldset class=results17 ${row[level+'Pending']?'disabled':''}>
 ${level==='ol'?ol20(row,i)+input('olResults','Overall results','e.g. A9 or A5 B3 C1')+'<small class=count17 aria-live=polite>'+countOL(row.olResults)+'</small>':[1,2,3].map(n=>`<div class=schoolPair>${input('subject'+n,'Subject '+n)}${input('grade'+n,'Grade '+n,'Grade','list=alGrades')}</div>`).join('')}
 ${examInputs(level,input)}</fieldset>
 ${input(level+'Index','Index number (optional)','Leave blank to omit','autocomplete=off')}
 <div class=row><label class=row><input type=checkbox ${row[level+'Hidden']?'':'checked'} onchange="${path}.${level}Hidden=!this.checked;render()">Include in CV</label>${i?`<button class="plain danger push" onclick="attemptChange('${level}',${i-1})">Remove</button>`:''}</div></fieldset>`
 }).join('')+`<button class=addAttempt onclick="attemptChange('${level}')">+ Add ${title} attempt</button>`
}
function attemptChange(level,i){
 const data=d[level+'Extra']??=[]
 if(i==null)data.push({});else data.splice(i,1)
 $('#'+level+'List').innerHTML=attemptUI(level);render()
}
function schoolEntries(v){
 return ['al','ol'].flatMap(level=>attempts(v,level).map(row=>{
 if(row[level+'Hidden'])return null
 const read=k=>row[k]?.trim()||''
 const title=examTitles[level],place=read(level+'School'),dates=read(level+'Year'),index=read(level+'Index')
 const bullets=[],results=[]
 if(row[level+'Pending']){if(level==='al'&&read('alStream'))bullets.push('Stream: '+read('alStream'));bullets.push('Results pending')}else if(level==='al'){
 if(read('alStream'))bullets.push('Stream: '+read('alStream'))
 for(const i of [1,2,3]){
 const subject=read('subject'+i),grade=read('grade'+i)
 if(subject||grade){
 const name=subject||'Subject '+i
 results.push({name,grade,index:bullets.length})
 bullets.push(name+(grade?' — '+grade:''))
 }
 }
 }else if(row.olAuto){const total=olTotal20(row);if(total)bullets.push('Results: '+total);if(row.olShow)for(const [subject,grade] of row.olRows||[])if(subject&&grade)bullets.push(subject+' — '+grade)}else if(read('olResults'))bullets.push('Results: '+read('olResults'))
 for(const [key,label] of examLabels)if(!(row.olAuto&&key==='olSubjects')&&!row[level+'Pending']&&key.startsWith(level)&&read(key))bullets.push(label+': '+read(key))
 if(!place&&!dates&&!bullets.length)return null
 return {title,place,dates,bullets,pending:row[level+'Pending'],examIndex:index,...(results.length?{results}:{})}
 }).filter(Boolean).sort((a,b)=>b.dates.localeCompare(a.dates)))
}
function educationCheck(v){
 const rows=schoolEntries(v),missing=[]
 if(v.edu.some(o=>!o.title?.trim()||!o.place?.trim()||!o.dates?.trim()))missing.push('other qualification details')
 if(rows.some(o=>o.title===examTitles.ol&&(!o.place||!o.pending&&!o.bullets.some(s=>/^(Results|Subjects):/.test(s)))))missing.push('O/L school and results')
 if(rows.some(o=>o.title===examTitles.al&&(!o.place||!o.bullets.some(s=>s.startsWith('Stream:'))||!o.pending&&o.results?.filter(r=>r.grade&&!/^Subject [123]$/.test(r.name)).length!==3)))missing.push('A/L school, stream and three subject grades')
 if(attempts(v,'ol').some(x=>!x.olHidden&&!x.olPending&&countOL(x.olAuto?olTotal20(x):x.olResults).startsWith('Check')))missing.push('O/L grade count')
 if(!rows.length&&!v.edu.length&&!studyRows(v).length)missing.push('a qualification or school exam')
 return [!missing.length,'Education details included','Check '+missing.join(', ')+'.']
}
function reviewSections(){
 return sections({...d,olIndex:'',alIndex:'',refs:[],olExtra:d.olExtra?.map(o=>({...o,olIndex:''})),alExtra:d.alExtra?.map(o=>({...o,alIndex:''}))})
}
