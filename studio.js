const sectionNames=['Professional Summary','Work Experience','Education','Projects','Skills','Certifications','Languages','Custom section','Examination Results','References','Professional Memberships','Awards & Achievements','Volunteer Experience','Industrial Training','Publications & Research','Interests','Declaration']
function ordering(v){return [...new Set([...(v.order||[0,...(v.eduFirst?[2,1]:[1,2]),3,4,5,6,7]),...Array.from({length:sectionCount(v)},(_,i)=>i)])]}
function movePart(i,by){let a=[...ordering(d)];a.splice(i+by,0,...a.splice(i,1));d.order=a;render();organize()}
function toggleSection(id){const a=new Set(d.hiddenSections);if(a.has(id))a.delete(id);else a.add(id);d.hiddenSections=[...a];render()}
const fonts=['Template default','Arial','Georgia','Verdana','Times New Roman']
function designTools(){return fontTools()+layoutTools()+marginUI()+typesetting()+'<div class="row controls"><button onclick="organize()">Sections</button>'+(d.theme==='ATS'?'':`<select aria-label="Typeface" onchange="d.font=this.value;render();design()">${fonts.map(f=>'<option '+(f===d.font?'selected':'')+'>'+f+'</option>').join('')}</select>`)+'</div>'}
function finishLayout(el,v,t){
 const mast=el.querySelector('.mast'),ats=t==='ATS'
 el.style.fontFamily=ats||!v.font||v.font===fonts[0]?'':v.font
 if(el===paper)applyType(v);if(ats)return
 if(v.photo&&v.showPhoto!==false)placePortrait(mast,v,t)
 if(t==='Harbor'||t==='Canvas'){
 const columns=document.createElement('div'),side=document.createElement('div'),body=document.createElement('div')
 columns.className='columns';side.className='rail';body.className='story'
 for(const part of [...el.querySelectorAll('.part')])([4,5,6].includes(+part.dataset.sid)?side:body).append(part)
 if(side.children.length&&body.children.length){columns.append(body,side);el.append(columns)}else el.append(...side.children,...body.children)
 }
}
function exportNote(){return '<p class=notice>'+(d.photo&&d.showPhoto!==false&&d.theme!=='ATS'?'Photo included in the visual PDF only.':'No photo will be included.')+' '+(d.signature&&d.showSignature&&d.theme!=='ATS'?'Signature included in PDF. ':'')+'Word and text files always use the single-column reading order.</p>'}
function frameControls(cropping=false){
 const options=[['round','Round'],['square','Square'],['soft','Rounded']]
 return `<div class="frames" role="group" aria-label="Photo shape">${options.map(([k,label])=>`<button type="button" data-frame="${k}" aria-pressed="${(d.shape||'round')===k}" onclick="setFrame(this,${cropping})"><span class="${k}" aria-hidden="true"></span>${label}</button>`).join('')}</div>`
}
function setFrame(btn,cropping){
 const shape=btn.dataset.frame
 for(const b of btn.parentNode.children)b.setAttribute('aria-pressed',String(b===btn))
 if(cropping){$('#crop').className=shape;return}
 d.shape=shape;$('#photoBox .thumb').className='thumb '+shape;render()
}
function resizePhoto(px){
 d.photoSize=Number(px)
 $('#photoSize').value=px
 $('#sizeLabel').textContent=px+' px'
 render()
}
function sizeControls(){
 const px=d.photoSize||114
 return `<div class="photoScale"><div class=row><label for=photoSize>Photo size on CV</label><output id=sizeLabel for=photoSize>${px} px</output><button class="plain push" onclick="resizePhoto(114)">Reset size</button></div><input type=range min=60 max=180 step=1 value="${px}" id=photoSize oninput="resizePhoto(this.value)"></div>`
}
function photoUI(){
 return `<div class="row photoRow">${d.photo?'<img alt="Selected photo" class="thumb '+d.shape+'" src="'+d.photo+'">':'<div class=avatar>'+icon(0)+'</div>'}<div><b>Profile photo</b><small>${d.theme==='ATS'?'Hidden in ATS mode':d.photo?(d.showPhoto===false?'Hidden from CV':'Shown on CV'):'Optional · JPG, PNG or WebP'}</small></div><button class=push onclick="pickPhoto()">${d.photo?'Change':'Add photo'}</button></div>
 <input hidden type=file id=pick accept="image/jpeg,image/png,image/webp" onchange="loadPhoto(this)">
 ${d.photo?`<div class="row photoOptions"><label class=row><input type=checkbox ${d.showPhoto!==false?'checked':''} onchange="d.showPhoto=this.checked;render();refreshPhoto()">Show on visual CV</label><button onclick="loadPhoto()">Edit crop</button><button class="plain danger" onclick="delete d.photo;refreshPhoto();render()">Remove</button></div>${placementControls()}${frameControls()}${sizeControls()}${border20()}`:''}`
}
function refreshPhoto(){if($('#photoBox'))$('#photoBox').innerHTML=photoUI()}
function pickPhoto(){$('#pick').click()}
function copies(){return structuredClone(named18)}
function versions(){
 openBox('My versions','<button onclick="applications21()">Applications</button> <button onclick="compare20()">Compare versions</button> <button onclick="backupDialog()">Backup & restore</button><p>Save a named copy before tailoring your CV. Each copy includes the job description, design and photo, and stays '+(vault18?'in this encrypted profile.':'only until this guest session ends.')+'</p><label>Version name<input id=versionName placeholder="e.g. Analyst · Colombo" maxlength=65></label><button class=primary onclick="saveCopy()">Save a copy</button><p id=copyMsg role=status></p>'+copies().map((x,i)=>`<div class="row sorter"><div><b>${esc(x.title)}</b><small>${esc(x.date)} · ${esc(x.cv.theme)}</small></div><button class=push onclick="restoreCopy(${i})">Load</button><button class="danger plain" onclick="removeCopy(${i})">Delete</button></div>`).join(''))
}
function writeCopies(list){named18=structuredClone(list);save18();versions();return true}
function saveCopy(){
 let title=$('#versionName').value.trim()
 if(!title){$('#copyMsg').textContent='Enter a name for this copy.';return}
 let list=copies();if(list.some(x=>x.title===title)){$('#copyMsg').textContent='Choose a different version name.';return}
 writeCopies([{title,date:new Date().toLocaleDateString(),cv:d},...list])
}
function restoreCopy(i){const x=copies()[i];if(!x||!confirm('Replace the current draft with this copy? Save your draft as a version first if you want to keep it.'))return;d=x.cv;delete d.package21;job=d.job||'';modal.close();panel(0);render()}
function removeCopy(i){const list=copies();if(confirm('Delete this saved copy? Your current draft will stay unchanged.')){list.splice(i,1);writeCopies(list)}}
