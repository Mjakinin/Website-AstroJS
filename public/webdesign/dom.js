(()=>{
const art=document.querySelector('.art'),logo=art.querySelector('img'),screen=art.querySelector('canvas'),mode=document.querySelector('#mode'),river=document.querySelector('#river')
const ctx=screen.getContext('2d'),water=river?.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let width,height,scale,timer,visible=true,start,active=!reduce.matches,px=-1,py=-1
const stars=Array.from({length:300},()=>[Math.random(),Math.random(),Math.random()])
const points=[]
function resize(){
 scale=Math.min(devicePixelRatio,2)
 screen.width=screen.height=Math.min(1450,Math.round(screen.clientWidth*scale))
 if(river){
 width=river.clientWidth;height=river.clientHeight
 river.width=width*scale;river.height=height*scale
 water.setTransform(scale,0,0,scale,0,0)
 }
}
function drawRiver(t){
 const c=water,w=width,h=height
 c.clearRect(0,0,w,h)
 for(const [x,y,a] of stars){
 c.fillStyle='rgba(142,213,255,'+((.3+.23*Math.sin(t+a*20))*x)+')'
 c.fillRect(x*w,y*h,a*2,a*2)
 }
 const phone=w<780
 for(let j=0;j<37;j++){
 const z=j/36
 c.beginPath()
 for(let x=-3;x<=w+3;x+=5){
 const u=x/w
 const y=h*(.925+.08*z-(phone?.05:.07)*Math.cos(6*u+z*2+t*.22)-.042*Math.sin(10*u+z*2.7-t*.26)-.13*u**5)
 if(x<0)c.moveTo(x,y);else c.lineTo(x,y)
 }
 c.strokeStyle='rgba('+(50+40*z)+','+(133+73*z)+',255,'+(.085+.21*(1-z))+')'
 c.lineWidth=.85;c.stroke()
 }
}
function render(now){
 cancelAnimationFrame(timer)
 if(!visible||document.hidden)return
 const t=now*.001,motion=!reduce.matches
 if(water)drawRiver(t)
 if(active&&screen.width){
 const s=screen.width,phase=Math.min(1,(now-start)/1050)
 
 ctx.setTransform(s/600,0,0,s/600,0,0)
 ctx.clearRect(0,0,600,600)
 for(let j=0;j<points.length;j++){
 const [x,y,r,color]=points[j],fade=Math.max(0,1-phase*1.6+r*.58)**3
 let a=x+fade*(r-.5)*760,b=y+fade*Math.sin(x*5)*300
 if(px>=0&&motion){
 const dx=x-px,dy=y-py,force=Math.max(0,1-Math.hypot(dx,dy)/76)**2
 a+=dx*force*2;b+=dy*force*2
 }
 const light=.5+.5*Math.sin(t*1.7+x*.012+y*.022+r*5)
 ctx.fillStyle=color;ctx.globalAlpha=(.78+.22*light)*(1-fade)
 const d=1.75+r*.85+.3*light
 ctx.fillRect(a,b,d,d)
 }
 ctx.globalAlpha=1
 }
 if(motion&&(water||active))timer=requestAnimationFrame(ts=>{if(ts-now<31)timer=requestAnimationFrame(render);else render(ts)})
}
function refresh(){
 art.classList.toggle('ready',active)
 if(mode){mode.querySelector('span').textContent=active?'Original zeigen':'Partikel zeigen';mode.setAttribute('aria-pressed',String(!active))}
 start=performance.now()-(reduce.matches?1200:0)
 render(performance.now())
}
async function init(){
 await logo.decode()
 const tmp=document.createElement('canvas')
 tmp.width=tmp.height=600
 const c=tmp.getContext('2d',{willReadFrequently:true})
 c.drawImage(logo,0,0,600,600)
 const data=c.getImageData(0,0,600,600).data
 for(let y=0;y<600;y+=2.8)for(let x=0;x<600;x+=2.8){
 const i=4*(Math.floor(y)*600+Math.floor(x))
 if(data[i+3]<160||data[i]<170)continue
 const r=Math.random(),v=Math.min(1,Math.max(0,(y-90)/420+.26*(r-.5)))
 points.push([x,y,r,'rgb('+Math.round(237-167*v)+','+Math.round(255-77*v)+',255)'])
 }
 
 resize();refresh()
 if(mode)mode.onclick=()=>{active=!active;refresh()}
 art.addEventListener('pointermove',e=>{const box=art.getBoundingClientRect();px=(e.clientX-box.left)*600/box.width;py=(e.clientY-box.top)*600/box.height})
 art.addEventListener('pointerleave',()=>px=py=-1)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render(performance.now())}).observe(river||art)
 window.addEventListener('resize',()=>{resize();render(performance.now())})
 document.addEventListener('visibilitychange',()=>render(performance.now()))
}
init().catch(()=>{if(mode)mode.hidden=true})
})()

