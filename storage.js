let connection
function database(){
  return connection??=new Promise((resolve,reject)=>{
    const req=indexedDB.open('pawsol',1)
    req.onupgradeneeded=()=>{
      const store=req.result.createObjectStore('files',{keyPath:'id',autoIncrement:true})
      store.createIndex('group','group')
    }
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
async function transaction(mode,run){
  const db=await database()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('files',mode)
    tx.onabort=()=>reject(tx.error)
    const result=run(tx.objectStore('files'))
    tx.oncomplete=()=>resolve(result?.result)
  })
}
export const files=group=>transaction('readonly',s=>s.index('group').getAll(group))
export const remove=items=>transaction('readwrite',s=>items.forEach(item=>s.delete(item.id)))
export const save=(group,items)=>transaction('readwrite',s=>items.forEach(file=>s.add({group,file})))
export const savePhoto=(group,file)=>transaction('readwrite',s=>s.put({id:group,group,file}))
export const saveWeight=row=>transaction('readwrite',s=>s.put(row))
