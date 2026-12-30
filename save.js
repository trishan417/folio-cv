// Transfer only the selected output file, never the editable CV or its history.
const saveTypes={pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',txt:'text/plain',json:'application/json'}
const receiveURL=new URL('./#receive',location.href).href
function safeName(s){
 return s.replace(/[\\/:*?"<>|\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'-').slice(0,140)
}
function makeTransfer(file){
 return new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve('FOLIO1.'+encodeURIComponent(file.name)+':'+reader.result.split(',')[1])
 reader.onerror=reject
 reader.readAsDataURL(file)
 })
}
function parseTransfer(text){
 const token=text.trim(),split=token.indexOf(':')
 if(!token.startsWith('FOLIO1.')||split<8||split>1800)throw Error()
 const name=decodeURIComponent(token.slice(7,split)),ext=name.split('.').pop()
 if(!Object.hasOwn(saveTypes,ext)||name!==safeName(name)||!name.endsWith('.'+ext))throw Error()
 const bin=atob(token.slice(split+1))
 if(!bin.length||ext==='pdf'&&!bin.startsWith('%PDF-')||ext==='docx'&&!bin.startsWith('PK'))throw Error()
 const data=new Uint8Array(bin.length)
 for(let i=0;i<data.length;i++)data[i]=bin.charCodeAt(i)
 return new File([data],name,{type:saveTypes[ext]})
}
function receiveFile(){
 openBox('Save a copied file','<p>In the original Folio export window, choose Copy file. Paste here to save the same file in your browser. Your CV draft stays unchanged.</p><label>Paste copied file<textarea id=receiveData rows=2 wrap=off autocomplete=off spellcheck=false placeholder="Paste here"></textarea></label><div id=saveStatus role=status></div>')
 const input=$('#receiveData'),box=$('#saveStatus')
 input.oninput=()=>{
 try{
 const file=parseTransfer(input.value)
 input.value=''
 showFile(file,box,false)
 }catch{box.textContent='Copy the full file from Folio and paste again.';input.select()}
 }
 input.focus()
}
function showFile(file,box,transfer=true){
 const url=URL.createObjectURL(file)
 modal.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true})
 const link=document.createElement('a')
 link.href=url;link.download=file.name;link.className='saveLink';link.textContent='Download '+file.name
 const status=document.createElement('div')
 status.textContent='File ready · '+Math.max(1,Math.round(file.size/1024))+' KB'
 box.replaceChildren(status)
 function action(name,handler){
 const b=document.createElement('button')
 b.type='button';b.textContent=name;b.onclick=handler;box.append(b)
 return b
 }
 if(window===window.top&&typeof window.showSaveFilePicker==='function'){
 const save=action('Save as…',async()=>{
 try{
 const handle=await window.showSaveFilePicker({suggestedName:file.name})
 const stream=await handle.createWritable()
 await stream.write(file);await stream.close()
 status.textContent='Saved '+handle.name
 }catch(e){status.textContent=e.name==='AbortError'?'Save cancelled.':'Save as is unavailable here. Use the download link below.'}
 })
 save.className='primary'
 }
 if(navigator.canShare?.({files:[file]})){
 action('Share / Save to Files',async()=>{
 try{await navigator.share({files:[file],title:file.name})}
 catch(e){if(e.name!=='AbortError')status.textContent='Sharing is unavailable here. Try the download link.'}
 })
 }
 box.append(link)
 if(file.type==='application/pdf'){
 const open=document.createElement('a')
 open.href=url;open.target='_blank';open.rel='noopener';open.textContent='Open PDF in a new tab'
 box.append(open)
 }
 if(transfer){
 const note=document.createElement('div')
 note.textContent='Inside ChatGPT and no download? Copy this file, then open Folio in your browser and paste. The clipboard will contain your personal information.'
 box.append(note)
 const copy=action('Copy file',async()=>{
 copy.disabled=true
 try{
 const token=await makeTransfer(file)
 try{await navigator.clipboard.writeText(token)}
 catch{
 const area=document.createElement('textarea')
 area.wrap='off';area.rows=2;area.spellcheck=false;area.readOnly=true
 area.value=token;area.setAttribute('aria-label','File to copy')
 copy.after(area);area.focus();area.select()
 if(!document.execCommand('copy')){status.textContent='Press Ctrl+C or choose Copy on the selected file text.';return}
 area.remove()
 }
 status.textContent='Copied. Open Folio in a browser and paste into “Save a copied file”.'
 copy.textContent='Copy again'
 }catch{status.textContent='Could not copy automatically. Use the download or print option.'}
 finally{copy.disabled=false}
 })
 const browser=document.createElement('a')
 browser.href=receiveURL;browser.target='_blank';browser.rel='noopener noreferrer';browser.textContent='Open Folio in browser ↗'
 box.append(browser)
 }
 return link
}
function downloadFile(blob,ext,kind='CV',box){
 if(!blob.size)throw Error('Empty file')
 const name=safeName(((d.name||'').trim()||'My')+' '+kind).slice(0,125)+'.'+ext
 const file=new File([blob],name,{type:saveTypes[ext]||blob.type})
 if(!box?.isConnected){
 openBox('Save file','<div id=saveStatus role=status></div>')
 box=$('#saveStatus')
 }
 const link=showFile(file,box)
 if(window===window.top)link.click()
 else link.classList.add('explicitDownload')
}
function checkReceive(){
 if(location.hash==='#receive')receiveFile()
}
window.addEventListener('hashchange',checkReceive)
window.addEventListener('load',checkReceive)
