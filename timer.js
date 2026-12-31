export const START='2026-12-31T00:00:00+03:00'
export const END='2027-01-07T00:00:00+03:00'
const start=Date.parse(START),end=Date.parse(END)
const rules=new Intl.PluralRules('ru')
function unit(value,one,few,many){
  return value+' '+({one,few,many}[rules.select(value)]||many)
}
export function countdown(now){
  const remaining=Math.max(0,end-now)
  const progress=Math.min(1,Math.max(0,(now-start)/(end-start)))
  const minutes=Math.floor(remaining/60000),hours=Math.floor(minutes/60)
  const h=unit(hours%24,'час','часа','часов')
  const text=!remaining?'Совсем скоро':hours>=24?
    unit(Math.floor(hours/24),'день','дня','дней')+' '+h:
    minutes===0?'Меньше минуты':h+' '+unit(minutes%60,'минута','минуты','минут')
  return {text,progress}
}
export function clock(main,signal){
  const label=main.querySelector('.line:last-of-type')
  const bar=main.querySelector('.progress')
  function refresh(){
    const {text,progress}=countdown(Date.now())
    label.textContent=text
    label.style.fontSize='13.16cqw'
    if(label.offsetWidth>main.clientWidth*.872)label.style.fontSize=13.16*main.clientWidth*.87/label.offsetWidth+'cqw'
    bar.style.setProperty('--elapsed',progress*100+'%')
    bar.setAttribute('aria-valuenow',Math.round(progress*100))
  }
  refresh()
  const id=setInterval(refresh,1000)
  signal.addEventListener('abort',()=>clearInterval(id),{once:true})
  document.addEventListener('visibilitychange',refresh,{signal})
}
