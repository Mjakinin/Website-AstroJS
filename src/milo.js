import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=s=>document.querySelector(s)
const host=$('#robot'),hint=$('#hint')
$('#theme').onclick=()=>{
 const light=document.documentElement.classList.toggle('day')
 localStorage.setItem('theme',light?'dark':'light')
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
const stage=$('.stage')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let dock=false,hidden=false,refresh=()=>{},ready=false
function place(){
 const rect=stage.getBoundingClientRect(),width=innerWidth,height=innerHeight
 const size=width<700?82:108
 const pad=width<700?6:14
 const y=width<700?Math.min(rect.height*.55,180):45
 const start=rect.top+scrollY-y
 let t=Math.max(0,Math.min(1,(scrollY-start)/Math.max(1,y+rect.height*.62)))
 if(reduce.matches)t=t>.5?1:0
 const done=t===1
 const a=1-(1-t)**3
 const w=rect.width*(1-a)+size*a
 const x=rect.left*(1-a)+(document.documentElement.clientWidth-size-pad)*a
 const top=rect.top*(1-a)+(height-size-pad)*a-0.18*rect.height*Math.sin(Math.PI*a)
 Object.assign(host.style,{width:w+'px',height:w+'px',transform:'translate3d('+x+'px,'+top+'px,0)',pointerEvents:t>0&&!done?'none':'auto'})
 if(done!==dock||!ready||host.hidden!==(hidden&&t>0)){
 ready=true;dock=done
 host.hidden=hidden&&t>0
 host.classList.toggle('docked',dock)
 host.setAttribute('aria-label',dock?'Hide mini Milo':'Make the 3D robot wave')
 refresh()
 }
}
function toggleMini(){
 hidden=!hidden
 $('#restore').textContent=hidden?'Show mini Milo':'Hide mini Milo'
 $('#restore').setAttribute('aria-pressed',String(hidden))
 ready=false
 place()
}
$('#restore').onclick=toggleMini
document.body.append(host)
host.classList.add('floating')
place()
new ResizeObserver(place).observe(stage)
window.addEventListener('scroll',place,{passive:true})
window.addEventListener('resize',place)
reduce.addEventListener('change',place)
function run(){
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false})
renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.1,80)
cam.position.set(0,.15,9.3)
cam.lookAt(0,0,0)
const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
scene.environment=env.fromScene(room,.05).texture
scene.environmentIntensity=.68
room.dispose();env.dispose()
function resize(){const w=dock?132:Math.min(stage.clientWidth,850);if(w>0)renderer.setSize(w,w,false)}
resize()
refresh=()=>{resize();schedule()};new ResizeObserver(refresh).observe(stage)
function light(color,intensity,x,y,z){
 const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);scene.add(lamp)
}
light(0xfffaff,2.1,-4,7,5)
light(0x398cff,4.5,4,0,-3)
light(0x5987ff,2,-4,-1,-3)
light(0x6daaff,.6,1,-6,2)
const mat=(color,metalness=.1,roughness=.38)=>new T.MeshStandardMaterial({color,roughness,metalness})
const white=mat(0xe4eeff,.31,.29),joint=mat(0x141d2e,.68,.33),steel=mat(0x4c5d73,.78,.26),blue=mat(0x1362f5,.36,.25),rubber=mat(0x070b13,.16,.58)
const glass=mat(0x020712,.46,.22)
glass.envMapIntensity=.24
const neon=new T.MeshBasicMaterial({color:0x79ebff}),ice=new T.MeshBasicMaterial({color:0xc9faff})
function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z)
const mesh=(p,g,m,x,y,z)=>add(p,new T.Mesh(g,m),x,y,z)
function oval(p,m,x,y,z,a,b,c){
 const part=mesh(p,new T.SphereGeometry(1,28,20),m,x,y,z)
 part.scale.set(a,b,c);return part
}
const box=(p,m,x,y,z,a,b,c,r)=>mesh(p,new RoundedBoxGeometry(a,b,c,4,r),m,x,y,z)
function disc(p,m,x,y,z,r,h,axis='x'){
 let o=mesh(p,new T.CylinderGeometry(r,r,h,60),m,x,y,z)
 if(axis==='x')o.rotation.z=Math.PI/2
 if(axis==='z')o.rotation.x=Math.PI/2
 return o
}
function line(p,m,points,r){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 return mesh(p,new T.TubeGeometry(path,30,r,10,false),m,0,0,0)
}
const bot=group(scene),body=group(bot,0,-.8),head=group(bot,0,.73)
const eyes=[]
// Molded shell and recessed optical panel
box(head,white,0,0,-.04,2.52,1.81,1.85,.72)
box(head,joint,0,0,.23,2.47,1.73,1.43,.67)
box(head,white,0,0,.31,2.46,1.72,1.35,.64)
box(head,steel,0,-.025,.59,2.23,1.46,1.04,.51)
box(head,rubber,0,-.025,.63,2.18,1.42,1.04,.51)
const face=box(head,glass,0,-.025,.718,2.12,1.36,.98,.48)
// Slight convexity gives the visor a travelling studio reflection.
const pos=face.geometry.attributes.position
for(let n=0;n<pos.count;n++)pos.setZ(n,pos.getZ(n)-.097*pos.getX(n)**2-.12*pos.getY(n)**2)
face.geometry.computeVertexNormals()
const glow=document.createElement('canvas');glow.width=glow.height=128
const gc=glow.getContext('2d'),grad=gc.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#2eaaff');grad.addColorStop(.38,'#007dff77');grad.addColorStop(1,'#005aff00')
gc.fillStyle=grad;gc.fillRect(0,0,128,128)
const glowMap=new T.CanvasTexture(glow)
function halo(parent,x,y,z,w,h,opacity){
 const s=add(parent,new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,opacity,transparent:true,depthWrite:false})),x,y,z)
 s.scale.set(w,h,1)
}
for(let s of [-1,1]){
 const eye=group(head,s*.41,.02,1.2)
 eyes.push(eye)
 box(eye,neon,0,0,0,.155,.365,.105,.052)
 oval(eye,ice,0,.01,.042,.054,.153,.022)
 halo(eye,0,0,.07,.63,.94,.88)
 disc(head,rubber,s*1.249,0,-.02,.42,.13)
 disc(head,steel,s*1.317,0,-.02,.368,.065)
 disc(head,blue,s*1.36,0,-.02,.32,.052)
 disc(head,neon,s*1.394,0,-.02,.258,.026)
 disc(head,white,s*1.412,0,-.02,.217,.044)
 disc(head,steel,s*1.436,0,-.02,.091,.012)
}
const smile=line(head,neon,[[-.138,-.219,1.213],[0,-.277,1.212],[.138,-.219,1.213]],.019)
for(let i=-1;i<=1;i++)disc(head,joint,i*.061,.736,.79,.016,.06,'z')
const aerial=group(head,.82,.77,-.27)
aerial.rotation.z=-.27
disc(aerial,joint,0,0,0,.104,.175,'y')
disc(aerial,steel,0,.237,0,.032,.35,'y')
oval(aerial,blue,0,.445,0,.104,.112,.104)
oval(aerial,neon,0,.48,.012,.084,.085,.084)
halo(aerial,0,.49,.09,.56,.56,.8)
disc(body,rubber,0,.61,0,.34,.44,'y')
disc(body,steel,0,.55,0,.41,.13,'y')
box(body,joint,0,-.09,0,1.46,1.25,1.09,.49)
box(body,white,0,.015,.025,1.58,1.18,1.22,.47)
disc(body,joint,0,-.635,0,.43,.12,'y')
disc(body,blue,0,-.712,0,.35,.065,'y')
disc(body,neon,0,-.75,0,.28,.035,'y')
halo(body,0,-.8,.03,1.12,.42,.6)
box(body,joint,0,.02,.628,.67,.29,.066,.032)
for(let i=-1;i<=1;i++)box(body,i<1?neon:blue,i*.135,.019,.665,.073,.143,.024,.01).rotation.z=-.34
const hands=[]
for(let s of [-1,1]){
 const shoulder=group(body,s*.815,.22,0)
 oval(shoulder,joint,0,0,0,.248,.239,.23)
 const arm=group(shoulder)
 disc(arm,steel,0,-.27,0,.154,.44,'y')
 box(arm,white,0,-.286,0,.419,.51,.456,.197)
 const elbow=group(arm,0,-.616,0)
 oval(elbow,rubber,0,0,0,.175,.176,.175)
 box(elbow,white,0,-.303,0,.39,.513,.422,.183)
 disc(elbow,steel,0,-.56,0,.131,.118,'y')
 const palm=group(elbow,0,-.66,0)
 box(palm,joint,0,-.07,0,.4,.325,.215,.088)
 box(palm,white,0,-.08,-.075,.382,.304,.15,.07)
 for(let f=-1;f<=1;f++){
 const finger=group(palm,f*.136,-.192,0)
 finger.rotation.z=f*.15
 const len=f===0?.146:.119
 box(finger,steel,0,-.084,0,.117,.185,.146,.048)
 box(finger,white,0,-.19-len*.38,.018,.118,len,.14,.054)
 }
 box(palm,white,-s*.235,-.128,.087,.15,.25,.16,.074).rotation.z=-s*.65
 hands.push({arm,elbow,palm,s})
}
bot.rotation.y=-.19;body.rotation.z=-.06
hands[0].arm.rotation.z=-.48;hands[1].arm.rotation.z=.53
bot.updateMatrixWorld(true)
// Sample the actual robot surfaces for the assembly animation.
const samples=[],v=new T.Vector3()
bot.traverse(m=>{
 if(!m.isMesh)return
 const attr=m.geometry.attributes.position
 for(let i=0;i<attr.count;i+=10){
 v.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld)
 samples.push(v.x,v.y,v.z)
 }
})
const dest=new Float32Array(samples),coords=dest.slice(),displace=dest.map(()=>Math.random()*5-2.5)
const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(coords,3)
geo.setAttribute('position',attr)
const particles=new T.Points(geo,new T.PointsMaterial({color:0x65baff,size:.017,transparent:true,depthWrite:false}))
particles.frustumCulled=false;scene.add(particles)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let wave=-30,started=performance.now(),mx=-.3,my=.04,last=-5000,inside=true,id,prev=0,point=false
const waveNow=()=>{wave=(performance.now()-started)/1000;hint.textContent='Hi there!';clearTimeout(hint._timeout);hint._timeout=setTimeout(()=>hint.innerHTML=original,2000);schedule()}
const original=hint.innerHTML
hint.onclick=waveNow
host.onclick=()=>{if(dock)toggleMini();else waveNow()}
const work=$('.cta')
work.onpointerenter=()=>point=true
work.onpointerleave=()=>point=false
document.addEventListener('pointermove',e=>{
 if(!inside||reduced.matches)return
 const r=host.getBoundingClientRect()
 mx=T.MathUtils.clamp((e.clientX-r.left-r.width/2)/r.width*1.45,-1,1)
 my=T.MathUtils.clamp((e.clientY-r.top-r.height*.355)/r.height*1.5,-1,1)
 last=performance.now()
})
function schedule(){cancelAnimationFrame(id);if(inside&&!document.hidden)id=requestAnimationFrame(frame)}
function frame(now){
 const t=(now-started)/1000,still=reduced.matches,delta=t-wave
 const progress=still?1:Math.min(t/.95,1)
 if(!still||delta<2.4)schedule()
 if(now-prev<(dock?46:24)&&!still)return
 prev=now
 if(progress<1){
 for(let j=0;j<coords.length;j++)coords[j]=dest[j]+displace[j]*(1-progress)**3
 attr.needsUpdate=true
 particles.material.opacity=Math.min(1,(1-progress)*5)
 }else if(particles.parent){scene.remove(particles);geo.dispose();particles.material.dispose()}
 bot.visible=progress>.69
 const clock=still?0:t
 const waving=delta<2.4?Math.max(0,Math.min(1,delta*4,(2.4-delta)*3)):0
 const idle=now-last>2700||dock
 const x=dock?(-.38+.11*Math.sin(clock)):idle?-.29+.19*Math.sin(clock*.91):mx,y=idle?.08*Math.sin(clock*1.3):my
 const smooth=still?1:.18
 bot.position.y=.045*Math.sin(clock*1.85)-.05
 head.rotation.y+=((x*.55+.08)*(1-waving)-head.rotation.y)*smooth
 head.rotation.x+=(y*.33-head.rotation.x)*smooth
 head.rotation.z+=(-.105+.035*Math.sin(clock)-waving*.11-head.rotation.z)*smooth
 const blink=still?1:1-.95*Math.max(0,1-Math.abs(clock%4.3-3.85)/.115)
 for(const eye of eyes)eye.scale.y=blink
 smile.scale.y=1+.09*waving
 for(const {arm,elbow,palm,s} of hands){
 const w=s===1?waving:0,reach=s===-1&&point&&!still?1:0
 arm.rotation.z+=((s*(.53+.065*Math.sin(clock*1.6)+w*1.07+reach*1.04))-arm.rotation.z)*smooth
 arm.rotation.x=-.06-w*.21
 elbow.rotation.z=s*(.12+w*(1.11+.28*Math.sin(t*11)))
 elbow.rotation.x=-.31-.09*Math.sin(clock)+w*.19
 palm.rotation.z=.07*s+w*.31*Math.sin(t*11)
 }
 renderer.render(scene,cam)
 if(bot.visible)host.querySelector('img').hidden=true
}
host.append(renderer.domElement)
if(!reduced.matches)host.querySelector('img').hidden=true

new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;schedule()}).observe(host)
document.addEventListener('visibilitychange',schedule)
reduced.addEventListener('change',schedule)
schedule()
}
try{run()}catch(error){hint.hidden=true;host.onclick=()=>{if(dock)toggleMini()};console.warn('3D preview unavailable',error)}
