const $=id=>document.getElementById(id), c=$('sky'),g=c.getContext('2d'),{sin,cos,random:R,PI}=Math
let stageHeight,w,h,S,X,Y,spin=0,zoom=1.2,goal=1.2,open=0,e=0,mode='',idx=0,storm=0,drag=null,targets=[],last=0
function resize(){
 w=innerWidth;h=innerHeight;stageHeight=h-$('guide').offsetHeight-54;let d=Math.min(devicePixelRatio,1.7)
 c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';g.setTransform(d,0,0,d,0,0)
}
onresize=resize;resize()
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function card(i){
 const p=document.createElement('canvas');p.width=640;p.height=440
 const a=p.getContext('2d'),b=a.createLinearGradient(0,0,0,420)
 b.addColorStop(0,['#10213b','#124347','#422140','#26385d'][i%4]);b.addColorStop(1,['#96cdeb','#da9874','#e6b397'][i%3]);a.fillStyle=b;a.fillRect(0,0,640,440)
 a.fillStyle='#ffebc1';a.beginPath();a.arc(85+47*i,90,35,0,7);a.fill()
 for(let j=0;j<2;j++){a.fillStyle=j?'#284457':'#526782';a.beginPath();a.moveTo(0,440);for(let x=0;x<=720;x+=60)a.lineTo(x,170+R()*90+j*50);a.lineTo(720,440);a.fill()}
 a.fillStyle='#d5e8ed';a.fillRect(0,330,640,110)
 for(let j=0;j<45;j++){let x=R()*640,y=325+R()*110,r=30+R()*160;if(Math.abs(x-320)<100)continue
 for(let k=0;k<4;k++){a.fillStyle='#103038';a.beginPath();a.moveTo(x,y-r+k*r*.19);a.lineTo(x-r*.21,y-r*.56+k*r*.19);a.lineTo(x+r*.21,y-r*.56+k*r*.19);a.fill()}}
 a.fillStyle='#632e23';a.fillRect(245,266,150,99);a.fillStyle='#fff4db';a.beginPath();a.moveTo(220,280);a.lineTo(320,199);a.lineTo(420,280);a.fill()
 a.shadowBlur=22;a.shadowColor='orange';a.fillStyle='#ffd783';for(let x=265;x<380;x+=45)a.fillRect(x,300,21,32)
 a.shadowBlur=0;a.fillStyle='white';for(let j=0;j<540;j++)a.fillRect(R()*640,R()*440,2,2)
 const im=new Image();im.src=p.toDataURL();return im
}
const limit=10, samplesGallery=many(limit,card), personal=[]; let pics=samplesGallery
function glow(x,y,r,col){
 const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,col);b.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2)
}
function star(x,y,r){
 g.save();g.translate(x,y);g.shadowColor='#ffcf58';g.shadowBlur=12
 g.fillStyle='#fffef7';g.beginPath();for(let j=0;j<10;j++){let a=j*PI/5,d=j%2?r*.46:r;g.lineTo(sin(a)*d,-cos(a)*d)}g.closePath();g.fill();g.strokeStyle='#fff6da';g.stroke();g.restore()
}

function branch(u,a){
 const tier=u*8+.095*sin(a*11+u*5)+.055*cos(a*19)
 return (.018+.329*u)*(.68+.32*(tier-Math.floor(tier))**.65)*(.96+.04*cos(a*27))
}
const pine=many(21000,()=>{
 let u=Math.sqrt(R()),a=R()*6.28,v=R()*2-1
 return [u,a,branch(u,a)*(.36+.67*Math.sqrt(R())),R(),v,Math.sqrt(1-v*v)*Math.sqrt(R())]
})
const follow=createCloudFollow()
let tilt=0,pitch=0,burst=0,previousOpen=0
let landscape

