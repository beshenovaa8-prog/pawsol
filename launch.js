import {enter,feedback} from './motion.js'
import {library,prepareBook} from './book.js'
import {clock} from './timer.js'
import {measurements} from './measurements.js'
import {polaroids} from './growth.js'
import {photobooth} from './photobooth.js'
import {showStory} from './stories.js'
history.scrollRestoration='manual'
import {catalog} from './catalog.js'
import {covers} from './covers.js'
import {pages} from './pages.js'
import {mount} from './collection.js'
const main=document.querySelector('main')
feedback(main)
const splash='lime'
const screens={...covers,...pages}
const parents={epub:'shelf',setup:'shelf',story:'catalog',docs:'passport',album:'docs',viewer:'album',catalog:'home',growth:'docs',letter:'mail',capture:'booth',shelf:'map',reader:'shelf'}
function go(id,replace=false){
  if(replace||id==='map')history.replaceState(replace?history.state:null,'','#'+id)
  else history.pushState({parent:main.className},'','#'+id)
  render()
}
function back(){
  if(main.className==='growth'&&history.state?.parent!=='docs'){
    history.replaceState(null,'','#docs')
    return render()
  }
  if(main.className==='shelf'&&history.state?.parent!=='map')return go('map',true)
  if(history.state?.parent)return history.back()
  const parent=parents[main.className]||'map'
  go(parent==='album'?'album/'+location.hash.split('/')[1]:parent,true)
}
let controller
function render(){
  controller?.abort()
  controller=new AbortController()
  const [id,group,key]=location.hash.slice(1).split('/')
  const name=id==='profile'?'docs':id==='library'?'shelf':Object.hasOwn(screens,id)?id:splash
  const entered=main.className==='booth'
  delete main.dataset.photo
  const previous=main.className
  main.className=name
  main.innerHTML=covers[name]??`<section>${pages[name]}</section>`
  enter(main,name,covers,controller.signal,previous)
  main.focus({preventScroll:true})
  main.scrollTop=0
  if(['shelf','epub','setup'].includes(name))return library(main,name,group,controller.signal,go)
  if(name==='capture')return photobooth(main,controller.signal,back,entered)
  if(name==='story')return showStory(main,group,()=>{
    if(history.state?.parent==='catalog')return back()
    history.replaceState({topic:group?.startsWith('lesson-')?1:0},'','#catalog')
    render()
  })
  if(name==='growth'){
    polaroids(main,controller.signal)
    measurements(main,controller.signal)
  }
  if(name==='secret')clock(main,controller.signal)
  if(name==='catalog')catalog(main)
  mount({main,name,group,key:Number(key),signal:controller.signal,go,back,render})
    .catch(()=>alert('Не удалось открыть локальное хранилище. Проверьте настройки браузера.'))
}
main.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button)return
  if(button.hasAttribute('data-back'))back()
  else if(button.dataset.go)go(button.dataset.go)
})
window.addEventListener('popstate',render)
if(!location.hash.startsWith('#setup/'))prepareBook().catch(()=>{})
// A saved Home Screen URL can point at yesterday's route.
function startAtEntrance(){
  history.replaceState(null,'',location.pathname+location.search)
  render()
}
let hiddenAt=0
function resumeEntrance(){
  if(!hiddenAt||document.hidden)return
  const away=Date.now()-hiddenAt
  hiddenAt=0
  if(main.matches('.capture,.album,.viewer,.growth,.shelf,.reader,.epub,.story')||document.querySelector('dialog[open]'))return
  if(away>=15000||main.className==='map'&&(navigator.standalone||matchMedia('(display-mode: standalone)').matches))startAtEntrance()
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)hiddenAt=Date.now()
  else resumeEntrance()
})
window.addEventListener('pageshow',e=>{if(e.persisted)resumeEntrance()})
if(location.hash.startsWith('#setup/'))render()
else startAtEntrance()


if('serviceWorker' in navigator && window.isSecureContext)navigator.serviceWorker.register('/pawsol/offline.js',{scope:'/pawsol/',updateViaCache:'none'}).catch(()=>{})
