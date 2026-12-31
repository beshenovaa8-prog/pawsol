// Shared flat illustrations. No remote assets.
const svg=content=>`<svg viewBox="0 0 120 100" aria-hidden="true">${content}</svg>`
const shapes={
  eye:'<ellipse cx="60" cy="50" rx="54" ry="36" fill="#fff3d5"/><circle cx="60" cy="50" r="24" fill="#3159ef"/><circle cx="60" cy="50" r="12"/>',
  nose:'<ellipse cx="60" cy="54" rx="53" ry="41" fill="#ffa638"/><ellipse cx="60" cy="45" rx="39" ry="26" fill="#643621"/>',
  tail:'<path d="M27 86Q93 73 70 16" stroke="#e7992b" stroke-width="26" stroke-linecap="round" fill="none"/><path d="M20 53q-7-13 6-29M99 19q13 13 9 29" fill="none" stroke="#171717" stroke-width="3"/>',
  ear:'<path d="M24 64C7 3 98-18 101 32Q102 65 67 95Q37 100 24 64" fill="#ed8524"/><path d="M37 58Q31 20 79 25Q86 40 56 77Z" fill="#75391c"/>',
  paw:'<path d="M28 76Q60 12 92 76Q101 103 60 91Q19 103 28 76" fill="#71391f"/><g fill="#e98323"><ellipse cx="17" cy="44" rx="11" ry="15"/><ellipse cx="44" cy="22" rx="12" ry="17"/><ellipse cx="76" cy="22" rx="12" ry="17"/><ellipse cx="103" cy="44" rx="11" ry="15"/></g>',
  heart:'<path d="M60 94C-52 10 34-15 60 27C86-15 172 10 60 94" fill="#ff805c"/>',
  ball:'<circle cx="60" cy="50" r="46" fill="#ffd83d"/><path d="M35 17Q76 40 37 84M83 16Q51 49 84 83" fill="none" stroke="#fff3d5" stroke-width="7"/>',
  sleep:'<path d="M75 5A46 46 0 1 0 105 75A52 52 0 0 1 75 5" fill="#8874d7"/>',
  bowl:'<path d="M9 35H111L97 83H23Z" fill="#3159ef"/><ellipse cx="60" cy="35" rx="51" ry="14" fill="#96caff"/>',
  bone:'<path d="M28 21C9-7-9 27 16 35C-6 55 31 71 32 44L85 74C76 103 117 101 102 78C131 68 107 40 95 56Z" fill="#fffaf0" stroke="#ca9763" stroke-width="3"/>',
  sun:'<circle cx="60" cy="50" r="39" fill="#ffd83d"/><circle cx="60" cy="50" r="24" fill="#ffa638"/>',
  dog:'<g fill="#df7520"><ellipse cx="24" cy="49" rx="18" ry="40"/><ellipse cx="96" cy="49" rx="18" ry="40"/></g><ellipse cx="60" cy="46" rx="40" ry="42" fill="#ffa638"/><g fill="#fff3d5"><ellipse cx="45" cy="39" rx="10" ry="14"/><ellipse cx="75" cy="39" rx="10" ry="14"/></g><circle cx="45" cy="42" r="5"/><circle cx="75" cy="42" r="5"/><ellipse cx="60" cy="63" rx="22" ry="16" fill="#643621"/>'
}
export function illustration(value){
  return svg(shapes[value]||shapes.dog)
}
export const landscape=`<svg class="scene" viewBox="0 0 320 205" role="img" aria-label="Лужайка с цветными мячами, деревом и солнцем">
  <rect width="320" height="205" fill="#99ccff"/>
  <circle cx="254" cy="44" r="25" fill="#ffda38"/>
  <path d="M0 128 Q90 65 320 120 V205 H0Z" fill="var(--grass)"/>
  <path d="M80 132V50" stroke="#80512d" stroke-width="14"/>
  <path d="M80 95L49 69" stroke="#80512d" stroke-width="8"/>
  <g fill="var(--leaves)"><circle cx="80" cy="49" r="37"/><circle cx="48" cy="56" r="23"/><circle cx="109" cy="60" r="24"/></g>
  <circle cx="93" cy="164" r="22" fill="var(--red)"/><circle cx="165" cy="156" r="22" fill="#3159ef"/><circle cx="237" cy="148" r="22" fill="#ffda38"/>
</svg>`
const place=(shape,x,y,scale,angle=0)=>`<g transform="translate(${x} ${y}) scale(${scale}) rotate(${angle} 60 50)">${shapes[shape]}</g>`
const line=d=>`<path d="${d}" stroke="#643621" stroke-width="5" stroke-linecap="round" fill="none"/>`
const disk=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const number=n=>`<text x="60" y="62" font-size="35" text-anchor="middle" font-family="Golos" font-weight="900">${n}</text>`
const drop='<path d="M60 4 Q0 90 60 96 Q120 90 60 4" fill="#699deb"/>'
const warning='<path d="M60 4L116 92H4Z" fill="#ff805c"/>'+line('M60 39v22M60 73v1')
const bed='<rect x="4" y="33" width="112" height="58" rx="25" fill="#b7a1ef"/><rect x="14" y="45" width="92" height="34" rx="17" fill="#fff3d5"/>'
Object.assign(shapes,{
 moon:shapes.sleep, droplet:drop,warning,bed,
 whiskers:shapes.dog+line('M37 60L5 52M38 69L4 76M83 60L115 52M82 69L116 76'),
 walk:place('paw',0,40,.55,-22)+place('paw',55,0,.53,22),
 nostrils:shapes.nose+disk(42,47,9,'#171717')+disk(78,47,9,'#171717'),
 'play-bow':'<path d="M12 80H42L89 26L101 77M87 35Q115 37 108 10" stroke="#dc7a24" stroke-width="13" fill="none" stroke-linecap="round"/>'+place('dog',2,27,.56),
 yawn:shapes.dog+'<ellipse cx="60" cy="72" rx="16" ry="25" fill="#643621"/>',
 tongue:'<rect x="38" y="36" width="44" height="61" rx="22" fill="#ff805c"/>'+line('M60 40v33')+'<ellipse cx="60" cy="31" rx="42" ry="20" fill="#643621"/>',
 belly:'<ellipse cx="60" cy="61" rx="48" ry="25" fill="#ffa638"/>'+place('dog',1,21,.55,-26)+line('M70 45l-6-21M91 46l9-21'),
 pause:'<path d="M36 15v70M84 15v70" stroke="#3159ef" stroke-width="25"/>',
 dream:place('sleep',0,10,.88)+place('ball',61,0,.47),
 tooth:'<path d="M60 13C5-13 13 40 26 74S50 96 53 69Q60 47 67 69C71 99 84 106 94 74S116-13 60 13" fill="#fffaf0" stroke="#99b8ed" stroke-width="4"/>',
 pant:place('dog',0,6,.83)+'<path d="M73 63q12-12 40-3M73 76q12-9 40 7" stroke="#699deb" stroke-width="6" fill="none"/>',
 wolf:'<path d="M8 5L49 28H71L112 5L99 66L60 98L21 66Z" fill="#8585b4"/>'+disk(41,49,6,'#171717')+disk(79,49,6,'#171717')+disk(60,79,10,'#171717'),
 history:'<path d="M60 10L119 87H1Z" fill="#ec9224"/><path d="M60 36L83 87H37Z" fill="#643621"/>',
 gesture:'<path d="M14 76V42Q14 36 44 31L94 18Q118 15 110 33L73 46Q99 96 47 89Z" fill="#e99638"/>',
 toy:shapes.bone,star:'<path d="M60 2L76 32L114 38L87 64L94 98L60 81L26 98L33 64L6 38L44 32Z" fill="#ffd83d"/>',
 memory:'<rect x="10" y="12" width="100" height="80" rx="8" fill="#fffaf0"/><path d="M10 24H110" stroke="#ff805c" stroke-width="24"/>'+place('paw',30,38,.51),
 'head-tilt':place('dog',6,5,.9,18),
 reward:disk(60,50,43,'#dc8332')+disk(45,34,6,'#643621')+disk(72,59,7,'#643621')+disk(42,69,4,'#643621'),
 signal:'<path d="M14 42V58M32 29V71M50 10V90M68 25V75M86 39V61M104 30V70" stroke="#3159ef" stroke-width="9" stroke-linecap="round"/>',
 person:disk(60,20,16,'#ea9136')+line('M60 40v27L38 94M60 67L82 94M32 62L60 40L88 62'),
 yes:'<path d="M17 49L45 79L105 16" stroke="#3159ef" stroke-width="14" fill="none"/>',
 question:number('?'),total:number('1022'),teeth:number('28 · 42')
})
const scenes={
 eye:['eye','eye'],tail:['tail tail tail','dog play-bow'],nose:['nose walk','walk paw'],
 moon:['sleep eye','sun sleep'],ear:['ear signal','signal'],whiskers:['whiskers','whiskers ball'],
 droplet:['nose droplet','droplet nose'],walk:['walk','walk paw'],nostrils:['nostrils','nose walk'],
 'play-bow':['play-bow','play-bow ball'],yawn:['bed signal','head-tilt bed'],tongue:['tongue bowl','eye ear'],
 belly:['belly','gesture'],warning:['dog warning','warning walk person'],pause:['dog pause','play-bow dog'],
 dream:['dream','paw signal'],tooth:['teeth','dog toy'],pant:['pant','sun heart'],paw:['paw droplet','paw signal'],
 wolf:['wolf dog','wolf walk dog'],history:['history person dog','dog dog dog'],gesture:['gesture bowl bowl','gesture dog'],
 toy:['ball bone star','dog ball'],star:['total','bone nose ball'],memory:['toy memory','memory ball'],
 'head-tilt':['dog head-tilt','ear eye question'],bed:['bed','bed walk person'],bowl:['bowl dog','bowl pause'],
 heart:['heart','dog person'],reward:['paw yes reward','dog toy yes']
}
export function diagram(icon,index){
  if(icon==='eye')return svg(place('eye',12,0,.8)+disk(40,88,7,'#ff805c')+disk(60,88,7,'#3159ef')+disk(80,88,7,'#ffd83d'))
  const parts=scenes[icon][index].split(' ')
  return svg(parts.map((part,i)=>{
    const scale=icon==='history' && index ? .19+i*.07 : 1/parts.length
    const angle=icon==='tail'&&!index?(i-1)*35:0
    return place(part,i*120/parts.length,50-50*scale,scale,angle)
  }).join(''))
}