function winter(){
 if(!landscape||landscape.width!==c.width||landscape.height!==c.height){
 landscape=document.createElement('canvas');landscape.width=c.width;landscape.height=c.height
 const ctx=landscape.getContext('2d');ctx.scale(c.width/w,c.height/h)
 const sky=ctx.createLinearGradient(0,0,0,h)
 for(const [u,col] of [[0,'#02030a'],[.46,'#020619'],[.7,'#071739'],[.74,'#0d2044'],[.88,'#03081b'],[1,'#01030a']])sky.addColorStop(u,col)
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
 for(let i=0;i<650;i++){ctx.fillStyle='rgba(185,217,255,'+R()*.55+')';ctx.fillRect(R()*w,R()*h*.7,R()*1.7,1)}

 let seed=1057
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 for(let layer=0;layer<4;layer++){
 const floor=.725+.008*layer
 const ridge=[[.62,.65,.56,.61,.64,.53,.598,.64,.61,.54,.67,.59,.63,.53,.64,.61,.65,.57,.65,.62,.56,.65,.59,.64],
 [.65,.68,.615,.64,.66,.59,.66,.57,.65,.62,.605,.685,.63,.64,.59,.665,.61,.65,.674,.61,.64,.65,.62,.67],
 [.685,.65,.69,.66,.68,.67,.65,.67,.65,.67,.69,.66,.68,.66,.68,.65,.69,.66,.68,.65,.69,.68,.65,.68],
 [.707,.68,.706,.69,.67,.704,.692,.68,.7,.705,.69,.707,.69,.68,.706,.68,.705,.68,.69,.705,.68,.7,.68,.701]][layer]
 let pts=ridge.map((v,i)=>[i*w/(ridge.length-1),v*h])
 for(let pass=0;pass<6;pass++){
 const next=[pts[0]]
 for(let i=1;i<pts.length;i++){
 const [x,y]=pts[i-1],[xx,yy]=pts[i],f=.35+rand()*.3
 next.push([x+(xx-x)*f,y+(yy-y)*f+(rand()-.5)*h*.023*.55**pass],[xx,yy])
 }
 pts=next
 }
 ctx.save();ctx.beginPath();ctx.moveTo(0,h*floor)
 for(const [x,y] of pts)ctx.lineTo(x,y)
 ctx.lineTo(w,h*floor);ctx.clip()
 const grad=ctx.createLinearGradient(0,h*(.52+layer*.046),0,h*floor)
 grad.addColorStop(0,['#498bdf','#164799','#0a2458','#040c27'][layer]);grad.addColorStop(.58,['#112e6a','#0d2258','#08183c','#060e29'][layer]);grad.addColorStop(1,'#071334')
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 for(let i=1;i<pts.length;i++){
 const [x,y]=pts[i-1],[xx,yy]=pts[i],slope=(yy-y)/(xx-x)
 const length=(floor*h-y)*(.3+.69*rand())
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.lineTo(xx+length*.39,yy+length);ctx.lineTo(x+length*.29,y+length*.92);ctx.closePath()
 ctx.fillStyle=slope<0?'rgba(130,201,255,'+.085/(layer+1)+')':'rgba(0,4,30,'+.14/(layer+1)+')';ctx.fill()
 }
 ctx.restore()
 }
 for(let i=0;i<19000;i++){
 ctx.fillStyle='rgba(118,186,255,'+R()*.085+')';ctx.fillRect(R()*w,h*(.727+.18*R()),R()*w*.033,R()*1.3)
 }
 }
 g.drawImage(landscape,0,0,w,h)
}
const snow=many(320,()=>[R(),R(),R(),R()])
let budget=21000,samples=0,elapsed=0

