import {gift,imported} from './invitation.js'
import {motion} from './motion.js'
import meta from './edition.js'
import {files,savePhoto} from './storage.js'
const key='puppy-2022'
const crcTable=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)
  return c
})
// The directory was indexed from this exact edition's ZIP, OPF spine and NCX.
async function entry(book,path){
  const [offset,length,method,size,crc]=meta.entries[path]
  const raw=new Uint8Array(book,offset,length)
  const bytes=method===8?(await import('./vendor/fflate.js')).inflateSync(raw,{out:new Uint8Array(size)}):raw
  let sum=-1
  for(const b of bytes)sum=crcTable[(sum^b)&255]^(sum>>>8)
  if(bytes.length!==size||(~sum>>>0)!==crc)throw Error()
  return bytes
}
let memory,loading
let checked=false
async function restore(){
  try{
    const rows=await Promise.race([files(key),new Promise(resolve=>setTimeout(()=>resolve([]),3000))])
    const file=rows[0]?.file
    if(file){
      const bytes=file instanceof Blob?await file.arrayBuffer():file
      if(bytes.byteLength===meta.size){
        await entry(bytes,meta.spine[0])
        return memory=bytes
      }
    }
  }catch{}
  const bytes=await gift()
  if(!bytes){checked=true;return null}
  if(bytes.byteLength!==meta.size)throw Error('size')
  await entry(bytes,meta.spine[0])
  memory=bytes
  savePhoto(key,bytes).then(imported).catch(()=>{})
  return memory
}
export function prepareBook(){
  if(memory)return Promise.resolve(memory)
  if(!loading)loading=restore().finally(()=>{loading=null})
  return loading
}
function bindImport(root,signal,go){
  const card=root.querySelector('[data-edition="'+key+'"]')
  prepareBook().catch(()=>{})
  const picker=document.createElement('input')
  picker.hidden=true
  picker.type='file'
  picker.accept='.epub,application/epub+zip'
  root.append(picker)
  card.addEventListener('click',event=>{
    if(memory||!checked)return
    event.stopPropagation()
    picker.value=''
    picker.click()
  })

  picker.onchange=async()=>{
    const file=picker.files[0]
    if(!file||signal.aborted)return
    card.disabled=true
    try{
      if(file.size!==meta.size)throw Error()
      const bytes=await file.arrayBuffer()
      for(const path of Object.keys(meta.entries))await entry(bytes,path)
      try{await savePhoto(key,bytes)}
      catch{if(!signal.aborted)alert('Не удалось сохранить книгу. Проверь свободное место и доступ к хранилищу.');return}
      memory=bytes
      if(!signal.aborted)go('epub')
    }catch{if(!signal.aborted)alert('Выбери исходный EPUB «Гладь, люби, хвали 3» для этой обложки.')}
    finally{card.disabled=false}
  }
}

