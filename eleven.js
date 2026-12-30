// Only the small formatting vocabulary below is rendered. All text stays escaped.
function styledParts(value){
 const s=String(value??''),parts=[],pattern=/(\*\*|__|\*)([^*\n]+?)\1/g
 let pos=0
 for(const m of s.matchAll(pattern)){
 if(m.index>pos)parts.push(['',s.slice(pos,m.index)])
 parts.push([m[1],m[2]]);pos=m.index+m[0].length
 }
 if(pos<s.length)parts.push(['',s.slice(pos)])
 return parts
}
function stripStyle(s){return styledParts(s).map(p=>p[1]).join('')}
function formatted(s){
 return styledParts(s).map(([style,text])=>{
 const tag={'**':'b','*':'i','__':'u'}[style]
 return tag?'<'+tag+' class=inlineText>'+esc(text)+'</'+tag+'>':esc(text)
 }).join('')
}
function toolbar(){
 return `<div class=formatBar role=group aria-label="Format selected text">${[['**','Bold','B'],['*','Italic','I'],['__','Underline','U'],['•','Bulleted list','• List']].map(([token,name,t])=>`<button type=button title="${name}" aria-label="${name}" onmousedown="event.preventDefault()" onclick="textStyle(this,'${token}')">${t}</button>`).join('')}</div>`
}
function textStyle(btn,token){
 const el=btn.parentNode.previousElementSibling.querySelector('textarea')
 el.focus()
 let start=el.selectionStart,end=el.selectionEnd
 const text=el.value
 if(token==='•'){
 start=text.lastIndexOf('\n',start-1)+1
 const last=text.indexOf('\n',end);end=last<0?text.length:last
 const lines=text.slice(start,end).split('\n'),remove=lines.every(l=>/^• /.test(l))
 el.setRangeText(lines.map(l=>remove?l.slice(2):'• '+l).join('\n'),start,end,'select')
 }else{
 if(start===end){el.setRangeText(token+token,start,end);el.setSelectionRange(start+token.length,start+token.length);return}
 let selected=text.slice(start,end)
 if(start>=token.length&&text.slice(start-token.length,start)===token&&text.slice(end,end+token.length)===token){
 el.setRangeText(selected,start-token.length,end+token.length,'select')
 }else if(selected.startsWith(token)&&selected.endsWith(token)&&selected.length>=2*token.length){
 el.setRangeText(selected.slice(token.length,-token.length),start,end,'select')
 }else{
 const val=selected.split('\n').map(s=>token+s+token).join('\n')
 el.setRangeText(val,start,end);el.setSelectionRange(start+token.length,start+val.length-token.length)
 }
 }
 el.dispatchEvent(new Event('input',{bubbles:true}))
}
function linkFor(value,k){
 const s=value.trim()
 if(k===0)return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)?'mailto:'+s:''
 if(k===1)return s.replace(/\D/g,'').length>=7?'tel:'+s.replace(/[^+\d]/g,''):''
 if(k<3||!s||/\s/.test(s)||(/^[a-z][\w+.-]*:/i.test(s)&&!/^https?:\/\//i.test(s)))return ''
 try{const url=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);return url.hostname.includes('.')&&!url.username&&!url.password?url.href:''}catch{return ''}
}
function contactValues(v){return [v.email,v.phone,v.location,v.link,v.linkedin,v.github]}
function contactLayout(v,ats){
 return contactValues(v).map((x,i)=>{
 if(!x?.trim())return ''
 const href=linkFor(x,i)
 const visible=href?'<a rel="noopener noreferrer" target="_blank" href="'+esc(href)+'">'+esc(x.trim())+'</a>':esc(x.trim())
 return ats?visible:'<span class=contactItem>'+icon(i<3?i+6:14)+'<span class=contactText>'+visible+'</span></span>'
 }).filter(Boolean).join(ats?' | ':'')
}
function signaturePanel(){
 return block(12,'Signature',`<p class=wide>Optional signature image for the visual CV and PDF. ATS, Word and plain text omit it. Backups include saved images. This is not a verified electronic signature.</p>
 <label class=wide>Signature image<input type=file accept="image/png,image/jpeg,image/webp" onchange="readSignature(this)"></label>
 <div class=wide id=signTools>${signatureOptions()}</div>`)
}
function signatureOptions(){
 return d.signature?`<img class=sigSample alt="Signature" src="${d.signature}"><label class=row><input type=checkbox ${d.showSignature?'checked':''} onchange="d.showSignature=this.checked;render()">Include in visual CV</label><button class="danger plain" onclick="delete d.signature;d.showSignature=false;$('#signTools').innerHTML='';render()">Remove signature</button>`:''
}
async function readSignature(input){
 const file=input.files[0],draft=d;if(!file)return
 const url=URL.createObjectURL(file)
 try{
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8000000)throw Error()
 const image=new Image();image.src=url;await image.decode()
 if(draft!==d||!input.isConnected)return
 const canvas=document.createElement('canvas'),scale=Math.min(1,600/image.width,220/image.height)
 canvas.width=Math.max(1,Math.round(scale*image.width));canvas.height=Math.max(1,Math.round(scale*image.height))
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
 d.signature=canvas.toDataURL('image/png');d.showSignature=true;$('#signTools').innerHTML=signatureOptions();render()
 }catch{openBox('Signature unavailable','<p>Choose a readable JPG, PNG or WebP file up to 8 MB.</p>')}finally{URL.revokeObjectURL(url);input.value=''}
}
function addSignature(el,v,t){
 if(!v.signature||!v.showSignature||t==='ATS')return
 const part=document.createElement('div');part.className='part signed'
 part.innerHTML='<h4>Signature</h4><div><img class=sigSample alt="Signature image"></div>'
 part.querySelector('img').src=v.signature;el.append(part)
}
function layoutTools(){
 const names=sections(d)
 return `<details id=extraDesign><summary>Colour & section spacing ${icon(5)}</summary><div class=tune>
 ${d.theme==='ATS'?'<p>ATS uses black text.</p>':`<label class=row>Accent colour<input type=color value="${d.ink}" oninput="d.ink=this.value;this.nextElementSibling.textContent=this.value;render();document.querySelectorAll('.tile article:not(.ats)').forEach(a=>a.style.setProperty('--ink',d.ink))"><output>${d.ink}</output></label>`}
 ${['Harbor','Canvas'].includes(d.theme)?'<label class=row><input type=checkbox '+(d.balance===false?'':'checked')+' onchange="d.balance=this.checked;render()">Balance columns automatically</label><p>Adjusts sidebar width and moves short sections to reduce empty space. Manual page breaks stay in their column.</p>':''}
 <p>Set the space above each visible section in pixels. These adjustments apply to the visual preview and PDF.</p>
 ${names.map(([title,items,i])=>`<label>${esc(title)}<output>${d.gaps?.[i]??'Auto'}</output><input type=range min=0 max=64 value="${d.gaps?.[i]??d.space??24}" oninput="this.previousElementSibling.value=this.value;(d.gaps??={})[${i}]=+this.value;render()"></label>`).join('')}
 <button onclick="delete d.gaps;render();design();$('#extraDesign').open=true">Reset section spacing</button></div></details>`
}
// Compare measured columns rather than estimating height from character counts.
function balanceColumns(el,v,t){
 if(v.balance===false||el!==paper||!['Harbor','Canvas'].includes(t))return
 const cols=el.querySelector('.columns')
 if(!cols)return
 const main=cols.querySelector('.story'),side=cols.querySelector('.rail')
 function score(){
 const a=main.offsetHeight,b=side.offsetHeight+24
 return Math.max(a,b)+Math.abs(a-b)*.22
 }
 let best=Infinity,width=205
 for(const w of v.railWidth?[v.railWidth]:[190,210,230,250]){
 cols.style.setProperty('--rail',w+'px')
 const s=score()
 if(s<best){best=s;width=w}
 }
 cols.style.setProperty('--rail',width+'px')
 if(el.querySelector('[data-break]'))return
 const order=ordering(v)
 function place(node,target){
 const i=order.indexOf(+node.dataset.sid)
 target.insertBefore(node,Array.from(target.children).find(x=>order.indexOf(+x.dataset.sid)>i)||null)
 }
 for(const id of [15,10,11,5,6,4,13,12]){
 const part=cols.querySelector('[data-sid="'+id+'"]')
 if(!part)continue
 const before=part.parentElement
 if(before.children.length===1)continue
 place(part,before===main?side:main)
 const s=score()
 if(s+10<best)best=s;else place(part,before)
 }
}