// Paint reusable sprays of needles from the base toward the tip.
const sprays=many(12,i=>{
 const tile=document.createElement('canvas');tile.width=420;tile.height=240
 const ctx=tile.getContext('2d')
 ctx.translate(22,120)
 const colors=['#031d19','#053529','#085038','#117050','#278865','#59a981','#b5ddbe']
 function twig(x,y,len,angle,level){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 ctx.strokeStyle='#493d24';ctx.lineWidth=level*1.7+1
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke()
 if(level){
 for(let j=0;j<12;j++)for(let side of [-1,1]){
 const u=(j+R())/12
 twig(len*u,0,len*(.16+.19*(1-u))*(.8+.35*R()),side*(.35+.55*R()),level-1)
 }
 }else{
 const light=R()*1.45+i%3
 for(let j=0;j<52;j++){
 const u=R(),a=(.35+R()*1.08)*(j%2?1:-1),r=6+R()*15
 ctx.strokeStyle=colors[Math.min(6,Math.floor(light+R()*2+u+(R()<.018?2:0)))]
 ctx.lineWidth=.85+R()*1.55
 ctx.beginPath();ctx.moveTo(u*len,0);ctx.lineTo(u*len+r*cos(a),r*sin(a));ctx.stroke()
 }
 }
 ctx.restore()
 }
 twig(0,0,320,0,2);return tile
})
const boughs=[]
for(let j=0;j<20;j++){
 const count=10+j
 for(let k=0;k<count;k++){
 const u=(j+.6+R()*.65)/21
 boughs.push({u,a:k*2*PI/count+j*2.4,r:(.022+.317*u)*(.84+.21*R()),dip:R()*.054,id:k%4})
 }
}
function fir(){
 if(e>.995)return
 g.save();g.globalAlpha=Math.max(0,1-e*1.9)
 g.fillStyle='#063529';g.beginPath();g.moveTo(0,-.013);g.lineTo(-.24,.836);g.lineTo(.24,.836);g.fill()
 for(const b of boughs)b.z=sin(b.a+spin)
 boughs.sort((a,b)=>a.z*a.r-b.z*b.r)
 for(const {u,a,r,z,dip,id} of boughs){
 const dx=r*cos(a+spin),dy=.022+u*.055+dip+z*r*.13
 const len=Math.hypot(dx,dy)
 g.save();g.translate(dx*.12,u*.85-.05);g.rotate(Math.atan2(dy,dx))
 const width=.052+.069*u
 g.drawImage(sprays[id*3+(z<0?0:z<.45||id===0?0:z<.82||id===1?1:2)],-.01,-width/2,len*1.1,width)
 g.restore()
 }
 g.restore()
}
let render3d
try{render3d=buildScene()}catch(err){console.error(err)}
function frame(ms){
 const t=ms/1000,dt=Math.min(.06,t-last);last=t
  if(dt>0 && !document.hidden){
   elapsed+=dt
   if(++samples===45){
     if(elapsed>1.45)budget=Math.max(8500,budget-2500)
     else if(elapsed<.88)budget=Math.min(21000,budget+1000)
     samples=elapsed=0
   }
 }
 follow.step(dt,performance.now(),open&&!mode&&!drag,open>0)
 if(!drag)spin+=dt*(.078+.085*e)*follow.drift
 if(open-previousOpen>.45)burst=1
 previousOpen=open
 burst*=Math.exp(-dt*2.35)
 pitch+=(tilt-pitch)*(1-Math.exp(-dt*5))
 e+=(open-e)*(1-Math.exp(-dt*2.65));storm*=Math.exp(-dt*.75)
 const wide=w>h*1.16
 zoom+=(goal-zoom)*(1-Math.exp(-dt*13))
 S=Math.min(stageHeight*.65,w*.81)*zoom;X=w*.5;Y=stageHeight*.47-S*.475
 const label=mode==='wish'?'Greeting':open?'Galaxy':'Tree'
 if($('sceneMode').textContent!==label)$('sceneMode').textContent=label
 winter()
 for(const q of snow){
 let [x,y,z,k]=q;q[1]=(y+dt*(.008+.025*z))%1;q[0]=(x+dt*storm*(z+.1)+1)%1
 if(k>.993)glow(x*w+sin(t*.4+z*13)*22,y*h,h*(.009+.021*z),'#bddbff52')
 else{g.fillStyle='rgba(255,244,227,'+(.13+.33*z)+')';g.fillRect(x*w+sin(t+z*40)*11,y*h,z*1.8,z*1.8)}
 }

 g.save();g.globalCompositeOperation='lighter'


 for(let j=0;j<2;j++){
 for(let i=0;i<620;i++){
 const u=i/620,x=u*w,phase=u*9.2+t*.081+j*2.83
 const y=h*(.375+.084*sin(phase)+.018*cos(phase*1.78+j)+.008*sin(u*22+t*.12))
 const r=h*(.02+.016*cos(phase*1.4)**4)
 const len=h*(.052+.046*sin(phase*2)**4+.114*sin(u*78+t*.33+j)**32+.046*sin(u*271+t*.54)**8)
 const aur=g.createLinearGradient(0,y-len,0,y+r)
 const mid=len/(len+r)
 aur.addColorStop(0,'#1b17ff00');aur.addColorStop(mid*.6,'#123bef26');aur.addColorStop(mid*.92,'#008bf991');aur.addColorStop(mid,'#32eaffdd');aur.addColorStop(mid+.32*(1-mid),'#008fff69');aur.addColorStop(1,'#075aff00')
 g.globalAlpha=(.28+.67*Math.sin(u*3.14)**.5)*(.57+.43*Math.cos(phase*2.7)**2)
 g.fillStyle=aur;g.fillRect(x,y-len,w/620+.3,len+r)
 }
 }
 g.restore()
 if(render3d){
 g.save();g.translate(X,Y+S*.966);g.scale(1,.245);glow(0,0,S*.88,'#4187ffc7');glow(0,0,S*.48,'#ffbfa2ff');glow(0,0,S*.46,'#ffffeaff');g.restore()
 glow(X,Y-S*.033,S*.094,'#ff845ecc')
 render3d(t);requestAnimationFrame(frame);return
 }
 g.save();g.translate(X,Y);g.scale(S,S)

 g.save();g.translate(0,.995);g.scale(1,.21);glow(0,0,1.22,'#e699535e');glow(0,0,.49,'#ffdea6cb');g.restore()
 const wave=1+burst*.76*e,rx=w/S*.595*zoom/1.2*wave,ry=h/S*.62*zoom/1.2*wave
 const handAngles=new THREE.Euler().setFromQuaternion(follow.rotation,"YXZ")
 const baseSpin=spin;spin+=handAngles.y
 const angle=pitch+handAngles.x+.095*sin(t*.63),cp=cos(angle),sp=sin(angle)
 const cy=(h*.48-Y)/S
 function project(a,v,rho){
   const z=sin(a)*rho,depth=z*cp+v*sp
   const scale=1/(1-.79*depth)
   return [cos(a)*rho*rx*scale,cy+(v*cp-z*sp)*ry*scale,scale,depth]
 }
 g.globalAlpha=1-e;g.fillStyle='#653a21';g.fillRect(-.021,.76,.042,.23)
 glow(0,.52,.62,'#4ab6ff30')
 function ribbon(front){
 g.beginPath()
 for(let i=0;i<680;i++){
 let u=i/680,a=spin+u*41,r=(.03+u*.319)*(1+e*.29),x=cos(a)*r,y=u*.88+.012+sin(a)*r*.13
 if((sin(a)>0)===front)g.lineTo(x,y);else g.moveTo(x,y)
 }
 g.shadowColor='#ffda91';g.shadowBlur=5;g.lineWidth=.004;g.strokeStyle='#ffdfab99';g.stroke();g.shadowBlur=0;g.lineWidth=.0018;g.strokeStyle='#fffef4';g.stroke()
 }
 ribbon(false);fir();g.globalAlpha=1
 const palette=['#00302b','#004432','#006044','#108760','#45bc8b','#b2f6d5'],ice=['#d7eaff','#8bcaff','#fff','#fff6e3','#e6fbff','#ffffff']
 for(let i=0;e>.002&&i<budget;i++){
 let [u,b,r,k,v,rho]=pine[i],a=b+spin,z=sin(a),f=Math.min(1,e*(1.02+k*.25))
 const [px,py,m,depth]=project(a+.45*burst,v,rho)
 let x=cos(a)*r*(1-f)+f*px,y=(u*.915+z*r*.13)*(1-f)+f*py
 if(Math.abs(x*S)>w*.55||y*S+Y< -40||y*S+Y>h+40)continue
 let d=(.0022+k*k*.004)*Math.sqrt(21000/budget)*((1-f)*(1+.29*z)+f*.69*m)
 g.globalAlpha=Math.min(1,(.62+.31*sin(t*2.7+b*42))*(1+depth*f*.78))
 if(f>.1&&i%27===0){
   glow(x,y,d*6,depth>.3?'#fff5d990':'#60bdff77')
   if(burst>.04){g.strokeStyle='#c1eaff99';g.lineWidth=d*.5;g.beginPath();g.moveTo(x,y);g.lineTo(x*(1-burst*.26),y-(y-cy)*burst*.26);g.stroke()}
 }
 if(k>=e)g.globalAlpha*=Math.min(1,e*2.7)
 if(k>=e){
 g.fillStyle=palette[Math.min(5,Math.floor(k**2*4.4+z*.65+1))]
 g.beginPath();g.moveTo(x-d,y);g.lineTo(x+d,y-d);g.lineTo(x+cos(a)*d*3,y+d*2.6);g.fill()
 continue
 }
 g.fillStyle=ice[i%6];if(d>.006){g.beginPath();g.arc(x,y,d*.55,0,7);g.fill()}else g.fillRect(x,y,d,d)
 }
 g.globalAlpha=1-e;ribbon(true);g.globalAlpha=1
 for(let i=0;i<290;i++){
 let [u,b,,k,v,rho]=pine[i],a=b+spin,r=.019+u*.303
 const [px,py,m]=project(a,v,rho)
 let x=cos(a)*r*(1-e)+px*e,y=(u*.91+sin(a)*r*.11)*(1-e)+e*py
 g.save();g.translate(x,y);let size=1-e+e*m*.84;g.scale(size,size);x=y=0
 if(sin(a)<-.14&&e<.3){g.restore();continue}
 let d=.005+.003*sin(3*t+i*34)
 if(i%3===0){
 d=(.009+.011*k)*(.72+.4*u)*(1+.2*sin(a))
 g.fillStyle='#cfad65';g.fillRect(-d*.26,-d*1.24,d*.52,d*.4)
 const ball=g.createRadialGradient(x-d*.34,y-d*.48,0,x,y,d)
 ball.addColorStop(0,'#fffde4');ball.addColorStop(.24,i%5===0?'#abebff':i%2?'#ff6460':'#ffdf84');ball.addColorStop(.8,i%5===0?'#007584':i%2?'#920c22':'#b56213');ball.addColorStop(1,i%5===0?'#81ffff':i%2?'#ef3643':'#ffdb87');glow(0,d*.55,d*1.9,'#00130ffe');g.fillStyle=ball;g.beginPath();g.arc(x,y,d,0,7);g.fill();glow(x-d*.34,y-d*.42,d*.72,'#ffffffff')
 }else{glow(x,y,d*4,'#ffd979ae');g.fillStyle='ivory';g.beginPath();g.arc(x,y,d*.48,0,7);g.fill()}
 g.restore()
 }
 for(let j=0;j<230;j++){
 const u=j/230,a=spin+u*41,r=.03+u*.319
 if(sin(a)<0)continue
 const x=cos(a)*r,y=u*.88+.012+sin(a)*r*.13
 g.globalAlpha=(1-e)*(.75+.25*sin(t*3+j))
 glow(x,y,.014,'#ffe8aecd');g.fillStyle='#fffbea';g.beginPath();g.arc(x,y,.0031,0,7);g.fill()
 }
 g.globalAlpha=1
 glow(0,-.038,.12,'#ffb464cf');star(0,-.038,.052+.002*sin(t*3))

 for(const {i,a,z} of many(48,i=>({i,a:i*2.4+spin,z:sin(i*2.4+spin)})).sort((a,b)=>a.z-b.z)){
 const r=.149+.19*pine[i][3]
 const [px,py,m]=project(a,pine[i][4],pine[i][5])
 const x=r*cos(a)*(1-e)+px*e,y=(.971+r*.21*z)*(1-e)+e*py
 g.save();g.translate(x,y);g.rotate(e*a+.055*cos(i*13))
 const d=(.026+.052*sin(i*32)**2)*(1-e+e*m*.62)
 g.scale(d,d);g.scale(.86+.24*cos(i*23),.85+.29*sin(i*8));g.translate(-.5,-.88)
 const gold=i%3?'#ffe9b7':'#ffc660'
 g.fillStyle=['#a60c21','#00735b','#c58b36','#bf1428'][i%4];g.fillRect(0,0,1,.88)
 g.fillStyle=gold;g.fillRect(.39,0,.16,.88)
 const shade=g.createLinearGradient(0,0,.15,.88);shade.addColorStop(0,'#ffffff25');shade.addColorStop(.12,'#00000022');shade.addColorStop(.15,'#00000000');shade.addColorStop(1,'#13031a66')
 g.fillStyle=shade;g.fillRect(0,0,1,.88)
 g.transform(1,-.46,0,1,1,0);g.fillStyle=['#570716','#003930','#85541b','#700919'][i%4];g.fillRect(0,0,.34,.88)
 g.fillStyle='#cfac6b';g.fillRect(.12,0,.07,.88)
 g.transform(1,.46,0,1,-1,-.46);g.transform(1,0,-2.17,1,0,0)
 g.fillStyle=['#f23648','#2fb697','#f3c477','#e13844'][i%4];g.fillRect(0,-.157,1,.157)
 g.fillStyle=gold;g.fillRect(.39,-.157,.16,.157);g.fillRect(0,-.1,1,.04)
 g.transform(1,0,2.17,1,.65,-.08)
 g.strokeStyle=gold;g.lineWidth=.043;for(let side of [-1,1]){g.beginPath();g.ellipse(side*.12,-.055,.133,.064,side*-.45,0,7);g.stroke()}
 g.restore()
 }
 targets=[]
 many(Math.min(16,pics.length),i=>{let u=(i+.7)/Math.min(16,pics.length),a=spin+i*2.4;const [px,py,m,z]=project(a,(u-.5)*1.13,.53+.11*cos(i*17));return {i,u,a,z,px,py,m}}).sort((a,b)=>a.z-b.z).forEach(({i,u,a,z,px,py,m})=>{
 let x=cos(a)*(.115+u*.357)*(1-e)+e*px/wave,y=(.08+u*.84+sin(a)*.04)*(1-e)+e*(cy+(py-cy)/wave)
 let d=.065*(1+sin(a)*.23)*(1-e)+.136*e*m,im=pics[i];if((pics[0].src.startsWith("data:")&&e<.13)||!im.naturalWidth)return
 g.save();g.globalAlpha=pics[0].src.startsWith("data:")?e:1;g.globalAlpha*=1-e*Math.max(0,-z)*.76;g.translate(x,y);g.rotate(.26*cos(i+t*.48));g.fillStyle='#fff9e6';g.shadowBlur=9;g.shadowColor='#001913';g.fillRect(-d*.55,-d*.42,d*1.1,d*.91);g.shadowBlur=0
 let sw=Math.min(im.width,im.height*1.4),sh=sw/1.4
 g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,-d*.5,-d*.36,d,d*.72);g.restore()
 targets.unshift([X+x*S,Y+y*S,Math.max(32,d*S),i])
 })
 spin=baseSpin;g.restore();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
