const labels=[['Нос'],['Левый глаз','Правый глаз'],['Основание слева','Кончик слева','Основание справа','Кончик справа'],['Центр головы']]
const clamp=x=>Math.max(0,Math.min(1,x))
export function marking(root,f,draw){
  const box=root.querySelector('.picture'),toggle=root.querySelector('.mark')
  const controls=root.querySelector('.point-controls')
  const overlay=document.createElement('div')
  overlay.className='guides'
  box.append(overlay)
  let active=false,selected=0,last=-1,drag
  function sync(){
    const tool=f.tool,e=f.fx[tool]
    if(last!==tool){selected=0;last=tool;active=false}
    const auto=!!e.points.some(Boolean)
    toggle.hidden=tool>=4
    toggle.textContent=active?'Готово':auto?'Поправить точки':f.waiting?'Поиск · указать вручную':'Указать морду вручную'
    controls.hidden=!active
    overlay.replaceChildren()
    if(tool>=4)return
    if(active){
      controls.replaceChildren()
      const select=document.createElement('select')
      select.setAttribute('aria-label','Ориентир')
      labels[tool].forEach((label,i)=>select.add(new Option(label,String(i))))
      select.selectedIndex=selected
      select.onchange=()=>{selected=select.selectedIndex;sync()}
      const skip=document.createElement('button')
      skip.textContent='Пропустить'
      skip.onclick=()=>{
        f.manual=true
        e.points[selected]=null
        selected=(selected+1)%labels[tool].length
        sync();draw()
      }
      controls.append(select,skip)
    }
    if(!active)return
    e.points.forEach((point,i)=>{
      if(!point)return
      const mark=document.createElement('span')
      mark.className='dot'+(i===selected?' focus':'')
      mark.style.left=point.x*100+'%'
      mark.style.top=point.y*100+'%'
      if(tool!==2||i%2===1){
        const ring=document.createElement('i')
        ring.style.width=2*e.r*Math.min(f.original.width,f.original.height)/f.original.width*100+'%'
        ring.style.left=mark.style.left
        ring.style.top=mark.style.top
        overlay.append(ring)
      }
      overlay.append(mark)
    })
  }
  toggle.onclick=()=>{active=!active;sync()}
  function set(ev){
    const rect=box.getBoundingClientRect()
    const e=f.fx[f.tool]
    e.points[selected]={x:clamp((ev.clientX-rect.left)/rect.width),y:clamp((ev.clientY-rect.top)/rect.height)}
    f.manual=true
    sync();draw()
  }
  box.onpointerdown=ev=>{
    if(f.tool>=4)return
    active=true
    const rect=box.getBoundingClientRect()
    const e=f.fx[f.tool]
    let best=19
    drag=false
    e.points.forEach((p,i)=>{
      if(!p)return
      const d=Math.hypot(ev.clientX-rect.left-p.x*rect.width,ev.clientY-rect.top-p.y*rect.height)
      if(d<best){best=d;selected=i;drag=true}
    })
    box.setPointerCapture(ev.pointerId)
    set(ev)
  }
  box.onpointermove=ev=>{if(box.hasPointerCapture(ev.pointerId))set(ev)}
  box.onpointerup=ev=>{
    if(!box.hasPointerCapture(ev.pointerId))return
    if(!drag)selected=(selected+1)%labels[f.tool].length
    sync()
  }
  return {sync,open(){active=true;sync()}}
}
