import {files,save,remove} from './storage.js'
import {titles} from './covers.js'
import {readPdf,readText} from './reading.js'
const plural=new Intl.PluralRules('ru')
const count=n=>n+' '+({one:'страница',few:'страницы'}[plural.select(n)]||'страниц')

async function validate(file,book){
  if(/\.pdf$/i.test(file.name)){
    if(!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error()
    return
  }
  if(book){
    if(!/\.txt$/i.test(file.name))throw Error()
    return
  }
  if(!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type))throw Error()
  const image=new Image()
  image.src=URL.createObjectURL(file)
  try{await image.decode()}finally{URL.revokeObjectURL(image.src)}
}

export async function mount({main,name,group,key,signal,go,back,render}){
  // Keep the old album reachable only when it contains saved files.
  if(name==='growth'){
    const archived=await files('2')
    if(!signal.aborted&&archived.length){
      const link=document.createElement('a')
      link.href='#album/2'
      link.textContent=titles[2]+' ('+archived.length+')'
      link.style.cssText='display:block;color:inherit;margin-top:5cqw'
      link.onclick=event=>{event.preventDefault();go('album/2')}
      main.querySelector('section').append(link)
    }
    return
  }
  if(!['docs','album','viewer','reader'].includes(name))return
  const book=['shelf','reader'].includes(name)
  if(book)group='books'
  else if(name!=='docs'&&!/^[012]$/.test(group))return go('docs',true)
  const find=s=>main.querySelector(s)
  function url(file){
    const src=URL.createObjectURL(file)
    signal.addEventListener('abort',()=>URL.revokeObjectURL(src),{once:true})
    return src
  }
  function upload(target){
    const input=document.createElement('input')
    input.type='file'
    input.multiple=true
    input.accept=book?'.txt,.pdf':'image/jpeg,image/png,image/webp,image/heic,image/heif,.pdf'
    input.onchange=async()=>{
      const items=Array.from(input.files)
      if(!items.length)return
      try{for(const file of items)await validate(file,book)}
      catch{return alert(book?'Выберите книгу TXT или PDF.':'Выберите PDF или изображение, которое открывается в браузере.')}
      try{await save(target,items)}
      catch{return alert('Не удалось сохранить файлы. Проверьте свободное место и настройки браузера.')}
      if(signal.aborted)return
      if(name==='docs')go('album/'+target)
      else render()
    }
    input.click()
  }
  if(name==='docs'){
    const rows=main.querySelectorAll('.papers button:not([data-go])')
    rows.forEach((row,i)=>row.onclick=()=>go('album/'+i))
    const groups=await Promise.all(Array.from(rows,(_,i)=>files(String(i))))
    if(signal.aborted)return
    groups.forEach((items,i)=>{
      const row=rows[i]
      if(items.length){
        row.querySelector('div').insertAdjacentHTML('beforeend','<small>'+count(items.length)+'</small>')
        
      }else row.onclick=()=>upload(String(i))
    })
    return
  }
  const items=await files(group)
  if(signal.aborted)return
  if(name==='album'){
    if(group==='2'&&history.state?.parent==='growth')find('.back').textContent='← Я РАСТУ'
    find('h2').textContent=titles[group]+'.'
    const grid=find('.grid')
    items.forEach(({file,id},i)=>{
      const b=document.createElement('button')
      b.innerHTML='<div>'+(/\.pdf$/i.test(file.name)?'PDF':'<img alt="" src="'+url(file)+'">')+'</div>Страница '+(i+1)
      b.onclick=()=>go('viewer/'+group+'/'+id)
      grid.append(b)
    })
    grid.insertAdjacentHTML('beforeend','<button class="plus" data-add aria-label="Добавить страницу">+</button>')
    main.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>upload(group))
    return
  }
  const index=items.findIndex(i=>i.id===key)
  if(index<0)return go(book?'shelf':'album/'+group,true)
  const item=items[index],file=item.file
  const tools=find('.tools')
  find('.more').onclick=()=>tools.hidden=!tools.hidden
  function deletion(label,selection){
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=async()=>{
      if(!confirm(label+'? Это действие нельзя отменить.'))return
      try{await remove(selection)}catch{return alert('Не удалось удалить файл.')}
      if(!signal.aborted)back()
    }
    tools.append(b)
  }
  deletion(book?'Удалить книгу':'Удалить страницу',[item])
  if(!book&&items.length>1)deletion('Удалить весь документ',items)
  const area=find(book?'article':'.media')
  if(book)find('h2').textContent=file.name.replace(/\.[^.]+$/,'')
  else {
    find('output').textContent=(index+1)+' из '+items.length
    find('footer span').textContent='Страница '+(index+1)
    main.querySelectorAll('[data-step]').forEach(b=>{
      const next=items[index+Number(b.dataset.step)]
      b.disabled=!next
      b.onclick=()=>go('viewer/'+group+'/'+next.id,true)
    })
  }
  if(/\.pdf$/i.test(file.name)){
    await readPdf(area,item,signal,book,url)
  }else if(book)await readText(main,area,item,signal)
  else area.innerHTML='<img alt="Страница документа" src="'+url(file)+'">'
}