let sessionState
function icon(path){return '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'}
const bar='<button data-back aria-label="На полку">'+icon('M20 12H4m7 -7 -7 7 7 7')+'</button>'
export async function library(main,name,token,signal,go){
  const root=main.firstElementChild
  if(!sessionState)try{sessionState=JSON.parse(localStorage.getItem(key))}catch{}
  const state=sessionState??={font:18,marks:[],pos:{c:0,n:0}}
  if(!meta.spine[state.pos?.c]||!Number.isFinite(state.pos.n))state.pos={c:0,n:0}
  if(name==='shelf'){
    bindImport(root,signal,go)
    if(state.percent!=null)root.querySelector('[data-edition="'+key+'"] output').textContent=state.percent+'% прочитано'
    return
  }
  root.innerHTML=bar+'<p>Открываем книгу…</p>'
  function fail(error){
    if(signal.aborted)return
    root.innerHTML=bar+'<p>Не удалось загрузить книгу. Проверь интернет и открой персональную ссылку ещё раз.</p>'
  }
  try{
    const book=await prepareBook(name==='setup'?token:null)
    if(signal.aborted)return
    if(!book||name==='setup'){
      history.replaceState(null,'','#shelf')
      return go('shelf',true)
    }
    await reader(root,book,state,signal,fail)
  }catch(e){console.error(String(e),e.stack);fail(e)}
}
async function reader(root,book,state,signal,fail){
  const $=s=>root.querySelector(s)
  root.innerHTML='<header>'+bar+'<span>Гладь, люби, хвали 3</span><button aria-label="Оглавление">'+icon('M4 6h16M4 12h16M4 18h16')+'</button></header>'+
    '<div class="paper"><div class="flow"></div></div>'+
    '<div class="bookbar"><div class="track"></div><button aria-label="Назад">'+icon('M15 5l-7 7 7 7')+'</button><output></output><button aria-label="Вперёд">'+icon('M9 5l7 7-7 7')+'</button><button>Aa</button><button aria-label="Закладка">'+icon('M6 3H18V21L12 17L6 21Z')+'</button></div><dialog></dialog>'
  const paper=$('.paper'),flow=$('.flow'),dialog=$('dialog')
  const [prev,next,settings,mark]=root.querySelectorAll('.bookbar button')
  const last=meta.spine.length-1
  const offsets=[0]
  for(const path of meta.spine)offsets.push(offsets.at(-1)+meta.entries[path][3])
  let c=-1,page=0,total=1,width,units=[],busy=false
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
  // Stable character offset in the spine item. Each image takes one position.
  function locate(n){
    let u=units.find(x=>n<x.end)||units.at(-1)
    if(!u)return 0
    const range=document.createRange()
    if(u.node.nodeType===3){
      const offset=Math.min(u.node.length-1,Math.max(0,n-u.start))
      range.setStart(u.node,offset)
      range.setEnd(u.node,offset+1)
    }else range.selectNode(u.node)
    const rect=range.getClientRects()[0]
    return rect?Math.max(0,Math.min(total-1,Math.floor((rect.left-flow.getBoundingClientRect().left+1)/width))):0
  }
  function first(i){
    let lo=0,hi=units.at(-1)?.end||0
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(locate(mid)<i)lo=mid+1
      else hi=mid
    }
    return lo
  }
  const current=()=>state.marks.findIndex(m=>m.c===c&&locate(m.n)===page)
  function show(i,n){
    page=i
    flow.style.transform='translateX('+(-width*i)+'px)'
    state.pos={c,n:n??first(i)}
    state.percent=c===last&&i===total-1?100:Math.max(c?1:0,Math.min(99,Math.round(100*(offsets[c]+(offsets[c+1]-offsets[c])*i/total)/offsets.at(-1))))
    $('.track').style.setProperty('--done',state.percent+'%')
    $('output').textContent=state.percent+'%'
    prev.disabled=!c&&!i
    next.disabled=c===last&&i===total-1
    mark.setAttribute('aria-pressed',current()>=0)
    save()
  }
  function layout(n=state.pos.n){
    turn?.cancel()
    root.classList.toggle('dark',!!state.dark)
    flow.style.fontSize=state.font+'px'
    width=paper.clientWidth+24
    flow.style.width=paper.clientWidth+'px'
    flow.style.setProperty('--height',paper.clientHeight+'px')
    total=Math.max(1,Math.round((flow.scrollWidth+24)/width))
    if(n===-1)show(total-1)
    else show(locate(n),n)
  }
  async function open(ch,n=0,direction=0){
    if(busy||ch<0||ch>last)return
    busy=true
    try{
      if(ch!==c){
        const xml=new TextDecoder().decode(await entry(book,meta.spine[ch]))
        const doc=new DOMParser().parseFromString(xml,'application/xml')
        const tasks=[],fragment=document.createDocumentFragment()
        let count=0
        units=[]
        function copy(source,parent){
          if(source.nodeType===3){
            if(!source.data.trim()&&source.data.includes('\n'))return
            const node=document.createTextNode(source.data)
            parent.append(node)
            units.push({node,start:count,end:count+=node.length})
            return
          }
          const tag=source.localName
          if(!['span','div','p','strong','sub','img','image','svg','i','em','ul','li','ol','br'].includes(tag))return
          const image=tag==='img'||tag==='image'
          const node=document.createElement(image?'img':tag==='svg'?'div':tag)
          const cls=source.getAttribute('class')||''
          if(/^(title\d*|subtitle|empty-line|cite|p1|image)$/.test(cls))node.className=cls
          if(source.id)node.dataset.anchor=source.id
          if(image){
            units.push({node,start:count,end:++count})
            const path=source.getAttribute('src')||source.getAttribute('xlink:href')
            if(!/^images\/[\w-]+\.jpg$/.test(path))throw Error()
            tasks.push(entry(book,path).then(async bytes=>{
              if(signal.aborted)return
              let binary=''
              for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
              node.src='data:image/jpeg;base64,'+btoa(binary)
              await node.decode()
            }))
          }else for(const child of source.childNodes)copy(child,node)
          parent.append(node)
        }
        for(const node of doc.querySelector('body').childNodes)copy(node,fragment)
        await Promise.all(tasks)
        if(signal.aborted)return
        if(direction&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const viewport=paper.cloneNode(false)
          viewport.inert=true
          viewport.style.cssText='position:absolute;inset:0;pointer-events:none'
          const outgoing=flow.cloneNode(false)
          outgoing.append(...Array.from(flow.childNodes))
          viewport.append(outgoing)
          paper.append(viewport)
          departure=motion(viewport,[{translate:'0px 0'},{translate:(-direction*width)+'px 0'}],'screen')
          if(departure)departure.finished.then(()=>viewport.remove(),()=>viewport.remove())
          else viewport.remove()
        }
        flow.replaceChildren(fragment)
        c=ch
      }
      if(typeof n==='string'){
        const anchor=Array.from(flow.querySelectorAll('[data-anchor]')).find(el=>el.dataset.anchor===n)
        n=units.find(u=>anchor?.contains(u.node))?.start||0
      }
      layout(n)
    }catch(e){console.error(String(e),e.stack);fail(e)}finally{busy=false}
  }
  let turn,departure
  signal.addEventListener('abort',()=>turn?.cancel(),{once:true})
  async function step(d){
    if(busy||dialog.open)return
    turn?.cancel()
    departure?.cancel()
    if(page+d<0||page+d>=total){
      const old=c
      await open(c+d,d<0?-1:0,d)
      if(signal.aborted||c===old)return
    }else show(page+d)
    turn=motion(flow,[{translate:(d*width)+'px 0'},{translate:'0px 0'}],'screen')
  }
  prev.onclick=()=>step(-1)
  next.onclick=()=>step(1)
  let start
  paper.onpointerdown=e=>{start=e.clientX;paper.setPointerCapture(e.pointerId)}
  paper.onpointerup=e=>{
    if(busy||start==null)return
    const dx=e.clientX-start
    start=null
    if(Math.abs(dx)>36)return step(dx<0?1:-1)
    const x=(e.clientX-paper.getBoundingClientRect().left)/paper.clientWidth
    if(x<.23||x>.77)return step(x<.23?-1:1)
    root.classList.toggle('quiet')
    layout()
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')step(1)
    if(e.key==='ArrowLeft')step(-1)
  },{signal})
  function button(label,fn,active){
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=fn
    if(active)b.setAttribute('aria-current','true')
    dialog.append(b)
    return b
  }
  function panel(mode){
    dialog.replaceChildren()
    dialog.className=mode
    button('Закрыть',()=>dialog.close())
    if(!dialog.open)dialog.showModal()
  }
  dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()}
  settings.onclick=()=>{
    panel('prefs')
    for(const d of [-2,2])button(d<0?'A−':'A+',()=>{state.font+=d;layout();settings.onclick()}).disabled=state.font+d<14||state.font+d>30
    for(const dark of [false,true])button(dark?'Тёмная':'Светлая',()=>{state.dark=dark;layout();settings.onclick()},dark===!!state.dark)
  }
  const chapter=()=>meta.toc.findLast(([ch,id])=>ch<c||ch===c&&(units.find(u=>u.node.parentElement.closest('[data-anchor="'+id+'"]'))?.start??0)<=state.pos.n)
  mark.onclick=()=>{
    if(busy)return
    const index=current()
    if(index>=0)state.marks.splice(index,1)
    else state.marks.push({...state.pos,title:(chapter()?.[2]||'Гладь, люби, хвали 3')+' · '+state.percent+'%'})
    show(page,state.pos.n)
  }
  $('header button:last-child').onclick=()=>{
    if(busy)return
    panel('contents')
    const selected=chapter()
    function link(title,ch,n,active){
      button(title,()=>{dialog.close();open(ch,n)},active)
    }
    if(state.marks.length){
      dialog.insertAdjacentHTML('beforeend','<b>Закладки</b>')
      for(const m of state.marks)link(m.title,m.c,m.n)
    }
    dialog.insertAdjacentHTML('beforeend','<b>Оглавление</b>')
    for(const row of meta.toc)link(row[2],row[0],row[1],row===selected)
    dialog.scrollTop=0
  }
  await open(state.pos.c,state.pos.n)
  if(signal.aborted)return
  const observer=new ResizeObserver(()=>{if(!busy&&c>=0)layout()})
  observer.observe(paper)
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
}

