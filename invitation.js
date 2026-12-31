// A link carries the capability in its fragment, never in the request URL.
const prefix='/pawsol/'
const handoff=prefix+'.install-state'
const valid=value=>/^[A-Za-z0-9_-]{43}$/.test(value||'')
let ticket
function receive(){
  const incoming=location.hash.match(/^#gift\/([A-Za-z0-9_-]{43})$/)?.[1]
  if(incoming){
    ticket=incoming
    history.replaceState(history.state,'',location.pathname+location.search)
    try{
      document.cookie='pawsol_pending=1; Path=/pawsol/; Max-Age=86400; SameSite=Strict; Secure'
      document.cookie='pawsol_install='+incoming+'; Path='+handoff+'; Max-Age=86400; SameSite=Strict; Secure'
    }catch{}
  }
  try{
    if(incoming)sessionStorage.setItem('pawsol-install',incoming)
    ticket??=sessionStorage.getItem('pawsol-install')
  }catch{}
}
receive()
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#gift/')){receive();location.reload()}})
// Only a controlling worker that confirms support can serve the local handoff.
async function installedTicket(){
  if(!('serviceWorker' in navigator))return
  let pending=false
  try{pending=document.cookie.includes('pawsol_pending=1')}catch{}
  if(!pending)return
  if(!navigator.serviceWorker.controller){
    await new Promise(resolve=>{
      const done=()=>{clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',done);resolve()}
      const timer=setTimeout(done,90000)
      navigator.serviceWorker.addEventListener('controllerchange',done)
    })
  }
  const worker=navigator.serviceWorker.controller
  if(!worker)return
  const supported=await new Promise(resolve=>{
    const chan=new MessageChannel()
    const timer=setTimeout(()=>resolve(false),700)
    chan.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data==='local-install-v1')}
    worker.postMessage('local-install-v1',[chan.port2])
  })
  if(!supported)return
  const frame=document.createElement('iframe')
  frame.hidden=true
  frame.src=handoff
  try{
    await new Promise(resolve=>{
      frame.onload=resolve
      document.body.append(frame)
    })
    return frame.contentDocument.cookie.split(/; */).find(s=>s.startsWith('pawsol_install='))?.split('=')[1]
  }finally{frame.remove()}
}
export async function gift(){
  if(!valid(ticket))ticket=await installedTicket()
  if(!valid(ticket))return null
  const raw=Uint8Array.from(atob(ticket.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),45000)
  try{
  const response=await fetch('./library-v1.bin',{signal:controller.signal,priority:'high',credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error('book unavailable')
  const data=new Uint8Array(await response.arrayBuffer())
  return crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12))
  }finally{clearTimeout(timer)}
}
export function imported(){
  try{sessionStorage.removeItem('pawsol-install')}catch{}
}
