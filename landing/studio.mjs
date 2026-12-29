import * as T from 'three'
import {coveredBook} from '../jacket.mjs'
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const book=await coveredBook()
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,50)
const key=new T.DirectionalLight(0xffffff,1.5)
key.position.set(-4,4,6)
scene.add(book,key,new T.AmbientLight(0xffffff,2.05))
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'
RectAreaLightUniformsLib.init()
for(const [name,index] of [['front',4],['back',5],['rounded spine',0]]){
 const part=book.getObjectByName(name)
 const ink=part.material[index]
 part.material[index]=new T.MeshPhysicalMaterial({
  map:ink.map,roughness:.47,clearcoat:.48,clearcoatRoughness:.15
 })
 // Deepen shadow tones after lighting, retaining the bright softbox reflection.
 part.material[index].onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float brightness = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
   outgoingLight *= mix(0.16, 1.0, smoothstep(0.018, 0.14, brightness));
   #include <opaque_fragment>
  `)
 }
 ink.dispose()
}
const softbox=new T.RectAreaLight(0xffffff,3.5,1.1,5)
softbox.position.set(4,1,3.2)
softbox.lookAt(0,0,0)
softbox.rotateZ(-.48)
scene.add(softbox)
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 camera.position.z=Math.max(6.45,4.95/camera.aspect)
 camera.updateProjectionMatrix()
}).observe(canvas)
let target=.39,start,drag=false,visible=true
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const back=()=>Math.cos(target)<0
function label(){flip.textContent=back()?'↻   View front':'↻   View back'}
flip.onclick=()=>{
 target+=Math.atan2(Math.sin((back()?.39:Math.PI-.12)-target),Math.cos((back()?.39:Math.PI-.12)-target))
 label()
}
canvas.onpointerdown=e=>{start=target-e.clientX*.012;drag=true;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){target=start+e.clientX*.012;label()}}
canvas.onlostpointercapture=()=>drag=false
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();target+=e.key==='ArrowLeft'?-.3:.3;label()}}
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas)
let mx=0,my=0,x=0,y=0,epoch
const hero=document.querySelector('.hero')
hero.onpointermove=e=>{
 if(e.pointerType!=='mouse')return
 mx=e.clientX/innerWidth-.5
 my=(e.clientY-hero.getBoundingClientRect().top)/hero.clientHeight-.5
}
hero.onpointerleave=()=>{mx=my=0}
book.rotation.y=target
renderer.setAnimationLoop(t=>{
 if(!visible)return
 const still=reduced.matches||drag
 book.rotation.y+=(target-book.rotation.y)*(still?1:.13)
 book.rotation.z=-.075*Math.cos(book.rotation.y)
  epoch??=t
 const intro=still?0:Math.pow(Math.max(0,1-(t-epoch)/1200),4)
 x+=((still?0:mx)-x)*.08
 y+=((still?0:my)-y)*.08
 book.rotation.x=.055+y*.35
 book.rotation.z+=x*.1+intro*.24
 book.position.x=x*.14
 scene.rotation.y=x*.48+intro*1.8
 if(!drag)book.position.y=reduced.matches?0:.04*Math.sin(t*.0016)
 renderer.render(scene,camera)
 poster.hidden=true
})



// Decorative binary field behind the hero
const field=document.createElement('canvas')
field.className='binary'
field.setAttribute('aria-hidden','true')
hero.prepend(field)
const ctx=field.getContext('2d')
let bits=[],timer
function paint(){
 const time=performance.now()/1000
 ctx.clearRect(0,0,field.width,field.height)
 for(const bit of bits){
  const phase=(time/bit.period+bit.offset)%1
  if(!reduced.matches && phase<bit.previous)bit.value=1-bit.value
  bit.previous=phase
  ctx.globalAlpha=bit.opacity*(reduced.matches?1:Math.min(1,Math.sin(Math.PI*phase)*5))
  ctx.fillText(bit.value,bit.x,bit.y)
 }
}
new ResizeObserver(()=>{
 const w=hero.clientWidth,h=hero.clientHeight,d=Math.min(devicePixelRatio,2)
 field.width=w*d
 field.height=h*d
 ctx.scale(d,d)
 ctx.font='12px monospace'
 bits=[]
 for(let y=18;y<h;y+=26)for(let x=10;x<w;x+=26){
  bits.push({x,y,value:Math.round(Math.random()),offset:Math.random(),period:2+Math.random()*4,opacity:.042+Math.random()*.055})
 }
 paint()
}).observe(hero)
function animateBits(){
 clearInterval(timer)
 if(!reduced.matches && !document.hidden && inView)timer=setInterval(paint,100)
 paint()
}
let inView=false
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;animateBits()}).observe(hero)
reduced.addEventListener('change',animateBits)
document.addEventListener('visibilitychange',animateBits)
