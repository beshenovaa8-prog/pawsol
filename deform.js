// Each patch reads an immutable source buffer and blends to identity at the boundary.
function region(ctx,point,tip,radius,power,kind){
  const {width:w,height:h}=ctx.canvas
  const cx=point.x*w,cy=point.y*h,r=radius*Math.min(w,h)
  let dx=0,dy=0,length=0
  if(kind===2){
    if(!tip)return
    dx=(tip.x-point.x)*w;dy=(tip.y-point.y)*h
    length=Math.hypot(dx,dy)
    if(length<2)return
  }
  const rx=r*(kind===0?1.12:1),ry=r*(kind===0 ? .81:kind===3?1.13:1)
  const left=Math.max(0,Math.floor(cx+Math.min(0,dx*1.65)-rx))
  const top=Math.max(0,Math.floor(cy+Math.min(0,dy*1.65)-ry))
  const W=Math.min(w,Math.ceil(cx+Math.max(0,dx*1.65)+rx))-left
  const H=Math.min(h,Math.ceil(cy+Math.max(0,dy*1.65)+ry))-top
  const patch=ctx.getImageData(left,top,W,H)
  const pixels=patch.data,src=pixels.slice()
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const px=x+left-cx,py=y+top-cy
    let ux,uy
    if(kind===2){
      const along=(px*dx+py*dy)/(length*length)
      const cross=(px*dy-py*dx)/(length*r)
      if(along<=0||along>=1.65||Math.abs(cross)>=1)continue
      const t=along<1?along:(1.65-along)/.65
      const shift=power*.36*t*t*(3-2*t)*(1-cross*cross)**2
      ux=dx*shift;uy=dy*shift
    }else{
      const d=(px/rx)**2+(py/ry)**2
      if(d>=1)continue
      const falloff=kind===3 ? .46*(1-d*d)**2:kind===1 ? .71*(1-d)**2:.76*(1-d)**2
      ux=px*power*falloff;uy=py*power*falloff
    }
    const sx=Math.max(0,Math.min(W-1,x-ux)),sy=Math.max(0,Math.min(H-1,y-uy))
    const a=Math.floor(sx),b=Math.floor(sy),u=sx-a,v=sy-b
    const i=4*(b*W+a),j=i+(a<W-1?4:0),stride=b<H-1?4*W:0
    for(let k=0;k<3;k++){
      pixels[(y*W+x)*4+k]=(1-v)*((1-u)*src[i+k]+u*src[j+k])+v*((1-u)*src[i+stride+k]+u*src[j+stride+k])
    }
  }
  ctx.putImageData(patch,left,top)
}
export function deform(ctx,e,kind){
  const points=e.points
  for(let i=0;i<points.length;i+=kind===2?2:1){
    if(points[i])region(ctx,points[i],points[i+1],e.r,e.power,kind)
  }
}
