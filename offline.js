const BASE="/pawsol/"
const CACHE="pawsol-pages-static-5e0a2e9d9930de0bcef0"
const ASSETS=["/pawsol/catalog.js","/pawsol/collection.js","/pawsol/covers.js","/pawsol/deform.js","/pawsol/edition.js","/pawsol/growth.js","/pawsol/landmarks.js","/pawsol/marking.js","/pawsol/measurements.js","/pawsol/motion.js","/pawsol/pages.js","/pawsol/photo-effects.js","/pawsol/photobooth.js","/pawsol/reading.js","/pawsol/storage.js","/pawsol/stories.js","/pawsol/story-art.js","/pawsol/story-data.js","/pawsol/timer.js","/pawsol/style.css","/pawsol/story.css","/pawsol/photo.css","/pawsol/epub.css","/pawsol/motion.css","/pawsol/passport.webp","/pawsol/02_Assets/discoveries/mystery_box.webp","/pawsol/02_Assets/documents/assol_inspector.webp","/pawsol/02_Assets/library/assol_library.webp","/pawsol/02_Assets/mail/paw_with_letter.webp","/pawsol/02_Assets/photobooth/camera_with_photostrip.webp","/pawsol/02_Assets/splash/assol_closeup.webp","/pawsol/02_Assets/splash/assol_sitting.webp","/pawsol/03_Fonts/GolosText-Black.ttf","/pawsol/03_Fonts/GolosText-Medium.ttf","/pawsol/03_Fonts/GolosText-Regular.ttf","/pawsol/icons/attention.svg","/pawsol/icons/color-vision.svg","/pawsol/icons/cover.jpg","/pawsol/icons/down.svg","/pawsol/icons/drop.svg","/pawsol/icons/find.svg","/pawsol/icons/harness.svg","/pawsol/icons/lead.svg","/pawsol/icons/leave.svg","/pawsol/icons/marker.svg","/pawsol/icons/mat.svg","/pawsol/icons/name.svg","/pawsol/icons/paw.svg","/pawsol/icons/recall.svg","/pawsol/icons/sit.svg","/pawsol/icons/stay.svg","/pawsol/icons/super-nose.svg","/pawsol/icons/tail-language.svg","/pawsol/icons/touch.svg","/pawsol/vendor/fflate.js","/pawsol/vendor/pdf.js","/pawsol/vendor/worker.js","/pawsol/vendor/dog/dog-worker.js","/pawsol/vendor/dog/dog_face_landmarks_full.tflite","/pawsol/vendor/dog/dog_face_localizer.tflite","/pawsol/vendor/dog/lite.js","/pawsol/vendor/dog/litert_wasm_compat_internal.js","/pawsol/vendor/dog/litert_wasm_compat_internal.wasm","/pawsol/vendor/dog/litert_wasm_internal.js","/pawsol/vendor/dog/litert_wasm_internal.wasm","/pawsol/vendor/dog/utils.js","/pawsol/manifest.webmanifest","/pawsol/pwa/apple.png","/pawsol/pwa/192.png","/pawsol/pwa/512.png","/pawsol/pwa/maskable.png","/pawsol/index.html","/pawsol/main.js","/pawsol/epub.js","/pawsol/gift.js","/pawsol/map-art.js","/pawsol/invitation.js","/pawsol/book.js","/pawsol/welcome.html","/pawsol/launch.js"]
// CACHE and ASSETS are generated from the exact published bytes.
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE)
  const queue=ASSETS.slice()
  async function fill(){
    while(queue.length){
      const path=queue.shift()
      const response=await fetch(path===BASE+'index.html'?BASE:path,{priority:'low',cache:path.endsWith('.webp')?'default':'reload'})
      if(!response.ok||response.redirected)throw Error('PAWSOL '+response.status+' '+path)
      await cache.put(path,response)
    }
  }
  const results=await Promise.allSettled(Array.from({length:4},fill))
  const failure=results.find(result=>result.status==='rejected')
  if(failure){
    await caches.delete(CACHE)
    throw failure.reason
  }
})()))
// Normal waiting lifecycle: do not replace the worker under an active editor.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name!==CACHE&&name.startsWith('pawsol-pages-static-'))await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url)
  if(request.method!=='GET'||url.origin!==self.location.origin)return
  if(url.pathname===BASE+'.install-state')return event.respondWith(new Response('<!doctype html>',{headers:{'Content-Type':'text/html'}}))
  const path=url.pathname===BASE?BASE+'index.html':url.pathname
  if(!ASSETS.includes(path))return
  event.respondWith((async()=>{
    const hit=await caches.match(path,{cacheName:CACHE})
    if(hit)return hit
    try{
      const response=await fetch(request)
      return response
    }catch{return Response.error()}
  })())
})




self.addEventListener('message',e=>{if(e.data==='local-install-v1')e.ports[0]?.postMessage(e.data)})
