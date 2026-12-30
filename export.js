function exportsMenu(){
 openBox('Export CV',(window!==window.top?'<p class=embeddedHint>Inside ChatGPT, choose a format and then use the file link or Copy file below.</p>':'')+exportControls()+'<div class=exportOptions><button class=primary data-file=pdf>PDF · '+esc(d.theme)+' · '+totalSheets+' A4 '+(totalSheets===1?'page':'pages')+'</button><button data-file=docx>Word (.docx) · ATS layout</button><button data-file=txt>Plain text (.txt)</button></div><div id=saveStatus role=status></div><div class=row><button id=printCV>Print / Save as PDF</button><button id=readCV>Review reading order</button></div><p>For browser printing, select A4, no margins and 100% scale. Turn off headers and footers.</p><button id=pasteFile>Save a copied file</button>')
 for(const b of modal.querySelectorAll('[data-file]'))b.onclick=()=>saveExport(b.dataset.file)
 $('#pasteFile').onclick=receiveFile
 $('#readCV').onclick=()=>openBox('Export reading order','<pre>'+esc(exportCopy().text)+'</pre>')
 $('#printCV').onclick=()=>{printCopy()};estimate17()
}
async function saveExport(ext,letterSheets){
 if(!letterSheets)return export17(ext)
 const box=$('#saveStatus'),buttons=[...modal.querySelectorAll('[data-file]')]
 buttons.forEach(b=>b.disabled=true)
 try{
 let file
 if(ext==='pdf'){
 box.textContent='Preparing PDF…'
 file=await visualPDF(letterSheets||[...stack.children],(i,n)=>{box.textContent='Preparing page '+i+' of '+n+'…'})
 }else if(ext==='docx')file=new Blob([docx(paragraphs(),true)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
 else file=new Blob([plain()],{type:'text/plain;charset=utf-8'})
 if(box.isConnected&&modal.open){downloadFile(file,ext,letterSheets?'Cover letter':'CV',box);box.scrollIntoView({block:'nearest'})}
 }catch(err){
 box.textContent='Could not create the '+ext.toUpperCase()+' file. Try Print / Save as PDF or another format.'
 console.error('Export failed',err)
 }finally{buttons.forEach(b=>b.disabled=false)}
}
async function visualPDF(sheets,progress,[scale,quality]=[2,.96]){
 const {default:capture}=await import('./canvas.js')
 await document.fonts.ready
 const host=document.createElement('div')
 host.style.cssText='position:absolute;left:-12000px;top:0;width:794px;pointer-events:none'
 host.setAttribute('aria-hidden','true');document.body.append(host)
 const pdf=new PageFile()
 try{
 for(const [i,source] of sheets.entries()){
 progress(i+1,sheets.length)
 const page=source.cloneNode(true)
 page.style.cssText+=';position:relative;height:1123px;min-height:1123px;width:794px;margin:0;box-shadow:none;transform:none;zoom:1'
 host.replaceChildren(page)
 await Promise.all([...page.querySelectorAll('img')].map(img=>img.decode()))
 const canvas=await capture(page,{scale,width:794,height:1123,backgroundColor:'#fff',logging:false,windowWidth:1240,windowHeight:1400,ignoreElements:el=>['MAIN','DIALOG','HEADER','SCRIPT'].includes(el.tagName)||['layoutSource','rack'].includes(el.id)})
 const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality))
 if(!jpeg)throw Error('Could not render page')
 pdf.addPage(page,new Uint8Array(await jpeg.arrayBuffer()),canvas.width,canvas.height)
 canvas.width=canvas.height=0
 }
 return pdf.finish()
 }finally{host.remove()}
}
// A4 artwork plus positioned Unicode text for searching, copying and reading.
// A shared ToUnicode map keeps non-Latin names and punctuation extractable.
class PageFile{
 constructor(){
 this.parts=[];this.offsets=[0];this.size=0;this.last=4;this.pages=[];this.codes=new Map()
 this.write('%PDF-1.7\n%âãÏÓ\n')
 }
 write(data){const b=typeof data==='string'?new TextEncoder().encode(data):data;this.parts.push(b);this.size+=b.length}
 object(id,s,stream){
 this.offsets[id]=this.size
 this.write(id+' 0 obj\n')
 if(stream!==undefined){
 const bytes=typeof stream==='string'?new TextEncoder().encode(stream):stream
 this.write('<< '+s+' /Length '+bytes.length+' >>\nstream\n');this.write(bytes);this.write('\nendstream')
 }else this.write(s)
 this.write('\nendobj\n')
 }
 encode(str){
 let hex=''
 for(const ch of str){
 if(!this.codes.has(ch))this.codes.set(ch,(this.codes.size+1).toString(16).padStart(4,'0'))
 hex+=this.codes.get(ch)
 }
 return hex
 }
 addPage(el,jpeg,w,h){
 const W=595.276,H=841.89,box=el.getBoundingClientRect(),sx=W/box.width,sy=H/box.height
 const x=r=>((r.left-box.left)*sx).toFixed(2),y=r=>(H-(r.bottom-box.top)*sy).toFixed(2)
 const image=++this.last,content=++this.last,id=++this.last
 this.pages.push(id+' 0 R')
 this.object(image,'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',jpeg)
 let ops='q '+W+' 0 0 '+H+' 0 0 cm /PageImg Do Q\nBT 3 Tr /F 1 Tf\n'
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange()
 while(walker.nextNode()){
 const n=walker.currentNode
 if(!n.data.trim()||n.parentElement.closest('svg'))continue
 let line
 const emit=()=>{
 if(!line)return
 const r=line.r,txt=line.text.trim()
 if(!txt)return
 const width=(line.right-r.left)*sx/[...txt].length
 ops+=width.toFixed(3)+' 0 0 '+(r.height*sy*.86).toFixed(2)+' '+x(r)+' '+(+y(r)+r.height*sy*.18).toFixed(2)+' Tm <'+this.encode(txt)+'> Tj\n'
 }
 for(const m of n.data.matchAll(/\S+/gu)){
 range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length)
 const r=range.getBoundingClientRect()
 if(!r.width||!r.height)continue
 if(!line||Math.abs(line.r.top-r.top)>1){emit();line={r,text:'',right:r.right}}
 line.text+=(line.text?' ':'')+m[0];line.right=r.right
 }
 emit()
 }
 this.object(content,'',ops+'ET')
 const annotations=[]
 for(const a of el.querySelectorAll('a[href]')){
 if(!/^(https?:|tel:|mailto:)/i.test(a.href))continue
 for(const rect of a.getClientRects()){
 const target=a.href.replace(/[()\\]/g,c=>String.fromCharCode(92)+c)
 const link=++this.last
 this.object(link,'<< /Type /Annot /Subtype /Link /Rect ['+x(rect)+' '+y(rect)+' '+((rect.right-box.left)*sx).toFixed(2)+' '+(H-(rect.top-box.top)*sy).toFixed(2)+'] /Border [0 0 0] /A << /S /URI /URI ('+target+') >> >>')
 annotations.push(link+' 0 R')
 }
 }
 this.object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F 3 0 R >> /XObject << /PageImg '+image+' 0 R >> >> /Contents '+content+' 0 R /Annots ['+annotations.join(' ')+'] >>')
 }
 finish(){
 this.object(1,'<< /Type /Catalog /Pages 2 0 R >>')
 this.object(2,'<< /Type /Pages /Kids ['+this.pages.join(' ')+'] /Count '+this.pages.length+' >>')
 const descriptor=++this.last
 this.object(descriptor,'<< /Type /FontDescriptor /FontName /FolioText /Flags 4 /FontBBox [0 -200 1000 800] /ItalicAngle 0 /Ascent 800 /Descent -200 /CapHeight 700 /StemV 80 >>')
 this.object(3,'<< /Type /Font /Subtype /Type0 /BaseFont /FolioText /Encoding /Identity-H /DescendantFonts [<< /Type /Font /Subtype /CIDFontType2 /BaseFont /FolioText /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /DW 1000 /FontDescriptor '+descriptor+' 0 R >>] /ToUnicode 4 0 R >>')
 let cmap='/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /FolioUnicode def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n'
 const pairs=[...this.codes].map(([ch,code])=>'<'+code+'> <'+ch.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')+'>')
 for(let i=0;i<pairs.length;i+=100){
 const group=pairs.slice(i,i+100)
 cmap+=group.length+' beginbfchar\n'+group.join('\n')+'\nendbfchar\n'
 }
 this.object(4,'',cmap+'endcmap CMapName currentdict /CMap defineresource pop end end')
 const offset=this.size
 this.write('xref\n0 '+this.offsets.length+'\n0000000000 65535 f \n'+this.offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+this.offsets.length+' /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF\n')
 return new Blob(this.parts,{type:'application/pdf'})
 }
}
