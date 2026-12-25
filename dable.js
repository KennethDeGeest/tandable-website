// One actor, one gesture at a time. Never use on the static app icon.
function dableMotion(root, region=null) {
  const stage=root.querySelector('.dablemark'), dot=stage.querySelector('.orb')
  const ground=document.createElement('span')
  ground.className='ground'
  stage.prepend(ground)
  const toggle=root.querySelector('.dable-switch')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=false, visible=false, greeted=false, state='idle', current=[]
  const still=()=>paused||reduced.matches
  const stop=()=>{current.forEach(a=>a.cancel());current=[]}
  function move(name,frames,duration,repeat=false,hold=false){
    state=name
    if(region)queueFollow()
    const previous=getComputedStyle(dot).transform
    const prior=getComputedStyle(ground).transform
    stop()
    if(still()||!visible||document.hidden)return
    const opts={duration,iterations:repeat?Infinity:1,fill:'forwards'}
    const poses=frames.map(([x,y,w,h,angle=0],i)=>({
      transform:i===0&&!repeat?previous:'translate('+x+'%,'+y+'%) rotate('+angle+'deg) scale('+w+','+h+')',
      easing:'cubic-bezier(.36,0,.24,1)'}))
    const shadows=frames.map(([,y,w],i)=>({transform:i===0&&!repeat?prior:'scaleX('+(w+y*.012)+')',opacity:Math.min(1,.68+y*.016),easing:'ease-in-out'}))
    current=[dot.animate(poses,opts),ground.animate(shadows,opts)]
    if(!repeat&&!hold)current[0].onfinish=()=>{if(state===name)idle()}
  }
  const base=[0,0,1,1]
  function idle(){move('idle',[base,[0,-5,.987,1.025],base],4100,true)}
  // A small double take on arrival. Reserve the bigger hop for a direct tap.
  function notice(){
    move('notice',[base,[-1,1,1.025,.975],[-4,-9,1,1.055],[-4,-8,1,1.035],[-1,-1,1.018,.99],base],840)
  }
  function hello(){move('hello',[base,[0,6,1.11,.86],[0,-21,.94,1.08],[0,4,1.08,.91],[0,-4,.99,1.02],base],900)}
  function look(y=0){if(['idle','look','rest'].includes(state))move('look',[base,[-15,y*9-3,1.065,.97,-y*14]],260,false,true)}
  function rest(){if(state==='look')move('rest',[base,base],260)}
  function think(){move('think',[base,[0,6,1.11,.86],[-13,-6,.91,1.03,-12],[0,-19,.98,.98],[13,-6,.91,1.03,12],[0,3,1.06,.92]],1050)}
  function reply(){move('reply',[base,[0,-14,.93,1.09],[0,6,1.1,.88],[0,-3,.99,1.03],base],640)}
  function sync(){
    if(!visible||document.hidden||still()){stop();resetFollow();state='idle';return}
    idle()
  }
  // Individual translate layers the gaze over the existing breathing gesture.
  let cursor=null, proximity=0, x=0, y=0, vx=0, vy=0, frame=0, last=0
  function resetFollow(){
    cancelAnimationFrame(frame)
    frame=last=proximity=x=y=vx=vy=0
    cursor=null
    dot.style.translate=ground.style.translate=dot.style.scale=''
  }
  function queueFollow(){
    if(!frame && visible && !still() && !document.hidden)frame=requestAnimationFrame(follow)
  }
  function follow(now){
    frame=0
    if(still()||!visible||document.hidden){resetFollow();return}
    const dt=Math.min(.032,(now-last)/1000 || .016)
    last=now
    let tx=0,ty=0,close=0
    if(cursor && state==='idle'){
      const box=stage.getBoundingClientRect()
      const dx=cursor.x-box.left-box.width/2, dy=cursor.y-box.top-box.height/2
      const extra=cursor.question?1.18:1
      tx=Math.tanh(dx/(cursor.touch?80:350))*Math.min(cursor.touch?54:32,box.width*(cursor.touch ? .21 : .1))*extra
      ty=Math.tanh(dy/(cursor.touch?70:215))*13*extra
      close=Math.max(0,1-Math.hypot(dx,dy)/145)
    }
    // A lightly damped spring, with a gentler release at the edge.
    const k=cursor?205:140, drag=cursor?23:18
    vx+=((tx-x)*k-vx*drag)*dt
    vy+=((ty-y)*k-vy*drag)*dt
    x+=vx*dt; y+=vy*dt
    proximity+=(close-proximity)*(1-Math.exp(-dt*13))
    const settled=Math.abs(close-proximity)*10+Math.abs(tx-x)+Math.abs(ty-y)+.05*(Math.abs(vx)+Math.abs(vy))<.035
    if(settled){proximity=close;x=tx;y=ty;vx=vy=last=0}
    const stretch=Math.min(.055,Math.abs(vx)*.00022)
    dot.style.translate=x+'px '+y+'px'
    dot.style.scale=(1+.09*proximity+stretch)+' '+(1+.09*proximity-stretch*.6)
    ground.style.translate=(x*.83)+'px 0px'
    if(!settled)queueFollow()
  }
  if(region){
    let finger=null, releaseTimer
    const leave=()=>{
      clearTimeout(releaseTimer)
      finger=null
      cursor=null
      queueFollow()
    }
    const followTouch=e=>{
      cursor={x:e.clientX,y:e.clientY,touch:true}
      queueFollow()
    }
    // Only the space around the dot accepts horizontal play. Native scrolling wins.
    stage.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'||!visible||still())return
      if(!e.isPrimary){leave();return}
      if(state==='think'||state==='reply')return
      leave()
      if(state!=='idle')idle()
      const pos=dot.getBoundingClientRect()
      finger={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,
        hit:Math.hypot(e.clientX-pos.left-pos.width/2,e.clientY-pos.top-pos.height/2)<=pos.width*.6}
      stage.setPointerCapture(e.pointerId)
      followTouch(e)
    },{passive:true})
    stage.addEventListener('pointermove',e=>{
      if(e.pointerId!==finger?.id)return
      const dx=Math.abs(e.clientX-finger.x),dy=Math.abs(e.clientY-finger.y)
      if(!finger.drag && dy>8 && dy>dx){leave();return}
      if(dx>7)finger.drag=true
      followTouch(e)
    },{passive:true})
    stage.addEventListener('pointerup',e=>{
      if(e.pointerId!==finger?.id)return
      const {hit,drag}=finger
      finger=null
      if(hit&&!drag){leave();hello();return}
      releaseTimer=setTimeout(leave,drag?100:440)
    },{passive:true})
    stage.addEventListener('lostpointercapture',e=>{if(finger?.id===e.pointerId)leave()})
    toggle.addEventListener('click',leave)
    reduced.addEventListener('change',leave)
    region.addEventListener('pointerdown',e=>{if(!stage.contains(e.target))leave()},{passive:true})
    region.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!visible||still())return
      cursor={x:e.clientX,y:e.clientY,question:!!e.target.closest('.questions button')}
      if(state==='look')rest()
      queueFollow()
    },{passive:true})
    region.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')leave()})
    region.addEventListener('pointercancel',leave)
    window.addEventListener('blur',leave)
    window.addEventListener('scroll',()=>{if(cursor)leave()},{passive:true})
  }
  new IntersectionObserver(entries=>{
    const entry=entries[entries.length-1]
    if(visible!==entry.isIntersecting){
      visible=entry.isIntersecting
      sync()
    }
    // Wait until the whole dot is readable. Never interrupt a gesture or replay on resume.
    if(!greeted && entry.intersectionRatio>=.85){
      greeted=true
      if(!still() && !document.hidden && state==='idle' && !cursor)notice()
    }
  },{threshold:[0,.85]}).observe(stage)
  toggle.addEventListener('click',()=>{paused=!paused;toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Resume motion':'Pause motion';sync()})
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  return {still,hello,look,rest,think,reply,idle}
}
