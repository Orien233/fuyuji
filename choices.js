// Native selects stay in the DOM as the data model for legacy handlers.
const Choice72=(()=>{
 let open=null
 const trigger=new WeakMap()
 function sync(s){
  const b=trigger.get(s)
  if(!b)return
  if(b.hidden!==s.hidden)b.hidden=s.hidden
  if(b.disabled!==s.disabled)b.disabled=s.disabled
  const label=s.selectedOptions[0]?.textContent||'请选择';if(b.textContent!==label)b.textContent=label
  b.setAttribute('aria-label',(s.getAttribute('aria-label')||'选择')+' · '+b.textContent)
 }
 function choose(s){
  if(open||s.disabled)return
  const b=trigger.get(s),opts=Array.from(s.options)
  const d=document.createElement('dialog')
  d.className='choice72'
  d.setAttribute('aria-label',s.getAttribute('aria-label')||'请选择')
  d.innerHTML='<header><strong></strong><button aria-label="关闭">×</button></header><input type="search" placeholder="输入名称筛选" aria-label="筛选选项"><div class="choices72" role="listbox"></div>'
  d.querySelector('strong').textContent=s.getAttribute('aria-label')||({home7:'当地聚落',other7:'对照聚落',filter7:'筛选条目',scope71:'统计范围',rain71:'雨声偏好'})[s.id]||'请选择'
  const field=d.querySelector('input'),list=d.lastChild
  field.hidden=opts.length<=12
  const pushed=location.protocol!=='file:'
  let historyEntry=false
  if(pushed)try{history.pushState({fjPicker:true},'');historyEntry=true}catch{}
  function close(back=false){
   if(open!==close)return
   open=null
   if(historyEntry&&!back&&history.state?.fjPicker)history.back()
   d.close();d.remove()
   if(b.isConnected)b.focus({preventScroll:true})
  }
  open=close
  function render(){
   list.replaceChildren()
   let group='',selected
   for(const o of opts){
    const g=o.parentElement.label||''
    if(o.hidden||!(g+o.text).toLowerCase().includes(field.value.trim().toLowerCase()))continue
    if(group!==g){group=g;const h=document.createElement('h3');h.textContent=g;list.append(h)}
    const row=document.createElement('div'),x=document.createElement('button')
    row.className='option72';x.setAttribute('role','option');x.setAttribute('aria-selected',String(o.selected))
    x.disabled=o.disabled||!!o.parentElement.disabled
    x.textContent=o.text
    if(o.selected)selected=x
    const u=['home7','other7','destination72'].includes(s.id)&&v?.towns[+o.value]
    if(u){x.style.borderLeft='5px solid '+(u.flag||u.color);x.textContent+=' · '+u.nation+' · '+compact(u.pop)+' 人'}
    if(o.dataset.prop){const pic=thumbnail72(o.dataset.prop);x.prepend(pic)}
    x.onclick=()=>{
     close();s.selectedIndex=o.index;sync(s)
     for(const kind of ['input','change'])s.dispatchEvent(new Event(kind,{bubbles:true}))
     document.querySelectorAll('select').forEach(sync)
    }
    row.append(x)
    if(s.id==='cue66'){
     const test=document.createElement('button');test.textContent='试听'
     test.onclick=async()=>{if(!playing)await $('sound').onclick();if(playing)studio.sample(o.value)}
     row.append(test)
    }
    list.append(row)
   }
   if(!list.childElementCount)list.textContent='没有匹配项'
   if(!field.value)selected?.scrollIntoView({block:'nearest'})
  }
  field.oninput=render;d.querySelector('header button').onclick=()=>close()
  d.oncancel=e=>{e.preventDefault();close()}
  d.onclick=e=>{if(e.target===d){const a=d.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)close()}}
  d.onkeydown=e=>{
   const buttons=[...list.querySelectorAll('[role=option]:not(:disabled)')],i=buttons.indexOf(e.target)
   if(!buttons.length)return
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();buttons[(i<0?e.key==='ArrowDown'?0:buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length)].focus()}
   if(e.key==='Enter'&&e.target===field){e.preventDefault();buttons[0].click()}
  }
  document.body.append(d);d.showModal()
  if(innerWidth>760){
   const a=b.getBoundingClientRect()
   d.style.left=Math.max(8,Math.min(innerWidth-d.offsetWidth-10,a.left))+'px'
   d.style.top=Math.max(8,Math.min(innerHeight*.36,a.bottom+4))+'px'
  }
  render()
  if(field.hidden||innerWidth>760)(field.hidden?list.querySelector('[aria-selected=true]'):field)?.focus()
 }
 function install(){
  for(const s of document.querySelectorAll('#contents select')){
   if(trigger.has(s)){sync(s);continue}
   const b=document.createElement('button')
   b.className='pick72';b.type='button';b.setAttribute('aria-haspopup','listbox')
   b.onclick=()=>choose(s);s.after(b);s.classList.add('native72')
   trigger.set(s,b);sync(s)
  }
 }
 addEventListener('popstate',()=>open?.(true))
 addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();open()}},true)
 const obs=new MutationObserver(records=>{
  for(const r of records)if(r.target.tagName==='SELECT')sync(r.target)
  install()
 })
 obs.observe(document.getElementById('contents'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']})
 return {install,sync}
})()
