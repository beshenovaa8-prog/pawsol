import {files,savePhoto} from './storage.js'
export function polaroids(main,signal){
  main.querySelectorAll('.photos button').forEach((button,index)=>{
    const group='growth-photo-'+index
    let current,changed=false
    function show(file){
      if(signal.aborted)return
      if(current)URL.revokeObjectURL(current)
      current=URL.createObjectURL(file)
      const image=new Image()
      image.alt=''
      image.src=current
      button.replaceChildren(image)
      button.setAttribute('aria-label','Заменить фото '+(index+1))
    }
    signal.addEventListener('abort',()=>{if(current)URL.revokeObjectURL(current)},{once:true})
    files(group).then(rows=>{if(!changed&&rows.length)show(rows[0].file)}).catch(()=>{})
    button.onclick=()=>{
      const input=document.createElement('input')
      input.type='file'
      input.accept='image/*'
      input.onchange=async()=>{
        const file=input.files[0]
        if(!file)return
        const url=URL.createObjectURL(file)
        try{
          const probe=new Image()
          probe.src=url
          await probe.decode()
          await savePhoto(group,file)
          changed=true
          show(file)
        }catch{alert('Не удалось сохранить фото. Попробуйте другое изображение.')}
        finally{URL.revokeObjectURL(url)}
      }
      input.click()
    }
  })
}
