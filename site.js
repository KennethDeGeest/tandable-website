const photos = [
  ['Log','Choose photo, voice or text in Log'],
  ['Photo','Review a photo of chicken, rice and vegetables'],
  ['PhotoResult','Review the estimated calories and macros before logging']
]
function chooser(selector, update) {
  const buttons = document.querySelectorAll(selector+' button')
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button))
    update(i)
  }))
}
function walkthrough(id, frames) {
  const section = document.getElementById(id)
  const phone = section.querySelector('.phone')
  const images = frames.map(([name,alt],i)=>{
    const img = i ? document.createElement('img') : phone.querySelector('img')
    img.loading='lazy'
    img.alt=alt
    img.src='screens/'+name+'.webp'
    img.setAttribute('aria-hidden',String(i!==0))
    if(i) phone.append(img)
    return img
  })
  chooser('#'+id+' .picks', i=>{
    images.forEach((img,j)=>img.setAttribute('aria-hidden',String(i!==j)))
    if(id==='progress'){
      section.querySelector('.outcome strong').textContent=frames[i][2]
      section.querySelector('.outcome span').textContent=frames[i][3]
    }else section.querySelector('.demoNote').textContent=frames[i][2]
  })
}
walkthrough('progress', [
  ['Standard','Bulking progress over six weeks','+3.1 kg','72.0 to 75.1 kg · On pace for a 0.5 kg weekly gain'],
  ['Cutting','Cutting progress over six weeks','−2.4 kg','75.0 to 72.6 kg · Down 0.5 kg in the final week'],
  ['Maintenance','Maintenance progress with small weekly fluctuations','0.0 kg','Back at 72.0 kg after small weekly changes']
])
walkthrough('dinner', [
  ['DableWelcomeNew','Dable’s welcome screen with a message field and microphone','“Can you create a high-protein dinner for me with around 700 calories?”'],
  ['DableRecipeNew','Lemon chicken rice bowl adjusted to one and a half servings','One serving is about 698 calories. At 1½ servings, that’s 1,047 calories.'],
  ['DableAddedNew','Dable confirms the meal was added and offers Edit and Undo','Log 1½ servings. The green confirmation lets you edit the meal or undo it.'],
  ['DableEdit','Edit the logged portion with the minus button','Ate one serving instead? Tap minus once to go from 1½ to 1 serving, then save.'],
  ['DableTodayNew','Today shows 698 calories logged and 2,527 left','After the edit, Today shows 698 calories logged and 2,527 left.']
])
const mealButtons = [...document.querySelectorAll('.steps button')]
const mealScreen = document.querySelector('.demo img')
const mealImages = photos.map(([key,alt],i)=>{
  const img = i ? new Image() : mealScreen
  img.loading='lazy'; img.src='screens/'+key+'.webp'
  img.alt=alt
  if(i) mealScreen.parentNode.append(img)
  return img
})
function showMeal(i) {
  mealImages.forEach((img,j)=>{
    img.setAttribute('aria-hidden',i!==j)
    mealButtons[j].setAttribute('aria-pressed',j===i)
  })
}
showMeal(0)
// Keep every existing portfolio URL available without loading the old site on landing.
const archiveIds = new Set(["tandable-support","tandable-health","tandable-terms","tandable-privacy","website-privacy", "walkbop", "walkbop-support", "walkbop-terms", "walkbop-privacy", "fovri", "fovri-support", "fovri-terms", "fovri-privacy", "bulkbro", "bulkbro-support", "bulkbro-terms", "bulkbro-health", "bulkbro-privacy", "tiphaven", "tiphaven-support", "tiphaven-terms", "tiphaven-privacy", "oqvi", "oqvi-support", "oqvi-terms", "oqvi-privacy", "migraloom", "migraloom-support", "migraloom-terms", "migraloom-privacy", "bumpecho", "bumpecho-support", "bumpecho-terms", "bumpecho-privacy", "calmber", "calmber-support", "calmber-terms", "calmber-privacy", "cadie-privacy", "cadie-terms", "cadie-support"])
const archiveLoads = new Map()
function loadLegacy(id) {
  if (!document.querySelector('link[href="legacy.css"]')) {
    const css = document.createElement('link')
    css.rel='stylesheet'
    css.href='legacy.css'
    document.head.append(css)
  }
  if (!archiveLoads.has(id)) archiveLoads.set(id,new Promise((resolve,reject)=>{
    const script = document.createElement('script')
    script.src='legal/'+id+'.js'
    script.onload=resolve
    script.onerror=()=>{archiveLoads.delete(id);reject()}
    document.head.append(script)
  }))
  return archiveLoads.get(id)
}
const reader = document.getElementById('reader')
const paper = reader.querySelector('.paper')
const picker = reader.querySelector('select')
const documentsByHash = new Map()
for (const link of document.querySelectorAll('#contact nav a')) {
  const name = link.pathname.split('/').pop().split('.')[0]
  const hash = name === 'website' ? 'website-privacy' : 'tandable-' + name
  documentsByHash.set(hash, link.pathname)
  picker.add(new Option(link.textContent, hash))
}
picker.onchange = () => { location.hash = picker.value }
let pendingDocument
async function showDocument(id, section) {
  const path = documentsByHash.get(id)
  pendingDocument?.abort()
  const controller = pendingDocument = new AbortController()
  picker.value = id
  if (!reader.open) reader.showModal()
  paper.textContent = 'Loading…'
  try {
    const response = await fetch(path, {signal:controller.signal})
    if (!response.ok) throw Error()
    const content = new DOMParser().parseFromString(await response.text(), 'text/html').querySelector('main')
    if (!content) throw Error()
    if (controller.signal.aborted) return
    paper.replaceChildren(...content.childNodes)
    paper.scrollTop = 0
    if (section) paper.querySelector('#'+CSS.escape(section))?.scrollIntoView()
  } catch {
    if (controller.signal.aborted) return
    const link = document.createElement('a')
    link.href = path
    link.textContent = 'Open the full page'
    link.dataset.direct = ''
    paper.replaceChildren('Unable to load this document. ', link)
  }
}
reader.addEventListener('close', () => {
  pendingDocument?.abort()
  if (documentsByHash.has(location.hash.slice(1).split('/')[0])) {
    history.replaceState(null,'',location.pathname+location.search)
  }
})
document.addEventListener('click', event => {
  const link = event.target.closest('#contact nav a, #reader .paper a')
  if (!link || link.hasAttribute('data-direct') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const path = link.getAttribute('href').startsWith('#') ? documentsByHash.get(picker.value) : link.pathname
  for (const [id, url] of documentsByHash) {
    if (link.origin !== location.origin || url !== path) continue
    event.preventDefault()
    const section = link.hash.slice(1)
    if (picker.value === id && reader.open && section) {
      paper.querySelector('#'+CSS.escape(section))?.scrollIntoView()
    } else location.hash = id + (section ? '/'+section : '')
    break
  }
})

async function route() {
  if(location.hash==='#tan'){
    history.replaceState(null,'','#dable')
    document.getElementById('dable').scrollIntoView()
  }
  const id = location.hash.slice(1)
  if(id==='plans') document.getElementById('plans').open=true
  const current = document.querySelector('dialog[open]')
  const [documentId, section] = id.split('/')
  const legacyStyles = document.querySelector('link[href="legacy.css"]')
  if (legacyStyles) legacyStyles.disabled = !archiveIds.has(id) || documentsByHash.has(documentId)
  if (documentsByHash.has(documentId)) {
    if (current && current !== reader) current.close()
    return showDocument(documentId, section)
  }
  if (current && current.id !== id) current.close()
  if (!id || document.getElementById('site').contains(document.getElementById(id))) return
  if(id==='bulkbro'){window.scrollTo({top:0,behavior:'instant'});return}
  if(!archiveIds.has(id)) return
  try { await loadLegacy(id) } catch {
    alert('This page could not load. Please email hello@tandable.com for help.')
    return
  }
  if(location.hash !== '#'+id) return
  const dialog = document.getElementById(id)
  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    dialog.showModal()
    dialog.scrollTop=0
  }
}
document.addEventListener('click', event => {
  const dialog = event.target.closest('dialog')
  if (!dialog) return
  if (event.target.closest('[data-close]') || event.target === dialog) dialog.close()
  const link=event.target.closest('[data-view]')
  if(link) {
    event.preventDefault()
    location.hash=link.dataset.view==='index.html'?'top':link.dataset.view
  }
})
document.addEventListener('close', event => {
  if (location.hash === '#'+event.target.id) history.replaceState(null,'',location.pathname+location.search)
},true)
window.addEventListener('hashchange',route)
route()
const menu = document.querySelector('.menu')
const nav = document.getElementById('mainnav')
function toggleMenu(show) {
  nav.classList.toggle('open',show)
  menu.setAttribute('aria-expanded', show)
}
document.addEventListener('click',e=>toggleMenu(menu.contains(e.target) && !nav.classList.contains('open')))
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}})

