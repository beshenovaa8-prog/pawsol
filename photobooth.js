import {detector} from './landmarks.js'
import {marking} from './marking.js'
import {canvas,colors,borders,settings,photo,paint,paintTile,strip} from './photo-effects.js'

const names=['Нос','Глаза','Уши','Голова','Блеск','Сияние','Сердца','Ретро']
const icons=['●','◉','〰︎','◯','✦','☼','♡','✳︎']
const orders=[[0,1,2],[1,0,2],[1,2,0],[2,1,0],[2,0,1],[0,2,1]]
const nums=[0,1,2]

export function photobooth(main,signal,leave,requestCamera){
  const detect=detector(signal)
  const frames=[]
  let observer, unavailable=false
  let current=0,facing='user',stream,session=0,mode,order=0,color=0,raf,pending
  const root=main.querySelector('section')
  const get=s=>root.querySelector(s)
  const on=(s,fn)=>get(s).onclick=fn
  const stopTracks=s=>s?.getTracks().forEach(t=>t.stop())
  function stop(){
    observer?.disconnect()
    session++
    stopTracks(stream)
    stream=null
    cancelAnimationFrame(raf)
  }
  signal.addEventListener('abort',stop,{once:true})
  window.addEventListener('pagehide',stop,{signal})
  document.addEventListener('visibilitychange',()=>{
    if(mode!=='shoot')return
    if(document.hidden)stop()
    else if(!pending&&!unavailable&&requestCamera)camera()
  },{signal})
  function page(stage,title,back,html){
    stop()
    mode=stage
    main.dataset.photo=stage
    root.innerHTML=`<header><button class="return">← ${title}</button>${['shoot','review'].includes(stage)?(current+1)+' из 3':''}</header>${html}`
    on('.return',back)
    main.scrollTop=0
  }
  async function camera(){
    stop()
    requestCamera=true
    unavailable=false
    const token=session,video=get('video')
    const info=get('output'),snap=get('.snap')
    video.srcObject=null
    snap.disabled=true
    info.textContent=''
    if(!isSecureContext||!navigator.mediaDevices?.getUserMedia){
      snap.disabled=false
      info.textContent=isSecureContext?'Камера недоступна. Выберите фото из галереи.':'Для камеры нужен HTTPS. Можно выбрать фото из галереи.'
      return
    }
    try{
      const feed=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        facingMode:{ideal:facing},width:{ideal:1440},height:{ideal:1440}
      }})
      if(token!==session||document.hidden){stopTracks(feed);return}
      stream=feed
      const actual=stream.getVideoTracks()[0].getSettings?.().facingMode
      video.style.transform=(actual||facing)==='user'?'scaleX(-1)':'none'
      video.srcObject=stream
      await video.play()
      if(token!==session)return
      snap.disabled=false
      stream.getVideoTracks()[0].onended=()=>{
        if(token===session){stop();info.textContent='Камера отключена'}
      }
    }catch{
      if(token!==session)return
      stop()
      unavailable=true
      snap.disabled=false
      info.textContent='Камера недоступна. Выберите фото из галереи.'
    }
  }
  function shoot(start=true){
    page('shoot','ФОТОБУДКА',leave,`
      <div class="window"><video autoplay muted playsinline></video><output></output></div>
      <div class="steps">${nums.map(i=>`<span class="${i<current?'done':i===current?'now':''}">${i<current?'✓':i+1}</span>`).join('')}</div>
      <div class="controls"><button class="gallery"><svg viewBox="0 0 56 56" aria-hidden="true"><rect x="1" y="1" width="54" height="54" rx="8"/><path d="M7 46L23 22L34 34L49 16"/></svg>Галерея</button>
      <button class="snap"><i></i>Снять</button><button class="flip"><b>⇄</b>Камера</button></div>
      <input type="file" accept="image/*" hidden>`)
    const video=get('video'),input=get('input')
    on('.flip',()=>{facing=facing==='user'?'environment':'user';camera()})
    on('.snap',()=>{
      if(!stream)return camera()
      if(video.readyState<2)return
      review(photo(video,current,video.style.transform!=='none'))
      get('.window').classList.add('shot')
    })
    on('.gallery',()=>input.click())
    input.onchange=async()=>{
      const file=input.files[0]
      if(!file)return
      input.value=''
      const image=new Image()
      const url=URL.createObjectURL(file)
      pending=image
      try{
        image.src=url
        await image.decode()
        if(input.isConnected&&pending===image)review(photo(image,current))
      }catch{if(input.isConnected)get('output').textContent='Не удалось открыть фото. Выберите другой файл.'}
      finally{URL.revokeObjectURL(url);if(pending===image)pending=null}
    }
    if(unavailable)get('output').textContent='Камера недоступна. Выберите фото из галереи.'
    else if(start)camera()
  }
  function review(frame){
    page('review','ПРОВЕРКА',()=>shoot(),`<div class="window"></div><p>Оставим этот кадр?</p>
      <button class="again">↻ Переснять</button><button class="cream accept">Принять кадр →</button>`)
    get('.window').append(frame.original)
    on('.again',()=>shoot())
    on('.accept',()=>{
      frames[current]=frame
      if(!frame.detection){
        frame.waiting=true
        detect(frame).then(proposal=>{
          frame.waiting=false
          if(signal.aborted||frame.manual||!proposal||mode==="result")return
          frame.fx.slice(0,4).forEach((e,i)=>{
            e.points=proposal.points[i]
            e.r=Math.min(proposal.radii[i],[.18,.14,.30,.65][i])
          })
          const head=frame.fx[3].points[0]
          const {width:w,height:h}=frame.original
          const zoom=Math.max(1080/w,750/h)
          for(const [key,max,size] of [['x',w*zoom,1080],['y',h*zoom,750]]){
            if(max>size+.1&&!frame.reframed)frame.crop[key]=Math.max(0,Math.min(1,(head[key]*max-size/2)/(max-size)))
          }
        })
      }
      if(current<2){current++;shoot()}
      else{current=0;edit()}
    })
  }
  function edit(){
    const f=frames[current]
    page('edit','РЕДАКТОР',()=>{current=2;review(frames[2])},`
      <div class="workspace"><div class="picture"></div></div><div class="point-controls" hidden></div>
      <div class="chooser">${nums.map(i=>`<button style="background:${colors[i]}" aria-pressed="${i===current}">${i+1}</button>`).join('')}<button class="reset">↻ Сбросить</button></div>
      <div class="switch"><button>Смешные</button><button>Гламур</button></div>
      <div class="sliders"><label>Размер области<input class="radius" type="range" min="2" max="65"></label>
      <label>Интенсивность<input class="power" type="range" min="0" max="100"></label></div>
      <div class="effects"></div><button class="cream build">Собрать фотоленту →</button>`)
    get('header').insertAdjacentHTML('beforeend','<button class="mark"></button>')
    const box=get('.picture')
    const {width:w,height:h}=f.original
    const scale=Math.min(1,760/Math.max(w,h))
    const preview=canvas(w*scale,h*scale)
    box.prepend(preview)
    function fit(){
      const area=get('.workspace')
      const s=Math.min(area.clientWidth/w,area.clientHeight/h)
      box.style.width=w*s+'px'
      box.style.height=h*s+'px'
    }
    observer=new ResizeObserver(()=>{if(box.isConnected)fit();else observer.disconnect()})
    observer.observe(get('.workspace'))
    fit()
    const effect=()=>f.fx[f.tool]
    function draw(){
      cancelAnimationFrame(raf)
      raf=requestAnimationFrame(()=>paint(f,preview))
    }
    const marks=marking(root,f,draw)
    function tools(){
      marks.sync()
      get('.radius').parentElement.hidden=!!f.tab
      get('.radius').max=[18,14,30,65][f.tool]||65
      get('.radius').value=effect().r*100
      get('.power').value=effect().power*100
      get('.switch').querySelectorAll('button').forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===f.tab)
        b.onclick=()=>{if(i!==f.tab){f.tab=i;f.tool=i*4;tools()}}
      })
      const effects=get('.effects')
      effects.replaceChildren()
      for(let i=f.tab*4;i<f.tab*4+4;i++){
        const b=document.createElement('button')
        b.innerHTML=`<b aria-hidden="true">${icons[i]}</b>${names[i]}`
        b.setAttribute('aria-pressed',i===f.tool)
        b.classList.toggle('applied',f.fx[i].power>0)
        b.onclick=()=>{
          f.tool=i
          if(!effect().power)effect().power=.6
          tools()
          if(i<4&&!effect().points.some(Boolean))marks.open()
        }
        effects.append(b)
      }
      draw()
    }
    get('.radius').oninput=e=>{effect().r=e.target.value/100;marks.open();draw()}
    get('.power').oninput=e=>{effect().power=e.target.value/100;draw()}
    get('.chooser').querySelectorAll('button:not(.reset)').forEach((b,i)=>b.onclick=()=>{current=i;edit()})
    on('.reset',()=>{const old=f.fx;Object.assign(f,settings());f.fx.forEach((e,i)=>e.points=old[i].points);edit()})
    on('.build',result)
    tools()
    f.detection?.then(()=>{if(box.isConnected)tools()})
  }
  function result(){
    page('result','ФОТОЛЕНТА',edit,`<h1>Твоя лента.</h1><div class="print"></div>
      <div class="palette">Цвет рамки${borders.map((c,i)=>`<button aria-label="${['Белая','Сиреневая','Жёлтая','Чёрная'][i]}" style="--swatch:${c}"></button>`).join('')}</div>
      <button class="order">⇅ Поменять порядок</button><button class="revise">← Редактировать кадры</button>
      <div class="strip-actions"><button class="cream save">Сохранить PNG</button><button class="share">Поделиться ↗</button></div>`)
    const print=get('.print'),save=get('.save'),share=get('.share')
    let file,version=0
    // Reuse the processed photos when only the frame or order changes.
    const tiles=frames.map(frame=>{
      const tile=canvas(1080,750)
      paintTile(frame,tile)
      return tile
    })
    function render(){
      const token=++version
      save.disabled=share.disabled=true
      root.querySelectorAll('.palette button').forEach((b,i)=>b.setAttribute('aria-pressed',i===color))
      const c=strip(orders[order].map(i=>tiles[i]),color)
      print.replaceChildren(c)
      c.toBlob(blob=>{
        if(token!==version||!print.isConnected)return
        if(!blob)return alert('Не удалось создать PNG. Попробуйте ещё раз.')
        file=new File([blob],'PAWSOL.png',{type:'image/png'})
        save.disabled=share.disabled=false
      },'image/png')
    }
    function download(){
      const a=document.createElement('a')
      a.href=URL.createObjectURL(file)
      a.download=file.name
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    }
    // Drag a frame within the strip to adjust its cover crop.
    let drag
    print.onpointerdown=event=>{
      const rect=print.firstChild.getBoundingClientRect()
      const y=(event.clientY-rect.top)*183/rect.height-5
      if(event.target!==print.firstChild||y<0||y>=160||y%55>50)return
      const index=orders[order][Math.floor(y/55)],f=frames[index]
      const {width:w,height:h}=f.original
      const z=Math.max(72/w,50/h)
      drag={index,x:event.clientX,y:event.clientY,crop:{...f.crop},dx:(w*z-72)*rect.width/82,dy:(h*z-50)*rect.height/183}
      print.setPointerCapture(event.pointerId)
    }
    print.onpointermove=e=>{
      if(!drag||!print.hasPointerCapture(e.pointerId))return
      const f=frames[drag.index]
      f.reframed=true
      const clamp=x=>Math.min(1,Math.max(0,x))
      if(drag.dx>.1)f.crop.x=clamp(drag.crop.x-(e.clientX-drag.x)/drag.dx)
      if(drag.dy>.1)f.crop.y=clamp(drag.crop.y-(e.clientY-drag.y)/drag.dy)
      cancelAnimationFrame(raf)
      raf=requestAnimationFrame(()=>{
        paintTile(f,tiles[drag.index])
        render()
      })
    }
    on('.save',download)
    on('.share',async()=>{
      const payload={files:[file]}
      try{
        if(navigator.share&&navigator.canShare?.(payload))return await navigator.share(payload)
      }catch(e){if(e.name==='AbortError')return}
      if(confirm('Отправка файла недоступна. Скачать PNG?'))download()
    })
    root.querySelectorAll('.palette button').forEach((b,i)=>b.onclick=()=>{color=i;render()})
    on('.order',()=>{order=(order+1)%orders.length;render()})
    on('.revise',edit)
    render()
  }
  shoot(requestCamera)
}

