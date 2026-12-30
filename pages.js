// Build pages at full size, independent of the preview zoom or phone viewport.
const stack=$('#sheets'),rack=$('#rack'),reader=$('section'),pageCount=$('#pageCount')
let totalSheets=1,visibleSheet=1,previewScale=1
function paginate(){
 selectedTop=null
 rack.replaceChildren()
 const sheets=[],sourceCols=paper.querySelector('.columns')
 function newSheet(){
  const sheet=paper.cloneNode(false)
  if(!sheets.length)sheet.append(paper.querySelector('.mast').cloneNode(true))
  else addHeader19(sheet)
  if(sourceCols){
   const cols=sourceCols.cloneNode(false)
   for(const col of sourceCols.children)cols.append(col.cloneNode(false))
   sheet.append(cols)
  }
  rack.append(sheet);sheets.push(sheet);return sheet
 }
 function full(sheet){return sheet.offsetHeight>1123}
 function fill(source,selector){
  let index=0
  for(const part of source.querySelectorAll(':scope > .part')){
   if(part.dataset.break){
    const current=sheets[index]||newSheet(),column=selector?current.querySelector(selector):current
    if(column.querySelector('.part')||(!index&&current.querySelector('.mast')?.textContent.trim()))index++
   }
   let fragment=null,body=null,continued=false
   function addPiece(nodes){
    const sheet=sheets[index]||newSheet()
    const parent=selector?sheet.querySelector(selector):sheet
    const fresh=!fragment
    if(fresh){
     fragment=part.cloneNode(false);body=document.createElement('div')
     const title=part.firstElementChild.cloneNode(true)
     if(continued){title.append(' (continued)');title.classList.add('continuation')}
     fragment.append(title,body);parent.append(fragment)
    }
    // Adjacent bullets share their list so line spacing stays unchanged.
    const last=body.lastElementChild
    let added=nodes.map(n=>n.cloneNode(true))
    if(last?.tagName==='UL'&&added.length===1&&added[0].tagName==='UL'){
     added=Array.from(added[0].children);last.append(...added)
    }else body.append(...added)
    if(!full(sheet)){continued=true;return true}
    added.forEach(n=>n.remove())
    if(fresh){fragment.remove();fragment=null}
    return false
   }
   function advance(){index++;fragment=null}
   function put(nodes){
    if(addPiece(nodes))return
    // Fill a substantial gap with part of a long paragraph. Keep at least
    // twelve words on both sides, preserving the inline formatting.
    if(nodes.length===1){
     const src=nodes[0],leaf=src.tagName==='UL'?src.firstElementChild:src
     const words=leaf?.textContent.match(/\S+\s*/gu)||[]
     if(words.length>=36&&['UL','DIV'].includes(src.tagName)&&!src.classList.contains('row')){
      const current=sheets[index],holder=selector?current.querySelector(selector):current
      const last=holder.lastElementChild
      if(last&&1123-(last.getBoundingClientRect().bottom-current.getBoundingClientRect().top)-pads(d)[2]>95){
       const copy=(start,end)=>{
        const item=src.cloneNode(false),target=src===leaf?item:item.appendChild(leaf.cloneNode(false))
        if(start&&src.tagName==='UL')target.style.listStyle='none'
        let pos=0
        for(const n of leaf.childNodes){
         const stop=pos+n.textContent.length
         if(stop>start&&pos<end){
          const part=n.cloneNode(false)
          part.textContent=n.textContent.slice(Math.max(0,start-pos),end-pos)
          target.append(part)
         }
         pos=stop
        }
        return item
       }
       for(const ratio of [.8,.65,.5,.35,.2]){
        const count=Math.min(words.length-12,Math.floor(words.length*ratio))
        if(count<12)break
        const cut=words.slice(0,count).join('').length
        if(addPiece([copy(0,cut)])){advance();put([copy(cut,leaf.textContent.length)]);return}
       }
      }
     }
    }
    // Retry a card or paragraph on a fresh sheet before splitting it.
    const current=sheets[index],parent=selector?current.querySelector(selector):current
    if(parent.querySelector('.part')||index===0&&current.querySelector('.mast')?.textContent.trim()){
     advance()
     if(addPiece(nodes))return
    }
    if(nodes.length>1){
     if(nodes.length===3){put(nodes.slice(0,2));put(nodes.slice(2))}
     else nodes.forEach(n=>put([n]))
     return
    }
    const src=nodes[0],text=src.textContent
    const tokens=text.match(/\S+\s*|\s+/gu)||[]
    if(tokens.length<2&&Array.from(text).length<2){
     const host=selector?sheets[index].querySelector(selector):sheets[index]
     host.append(src.cloneNode(true));return
    }
    const units=tokens.length>1?tokens:Array.from(text)
    const mid=Math.ceil(units.length/2)
    for(const [i,chunk] of [units.slice(0,mid),units.slice(mid)].entries()){
     const item=src.cloneNode(false)
     const leaf=item.tagName==='UL'?item.appendChild(document.createElement('li')):item
     if(i&&item.tagName==='UL')leaf.style.listStyle='none'
     // Retain inline styles when one paragraph spans several pages.
     const original=src.tagName==='UL'?src.firstElementChild:src
     let offset=i?units.slice(0,mid).join('').length:0,remaining=chunk.join('').length
     for(const child of original.childNodes){
      const value=child.textContent
      if(offset>=value.length){offset-=value.length;continue}
      const copy=child.cloneNode(false)
      copy.textContent=value.slice(offset,offset+remaining)
      leaf.append(copy);remaining-=copy.textContent.length;offset=0
      if(!remaining)break
     }
     put([item])
    }
   }
   const elements=Array.from(part.lastElementChild.children)
   for(let i=0;i<elements.length;i++){
    const child=elements[i]
    if(elements[i+2]?.tagName==='UL'){
     const list=elements[i+2],bullets=Array.from(list.children)
     const first=list.cloneNode(false)
     if(bullets.length)first.append(bullets[0].cloneNode(true))
     put([child,elements[i+1],first]);i+=2
     for(const li of bullets.slice(1)){
      const ul=list.cloneNode(false);ul.append(li.cloneNode(true));put([ul])
     }
    }else put([child])
   }
  }
 }
 if(paper.offsetHeight<=1123&&!paper.querySelector('[data-break]')){sheets.push(paper.cloneNode(true))}
 else{
  newSheet()
  if(sourceCols){for(const name of ['.story','.rail'])fill(sourceCols.querySelector(name),name)}
  else fill(paper,null)
 }
 totalSheets=sheets.length
 sheets.forEach((sheet,i)=>{
  sheet.classList.add('a4')
  const num=document.createElement('div')
  num.className='folioNumber'
  num.textContent='Page '+(i+1)+' of '+totalSheets
  sheet.append(num)
 })
 stack.replaceChildren(...sheets)
}
let selectedTop=null
function trackSheet(){
 if(!stack.offsetWidth)return
 const view=reader.getBoundingClientRect(),top=stack.getBoundingClientRect().top
 const middle=Math.max(view.top,0)+Math.min((Math.min(view.bottom,innerHeight)-Math.max(view.top,0))/2,previewScale*500)
 if(selectedTop===null||Math.abs(top-selectedTop)>1){
 selectedTop=null
 visibleSheet=Math.max(1,Math.min(totalSheets,Math.floor((middle-top)/((1123+28)*previewScale))+1))
 }
 pageCount.textContent='Page '+visibleSheet+' of '+totalSheets
 $('#backSheet').disabled=visibleSheet===1
 $('#nextSheet').disabled=visibleSheet===totalSheets
}
function jumpSheet(step){
 const target=stack.children[visibleSheet-1+step]
 if(!target)return
 const rect=target.getBoundingClientRect(),area=reader.getBoundingClientRect()
 if(getComputedStyle(reader).overflowY==='auto'&&reader.scrollHeight>reader.clientHeight)reader.scrollTop+=rect.top-area.top-66
 else window.scrollBy(0,rect.top-66)
 visibleSheet+=step
 selectedTop=stack.getBoundingClientRect().top
 trackSheet()
}
reader.addEventListener('scroll',trackSheet,{passive:true})
window.addEventListener('scroll',trackSheet,{passive:true})
