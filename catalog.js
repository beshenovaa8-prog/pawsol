import data from './story-data.js'
import {illustration} from './story-art.js'
import {isRead} from './stories.js'
const art=new Set('color-vision tail-language super-nose marker name sit down paw touch recall stay leave drop mat lead find harness attention'.split(' '))
function card(story,i,training=false){
  const li=document.createElement('li')
  const button=document.createElement('button')
  button.className='card'+(story.title.length>26?' long':'')
  button.dataset.go='story/'+(training?'lesson-':'')+story.id
  button.innerHTML=(art.has(story.id)?'<img alt="" src="icons/'+story.id+'.svg">':illustration(story.cardIcon))+
    '<strong></strong><small>'+(training?'4 шага':Math.ceil(story.estimatedSeconds/60)+' мин')+' →</small>'
  button.querySelector('strong').textContent=story.id==='super-nose'?story.title.replace(' нос ',' нос\n'):story.title
  if(isRead(training?'lesson-'+story.id:story.id))button.querySelector('small').insertAdjacentHTML('beforeend',' <span aria-label="Прочитано">✓</span>')
  button.onclick=()=>history.replaceState({...history.state,scroll:li.closest('main').scrollTop},'')
  li.append(button)
  return li
}
export function catalog(main){
  const tabs=main.querySelector('.tabs')
  const panel=main.querySelector('.lessons')
  function show(index){
    Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
    panel.classList.toggle('training',index===1)
    const list=document.createElement('ul')
    const rows=index?data.training.lessons:data.stories
    list.append(...rows.map((entry,i)=>card(entry,i,index===1)))
    panel.replaceChildren(list)
  }
  for(const [i,label] of ['О собаках','Дрессировка'].entries()){
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>{
      history.replaceState({...history.state,topic:i,scroll:0},'')
      show(i)
    }
    tabs.append(button)
  }
  show(history.state?.topic===1?1:0)
  main.scrollTop=history.state?.scroll||0
}

