function placePortrait(mast,v,theme){
 const defaults={Classic:'top',Vista:'top',Muse:'top',Crest:'top',Journal:'left',Canvas:'left',Terrace:'left'}
 const side=!v.photoPosition||v.photoPosition==='auto'?defaults[theme]||'right':v.photoPosition
 const size=Math.min(180,Math.max(60,Number(v.photoSize)||114))
 const img=document.createElement('img')
 img.className='portrait '+(v.shape||'round')
 img.alt='Profile photo';img.src=v.photo
 img.width=size;img.height=size
 const identity=document.createElement('div')
 identity.className='identity'
 identity.append(mast.querySelector('h2'),mast.querySelector('h3'))
 const address=mast.querySelector('address')
 mast.classList.add('withPhoto','photo-'+side)
 mast.style.setProperty('--portrait-size',size+'px')
 if(v.contactBelow&&side!=='top')mast.classList.add('fullContact')
 if(v.name.trim().length>22||v.name.split(/\s+/).some(word=>word.length>11))identity.classList.add('longName')
 if(v.name.trim().length>40)identity.classList.add('longestName')
 mast.replaceChildren(img,identity,address)
}
function placementControls(){
 const sides=[['auto','Auto'],['left','Left'],['top','Top'],['right','Right']]
 return `<div class=positionOptions><b>Photo position</b><div class=sideChoices role=group aria-label="Photo position">${sides.map(([value,label])=>`<button aria-pressed="${(d.photoPosition||'auto')===value}" onclick="changePosition('${value}',this)">${label}</button>`).join('')}</div><label class=row><input type=checkbox ${d.contactBelow?'checked':''} onchange="d.contactBelow=this.checked;render()">Always put contact details below the photo</label><small>Auto follows your template. Contact details line up beneath your name.</small></div>`
}
function changePosition(position,button){
 d.photoPosition=position
 for(const b of button.parentNode.children)b.setAttribute('aria-pressed',String(b===button))
 render()
}
let incoming,turns=0,editingPhoto=false
async function loadPhoto(input){
 const file=input?.files[0],existing=!input
 if(!existing){if(!file)return;input.value=''
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16*1024*1024){openBox('Choose another photo','<p>Use a JPG, PNG or WebP up to 16 MB.</p>');return}}
 const img=new Image(),url=existing?d.photo:URL.createObjectURL(file),draft=d
 try{
 img.src=url;await img.decode();if(draft!==d)return
 incoming=img;turns=0;editingPhoto=existing
 openBox('Frame your photo',`<p>${existing?'Editing the saved crop. Choose Change to use the original file again.':'Your CV includes only the crop. Signed-in accounts sync it to the cloud.'} Drag the photo to reposition it.</p><canvas width=480 height=480 id=crop aria-label="Photo crop preview"></canvas>
 <div class=cropTools><button onclick="rotatePhoto(-1)">Rotate left</button><button onclick="rotatePhoto(1)">Rotate right</button><button onclick="resetCrop()">Reset</button></div>
 ${photoTuning()}${frameControls(true)}${['Zoom','Horizontal','Vertical'].map((label,i)=>`<label class="row slider">${label}<input type=range id=slider${i} min="${i?0:100}" max="${i?100:300}" value="${i?50:100}" oninput="drawCrop()"></label>`).join('')}
 <button class=primary onclick="usePhoto()">Use photo</button>`)
 const canvas=$('#crop')
 let drag
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,h:+$('#slider1').value,v:+$('#slider2').value}
 }
 canvas.onpointermove=e=>{
 if(!drag||!canvas.hasPointerCapture(e.pointerId))return
 const {w,h,side}=cropBounds(),ratio=100*side/canvas.clientWidth
 if(w>side)$('#slider1').value=drag.h-(e.clientX-drag.x)*ratio/(w-side)
 if(h>side)$('#slider2').value=drag.v-(e.clientY-drag.y)*ratio/(h-side)
 drawCrop()
 }
 canvas.onlostpointercapture=()=>{drag=null}
 modal.addEventListener('close',()=>{incoming=null},{once:true})
 drawCrop()
 }catch{openBox('Photo unavailable','<p>This image could not be read. Try a different JPG or PNG.</p>')}
 finally{if(!existing)URL.revokeObjectURL(url)}
}
function cropBounds(){
 const w=turns%2?incoming.naturalHeight:incoming.naturalWidth,h=turns%2?incoming.naturalWidth:incoming.naturalHeight
 return {w,h,side:Math.min(w,h)*100/Number($('#slider0').value)}
}
function rotatePhoto(n){
 turns=(turns+n+4)%4
 const x=+$('#slider1').value,y=+$('#slider2').value
 $('#slider1').value=n>0?100-y:y;$('#slider2').value=n>0?x:100-x
 drawCrop()
}
function resetCrop(){for(const el of document.querySelectorAll(".adjust"))el.value=el.defaultValue;for(const o of document.querySelectorAll('.adjustments output'))o.value='100%';turns=0;$('#mirror').checked=false;$('#slider0').value=100;$('#slider1').value=$('#slider2').value=50;drawCrop()}
function drawCrop(){
 const cv=$('#crop'),ctx=cv.getContext('2d'),{w,h,side}=cropBounds()
 ctx.save();ctx.fillStyle='white';ctx.fillRect(0,0,cv.width,cv.height)
 ctx.imageSmoothingQuality='high'
 ctx.scale(cv.width/side,cv.height/side)
 ctx.translate(w/2-(w-side)*$('#slider1').value/100,h/2-(h-side)*$('#slider2').value/100)
 if($('#mirror').checked)ctx.scale(-1,1)
 ctx.rotate(turns*Math.PI/2)
 const nativeFilter='filter' in ctx
 if(nativeFilter)ctx.filter=photoFilter()
 ctx.drawImage(incoming,-incoming.naturalWidth/2,-incoming.naturalHeight/2)
 ctx.restore()
 if(!nativeFilter)adjustPixels(ctx,cv)
 $('#slider1').disabled=w<=side;$('#slider2').disabled=h<=side
 if(!cv.className)cv.className=d.shape||'round'
}
function usePhoto(){
 const cv=$('#crop')
 if($('#mirror').checked||[...document.querySelectorAll('.adjust')].some(x=>x.value!==x.defaultValue)||turns||!editingPhoto||+$('#slider0').value!==100)d.photo=cv.toDataURL('image/jpeg',.92)
 if(!editingPhoto)d.showPhoto=true
 d.shape=cv.className
 modal.close();refreshPhoto();render()
}

