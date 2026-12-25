const one = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const narrow = matchMedia('(max-width:740px)')
const story = one('.story'), stick=one('.stick'), runner=one('.runner'), food=one('.food')
const daily=one('.daily'), phone=one('.daily .phone'), copy=one('.daycopy')
const clamp = n => Math.max(0, Math.min(1,n))
const ease = n => (n=clamp(n),n*n*(3-2*n))
const effects = [runner,food,food.firstElementChild,phone,copy]
let frame
function paint(){
  renderFilm()
  frame=0
  if(reduced.matches){effects.forEach(el=>{el.style.transform='';el.style.opacity='';el.style.clipPath=''});return}
  const vh=innerHeight, box=story.getBoundingClientRect(), span=box.height-stick.offsetHeight
  const intro=clamp(scrollY/vh), mobile=narrow.matches
  runner.style.transform='translate3d(0,'+intro*13+'%,0) scale('+(1+.055*intro)+')'
  if(span>5){
    const t=clamp(-box.top/span), k=ease(t/.79)
    const inset=mobile?[3,5,48,5]:[5,63,5,3]
    food.style.clipPath='inset('+inset.map(n=>n*k+'%').join(' ')+' round '+32*k+'px)'
    food.firstElementChild.style.transform='translate3d('+(mobile?0:-22*k)+'%,'+(mobile?-21*k:0)+'%,0) scale('+(1.08-.08*k)+')'
    const a=ease((t-.05)/.64), b=ease((t-.32)/.5)
    phone.style.transform='translate3d(0,'+((1-a)*36)+'%,0) scale('+(.82+.18*a)+')'
    phone.style.opacity=a
    copy.style.opacity=b
    copy.style.transform='translate3d(0,'+((1-b)*50)+'px,0)'
  }else effects.slice(1,5).forEach(el=>{el.style.transform='';el.style.opacity='';el.style.clipPath=''})
}
function queue(){if(!frame) frame=requestAnimationFrame(paint)}
addEventListener('scroll',queue,{passive:true})
addEventListener('resize',queue)
reduced.addEventListener('change',queue)
copy.addEventListener('focusin',()=>{if(+copy.style.opacity<.9&&!reduced.matches)scrollTo({top:story.offsetTop+story.offsetHeight-stick.offsetHeight,behavior:'instant'})})

const el = Object.fromEntries(['portrait','reviewcopy','logpin','kitchen','detailshot','coast','ending','finale','demo'].map(c=>[c,one('.'+c)]))
const logging = one('#logging')
const faqRows = [...document.querySelectorAll('#faq details')]
let activeStep = -1
function travel(){return getComputedStyle(el.logpin).position==='sticky' ? Math.max(0,logging.offsetHeight-el.logpin.offsetHeight):0}
mealButtons.forEach((button,i)=>button.addEventListener('click',()=>{
  const length = travel()
  if(length>0){
    const target = scrollY+logging.getBoundingClientRect().top+length*[.05,.5,.95][i]
    window.scrollTo({top:target,behavior:'smooth'})
  }else showMeal(i)
}))
function renderFilm(){
  const moving=!reduced.matches, vh=innerHeight
  const portrait=el.portrait.getBoundingClientRect()
  const meal= logging.getBoundingClientRect(), distance=travel()
  const close=el.finale.getBoundingClientRect()
  const at=node=>ease((vh-node.getBoundingClientRect().top)/(vh*.34))
  const rows=faqRows.map(at)
  const drift=clamp((vh-portrait.top)/(vh+portrait.height))
  const pct=distance>0 ? clamp(-meal.top/distance) : .5
  const finish=clamp((vh-close.top)/vh)
  function move(node,transform,alpha=1){
    node.style.transform=moving?transform:''
    node.style.opacity=moving?alpha:''
  }
  function rise(node,q,amt){move(node,'translate3d(0,'+((1-q)*amt)+'px,0)',q)}
  move(el.portrait.firstElementChild,'scale('+(1.16-.16*drift)+')')
  rise(el.reviewcopy,ease(drift*2.7),74)
  move(el.kitchen.firstElementChild,'scale('+(1.14-.13*pct)+') translateY('+(-2+2*pct)+'%)')
  move(el.demo,'translateY('+((.5-pct)*26)+'px)')
  if(distance>0){
    const i=pct<.32?0:pct<.67?1:2
    if(i!==activeStep){activeStep=i;showMeal(i)}
  }else activeStep=-1
  faqRows.forEach((node,i)=>rise(node,rows[i],26))
  move(el.detailshot.querySelector("img"),'scale('+(1.12-.12*rows.at(-1))+')')
  move(el.coast.firstElementChild,'scale('+(1.19-.19*finish)+')')
  rise(el.ending,ease((finish-.15)/.63),88)
}
paint()

function fitWalkthrough(){
  logging.classList.remove('free')
  if(travel()>0 && one('.logpin .split').offsetHeight+12 > el.logpin.offsetHeight)logging.classList.add('free')
  queue()
}
fitWalkthrough()
addEventListener('resize',fitWalkthrough)
reduced.addEventListener('change',fitWalkthrough)