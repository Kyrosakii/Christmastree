async function loadHandModel(){
 const {HandLandmarker,FilesetResolver}=await import('./vision_bundle.mjs')
 return HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('./wasm'),{
  baseOptions:{modelAssetPath:'./hand.task'},runningMode:'VIDEO',numHands:1,
  minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.65
 })
}
if(typeof document==='undefined'){
 let model
 self.onmessage=async({data})=>{
  try{
   if(!data.frame){model=await loadHandModel();postMessage({ready:true});return}
   const {landmarks,handedness}=model.detectForVideo(data.frame,data.now)
   postMessage({landmarks,handedness})
  }catch(error){postMessage({error:String(error)})}
  finally{data.frame?.close()}
 }
}else{
 window.createHandTracker=async()=>{
  if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)return loadHandModel()
  let worker,backup
  function request(data,transfer=[]){
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Tracker timeout')),data.frame?3000:10000)
    worker.onmessage=({data})=>{clearTimeout(timer);data.error?reject(Error(data.error)):resolve(data)}
    worker.onerror=event=>{clearTimeout(timer);reject(Error(event.message))}
    worker.postMessage(data,transfer)
   })
  }
  try{
   worker=new Worker('./tracker.js?v=5')
   await request({})
   return {background:true,async detectForVideo(canvas,now){
    if(!backup)try{
     const frame=await createImageBitmap(canvas)
     return await request({frame,now},[frame])
    }catch(error){
     console.warn(error);worker.terminate();backup=await loadHandModel();this.background=false
    }
    return backup.detectForVideo(canvas,now)
   }}
  }catch(error){worker?.terminate();console.warn(error);return loadHandModel()}
 }
}
