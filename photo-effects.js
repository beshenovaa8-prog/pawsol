import {deform} from './deform.js'
export const colors=['#b7a1ef','#a9c9fa','#ffd83d']
export const borders=['#ffffff',colors[0],colors[2],'#171717']
export function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=Math.max(1,Math.round(w))
  c.height=Math.max(1,Math.round(h))
  return c
}
export function settings(){
  return {tool:0,tab:0,fx:Array.from({length:8},(_,i)=>({
    points:[],r:[.105,.075,.10,.39][i]||.3,power:0
  }))}
}
export function photo(source,index,mirror=false){
  const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight
  if(!w||!h)throw Error('empty')
  const scale=Math.min(1,1440/Math.max(w,h))
  const original=canvas(w*scale,h*scale)
  const ctx=original.getContext('2d')
  ctx.fillStyle=colors[index]
  ctx.fillRect(0,0,original.width,original.height)
  if(mirror){ctx.translate(original.width,0);ctx.scale(-1,1)}
  ctx.drawImage(source,0,0,original.width,original.height)
  return {original,index,crop:{x:.5,y:.5},...settings()}
}

function tone(ctx,glow,retro){
  const {width:w,height:h}=ctx.canvas
  if(glow){
    const small=canvas(w/24,h/24)
    small.getContext('2d').drawImage(ctx.canvas,0,0,small.width,small.height)
    ctx.save()
    ctx.globalCompositeOperation='screen'
    ctx.globalAlpha=.6*glow
    ctx.drawImage(small,0,0,w,h)
    ctx.restore()
    small.width=1
  }
  const image=ctx.getImageData(0,0,w,h),p=image.data
  let seed=73
  for(let i=0;i<p.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const grain=(seed/4294967296-.5)*24
    p[i]+=glow*12+retro*(33-.1*p[i]+grain)
    p[i+1]+=glow*3+retro*(15-.12*p[i+1]+grain)
    p[i+2]+=glow*9+retro*(22-.28*p[i+2]+grain)
  }
  ctx.putImageData(image,0,0)
}
const star=new Path2D('M0 -1Q.2 -.2 1 0Q.2 .2 0 1Q-.2 .2 -1 0Q-.2 -.2 0 -1')
const heart=new Path2D('M0 .95C-1.9 -.4 -.65 -1.4 0 -.58C.65 -1.4 1.9 -.4 0 .95')
function accents(ctx,power,hearts){
  const {width:w,height:h}=ctx.canvas
  const points=hearts?[[.19,.25,1],[.81,.16,.8],[.16,.68,.7],[.78,.78,1],[.54,.9,.6]]:
    [[.11,.12,.8],[.63,.08,.56],[.85,.21,1.2],[.13,.76,1],[.34,.88,.78],[.87,.82,.67]]
  for(const [x,y,size] of points){
    ctx.save()
    ctx.translate(x*w,y*h)
    const r=Math.min(w,h)*.07*size*(.6+.6*power)
    ctx.scale(r,r)
    ctx.globalAlpha=Math.min(1,power*1.6)
    ctx.fillStyle=hearts?'#ff6488':'white'
    ctx.fill(hearts?heart:star)
    ctx.restore()
  }
}
export function paint(frame,target){
  const ctx=target.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(frame.original,0,0,target.width,target.height)
  const fx=frame.fx
  for(let i=0;i<4;i++)if(fx[i].power)deform(ctx,fx[i],i)
  if(fx[5].power||fx[7].power)tone(ctx,fx[5].power,fx[7].power)
  if(fx[4].power)accents(ctx,fx[4].power,false)
  if(fx[6].power)accents(ctx,fx[6].power,true)
}
export function paintTile(frame,tile){
  const {width:w,height:h}=frame.original
  const factor=Math.max(tile.width/w,tile.height/h)
  const work=canvas(w,h)
  paint(frame,work)
  const ctx=tile.getContext('2d')
  ctx.drawImage(work,(tile.width-w*factor)*frame.crop.x,(tile.height-h*factor)*frame.crop.y,w*factor,h*factor)
  work.width=1
}
export function strip(tiles,color){
  const unit=15,c=canvas(82*unit,183*unit),ctx=c.getContext('2d')
  ctx.scale(unit,unit)
  ctx.fillStyle=borders[color]
  ctx.fillRect(0,0,82,183)
  tiles.forEach((tile,i)=>ctx.drawImage(tile,5,5+i*55,72,50))
  ctx.fillStyle=color===3?'#fff3d5':'#171717'
  ctx.font='900 7px Golos'
  ctx.textAlign='center'
  ctx.fillText('pawsol.',41,178)
  return c
}
