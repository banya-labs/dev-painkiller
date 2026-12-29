import * as T from 'three'
import {coveredBook} from '../jacket.mjs'
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const book=await coveredBook()
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,50)
const key=new T.DirectionalLight(0xffffff,1.5)
key.position.set(-4,4,6)
scene.add(book,key,new T.AmbientLight(0xffffff,2.05))
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 camera.position.z=Math.max(6.65,4.9/camera.aspect)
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
book.rotation.y=target
renderer.setAnimationLoop(t=>{
 if(!visible)return
 const still=reduced.matches||drag
 book.rotation.y+=(target-book.rotation.y)*(still?1:.13)
 book.rotation.z=-.075*Math.cos(book.rotation.y)
 book.rotation.x=.055
 if(!drag)book.position.y=reduced.matches?0:.04*Math.sin(t*.0016)
 renderer.render(scene,camera)
 poster.hidden=true
})
