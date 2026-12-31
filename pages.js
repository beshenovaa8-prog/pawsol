import {back} from './covers.js'
const editions=[
  {id:'puppy-2022',route:'epub',cover:'icons/cover.jpg',short:'Гладь, люби, хвали 3',title:'Гладь, люби, хвали 3: нескучная инструкция к щенку',authors:'Анастасия Бобкова, Екатерина Пронина'}
]
function shelfCard(book){
  return '<button class="edition" data-go="'+book.route+'" data-edition="'+book.id+'" aria-label="'+book.title+' — '+book.authors+'"><img src="'+book.cover+'" alt=""><strong>'+book.short+'</strong><output></output></button>'
}
export const pages={
  story:'',
  catalog:back('ДОМИК')+'<h1>Узнавай.</h1><div class="tabs"></div><div class="lessons"></div>',
  growth:back('ПАСПОРТ')+`<h1>Я расту.</h1>Моя маленькая история
    <div class="photos"><div><button aria-label="Добавить фото 1">Нет фото</button></div><div><button aria-label="Добавить фото 2">Нет фото</button></div></div>
    <h2>Мой вес</h2><div class="chart">Пока нет замеров</div>
    <button class="pill">+ Добавить замер</button>`,
  epub:'', setup:'',
  shelf:back('БИБЛИОТЕКА')+'<h1>Книжная<br>полка.</h1><div class="shelf-intro">Чтобы лучше понимать Ассоль.</div><div class="editions">'+editions.map(shelfCard).join('')+'</div>',
  album:back('ПАСПОРТ')+'<h2></h2><div class="grid"></div><button class="pill" data-add>Добавить страницу</button>',
  viewer:back('НАЗАД')+'<output></output><button class="more" aria-label="Действия">⋯</button><div class="tools" hidden></div><div class="media"></div><footer><button data-step="-1" aria-label="Назад по страницам">‹</button><span></span><button data-step="1" aria-label="Вперёд по страницам">›</button></footer>',
  reader:back('ПОЛКА')+'<button class="more" aria-label="Действия">⋯</button><div class="tools" hidden></div><h2></h2><article></article>',
  letter:back('ПИСЬМО')+`<div class="heart">♥</div><h1>Дорогая<br>Яся!</h1>
    <p>Этот маленький мир<br>я создала специально<br>для тебя и Ассоль.</p>
    <p>Пусть здесь сохраняются<br>ваши самые счастливые<br>моменты и маленькие<br>приключения.</p>
    <strong>С любовью,</strong><h2>Настя.</h2>`,
  capture:''
}
