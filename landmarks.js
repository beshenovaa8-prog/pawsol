// Coordinates are fractions of the uncropped, EXIF-oriented photo.
// DogFLW: paired ears 0..13, eyes 16..23, nose ring 24..31.
const mean=(...p)=>({x:p.reduce((a,b)=>a+b.x,0)/p.length,y:p.reduce((a,b)=>a+b.y,0)/p.length})
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1
export function geometry(p,q,w,h){
  if(!p||!q||!p.every(valid)||!q.every(valid))return
  const dist=(a,b)=>Math.hypot((a.x-b.x)*w,(a.y-b.y)*h)
  const eye=(pts,i)=>mean(...[16,18,20,22].map(k=>pts[k+i]))
  const nose=pts=>mean(pts[26],pts[27],pts[32],pts[33],pts[34],pts[35])
  const a=eye(p,0),b=eye(p,1),n=nose(p),d=dist(a,b),short=Math.min(w,h)
  if(d<short*.095||b.x<=a.x||Math.abs(b.y-a.y)*h>d*.57)return
  const mid=mean(a,b)
  if((n.y-mid.y)*h<.21*d||dist(n,mid)>1.48*d||Math.abs(n.x-mid.x)*w>.72*d)return
  if(dist(p[26],p[27])<.17*d||dist(p[26],p[27])>.8*d)return
  const stable=(l,r,t)=>dist(l,{x:1-r.x,y:r.y})<d*t
  if(!stable(a,eye(q,1),.18)||!stable(b,eye(q,0),.18)||!stable(n,nose(q),.2))return
  const head=mean(mid,mid,n)
  const points=[[n],[a,b],[],[head]]
  for(let i=0;i<2;i++){
    const base=mean(p[i],p[12+i]),tip=p[6+i]
    if(dist(base,tip)>.28*d&&dist(base,tip)<2.7*d&&stable(tip,q[7-i],.48)){
      points[2][2*i]=base
      points[2][2*i+1]=tip
    }
  }
  return {points,radii:[.42,.265,.36,1.46].map(m=>Math.max(.04,Math.min(.64,d*m/short)))}
}

// One worker per booth session, serial inference, including a mirror consistency check.
export function detector(signal){
  let worker,queue=Promise.resolve(),disabled=false
  signal.addEventListener('abort',()=>worker?.terminate(),{once:true})
  return frame=>{
    if(frame.detection)return frame.detection
    frame.detection=queue=queue.then(async()=>{
      if(disabled||signal.aborted)return
      try{
        worker??=new Worker(new URL('./vendor/dog/dog-worker.js',import.meta.url))
        const bitmap=await createImageBitmap(frame.original)
        if(signal.aborted){bitmap.close();return}
        const result=await new Promise((resolve,reject)=>{
          const timeout=setTimeout(reject,20000)
          worker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}
          worker.onerror=()=>{clearTimeout(timeout);reject()}
          worker.postMessage(bitmap,[bitmap])
        })
        if(result.error)throw Error(result.error)
        const {width,height}=frame.original
        return geometry(result.points,result.mirror,width,height)
      }catch{
        disabled=true
        worker?.terminate()
      }
    })
    return frame.detection
  }
}

