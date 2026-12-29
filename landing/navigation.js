const nav=document.querySelector('header nav')
const links=[...nav.querySelectorAll('a')]
const sections=links.map(link=>document.querySelector(link.hash))
let hovered=null,focused=null,current=null
nav.classList.add('ready')
function paintNav(){
 const active=hovered||focused||current||links.at(-1)
 nav.style.setProperty('--left',active.offsetLeft+'px')
 nav.style.setProperty('--width',active.offsetWidth+'px')
 for(const link of links)link.classList.toggle('lit',link===active)
}
function trackSection(){
 const threshold=nav.parentElement.offsetHeight+24
 const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2
 const next=bottom?links.at(-1):links.findLast((link,i)=>sections[i].getBoundingClientRect().top<=threshold)
 if(next===current)return
 current=next
 for(const link of links){
  if(link===current)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
 paintNav()
}
for(const link of links){
 link.onpointerenter=e=>{if(e.pointerType==='mouse'){hovered=link;paintNav()}}
 link.onfocus=()=>{if(link.matches(':focus-visible')){focused=link;paintNav()}}
 link.onblur=()=>{focused=null;paintNav()}
}
nav.onpointerleave=()=>{hovered=null;paintNav()}
window.addEventListener('scroll',trackSection,{passive:true})
new ResizeObserver(()=>{trackSection();paintNav()}).observe(nav)
trackSection()
paintNav()
