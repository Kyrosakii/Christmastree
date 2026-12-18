function trackPoints(raw,previous,dt,width,height){
 if(!previous||dt>140)return raw
 return raw.map((q,i)=>{
  const old=previous[i],motion=Math.hypot((q.x-old.x)*width,(q.y-old.y)*height)/width
  const alpha=1-Math.exp(-Math.max(8,dt)/(5+43*Math.exp(-motion*145)))
  return {...q,x:old.x+alpha*(q.x-old.x),y:old.y+alpha*(q.y-old.y),z:old.z+alpha*(q.z-old.z)}
 })
}
function classifyHand(p,side,ratio,last){
 const v=(a,b)=>[p[b].x-p[a].x,(p[b].y-p[a].y)*ratio,(p[b].z-p[a].z)*.55]
 const d=(a,b)=>Math.hypot(...v(a,b))
 const palm=(d(0,9)+d(5,17))*.5
 if(palm<.045)return ''
 const fingers=[8,12,16,20].map(t=>{
  const u=v(t-3,t-2),q=v(t-2,t)
  const straight=u.reduce((s,x,i)=>s+x*q[i],0)/(Math.hypot(...u)*Math.hypot(...q)||1)
  const reach=d(0,t)/Math.max(.001,d(0,t-2))
  return straight>.69&&reach>1.14?1:straight<.35||reach<1.01?-1:0
 })
 const [a,b,f,l]=fingers
 // A side-on grip can hide the thumb behind the index finger.
 const flat=(i,j)=>Math.hypot(...v(i,j).slice(0,2))/palm
 const gap=flat(4,8),folded=b===-1&&f===-1&&l!==1
 const thumb=v(2,4),index=v(6,8)
 const angle=Math.abs(thumb[0]*index[1]-thumb[1]*index[0])/
   Math.max(.0001,Math.hypot(...thumb.slice(0,2))*Math.hypot(...index.slice(0,2)))
 const crossed=angle>.48&&Math.min(flat(4,7),flat(3,7),flat(3,8))<.61
 if(folded&&a!==-1&&crossed&&(gap>.22||(a===1&&d(0,4)>1.95*palm&&d(0,4)>d(0,6)*1.1))&&gap<.81&&d(0,4)>1.24*palm)return 'Greeting'
 if(gap<(last==='Photo'?.39:.30)&&d(0,8)>1.13*palm&&
    (a!==-1||[b,f,l].includes(1)))return 'Photo'
 // The thumb can be occluded at the first index joint when seen from the side.
 if(folded&&a===1&&flat(4,6)<.34&&gap>.7&&d(5,8)>1.24*palm)return 'Photo'
 if(fingers.every(x=>x===-1))return 'Fist'
 if(!fingers.every(x=>x===1))return ''
 const u=v(0,5),q=v(0,17),cross=(u[0]*q[1]-u[1]*q[0])/(palm*palm)
 if(Math.abs(cross)<.25||!side)return ''
 return (cross<0)===(side==='Right')?'Expand':'Snow'
}
function gestureGate(){
 let candidate='',since=0,frames=0,held=''
 return (key,now)=>{
  if(key!==candidate){candidate=key;since=now;frames=0}
  frames++
  if(!key){if(now-since>210)held='';return ''}
  if(key===held||frames<4||now-since<({Photo:165,Fist:220,Expand:380,Greeting:300,Snow:230}[key]||260))return ''
  held=key;return key
 }
}



function createCloudFollow(){
 const rotation=new THREE.Quaternion(),identity=new THREE.Quaternion()
 const delta=new THREE.Quaternion(),axis=new THREE.Vector3()
 const history=[]
 let cooldown=0,remaining=0,lastTurn=""
 return {
  rotation,drift:1,
  reset(){rotation.identity();this.release();this.drift=1},
  release(){history.length=0;remaining=0;cooldown=0;lastTurn=""},
  sample(x,y,now){
   if(now<cooldown-310)return ''
   while(history.length&&now-history[0].t>340)history.shift()
   const last=history[history.length-1]
   if(last&&(now-last.t>155||Math.hypot(x-last.x,y-last.y)>.32))history.length=0
   history.push({x,y,t:now})
   if(history.length<3)return ''
   for(let i=0;i<history.length-2;i++){
    const start=history[i],ms=now-start.t
    if(ms<65)break
    const dx=x-start.x,dy=y-start.y,horizontal=Math.abs(dx)>Math.abs(dy)
    const main=horizontal?dx:dy,side=horizontal?dy:dx
    if(Math.abs(main)<.15||Math.abs(side)>.55*Math.abs(main)||Math.abs(main)*1000/ms<.72)continue
    const direction=Math.sign(main)
    const turn=horizontal?(main<0?'CloudLeft':'CloudRight'):(main<0?'CloudUp':'CloudDown')
    if(turn===lastTurn&&now<cooldown)continue
    lastTurn=turn
    axis.set(horizontal?0:direction,horizontal?direction:0,0)
    remaining=Math.PI*.42
    cooldown=now+520;history.length=0;this.drift=0
    return turn
   }
   return ''
  },
  step(dt,now,active,expanded){
   if(!active)this.release()
   if(!expanded){
    rotation.slerp(identity,1-Math.exp(-dt*11))
    if(rotation.angleTo(identity)<.001)rotation.identity()
   }else if(remaining>0){
    const turn=remaining*(1-Math.exp(-dt*6))
    rotation.premultiply(delta.setFromAxisAngle(axis,turn)).normalize()
    remaining-=turn
    if(remaining<.001)remaining=0
   }
   this.drift+=(1-this.drift)*(1-Math.exp(-dt*2.6))
  }
 }
}

function swipeFromHand(follow,raw,now){
 // Blend the knuckles with the first finger joints to follow a tilted hand.
 function center(key){
  let value=0
  for(const i of [5,9,13,17])value+=.7*raw[i][key]+.3*raw[i+1][key]
  return value/4
 }
 return follow.sample(1-center('x'),center('y'),now)
}
