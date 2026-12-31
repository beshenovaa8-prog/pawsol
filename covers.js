import mapArt from './map-art.js'
// Illustrator coordinates, measured from the top left. Text uses baselines.
const pos=(x,y)=>`left:${x/11.25}%;top:${y/24.36}%`
function line(text,x,y,size,weight=900,angle=0){
  return `<span class="line" style="${pos(x,y)};font-size:${size/11.25}cqw;font-weight:${weight};transform:rotate(${angle}deg)">${text}</span>`
}
function art(file,x,y,width,angle=0,to='',label=''){
  const asset=file==='passport'?'passport':'02_Assets/'+file
  const src=mapArt[asset+'.png']||asset+'.webp'
  const tag=to?'button':'div'
  return `<${tag} class="art" style="${pos(x,y)};width:${width/11.25}%;transform:rotate(${angle}deg)" ${to?`data-go="${to}" aria-label="${label}"`:''}><img alt="" src="${src}"></${tag}>`
}
const logo=line('pawsol.',75,164,51.25)
export const back=(label='КАРТА')=>`<button class="back" data-back>← ${label}</button>`
const action=(to,label)=>`<button class="action" data-go="${to}">${label}</button>`
const map=`
<svg class="road" viewBox="0 0 1125 2436" preserveAspectRatio="none" aria-hidden="true">
<path fill="none" stroke="#fff3d5" stroke-width="170" d="m-19.51,955.22s955.84-436.67,1080.28-98.89c124.44,337.78-941.53,380.99-1080.28,796.44-196.16,587.36,814.67,213.33,884.73,533.33,48.58,221.91,1041.78,249.89,1041.78,249.89"/>
</svg>`+logo+line('Наш мир.',75,362,186.16)+
art('map/house',-41,517,532,-9.31,'home','Домик')+
art('map/diary',614,594,389,7.25,'passport','Паспорт')+
art('map/camera',653,950,410,3.6,'booth','Фотобудка')+
art('map/envelope',0,1311,430,-11.37,'mail','Письмо')+
art('map/books',45,1701,451,0,'shelf','Библиотека')+
art('map/secret_door',560,1791,573,0,'secret','Потайная дверь')
export const titles=['Ветеринарный паспорт','Родословная','Другие документы']
export const covers={
  lime:art('splash/assol_closeup',-390,245,2499)+logo+line('ASSOL',81,450,285.42,900,-7.45)+line('Ну что, начинаем?',101,551,51.78,400,-7.45)+action('map','Войти в мой мир'),
  lilac:'<div class="shadow"></div>'+art('splash/assol_sitting',-24,767,1176)+logo+line('ASSOL',75,399,285)+line('Твой маленький мир',300,488,51.78,400)+action('map','Войти в мой мир'),
  map,
  passport:back()+art('passport',0,200,1125)+`<button class="open" data-go="docs">Открыть паспорт →<small>Личный экземпляр</small></button>`,
  docs:back('ПАСПОРТ')+art('documents/assol_inspector',-1,90,1188,1.73)+line('Документы',75,1530,163.28)+
    '<div class="papers">'+titles.slice(0,2).map(title=>'<button><div>'+title+'</div><span>+</span></button>').join('')+'<button type="button" aria-label="Личное дело" data-go="growth"><div>Личное дело</div><span>+</span></button></div>',
  home:back()+'<div class="disc"></div>'+art('library/assol_library',18,799,1090)+line('А ТЫ',75,456,220.78)+line('ЗНАЛА?',75,664,220.78)+line('Как собаки видят мир?',102,1896,77.37)+line('Интерактивные истории',200,2019,60,400)+action('catalog','Читать'),
  booth:back()+art('photobooth/camera_with_photostrip',-306,252,1574)+line('ФОТОБУДКА',75,383,143.18)+action('capture','Создать фотоленту'),
  mail:back()+art('mail/paw_with_letter',-226,828,1350,-10.29)+line('Тебе.',72,513,292.12)+line('Письмо от Насти',72,2016,54.22,400)+
    '<button class="read" data-go="letter">Открой<br>меня.<span>→</span></button>',
  secret:back()+art('discoveries/mystery_box',221,598,983,12.88)+line('Что',72,427,191.19)+line('дальше?',72,607,191.19)+line('Следующее открытие',72,1910,79.71,500)+line('',72,2085,148.08)+'<div class="progress" role="progressbar" aria-label="До открытия"></div>'
}