$('size').oninput=event=>setZoom(Number(event.target.value)*.012)
function view(m='',i=idx){
 if(m!=='photo') $('photoTools').hidden=true
 mode=m;idx=(i+pics.length)%pics.length
 $('album').style.display=m==='photo'?'flex':'none';$('wish').style.display=m==='wish'?'flex':'none'
 $('large').src=pics[idx].src;$('counter').textContent=(idx+1)+' / '+pics.length+''
 $('swipeHint').textContent=m==='photo'?'Change photo':'Rotate the cloud'
 $('greet').textContent=m==='wish'?'Back':'☆ Greeting';$('show').textContent=m==='photo'?'Close':'▧ Photos'
}
function toggleCloud(){open=open>.5?0:1;view()}
$('show').onclick=()=>{
 if(mode==='photo')return view()
 $('photoTools').hidden=false
 view('photo')
}
$('greet').onclick=()=>view(mode==='wish'?'':'wish')
$('edit').onclick=()=>{const s=prompt('Your Christmas greeting',$('note').textContent);if(s){$('note').textContent=s;localStorage.setItem('winter-note',s)}}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function setZoom(value){goal=Math.min(5,Math.max(.5,value))
 const percent=Math.round(goal/.012)
 $('size').value=percent;$('sizeText').textContent=percent+'%'}
