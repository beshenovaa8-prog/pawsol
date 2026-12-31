function position(id){
  const key='pawsol.reading.'+id
  return {
    load(){try{return Number(localStorage.getItem(key))||0}catch{return 0}},
    save(value){try{localStorage.setItem(key,String(value))}catch{}}
  }
}
export async function readText(main,area,item,signal){
  const progress=position(item.id)
  area.textContent=await item.file.text()
  await document.fonts.ready
  if(signal.aborted)return
  main.scrollTop=progress.load()*(main.scrollHeight-main.clientHeight)
  main.addEventListener('scroll',()=>{
    const range=main.scrollHeight-main.clientHeight
    if(range>0)progress.save(main.scrollTop/range)
  },{signal})
}

export async function readPdf(area,item,signal,book,url){
  const progress=book?position(item.id):null
  const src=url(new Blob([item.file],{type:'application/pdf'}))
  area.innerHTML='<canvas></canvas><nav><button aria-label="Предыдущая страница PDF">‹</button><span>PDF</span><button aria-label="Следующая страница PDF">›</button></nav>'
  const canvas=area.querySelector('canvas')
  const [prev,next]=area.querySelectorAll('button')
  const label=area.querySelector('span')
  function fallback(){
    if(!signal.aborted)area.innerHTML='<a target="_blank" rel="noopener" href="'+src+'">Открыть PDF отдельно</a>'
  }
  try{
    const pdf=await import('./vendor/pdf.js')
    pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/worker.js',import.meta.url).href
    const data=await item.file.arrayBuffer()
    if(signal.aborted)return
    const task=pdf.getDocument({data,isEvalSupported:false,useSystemFonts:true,useWasm:false})
    signal.addEventListener('abort',()=>task.destroy(),{once:true})
    const doc=await task.promise
    let current=Math.min(progress?.load()||1,doc.numPages)
    async function draw(n){
      prev.disabled=next.disabled=true
      const page=await doc.getPage(n)
      if(signal.aborted)return
      const base=page.getViewport({scale:1})
      const viewport=page.getViewport({scale:1600/Math.max(base.width,base.height)})
      canvas.width=viewport.width
      canvas.height=viewport.height
      await page.render({canvas,viewport}).promise
      current=n
      label.textContent='PDF · '+n+' из '+doc.numPages
      prev.disabled=n===1
      next.disabled=n===doc.numPages
      progress?.save(n)
    }
    prev.onclick=()=>draw(current-1).catch(fallback)
    next.onclick=()=>draw(current+1).catch(fallback)
    await draw(current)
  }catch{fallback()}
}
