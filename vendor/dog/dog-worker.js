// Classic worker for LiteRT's importScripts loader. No images leave this origin.
let models
async function load(){
  const rt=await import('./lite.js')
  const base=new URL('./',location.href).href
  await rt.loadLiteRt(base)
  const compile=name=>rt.loadAndCompile(base+name+'.tflite',{accelerator:'wasm'})
  return {rt,box:await compile('dog_face_localizer'),face:await compile('dog_face_landmarks_full')}
}
async function infer(rt,model,source,n,src,dst){
  const canvas=new OffscreenCanvas(n,n)
  const ctx=canvas.getContext('2d')
  ctx.drawImage(source,...src,...dst)
  const rgb=ctx.getImageData(0,0,n,n).data
  const values=new Float32Array(n*n*3)
  for(let i=0,j=0;i<rgb.length;i+=4){
    values[j++]=rgb[i]/255
    values[j++]=rgb[i+1]/255
    values[j++]=rgb[i+2]/255
  }
  const input=new rt.Tensor(values,[1,n,n,3])
  let results
  try{
    results=await model.run(input)
    return Array.from(results[0].toTypedArray())
  }finally{input.delete();results?.forEach(t=>t.delete())}
}
async function detect(image){
  const {rt,box,face}=await (models??=load())
  const {width:w,height:h}=image
  const size=Math.max(w,h),dx=(size-w)/2,dy=(size-h)/2,k=224/size
  const [x0,b,x1,d]=await infer(rt,box,image,224,[0,0,w,h],[dx*k,dy*k,w*k,h*k])
  const a=Math.min(x0,x1),c=Math.max(x0,x1)
  if(!(c>a&&d>b))return null
  const x=Math.max(0,(a-.1*(c-a))*size-dx),y=Math.max(0,(b-.1*(d-b))*size-dy)
  const width=Math.min(w,(c+.1*(c-a))*size-dx)-x,height=Math.min(h,(d+.1*(d-b))*size-dy)-y
  if(Math.min(width,height)<48)return null
  const points=await infer(rt,face,image,384,[x,y,width,height],[0,0,384,384])
  if(points.length!==92)return null
  return Array.from({length:46},(_,i)=>({x:(x+width*points[2*i])/w,y:(y+height*points[2*i+1])/h}))
}
onmessage=async({data:image})=>{
  try{
    const flipped=new OffscreenCanvas(image.width,image.height)
    const ctx=flipped.getContext("2d")
    ctx.translate(image.width,0)
    ctx.scale(-1,1)
    ctx.drawImage(image,0,0)
    const points=await detect(image)
    postMessage({points,mirror:points?await detect(flipped):null})
  }
  catch(err){postMessage({error:String(err)})}
  finally{image.close()}
}




