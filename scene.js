function buildScene(){
const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.02,20)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
const canvas=renderer.domElement
canvas.style.cssText='position:fixed;inset:0;pointer-events:none'
c.after(canvas)

const bloom=document.createElement('canvas'),bc=bloom.getContext('2d')
bloom.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;opacity:.78;filter:blur(5px)'
canvas.after(bloom)
const V=T.Vector3,tree=new T.Group(),world=new T.Group()
scene.add(world);world.add(tree)
scene.add(new T.HemisphereLight(0xfffaff,0x597698,1.35))
for(const [x,y,z,col,p] of [[-2,4,3,0xffedcc,3],[2,1,-1,0x95ddff,4],[1,0,2,0xffd692,1]]){
 let l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)
}
const raw=new Float32Array(Uint8Array.from(atob(needles),q=>q.charCodeAt(0)).buffer)
for(let j=0;j<raw.length;j+=4){
 const u=Math.min(1,Math.max(0,(.49-raw[j+1])/.98))
 const taper=.22+.78*(1-Math.exp(-7*u))
 raw[j]*=taper;raw[j+2]*=taper
}
const geo=new T.BufferGeometry(),data=new T.InterleavedBuffer(raw,4)
geo.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
geo.setAttribute('shade',new T.InterleavedBufferAttribute(data,1,3))
const fade={value:0},time={value:0}
tree.add(new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{fade},
vertexShader:`attribute float shade; varying float k;void main(){
vec4 p=modelViewMatrix*vec4(position,1.);
k=shade*(.96-.45*p.x+.19*sin(position.y*110.));
gl_Position=projectionMatrix*p;}`,
fragmentShader:`uniform float fade;varying float k;void main(){
if(fade>0. && fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)<smoothstep(.025,.96,fade))discard;
gl_FragColor=vec4(vec3(.008,.066,.059)+vec3(.32,1.04,.74)*k,1.);}`})))
function mesh(parent,shape,color,x,y,z){
 const m=new T.Mesh(shape,new T.MeshPhongMaterial({color,shininess:85,specular:0xffe6c6}))
 m.position.set(x,y,z);parent.add(m);return m
}
const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),gold=0xffbd4b
function cube(group,col,x,y,z,a,b,d){const m=mesh(group,box,col,x,y,z);m.scale.set(a,b,d);return m}
const trunk=mesh(tree,new T.CylinderGeometry(.008,.024,.98),0x53271b,0,-.013,0)
const starShape=new T.Shape()
for(let i=0;i<10;i++){let a=i*PI/5,r=i%2?.022:.052;starShape[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))}
starShape.closePath()
const star=mesh(scene,new T.ExtrudeGeometry(starShape,{depth:.006,bevelSize:.002,bevelThickness:.004}),gold,0,.516,0)
star.rotation.x=-.04;star.material.emissive.setHex(0xffedbf)
const items=[],lights=[],wire=[]
function ring(u,a,off=0){let r=.052+u*.303+off;return new V(r*cos(a),.434-.85*u,r*sin(a))}
function movable(obj,base,i){
 world.add(obj);items.push({obj,base,dest:new V(R()*2-1,R()*2-1,R()*2-1),i})
}
for(let i=0;i<115;i++){
 let u=Math.sqrt((i+.4)/115),a=i*2.39996,r=.008+.012*R(),group=new T.Group()
 let ball=mesh(group,sphere,[0x8c0924,0xe4ac52,0x005765,0xb91234,0xffedcd][i%5],0,0,0)
 ball.scale.setScalar(r);cube(group,gold,0,r,0,r*.5,r*.36,r*.5)
 movable(group,ring(u,a,-.007),i)
}
for(let i=0;i<56;i++){
 let a=i*2.4,r=.29+.096*R(),d=.026+.044*R(),group=new T.Group()
 cube(group,[0xa60823,0x007359,0xcb2930,0xdd9224][i%4],0,0,0,d,d*.83,d)
 for(let j=0;j<2;j++){
 cube(group,0xffdc89,0,0,0,j?d*1.02:d*.14,d*.85,j?d*.14:d*1.02)
 const loop=mesh(group,new T.TorusGeometry(d*.15,d*.022,5,16),gold,(j?1:-1)*d*.127,d*.5,0)
 loop.scale.y=.48;loop.rotation.z=j?.4:-.4
 }
 group.rotation.y=a;movable(group,new V(r*cos(a),-.528+d*.42,r*sin(a)),i)
}
for(let i=0;i<640;i++){
 const u=i/640,p=ring(u,u*40,.012)
 wire.push(p);lights.push(p)
}
for(let i=0;i<1450;i++)lights.push(ring(Math.sqrt(R()),R()*6.28,-.022))
const cable=new T.LineBasicMaterial({color:0xfff9f0,transparent:true,depthWrite:false})
tree.add(new T.Line(new T.BufferGeometry().setFromPoints(wire),cable))
trunk.material.transparent=true
const count=38000,pos=[],dst=[]
for(let i=0;i<count;i++){
 let j=Math.floor(R()*raw.length/4)*4
 pos.push(raw[j],raw[j+1],raw[j+2]);const radius=Math.sqrt(-2*Math.log(.0001+.9999*R()))*.53,az=R()*2*PI
 dst.push(radius*cos(az),radius*sin(az),R()*2-1)
}
const spread={value:new V()},pixel={value:1}
function dust(geometry,bulb){
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{fade,time,spread,pixel},
 vertexShader:`uniform float fade,time,pixel;uniform vec3 spread;attribute vec3 dest;varying float power;
 void main(){
 float id=fract(float(gl_VertexID)*.61803);
 vec3 p=position;
 power=.75+.25*sin(time*2.4+id*110.);
 #ifdef BULB
 power*=1.-smoothstep(.61,.96,fade);
 float size=23.+19.*id;;
 #else
 vec3 q=(modelMatrix*vec4(dest,0.)).xyz*spread+modelMatrix[3].xyz;
 p=mix((modelMatrix*vec4(position,1.)).xyz,q,min(1.,fade*(1.+id*.25)));
 power*=(1.65+1.15*sin(fade*3.14159))*min(1.,.12+fade*8.);
 float size=mix(7.,6.,fade)+25.*pow(id,6.);
 #endif
 #ifdef BULB
 vec4 mv=modelViewMatrix*vec4(p,1.);
 #else
 vec4 mv=viewMatrix*vec4(p,1.);
 #endif
 gl_PointSize=clamp(pixel*size/max(.25,-mv.z),1.,110.);
 gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying float power;void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float a=pow(max(0.,1.-r),3.)+1.6*exp(-r*r*100.);
 #ifdef BULB
 vec3 col=mix(vec3(.99,.88,.78),vec3(1.,.97,.75),exp(-r*r*24.));
 #else
 vec3 col=mix(vec3(.65,.84,1.),vec3(1.,.78,.7),fract(gl_FragCoord.x*.017));
 #endif
 gl_FragColor=vec4(col,a*power);}`,defines:bulb?{BULB:1}:{}})
 let points=new T.Points(geometry,mat);points.frustumCulled=false;world.add(points)
}
dust(new T.BufferGeometry().setFromPoints(lights),true)
const particles=new T.BufferGeometry()
particles.setAttribute('position',new T.Float32BufferAttribute(pos,3))
particles.setAttribute('dest',new T.Float32BufferAttribute(dst,3));dust(particles,false)
let cards=[],album=[],W,H
return t=>{
 if(W!==w||H!==h){W=w;H=h;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(2300000/(w*h))));renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
 camera.setViewOffset(w,h,w/2-X,(h-stageHeight)*.5*(1-e),w,h);camera.position.set(0,.415,h/S/ .7677);camera.lookAt(0,-.05,0);camera.updateMatrixWorld()
 world.rotation.set(pitch*e,spin,0,'YXZ')
 world.quaternion.premultiply(follow.rotation)
 const inverse=world.quaternion.clone().invert()
 // Match the particle shader: rotate first, then fit the cloud to the viewport.
 function orbit(point,scale){
  return point.applyQuaternion(world.quaternion).multiply(scale).applyQuaternion(inverse)
 }
 time.value=t;fade.value=e;tree.visible=e<.96
 trunk.material.opacity=1-T.MathUtils.smoothstep(e,.08,.54)
 trunk.visible=trunk.material.opacity>0
 cable.opacity=1-T.MathUtils.smoothstep(e,.45,.91)
 pixel.value=renderer.getPixelRatio()*h/720
 let sx=w/S*.575*zoom/1.2,sy=h/S*.61*zoom/1.2
 spread.value.set(sx,sy,.93*sy).multiplyScalar(1+burst*.25)
 for(const {obj,base,dest,i} of items){
 obj.position.copy(base).lerp(orbit(dest.clone(),spread.value),e)
 obj.rotation.x=e*(i+t*.45);obj.scale.setScalar(1-.32*e)
 }
 if(album.length!==pics.length||album.some((im,i)=>im!==pics[i])){
 for(const card of cards){world.remove(card);card.material.map.dispose();card.material.dispose();card.geometry.dispose()}
 album=pics.slice()
 cards=album.map(im=>{
 const paper=document.createElement('canvas');paper.width=512;paper.height=390
 const ctx=paper.getContext('2d');ctx.fillStyle='#fffaeb';ctx.fillRect(0,0,512,390)
 const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace
 function print(){let sw=Math.min(im.width,im.height*1.45),sh=sw/1.45;ctx.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,15,15,482,333);tex.needsUpdate=true}
 if(im.naturalWidth)print();else im.addEventListener('load',print,{once:true})
 const card=new T.Mesh(new T.PlaneGeometry(1,.76),new T.MeshBasicMaterial({map:tex,transparent:true}));world.add(card);return card
 })
 }
 targets=[]
 world.updateMatrixWorld()
 cards.forEach((card,i)=>{
 let u=(i+.5)/cards.length,a=i*2.4
 card.position.copy(ring(u,a,.158)).lerp(orbit(new V(.78*cos(a),(.5-u)*1.13,.78*sin(a)),spread.value),e)
 card.quaternion.copy(world.quaternion).invert().multiply(camera.quaternion);card.rotateZ(.16*cos(a+t*.38))
 card.scale.setScalar(.068+.055*e);card.material.opacity=personal.length?1:(i%3===0?.85+.15*e:e)
 const point=card.getWorldPosition(new V()),distance=point.distanceTo(camera.position);point.project(camera)
 if(card.material.opacity>.15)targets.push([(point.x+1)*w/2,(1-point.y)*h/2,Math.max(32,card.scale.x*h/.768/distance),i,distance])
 })
 targets.sort((a,b)=>a[4]-b[4])
 renderer.render(scene,camera)
 if(bloom.width!==Math.ceil(w/3)||bloom.height!==Math.ceil(h/3)){bloom.width=Math.ceil(w/3);bloom.height=Math.ceil(h/3)}
 bc.clearRect(0,0,bloom.width,bloom.height)
 bc.drawImage(canvas,0,0,bloom.width,bloom.height)
 bc.save();bc.scale(bloom.width/w,bloom.height/h);bc.translate(X,Y+S*.949);bc.scale(1,.24)
 const halo=bc.createRadialGradient(0,0,0,0,0,S*.48)
 halo.addColorStop(0,'#fffbea');halo.addColorStop(.32,'#ffdea6db');halo.addColorStop(.7,'#ff95783e');halo.addColorStop(1,'#ff926500')
 bc.fillStyle=halo;bc.fillRect(-S,-S,2*S,2*S);bc.restore()
}
}