// Measure contact strings in the actual header column, before preview scaling.
// The resulting tracks are cloned with the header when A4 pages are built.
function arrangeContacts(el){
 const address=el.querySelector('address')
 const items=[...address.children]
 if(!items.length)return
 address.classList.add('contacts')
 if(!el.isConnected){
  if(items.length>=4)address.classList.add('pairs')
  return
 }
 address.classList.add('naturalWidths')
 const room=address.clientWidth
 const widths=items.map(item=>Math.ceil(item.getBoundingClientRect().width))
 address.classList.remove('naturalWidths')
 const gap=18
 if(widths.reduce((a,b)=>a+b,0)+(items.length-1)*gap+2<=room)return
 if(items.length>=4){
  const left=Math.max(...widths.filter((_,i)=>i%2===0)),right=Math.max(...widths.filter((_,i)=>i%2===1))
  address.classList.add('pairs')
  const available=room-gap-2
  // Preserve a short phone or domain intact when the other column needs more space.
  const first=left+right<=available?left:Math.max(Math.min(left,available*.42),Math.min(available*.62,available-right))
  address.style.setProperty('--first-contact',Math.max(0,first)+'px')
  if(left+right<=available)address.style.setProperty('--second-contact',right+'px')
 }else if(items.length===3){
  if(widths[0]+widths[1]+gap+2<=room)items[2].classList.add('ownLine')
  else if(widths[1]+widths[2]+gap+2<=room)items[0].classList.add('ownLine')
  else address.classList.add('stacked')
 }else address.classList.add('stacked')
}
