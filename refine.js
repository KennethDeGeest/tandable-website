const reviews=[
 ['3,200 → 3,350','You gained 0.1 kg against a goal of 0.5 kg. Tandable raised your daily target by 150 calories.'],
 ['3,225 → 3,225','You gained 0.5 kg, exactly on pace. Your daily target stayed the same.'],
 ['3,350 → 3,100','You gained 1 kg against a goal of 0.5 kg. Tandable lowered your daily target by 250 calories.']
]
chooser('.weekly .picks',i=>{
 const panel=document.querySelector('.weekly [aria-live]')
 panel.querySelector('.change').firstChild.nodeValue=reviews[i][0]+' '
 panel.querySelector('p').textContent=reviews[i][1]
 if(!reduced.matches)panel.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280})
})
const zoom=document.createElement('dialog')
zoom.className='screenZoom'
zoom.setAttribute('aria-label','App screenshot')
zoom.innerHTML='<button autofocus aria-label="Close screenshot">×</button><img alt="">'
document.body.append(zoom)
zoom.onclick=()=>zoom.close()
document.querySelectorAll('#site .phone').forEach(phone=>{
 const button=document.createElement('button')
 button.className='enlarge'
 button.setAttribute('aria-label','Enlarge '+phone.closest('section, #progress').querySelector('h2').innerText.replace(/\s+/g,' ')+' screenshot')
 button.setAttribute('aria-haspopup','dialog')
 button.innerHTML='<span aria-hidden="true">⤢</span>'
 phone.append(button)
 button.onclick=()=>{
  const current=phone.querySelector('img:not([aria-hidden=true])')
  const pic=zoom.querySelector('img')
  pic.src=current.src;pic.alt=current.alt
  zoom.showModal()
 }
})
document.querySelectorAll('a[href="#plans"]').forEach(a=>a.addEventListener('click',()=>{document.querySelector('#plans').open=true}))

// Show the amounts logged in the Today capture coming off the starting targets.
const dailyTotals=document.querySelector('.totals')
const dailyFigures=dailyTotals.querySelectorAll('strong')
const numberFormat=new Intl.NumberFormat('en-US')
function showRemaining(t){
 dailyFigures[0].textContent=numberFormat.format(Math.round(3232-1290*t))
 dailyFigures[1].textContent=Math.round(144-90*t)+' g'
}
const revealTotals=new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 const start=performance.now()
 function tick(now){
  const progress=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/820))
  showRemaining(1-(1-progress)**3)
  if(progress<1)requestAnimationFrame(tick)
 }
 tick(start)
},{threshold:.85})
if(!reduced.matches)revealTotals.observe(dailyTotals)
