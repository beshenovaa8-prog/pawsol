const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const times={press:110,screen:200,frame:225,dissolve:375,flash:150,graph:450}
const root=document.documentElement
for(const [name,time] of Object.entries(times))root.style.setProperty('--time-'+name,time+'ms')
const running=new Set()
export function motion(node,frames,kind){
  if(reduced.matches||document.hidden||!node.animate)return null
  const animation=node.animate(frames,{duration:times[kind],easing:'ease-in-out'})
  running.add(animation)
  const done=()=>running.delete(animation)
  animation.finished.then(done,done)
  return animation
}
function settle(){
  if(document.hidden||reduced.matches)for(const animation of running)animation.finish()
}
document.addEventListener('visibilitychange',settle)
reduced.addEventListener('change',settle)

export function enter(main,name,covers,signal,previous){
  if(previous&&previous!==name){
    const fade=motion(main,[{opacity:.94},{opacity:1}],'screen')
    if(fade)signal.addEventListener('abort',()=>fade.cancel(),{once:true})
  }
  if(name!=='lime'&&name!=='lilac')return
  const layer=document.createElement('div')
  layer.className='alternate '+(name==='lime'?'lilac':'lime')
  layer.innerHTML=covers[name==='lime'?'lilac':'lime']
  layer.querySelector('button').remove()
  layer.inert=true
  let timer
  function stop(){clearInterval(timer)}
  function schedule(){
    stop()
    if(!document.hidden&&!signal.aborted&&!reduced.matches){
      timer=setInterval(()=>main.toggleAttribute('data-alternate'),5500)
    }
  }
  signal.addEventListener('abort',()=>{stop();main.removeAttribute('data-alternate')},{once:true})
  document.addEventListener('visibilitychange',schedule,{signal})
  reduced.addEventListener('change',schedule,{signal})
  Promise.all([...main.querySelectorAll('img'),...layer.querySelectorAll('img')].map(img=>img.decode())).then(()=>{
    if(signal.aborted)return
    main.prepend(layer)
    schedule()
  }).catch(stop)
}

export function feedback(main){
  let active
  function release(){
    active?.removeAttribute('data-held')
    active=null
  }
  main.addEventListener('pointerdown',event=>{
    release()
    if(event.button!==0||!event.isPrimary)return
    active=event.target.closest('button:not(:disabled)')
    active?.setAttribute('data-held','')
  },{passive:true})
  for(const type of ['pointerup','pointercancel','pagehide'])window.addEventListener(type,release,true)
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',release)
}