const examples = [
  ['Bulking', document.querySelector('.reply span').textContent],
  ['Cutting', 'Try Greek yogurt with berries and oats. Prefer something savoury?'],
  ['Maintaining', 'Log your best estimate and look at the whole week. Have a menu in mind?']
]
const conversation=document.querySelector('.conversation')
const prompts=[...document.querySelectorAll('.questions button')]
const coach = dableMotion(conversation,document.getElementById("dable"))
prompts.forEach((button,i)=>{
  const lean=()=>coach.look((i/(prompts.length-1))*2-1)
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))lean()})
  button.addEventListener('blur',coach.rest)
})
let response
chooser('.questions',i=>{
  clearTimeout(response)
  const [goal,answer]=examples[i]
  const exchange=conversation.querySelector('.exchange')
  const instant=coach.still()
  coach.think()
  conversation.classList.add('thinking')
  exchange.setAttribute('aria-busy','true')
  conversation.querySelector('small').textContent='Example conversation · '+goal
  conversation.querySelector('.ask').textContent=prompts[i].dataset.question
  conversation.querySelector('.reply span').textContent='…'

  response=setTimeout(()=>{
    conversation.querySelector('.reply span').textContent=answer
    conversation.classList.remove('thinking')
    exchange.setAttribute('aria-busy','false')
    coach.reply()
  },instant?0:1050)
})
document.addEventListener('focusin',event=>{
  if(!nav.contains(event.target)&&event.target!==menu)toggleMenu(false)
})


// Carry the visitor’s goal forward without moving their scroll position.
document.querySelectorAll('#progress .picks button').forEach((button,i)=>{
  button.addEventListener('click',()=>{
    clearTimeout(response)
    prompts.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)))
    conversation.classList.remove('thinking')
    conversation.querySelector('.exchange').setAttribute('aria-busy','false')
    conversation.querySelector('small').textContent='Example conversation · '+examples[i][0]
    conversation.querySelector('.ask').textContent=prompts[i].dataset.question
    conversation.querySelector('.reply span').textContent=examples[i][1]
  })
})