c.onwheel=a=>{a.preventDefault();setZoom(goal*Math.exp(-Math.sign(a.deltaY)*.14))}
$('plus').onclick=()=>setZoom(goal*1.25)
$('minus').onclick=()=>setZoom(goal/1.25)
const contacts=new Map()
function spacing(){
 const [a,b]=contacts.values()
 return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
}
let initialGap=0,initialZoom=1
c.onpointerdown=a=>{
 contacts.set(a.pointerId,[a.clientX,a.clientY])
 c.setPointerCapture(a.pointerId)
 drag=contacts.size===1?[a.clientX,spin,a.clientY,tilt]:null
 if(contacts.size===2){initialGap=spacing();initialZoom=goal}
}
c.onpointermove=a=>{
 if(!contacts.has(a.pointerId))return
 contacts.set(a.pointerId,[a.clientX,a.clientY])
 if(mode)return
 if(contacts.size===2)setZoom(initialZoom*spacing()/initialGap)
 else if(drag){spin=drag[1]+(a.clientX-drag[0])*.009; if(open)tilt=drag[3]+(a.clientY-drag[2])*.005}
}
c.onpointercancel=a=>{contacts.delete(a.pointerId);drag=null}
c.onpointerup=a=>{
 contacts.delete(a.pointerId)
 if(!drag)return
 const x=a.clientX,y=a.clientY,dx=x-drag[0],dy=y-drag[2];drag=null
 if(mode==='photo'&&Math.abs(dx)>25)return view('photo',idx-Math.sign(dx))
 if(Math.hypot(dx,dy)>9)return
 if(mode)return view()
 const hit=targets.find(([u,v,d])=>Math.abs(u-x)<d*.65&&Math.abs(v-y)<d*.55)
 if(hit)view('photo',hit[3]);else if(y<Y&&Math.abs(x-X)<S*.11)view('wish');else if(open||Math.abs(x-X)<S*.36&&y>Y&&y<Y+S)toggleCloud()
}
onkeydown=a=>{if(a.target.id==="size")return;if(a.key==='Escape')view();if(a.key.startsWith('Arrow'))view('photo',idx+(a.key==='ArrowRight'?1:-1))}
function updateGallery(selected,display){
 pics=personal.length?personal:samplesGallery
 $('capacity').textContent=personal.length===limit?'Photos full · 10/10':'＋ Add photos · '+personal.length+'/10'
 $('removePhoto').hidden=!personal.length
 targets=[]
 view(display,Math.min(selected,pics.length-1))
}
$('files').onclick=event=>{
 if(personal.length===limit){
   event.preventDefault()
   view('photo')
 }
}
$('files').onchange=async event=>{
 const input=event.target, files=Array.from(input.files)
 input.value=''
 if(!files.length)return
 input.disabled=true
 let added=0,failed=0
 try{
   for(const file of files){
     if(personal.length===limit)break
     const im=new Image()
     im.src=URL.createObjectURL(file)
     try{await im.decode()}catch{URL.revokeObjectURL(im.src);failed++;continue}
     personal.push(im);added++
   }
   if(added){updateGallery(personal.length-added,'photo')}
   if(failed)alert('Some images could not be opened.')
   if(files.length>added+failed)alert('All 10 slots are full. Open Photos and remove a photo to make room.')
 }finally{input.disabled=false}
}
$('removePhoto').onclick=()=>{
 if(!personal.length||!confirm('Remove this photo from the tree? The original file will stay on your device.'))return
 const removed=personal.splice(idx,1)[0]
 updateGallery(idx,personal.length?'photo':'')
 URL.revokeObjectURL(removed.src)
}
let detector,stream,ignoreUntil=0
function resetTree(){
 open=e=burst=previousOpen=tilt=pitch=spin=storm=0
 zoom=goal=1.2;follow.reset();drag=null;contacts.clear()
 setZoom(1.2);view();ignoreUntil=performance.now()+1200
}
$('resetTree').onclick=resetTree
window.addEventListener('pageshow',resetTree)
const capture=document.createElement('canvas'),source=capture.getContext('2d',{alpha:false})
const video=$('preview'),msg=$('status'),cam=$('cam')
const handView=$('handView'), skeleton=$('skeleton'), ink=skeleton.getContext('2d')
handView.onclick=()=>handView.setAttribute('aria-pressed',String(handView.classList.toggle('expanded')))
const bones=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]
function paintHand(points){
 const W=capture.width,H=capture.height
 if(!W||!H)return
 if(skeleton.width!==W||skeleton.height!==H){skeleton.width=W;skeleton.height=H}
 ink.drawImage(capture,0,0,W,H)
 
 if(!points)return
 const size=W/480
 ink.save()
 ink.lineCap=ink.lineJoin='round'
 ink.beginPath()
 for(const chain of bones)chain.forEach((index,j)=>{
   const {x,y}=points[index]
   if(j===0)ink.moveTo(x*W,y*H)
   else ink.lineTo(x*W,y*H)
 })
 ink.lineWidth=5*size;ink.strokeStyle='#03223bc9';ink.stroke()
 ink.shadowColor='#00edff';ink.shadowBlur=9*size
 ink.strokeStyle='#7bffff';ink.lineWidth=3.5*size;ink.stroke()
 points.forEach(({x,y},i)=>{
   const tip=i>0&&i%4===0
   ink.beginPath();ink.arc(x*W,y*H,(tip?5.5:3.6)*size,0,2*Math.PI)
   ink.shadowColor=tip?'#ffbf39':'#27efff'
   ink.fillStyle=tip?'#ffdb75':'#f3ffff'
   ink.lineWidth=2*size;ink.strokeStyle='#043653';ink.stroke();ink.fill()
 })
 ink.restore()
}
const visibilityButton=$('visibility')
let hidePreview=false
const captions={
 Expand:['Front','Open the tree'],
 Fist:['Closed fist','Bring back the tree'],
 Snow:['Back','Swirl the snow'],
 Greeting:['Korean finger heart','Toggle greeting'],
 Photo:['Pick up','Show a photo'],
 CloudLeft:['Swipe left','Rotate left'],
 CloudRight:['Swipe right','Rotate right'],
 CloudUp:['Swipe up','Rotate upward'],
 CloudDown:['Swipe down','Rotate downward'],
 Left:['Swipe left','Next photo'],
 Right:['Swipe right','Previous photo'],
 Ready:['Camera on','Show your hand'],
 Unknown:['Hand detected','Hold a gesture']
}
function highlightGesture(key){
 const active=/^(Cloud|Left|Right)/.test(key)?'Swipe':key
 for(const el of $('guide').querySelectorAll('[data-key]'))el.classList.toggle('active',el.dataset.key===active)
}
function caption(key){
 highlightGesture(key)
 const [title,action]=captions[key]||captions.Unknown
 if($('gesture').textContent!==title){
   $('gesture').textContent=title
   $('action').textContent=action
 }
}
function refreshPreview(){
 const running=!!stream
 visibilityButton.hidden=!running
 visibilityButton.textContent=hidePreview?'Show preview':'Hide preview'
 cam.classList.toggle('running',running)
 handView.hidden=!running||hidePreview
 msg.hidden=running
 if(handView.hidden)ink.clearRect(0,0,skeleton.width,skeleton.height)
}
visibilityButton.onclick=()=>{hidePreview=!hidePreview;refreshPreview()}
function stop(){
 highlightGesture("")
 follow.release()
 stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;refreshPreview();cam.textContent='Enable gestures';msg.textContent=''
}
cam.onclick=async()=>{
 if(stream)return stop()
 cam.disabled=true
 try{
 msg.textContent='Loading gesture controls…'
 if(!detector)detector=await createHandTracker()
 stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30},facingMode:"user"},audio:false});stream.getVideoTracks()[0].onended=stop
 video.srcObject=stream;await video.play();hidePreview=false;caption('Ready');refreshPreview();cam.textContent='Turn off camera'

 const current=stream,gate=gestureGate()
 let previous=null,lastTime=0,lastVideo=-1,prior='',px=0,py=0,pt=0,swipe='',swipeUntil=0
 ignoreUntil=performance.now()+1100
 follow.release()
 function schedule(){
  if(stream!==current)return
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(read)
  else requestAnimationFrame(read)
 }
 async function read(){
  if(stream!==current)return
  const W=Math.min(800,video.videoWidth),H=Math.round(W*video.videoHeight/video.videoWidth)
  if(!W||!H||video.readyState<2||video.currentTime===lastVideo)return schedule()
  lastVideo=video.currentTime
  if(capture.width!==W||capture.height!==H){capture.width=W;capture.height=H}
  source.drawImage(video,0,0,W,H)
  const now=performance.now()
  let res
  try{res=await detector.detectForVideo(capture,now);if(stream!==current)return}catch(err){if(stream!==current)return;stop();msg.textContent='Tracking stopped. Enable gestures to retry.';console.error(err);return}
  const raw=res.landmarks[0]
  const p=raw?trackPoints(raw,previous,now-lastTime,W,H):null
  previous=p;lastTime=now
  if(!handView.hidden)paintHand(p)
  if(!p){
   prior='';pt=0;gate('',now);caption('Ready');schedule();return
  }
  const x=1-p[9].x,y=p[9].y
  const k=classifyHand(p,res.handedness?.[0]?.[0]?.categoryName,H/W,prior)
  prior=k
  if(now<ignoreUntil){gate(k,now);caption('Ready');schedule();return}
  if(open&&!mode&&!drag){
   const turn=swipeFromHand(follow,raw,now)
   if(turn){swipe=turn;swipeUntil=now+360}
  }
  // A fast turn can briefly look like a closed fist or pinch.
  const turning=swipe.startsWith('Cloud')&&now<swipeUntil
  const action=gate(turning?'':k,now)
  if(mode==='photo'&&k==='Expand'){
   if(!pt||now-pt>420){px=x;py=y;pt=now}
   if(now>swipeUntil&&now-pt>70&&Math.abs(x-px)>.19&&Math.abs(y-py)<.12){
    swipe=x<px?'Left':'Right';swipeUntil=now+650;view('photo',idx-Math.sign(x-px));pt=0
   }
  }else pt=0
  if(action==='Snow')storm=.9
  if(action==='Fist'){open=0;tilt=0;view()}
  if(action==='Expand'&&!mode){open=1;view()}
  if(action==='Photo'){
   const tx=(1-(p[4].x+p[8].x)/2)*w,ty=(p[4].y+p[8].y)*h/2
   const distance=q=>Math.hypot(tx-q[0],ty-q[1])
   const nearest=targets.slice().sort((a,b)=>distance(a)-distance(b))[0]
   view('photo',mode==='photo'?idx+1:nearest?.[3]??idx)
  }
  if(action==='Greeting')$('greet').click()
  caption(now<swipeUntil?swipe:k)
  schedule()
 }
 schedule()
 }catch(err){stop();msg.textContent='Camera or hand tracking unavailable';console.error(err)}finally{cam.disabled=false}
}
$('prev').onclick=()=>view('photo',idx-1)
$('next').onclick=()=>view('photo',idx+1)
$('note').textContent=localStorage.getItem('winter-note')||$('note').textContent
onpagehide=stop


















