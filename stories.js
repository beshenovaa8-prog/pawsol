import {motion} from './motion.js'
import data from './story-data.js'
import {diagram,landscape} from './story-art.js'
const read=new Set()
const storageKey=id=>'pawsol.story.read.'+id
export function isRead(id){
  try{return read.has(id)||localStorage.getItem(storageKey(id))==='1'}
  catch{return read.has(id)}
}
function element(parent,tag,text){
  const node=document.createElement(tag)
  if(text!=null)node.textContent=text
  parent.append(node)
  return node
}
function button(parent,label,click){
  const node=element(parent,'button',label)
  node.onclick=click
  return node
}
function toggle(parent,interaction){
  const scene=element(parent,'div')
  scene.innerHTML=landscape
  const tabs=element(parent,'div')
  tabs.className='tabs'
  function set(index){
    scene.firstChild.classList.toggle('dog',index===1)
    Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  }
  interaction.labels.forEach((text,i)=>button(tabs,text,()=>set(i)))
  set(interaction.defaultValue==='dog'?1:0)
  element(parent,'p',interaction.note).className='hint'
}
export function showStory(main,id,close){
  const lesson=id?.startsWith('lesson-')
  const book=lesson?data.training:data
  const story=lesson?book.lessons.find(s=>s.id===id.slice(7)):book.stories.find(s=>s.id===id)
  if(!story)return close()
  const frames=story.steps||story.slides
  const section=main.querySelector('section')
  const header=element(section,'header')
  const meter=element(header,'div')
  meter.className='meter'
  meter.role='img'
  const bars=frames.map(()=>element(meter,'i'))
  button(header,'×',close).setAttribute('aria-label','Закрыть')
  const stage=element(section,'div')
  stage.className='story-stage'
  let current=0,closing=false
  const interactive='button,a,details,summary,.tabs,.scene,input,select,textarea,[role="button"],[data-interactive]'
  function move(direction){
    if(closing||current+direction<0)return
    if(current+direction<frames.length)return show(current+direction)
    closing=true
    read.add(id)
    try{localStorage.setItem(storageKey(id),'1')}catch{}
    close()
  }
  let start,tap=false
  section.onpointerdown=e=>{
    tap=false
    start=null
    if(!e.isPrimary||e.button!==0||e.target.closest(interactive))return
    start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  }
  section.onpointermove=e=>{
    if(start?.id!==e.pointerId)return
    const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y)
    if(dy>10&&dy>=dx)start=null
  }
  section.onpointercancel=()=>{start=null;tap=false}
  section.onpointerup=e=>{
    if(start?.id!==e.pointerId)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    tap=Math.hypot(dx,dy)<12&&e.timeStamp-start.time<550
    start=null
    if(Math.abs(dx)>=36&&Math.abs(dx)>1.4*Math.abs(dy))move(dx<0?1:-1)
  }
  section.onclick=e=>{
    if(!tap||e.target.closest(interactive))return
    tap=false
    const rect=section.getBoundingClientRect()
    move(e.clientX<rect.left+rect.width/2?-1:1)
  }
  section.onkeydown=e=>{
    if(e.key==='Escape')return close()
    if(e.target.closest(interactive))return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      move(e.key==='ArrowRight'?1:-1)
    }
  }
  function show(index){
    const direction=Math.sign(index-current)
    current=index
    const slide=frames[index]
    meter.setAttribute('aria-label','Кадр '+(index+1)+' из '+frames.length)
    bars.forEach((bar,i)=>bar.classList.toggle('filled',i<=index))
    const previous=stage.lastElementChild
    while(stage.childElementCount>1)stage.firstElementChild.remove()
    const content=element(stage,'div')
    content.className='reading'
    content.tabIndex=0
    if(lesson)element(content,'b',`Шаг ${index+1} из ${frames.length} · ${story.title}`)
    const title=element(content,'h1',slide.heading)
    if(lesson&&!index){
      element(content,'strong',story.goal)
      element(content,'p',story.practiceMinutes).className='hint'
      const intro=element(content,'details')
      intro.open=false
      intro.className='practice'
      element(intro,'summary','Как заниматься')
      element(intro,'p',book.intro)
    }
    if(slide.type==='fact'&&slide.visual)element(content,'figure').innerHTML=diagram(story.cardIcon,index)
    element(content,'p',slide.body)
    if(slide.interaction?.kind==='colorToggle')toggle(content,slide.interaction)
    if(index===frames.length-1){
      const details=element(content,'details')
      element(details,'summary','Источники')
      for(const key of story.sourceIds){
        const source=book.sources[key]
        const a=element(details,'a',source.label)
        a.href=source.url
        a.target='_blank'
        a.rel='noopener noreferrer'
      }
    }
    if(previous){
      previous.inert=true
      previous.setAttribute('aria-hidden','true')
      const shift=d=>({transform:'translateX('+100*d+'%)'})
      const exit=motion(previous,[shift(0),shift(-direction)],'frame')
      if(exit)exit.finished.then(()=>previous.remove(),()=>previous.remove())
      else previous.remove()
      motion(content,[shift(direction),shift(0)],'frame')
    }
    title.tabIndex=-1
    title.focus({preventScroll:true})
    content.scrollTop=0
    main.scrollTop=0
  }
  show(0)
}
