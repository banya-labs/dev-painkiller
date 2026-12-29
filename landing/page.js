const paths=document.querySelectorAll('.path')
const first=plan.textContent
paths.forEach((button,i)=>button.onclick=()=>{
 paths.forEach(p=>p.setAttribute('aria-pressed',p===button))
 plan.textContent=i?'Still building your portfolio? Use the 30-day challenge to collect demos, document your decisions and practise explaining your work while you start applying.':first
})
reveal.onclick=()=>{
 result.hidden=!result.hidden
 reveal.setAttribute('aria-expanded',!result.hidden)
 reveal.textContent=result.hidden?'Reveal the CV bullet ↓':'Hide the CV bullet ↑'
}
flip.onclick=()=>{
 const back=poster.style.backgroundPosition!=='left center'
 poster.style.backgroundPosition=back?'left center':'right center'
 flip.textContent=back?'↻   View front':'↻   View back'
}
