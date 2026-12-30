const sectionCount=v=>sectionNames.length+(v.more?.length||0)
function extraEditor(){
 return '<div id=moreBlocks>'+(d.more||[]).map((x,i)=>block(1,esc(d.headings?.[17+i]||x.title||'New section'),'<label class=wide>Heading<input value="'+esc(d.headings?.[17+i]||x.title)+'" oninput="d.more['+i+'].title=this.value;if(d.headings)delete d.headings['+(17+i)+'];render()"></label>'+field('body','Content',true,true,x,'d.more['+i+']')+'<button class="wide danger" onclick="removeMore('+i+')">Remove section</button>')).join('')+'<button class="wide addMore" onclick="addMore()">+ Add custom section</button></div>'
}
function addMore(){
 (d.more??=[]).push({title:'',body:''})
 $('#moreBlocks').outerHTML=extraEditor()
 const node=$('#moreBlocks details:last-of-type');node.open=true;node.querySelector('input').focus();render()
}
function removeMore(i){
 if(!confirm('Remove this section and its content?'))return
 const id=sectionNames.length+i
 d.more.splice(i,1)
 for(const k of ['breaks','hiddenSections','order'])if(d[k])d[k]=d[k].filter(x=>x!==id).map(x=>x>id?x-1:x)
 for(const k of ['gaps','headings','typography20'])if(d[k])d[k]=Object.fromEntries(Object.entries(d[k]).filter(([x])=>+x!==id).map(([x,v])=>[+x>id?x-1:x,v]))
 $('#moreBlocks').outerHTML=extraEditor();render()
}
function touchMove(e){
 if(e.pointerType==='mouse')return
 const handle=e.currentTarget,from=+handle.closest('.manage').dataset.index
 handle.setPointerCapture(e.pointerId)
 let dest
 handle.onpointermove=ev=>{
 const b=modal.getBoundingClientRect()
 if(ev.clientY<b.top+55)modal.scrollTop-=20
 if(ev.clientY>b.bottom-55)modal.scrollTop+=20
 dest?.classList.remove('over')
 dest=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.manage')
 dest?.classList.add('over')
 }
 handle.onpointerup=()=>{if(dest)movePart(from,+dest.dataset.index-from)}
 handle.onpointercancel=()=>dest?.classList.remove('over')
}
const examLabels=[['olSubjects','Subjects'],['alEnglish','General English'],['alTest','Common General Test'],['alZ','Z-score'],['alRank','District rank'],['alDistrict','Exam district'],['alIsland','Island rank']]
const extraExamKeys=examLabels.map(a=>a[0])
function examInputs(level,input){
 return '<details class=study><summary>Optional '+(level==='ol'?'subject results':'exam details')+'</summary>'+examLabels.filter(([k])=>k.startsWith(level)).map(([k,label],i)=>input(k,label,level==='ol'?'Mathematics A, English B, Science A…':['B','72 / 100','1.2345','120','Colombo','1000'][i])).join('')+'</details>'
}
const studyTypes=[['nvq','NVQ','Level, course, institution and year'],['university','University','Degree, university, GPA, class and year'],['professionalStudy','Professional qualification','AAT, CIMA or CA · stage and year']]
function studyFields(){
 return '<details class=study><summary>NVQ, university & professional study</summary><p>One qualification per line</p>'+studyTypes.map(([k,l,h])=>'<label>'+l+'<textarea rows=2 placeholder="'+h+'" oninput="d.'+k+'=this.value;render()">'+esc(d[k])+'</textarea></label>').join('')+'</details>'
}
function studyRows(v){
 return studyTypes.flatMap(([k,l])=>lines(v[k]).map(x=>({title:l+' · '+x,place:'',dates:'',bullets:[]})))
}
function photoTuning(){
 return '<div class=adjustments>'+['Brightness','Contrast','Saturation'].map((x,i)=>'<label>'+x+'<output>100%</output><input type=range class=adjust min="'+(i?0:40)+'" max="180" value="100" oninput="this.previousElementSibling.value=this.value+\'%\';drawCrop()"></label>').join('')+'<label class=row><input id=mirror type=checkbox onchange="drawCrop()">Mirror horizontally</label></div>'
}
function photoFilter(){
 return [...document.querySelectorAll('.adjust')].map((el,i)=>['brightness','contrast','saturate'][i]+'('+el.value+'%)').join(' ')
}
function fontTools(){
 if(d.theme==='ATS')return ''
 return '<details><summary>Heading fonts & columns '+icon(5)+'</summary><div class=tune>'+[['nameFont','Name'],['headFont','Section headings'],['font','Body']].map(([k,label])=>'<label>'+label+'<select onchange="d.'+k+'=this.value;render()">'+fonts.map(f=>'<option '+(f===d[k]?'selected':'')+'>'+f+'</option>').join('')+'</select></label>').join('')+(['Canvas','Harbor'].includes(d.theme)?'<label>Sidebar width <output>'+(d.railWidth?d.railWidth+' px':'Auto')+'</output><input type=range min=170 max=275 value="'+(d.railWidth||210)+'" oninput="d.railWidth=+this.value;this.previousElementSibling.value=this.value+\' px\';render()"></label><button onclick="delete d.railWidth;this.previousElementSibling.querySelector(\'output\').value=\'Auto\';render()">Automatic width</button>':'<p>Canvas and Harbor also offer adjustable column widths.</p>')+'</div></details>'
}
function tuneTemplate(el,v,t){
 if(t==='ATS')return
 for(const [key,selector] of [['headFont','h4'],['nameFont','h2']])if(v[key]&&v[key]!==fonts[0])el.querySelectorAll(selector).forEach(h=>h.style.fontFamily=v[key])
 if(v.railWidth)el.querySelector('.columns')?.style.setProperty('--rail',v.railWidth+'px')
 if(t==='Monogram')el.querySelector('h2').dataset.initials=v.name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()
}
function completion(){
 const ids=new Set(sections(d).map(s=>s[2]))
 const items=[[d.name.trim(),'Name'],[d.role.trim(),'Target role'],[linkFor(d.email,0),'Email'],[linkFor(d.phone,1),'Phone'],[ids.has(0),'Summary'],[ids.has(4),'Skills'],[ids.has(2)&&educationCheck(d)[0],'Education'],[ids.has(1)&&d.jobs.some(j=>j.title&&j.place&&j.dates&&j.notes)||ids.has(3)||ids.has(12)||ids.has(13),'Work, projects or training']]
 const missing=items.filter(x=>!x[0]).map(x=>x[1]),pct=Math.round(100*(1-missing.length/items.length))
 return '<div class=completion><strong>CV completeness · '+pct+'%</strong><progress max=100 value="'+pct+'"></progress><small>'+(missing.length?'Check '+missing.join(', '):'All eight core areas covered')+'. Based on visible content. This is not an ATS score.</small></div>'
}
function layoutReport(){
 const messages=[]
 for(const [i,sheet] of [...stack.children].entries()){
 const box=sheet.getBoundingClientRect(),scale=box.width/794
 if(!scale)continue
 const bottom=Math.max(box.top,...[...sheet.querySelectorAll('.part,.mast')].map(el=>el.getBoundingClientRect().bottom))
 const free=Math.max(0,Math.round((box.bottom-bottom)/scale-pads(d)[2]))
 if(sheet.scrollWidth>795||sheet.scrollHeight>1124||bottom>box.bottom-26*scale)messages.push('Page '+(i+1)+' · check overflowing content or long links.')
 else if(i<totalSheets-1&&free>145)messages.push('Page '+(i+1)+' · about '+Math.round(free/3.78)+' mm unused. Check manual breaks or section order.')
 else if(i&&i===totalSheets-1&&free>700)messages.push('Short last page. Try Optimize spacing or reduce margins.')
 }
 return '<details open><summary>A4 layout · '+totalSheets+' page'+(totalSheets===1?'':'s')+icon(5)+'</summary><div class=tune>'+(messages.join('<br>')||'No large gaps or overflow detected.')+'<button onclick="organize()">Arrange sections & breaks</button></div></details>'
}
function compareTools(){
 return '<button class="compareBtn primary" onclick="compareTemplates()">Compare two designs</button>'
}
function snapshot(theme,letter){
 const v={...d,theme}
 try{
 paint(paper,v,theme)
 if(letter){
 paper.querySelectorAll('.part,.columns').forEach(a=>a.remove())
 const part=document.createElement('div')
 part.className='part letterBody'
 part.innerHTML='<h4>Cover letter</h4><div>'+letter.split(/\n/).filter(x=>x.trim()).map(x=>'<div>'+formatted(x)+'</div>').join('')+'</div>'
 paper.append(part);tuneTemplate(paper,v,theme);applyType(v)
 }
 paginate()
 return [...stack.children].map(x=>x.cloneNode(true))
 }finally{drawOptimized();size()}
}
function showSheets(target,sheets){
 const scale=Math.max(.1,Math.min(1,(target.clientWidth-16)/794))
 target.replaceChildren(...sheets)
 for(const sheet of sheets)sheet.style.zoom=scale
}
function wideDialog(title,body){
 modal.classList.add('compareWide')
 modal.addEventListener('close',()=>modal.classList.remove('compareWide'),{once:true})
 openBox(title,body)
}
function compareTemplates(){
 wideDialog('Compare your CV','<div class=compareGrid>'+[d.theme,d.theme==='Aurora'?'Quill':'Aurora'].map((t,i)=>'<div><div class=row><select aria-label="Template '+(i+1)+'" onchange="refreshCompare('+i+')">'+themes.map(x=>'<option '+(x===t?'selected':'')+'>'+x+'</option>').join('')+'</select><button class=primary onclick="modal.close();choose(this.previousElementSibling.value)">Use design</button></div><div class=paperTray></div></div>').join('')+'</div>')
 refreshCompare(0);refreshCompare(1)
}
function refreshCompare(i){
 const col=modal.querySelectorAll('.compareGrid>div')[i]
 showSheets(col.querySelector('.paperTray'),snapshot(col.querySelector('select').value))
}
function letterPreview(){
 const value=$('#result').value.trim()
 if(!value){$('#msg').textContent='Write a letter first.';return}
 const sheets=snapshot(d.theme,value)
 wideDialog('Cover letter · '+d.theme,'<p>Print on A4 with no margins. Disable browser headers and footers.</p><button data-file=pdf class=primary>Download PDF</button><div id=saveStatus role=status></div><button id=printLetter>Print / Save as PDF</button><div class="paperTray letterTray"></div>')
 showSheets($('.letterTray'),sheets.map(x=>x.cloneNode(true)))
 modal.querySelector("[data-file]").onclick=()=>saveExport("pdf",sheets)
 $('#printLetter').onclick=()=>{
 modal.close()
 stack.replaceChildren(...sheets)
 const restore=()=>{drawOptimized();size()}
 window.addEventListener('afterprint',restore,{once:true})
 try{window.print()}catch{restore()}
 }
}
function adjustPixels(ctx,cv){
 const [brightness,contrast,saturation]=[...document.querySelectorAll('.adjust')].map(x=>Number(x.value)/100)
 if(brightness===1&&contrast===1&&saturation===1)return
 const frame=ctx.getImageData(0,0,cv.width,cv.height),p=frame.data
 for(let i=0;i<p.length;i+=4){
 const y=p[i]*.213+p[i+1]*.715+p[i+2]*.072
 for(let j=i;j<i+3;j++)p[j]=((y+(p[j]-y)*saturation)*brightness-127.5)*contrast+127.5
 }
 ctx.putImageData(frame,0,0)
}
