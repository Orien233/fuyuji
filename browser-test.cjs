const fs=require('fs'),http=require('http'),{chromium}=require('playwright')
const server=http.createServer((req,res)=>{
 const name=req.url.slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(name)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':name.endsWith('manifest')?'application/manifest+json':'text/html;charset=utf-8')
 res.end(fs.readFileSync(name))
})
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(60000);let errors=[];page.on('pageerror',e=>errors.push(e.message))
 page.on('pageerror',e=>console.log('error',e.message,e.stack?.slice(0,200)))
 page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,300))})
 await page.goto(process.argv[2]||'http://localhost:'+server.address().port+'/')
 await page.waitForFunction(()=>typeof v!=='undefined'&&v?.towns?.length,null,{timeout:18000})
 await page.screenshot({path:'.check-early.png'})
 console.log(await page.evaluate(async()=>{await $('sound').onclick();mixer(); return [document.title,v.towns.length,playing,studio.channels.length,document.querySelectorAll('[data-bus]').length]}))
 await page.screenshot({path:'.check-desktop.png'})
 await page.evaluate(()=>{
  if(studio.channels.length!==16||studio.sends.length!==16||document.querySelectorAll('[data-bus]').length!==16)throw Error('mixer size')
  for(const n of [16,24,38]){
   const a=migrateVolumes(Array(n).fill(0))
   if(a.length!==16||a.some(Boolean))throw Error('muted legacy mix')
  }
  const p={...v.people[0],walk:true,k:'explore',pose:'',age:35},g=canvas(64,64)
  g.translate(30,38);actorCache.clear()
  actor(g,p,0)
  const size=()=>actorCache.size
  const before=size()
  p.look={hat:'medic'}
  actor(g,p,0);const hatCount=size()
  p.look.haircut=(p.style+1)%4;actor(g,p,0)
  if(hatCount>before+1||size()!==hatCount+1)throw Error('linked appearance caches')
  const after=size();p.face=-1;p.walk=false;actor(g,p,0)
  if(size()!==after)throw Error('pose in clothing cache')
 })
 await page.click('#listen66 summary')
 await page.click('#cue66 + .pick72')
 await page.fill('.choice72 input','铁矿井')
 await page.click('.choice72 [role=option]')
 await page.click('#play66')
 await page.waitForFunction(()=>$('heard').textContent.includes('铁矿井'))
 if(!process.argv[2]){
  const result=await page.evaluate(async()=>{
   const cues=Object.values(soundCues),hz=12000,slot=hz*3
   const peaks=[]
   for(let offset=0;offset<cues.length;offset+=10){
   const batch=cues.slice(offset,offset+10)
   const ctx=new OfflineAudioContext(1,slot*batch.length,hz),rig=audioWorld(ctx)
   rig.master.gain.value=.94
   for(const [i,q] of batch.entries())rig.renderCue(q,i*3+.05,0,1)
   const samples=(await ctx.startRendering()).getChannelData(0)
   peaks.push(...batch.map((q,i)=>{
    let peak=0
    for(let k=i*slot;k<(i+1)*slot;k++)peak=max(peak,abs(samples[k]))
    if(!(peak>.0001&&peak<.95))throw Error(q.source+' peak '+peak)
    return peak
   }))
   }
   return [peaks.length,min(...peaks),max(...peaks)]
  })
  console.log('offline voices and peak range',result)
  for(const key of ['daily','sleep','drizzle','storm','after']){
   const pcm=await page.evaluate(async k=>{
    const original=sleepMode
    sleepMode=k==='sleep'
    try{
     const ctx=new OfflineAudioContext(1,24000*12,24000),rig=audioWorld(ctx)
     rig.master.gain.value=master71()
     if(['daily','sleep'].includes(k)){
      const keys=k==='sleep'?['铁矿井','纺织坊','翻页']:['铁矿井','伐木营','水车坊','纺织坊','翻页']
      keys.forEach((q,i)=>{if(!rig.renderCue(soundCues[q],.4+i*(k==='sleep'?4.7:2.3),0,.91))throw Error(q+' silent')})
     }else rig.rainSample71(({drizzle:3,storm:5,after:6})[k],.05,11.7)
     const samples=(await ctx.startRendering()).getChannelData(0)
     let pk=0
     for(const x of samples)pk=max(pk,abs(x))
     if(pk<.0001||pk>.6)throw Error(k+' peak '+pk)
     return Array.from(samples,x=>round(clamp(x*(k==='sleep'||k==='daily'?4:14),-1,1)*32767))
    }finally{sleepMode=original}
   },key)
   if(process.env.AUDIO71==='1'){
   const wav=Buffer.alloc(44+pcm.length*2)
   wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
   wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
   wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt16LE(2,32)
   wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length*2,40)
   pcm.forEach((v,i)=>wav.writeInt16LE(v,44+i*2))
   fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('.check-'+key+'.wav',wav)

   }
  }
  await page.evaluate(()=>{
   const clock=rainClock71()
   if(clock(0,true,0,2,false)||clock(1,false,0,2,false)||clock(6,false,0,2,false))throw Error('short rain')
   clock(10,true,0,2,false)
   if(clock(13,true,0,2,false)!==1||clock(26,true,0,2,false)!==3||clock(32,false,0,2,false)!==6||clock(50,true,0,2,false)!==0||clock(113,true,0,2,false)!==0||clock(125,true,0,2,false)!==1)throw Error('rain timing')
   if(clock(126,true,0,0,false)!==0||clock(127,true,4,0,true)!==3)throw Error('rain preference')
  })
  if(process.env.ISLE_DEMO==='1'){
   const pcm=await page.evaluate(async()=>{
    const keys=['铁矿井','煤井','伐木营','锯木坊','水车坊','陶坊','纺织坊','竹林','雨落林间']
    const ctx=new OfflineAudioContext(1,keys.length*24000*2,24000),rig=audioWorld(ctx)
    rig.master.gain.value=.94
    keys.forEach((key,i)=>rig.renderCue(soundCues[key],2*i+.1,0,1))
    const samples=(await ctx.startRendering()).getChannelData(0)
    return Array.from(samples,x=>round(clamp(x*3,-1,1)*32767))
   })
   const wav=Buffer.alloc(44+pcm.length*2)
   wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
   wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
   wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt16LE(2,32)
   wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length*2,40)
   pcm.forEach((v,i)=>wav.writeInt16LE(v,44+i*2))
   fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/slow-work.wav',wav)
  }
 }
 await page.click('#listen66 summary')
 await page.click('[data-band="2"]')
 await page.click('[data-mute="12"]')
 await page.click('[data-mute="12"]')
 await page.check('#lullaby')
 await page.waitForTimeout(400)
 await page.click('[data-listen="12"]')
 await page.screenshot({path:'.check-sleep71.png'})
 await page.uncheck('#lullaby')
 await page.click('[data-band="0"]')
 await page.setViewportSize({width:390,height:844})
 await page.click('#rain71 + .pick72')
 await page.getByRole('option',{name:'偶尔'}).click()
 await page.click('#listen66 summary')
 await page.click('#cue66 + .pick72')
 await page.screenshot({path:'.check-choices72.png'})
 await page.keyboard.press('Escape')
 await page.click('#listen66 summary')
 await page.click('[data-stage="3"]')
 if(!await page.evaluate(()=>$('mixer71').scrollWidth<=$('dialog').clientWidth))throw Error('mixer overflow')
 await page.setViewportSize({width:1280,height:800})
 await page.click('[data-room="1"]')
 await page.evaluate(()=>document.querySelector('#napMin').closest('details').open=true)
 await page.click('#keepMix')
 await page.click('[data-min="15"]')
 console.log('timer',await page.evaluate(()=>[roomId,stopTime>Date.now(),playing]))
 await page.click('[data-min="0"]')
 await page.click('[data-preset="潮眠"]')
 await page.check('#lullaby')
 await page.waitForTimeout(600)
 console.log(await page.evaluate(()=>[sleepMode,volumes[10],studio.a.state]))
 await page.evaluate(()=>{v.grief=tick;run=false})
 await page.waitForTimeout(1500)
 console.log('score',await page.locator('#heard').textContent())
 await page.uncheck('#lullaby')
 await page.click('[data-preset="原野"]')
 await page.click('#loadMix')
 await page.evaluate(()=>{if(roomId!==1||volumes.length!==16||volumes[5]!==.43)throw Error('mix restore')})
 await page.click('#dimView')
 await page.click('#veil')
 await page.evaluate(()=>{stopWorld=true;run=true;nap(.02)})
 await page.waitForTimeout(1700)
 console.log('faded',await page.evaluate(()=>[playing,run,stopTime]))
 await page.evaluate(()=>{dismiss();run=false;msg('advance',{n:42-tick,layer:0})})
 await page.waitForFunction(()=>tick===42&&v.people.some(p=>p.pose==='guard'))
 await page.waitForTimeout(1400)
 await page.screenshot({path:'.check-night.png'})
 await page.evaluate(()=>msg('advance',{n:48*96+32-tick,layer:0}))
 await page.waitForFunction(()=>tick>=48*96)
 await page.evaluate(()=>{
  const staff=v.people.filter(p=>p.pose==='shift')
  if(!staff.length)return
  const p=staff.find(p=>p.town===0)||staff[0]
  cx=p.x;cy=p.y;scale=3.6;render(anim)
 })
 await page.waitForTimeout(1300)
 await page.screenshot({path:'.check-work.png'})
 await page.evaluate(()=>read('town',0))
 await page.waitForTimeout(1500)
 console.log('town',await page.locator('#contents').innerText().then(s=>s.slice(0,140)))
 await page.screenshot({path:'.smoke.png'})
 await page.evaluate(()=>read('annals',0))
 await page.click('[data-tag="纪事"]')
 console.log('chronicle',await page.locator('#chronRows').innerText().then(s=>s.slice(0,90)))
 await page.evaluate(()=>read('country',v.towns[0].country))
 await page.waitForFunction(()=>$('contents').innerText.includes('疆域与协定'))
 await page.evaluate(()=>{
  dismiss()
  const i=cell(v.towns[0])+14
  const mid=pos(i)
  window.oldBins73=peopleBins;peopleBins=new Map()
  window.oldArmy73=v.towns.slice(0,2).map(t=>t.army)
  for(let side=0;side<2;side++){
   v.towns[side].army=3
   const dir=side?-1:1
   for(let j=0;j<3;j++){
    const p={...v.people[side*3+j],town:side,age:40,army:true,pose:'army',walk:false,k:'army',engaged:true,tier:side?1:2,inside:-1,face:dir,x:mid.x-dir*(side?21:13)/8,y:mid.y+(j-1)*27/8}
    addIndex(peopleBins,p.x,p.y,p)
   }
  }
  enqueueTrips([{a:0,b:1,kind:'渡海拓殖',crew:[0],count:8,road:[i-6,i-5],sea:true}],true)
  v.routes.push({war:1,tiers:[2,1],impact7:0,started:days(tick)-2,a:0,b:1,phase:'交战',road:[i-1,i,i+1]})
  cx=mid.x;cy=mid.y;scale=3;render(3)
  const troops=hits.filter(o=>o.p.army)
  if(troops.length!==6||troops.some(o=>hit({x:o.x,y:o.y-30})?.id!==o.p.id))throw Error('Soldier hit positions')
  if(!frontAt(frontHits.at(-1))||dispatchBox.hidden)throw Error('missing overlay')
 })
 await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=200;c.height=200
  const ctx=c.getContext('2d');ctx.translate(100,110)
  const old=sleepMode,prevScale=scale;scale=3
  for(let level=1;level<=3;level++){
   const draw=t=>{ctx.clearRect(-100,-110,200,200);impact7(ctx,{a:0,impact7:level},t);return c.toDataURL()}
   sleepMode=false
   if(draw(2.4)===draw(3.4))throw Error('missing impact '+level)
   sleepMode=true
   if(draw(2.4)!==draw(3.4))throw Error('moving in sleep mode')
  }
  sleepMode=old;scale=prevScale
  const route={a:0,origin:0,mode:'公路',vehicle:'汽车',road:[0,1,2,3,4]}
  const drive=t=>{ctx.clearRect(-100,-110,200,200);vehicle(ctx,route,t,0);return c.toDataURL()}
  const oldCars=v.towns[0].cars
  v.towns[0].cars=0
  ctx.clearRect(-100,-110,200,200)
  const blank=c.toDataURL()
  if(drive(0)!==blank)throw Error('Car without inventory')
  v.towns[0].cars=1
  if(drive(0)===blank||drive(0)===drive(1))throw Error('Car missing or stationary')
  route.mode='小径'
  if(drive(0)!==blank)throw Error('Car on a trail')
  v.towns[0].cars=oldCars
 })
 await page.screenshot({path:'.check-battle.png'})
 const hit=await page.evaluate(()=>frontHits.at(-1))
 await page.mouse.click(hit.x,hit.y)
 await page.waitForFunction(()=>!!modal)
 await page.evaluate(()=>{
  v.routes.pop();voyages=[]
  peopleBins=window.oldBins73;window.oldArmy73.forEach((n,i)=>v.towns[i].army=n)
  homeView();render(anim)
 })
 await page.evaluate(()=>{dismiss();read('atlas',0)})
 await page.click('[data-tab="1"]')
 if(await page.locator('#list7>.node71').count()!==14)throw Error('discipline count')
 await page.click('#list7 .line71')
 await page.click('#list7 .sub71 .line71')
 await page.click('#list7 .sub71 .sub71 .line71')
 await page.locator('#list7 .item').first().waitFor()
 await page.screenshot({path:'.check-directory.png'})
 await page.fill('#query7','动力飞机')
 await page.locator('#list7 .item').last().click()
 await page.locator('#focus7 .strip [data-edge]').first().click()
 await page.click('#home7 + .pick72')
 await page.locator('.choice72 [role=option]').nth(1).click()
 if(!await page.evaluate(()=>$('home7').selectedIndex===1&&!$('other7')&&$('scope71').options.length===2))throw Error('Local knowledge selector')
 await page.locator('#focus7 [data-edge="-1"]').click()
 if(!await page.evaluate(()=>$('map71').querySelector('svg').clientWidth>500&&$('map71').querySelectorAll('path').length>0))throw Error('diagram edges')
 await page.screenshot({path:'.check-graph.png'})
 await page.click('#locate71')
 await page.waitForSelector('.item.current71')
 await page.setViewportSize({width:390,height:844})
 await page.click('[data-tab="2"]')
 await page.click('[data-tab="3"]')
 await page.click('#list7 .line71')
 await page.screenshot({path:'.check-mobile71.png'})
 await page.setViewportSize({width:1280,height:800})
 await page.evaluate(()=>dismiss())
 if(process.env.ISLE_DEMO==='1'){
  await page.evaluate(()=>{dismiss();run=false;msg('advance',{n:48*640+32-tick,layer:0})})
  await page.waitForFunction(()=>tick===48*640+32,null,{timeout:90000})
  console.log('day 640',await page.evaluate(()=>{
   const staff=v.people.filter(p=>p.pose==='shift')
   const p=staff.find(p=>p.sound==='铁矿井')||staff.find(p=>soundCues[p.sound].bus===31)||staff[0]
   cx=p.x;cy=p.y;scale=4;render(anim)
   return [staff.length,p.sound]
  }))
  await page.waitForTimeout(1400)
  await page.screenshot({path:'.check-late.png'})
 }
 console.log(await page.evaluate(async()=>{dismiss();v.grief=tick;studio.update();await navigator.serviceWorker.ready;return await caches.keys()}))
 await page.waitForFunction(()=>navigator.serviceWorker.controller);const seedBefore=await page.evaluate(()=>{run=false;save('auto');return seed})
 await page.waitForFunction(()=>!writing&&activeSlot()===slot)
 await page.context().setOffline(true)
 await page.reload()
 await page.waitForFunction(()=>v?.towns?.length,null,{timeout:15000})
 if(seedBefore!==await page.evaluate(()=>seed))throw Error("lost autosave")
 console.log('offline, save restored',await page.title());if(errors.length)throw Error(errors.join(','))
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
