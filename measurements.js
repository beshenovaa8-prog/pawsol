import {motion} from './motion.js'
import {files,saveWeight,remove} from './storage.js'

const formatDate=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const weight=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:3})
function today(){
  const d=new Date()
  return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}

export function measurements(main,signal){
  const chart=main.querySelector('.chart')
  const add=main.querySelector('.pill')
  add.insertAdjacentHTML('afterend',`
    <div class="measure-list"></div>
    <dialog aria-labelledby="measure-heading"><form>
      <h3 id="measure-heading"></h3>
      <label>Дата замера<input name="day" type="date" required></label>
      <label>Вес, кг<input name="kg" inputmode="decimal" required autocomplete="off"></label>
      <p role="alert"></p>
      <button class="pill" type="submit">Сохранить</button>
      <div class="measure-actions"><button type="button" class="cancel">Отмена</button>
      <button type="button" class="delete">Удалить</button></div>
    </form></dialog>`)
  const list=main.querySelector('.measure-list')
  const dialog=main.querySelector('dialog'),form=dialog.querySelector('form')
  const {day,kg}=form.elements
  const error=form.querySelector('p'),del=form.querySelector('.delete')
  let selected,busy=false
  function open(record){
    if(busy)return
    selected=record
    form.querySelector('h3').textContent=record?'Изменить замер':'Добавить замер'
    day.value=record?.date??today()
    kg.value=record?String(record.kg).replace('.',','):''
    del.hidden=!record
    error.textContent=''
    dialog.showModal()
  }
  async function render(initial=false){
    const rows=await files('weight')
    if(signal.aborted)return
    rows.sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id)
    list.replaceChildren()
    chart.replaceChildren()
    if(!rows.length){chart.textContent='Пока нет замеров';return}
    const dates=rows.map(r=>Date.parse(r.date)),values=rows.map(r=>r.kg)
    const span=dates.at(-1)-dates[0],min=Math.min(...values),max=Math.max(...values)
    const points=rows.map((r,i)=>[
      span?7+86*(dates[i]-dates[0])/span:rows.length===1?50:7+86*i/(rows.length-1),
      min===max?50:82-64*(r.kg-min)/(max-min)
    ])
    chart.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline
      points="${points.map(pair=>pair.join(',')).join(' ')}" fill="none" stroke="#3159ef" stroke-width="3"
      stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
    if(initial&&rows.length>1)motion(chart.querySelector('polyline'),[
      {clipPath:'inset(-5% 100% -5% 0)'},{clipPath:'inset(-5% 0 -5% 0)'}
    ],'graph')
    rows.forEach((row,i)=>{
      const date=formatDate.format(dates[i]),value=weight.format(row.kg)+' кг'
      const button=document.createElement('button')
      button.setAttribute('aria-label','Изменить замер за '+date+', '+value)
      button.onclick=()=>open(row)
      button.style.left=points[i][0]+'%'
      button.style.top=points[i][1]+'%'
      chart.append(button)
      const entry=document.createElement('button')
      entry.innerHTML='<span></span><strong></strong>'
      entry.firstChild.textContent=date
      entry.lastChild.textContent=value
      entry.onclick=button.onclick
      list.prepend(entry)
    })
  }
  async function commit(write){
    if(busy)return
    busy=true
    try{
      await write()
      if(!signal.aborted){dialog.close();await render()}
    }catch{error.textContent='Не удалось сохранить изменения. Проверь свободное место.'}
    finally{busy=false}
  }
  add.onclick=()=>open()
  form.querySelector('.cancel').onclick=()=>dialog.close()
  form.onsubmit=event=>{
    event.preventDefault()
    const value=kg.value.trim().replace(',','.')
    if(!/^\d*\.?\d+$/.test(value)||!Number.isFinite(+value)||+value<=0||(value.split('.')[1]?.length||0)>3){
      error.textContent='Укажи вес больше нуля с точностью до грамма, например 4,25.'
      kg.focus()
      return
    }
    const row={...selected,group:'weight',date:day.value,kg:Number(value)}
    commit(()=>saveWeight(row))
  }
  del.onclick=()=>{
    if(selected&&confirm('Удалить замер за '+formatDate.format(Date.parse(selected.date))+'?'))commit(()=>remove([selected]))
  }
  render(true).catch(()=>{chart.textContent='Не удалось загрузить замеры'})
}
