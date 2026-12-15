// Soundscapes only override the listener's environment. The simulation keeps its own weather.
const rooms=['跟随地图','雨夜木屋','深海孤岛','夏夜虫鸣','溪谷晨雾','雪山壁炉','古城夜雨','远港灯火','星际漂流']
let roomId=0,stopTime=0,stopJob=0,stopWorld=false
function applyRoom(id){
 roomId=id
 const base=presets[['原野','雨屋','潮眠','夜林','夜林','夜林','雨屋','潮眠','原野'][id]]
 volumes.splice(0,volumes.length,...base)
 const custom=[{}, {8:.52,5:.43},{0:.35,6:.075},{6:.6},{4:.49,6:.45},{8:.58,1:.56},{5:.42,3:.34},{0:.46,9:.33,4:.37},{3:.52}][id]
 if(id===8)volumes.fill(0)
 Object.assign(volumes,custom)
 updateSliders()
}
function updateSliders(){
 syncMute71()
 document.querySelectorAll('[data-bus]').forEach(input=>{
  input.value=round(volumes[input.dataset.bus]*100)
  input.nextSibling.textContent=input.value+'%'
 })
 studio?.refresh()
}
function stopNap(){
 if(!stopTime||Date.now()<stopTime)return
 if(stopWorld){
  run=false;skipTo=0;carry=0
  if(hiddenStamp)hiddenStamp.running=false
  if(v)update()
 }
 stopTime=0
 if(playing)$('sound').click()
 if($('napStatus'))$('napStatus').textContent='已结束'
 if($('clock71'))$('clock71').textContent='已结束'
}
function nap(minutes){
 if(!Number.isFinite(minutes)||minutes<0||minutes>720)return
 if(minutes&&!playing)$('sound').click()
 if(!studio)return
 clearTimeout(stopJob)
 stopTime=minutes?Date.now()+minutes*60000:0
 const t=studio.a.currentTime,g=studio.fade.gain
 g.cancelScheduledValues(t)
 g.setValueAtTime(g.value,t)
 g.linearRampToValueAtTime(1,t+.25)
 if(minutes){
  const end=t+minutes*60
  g.setValueAtTime(1,max(t+.25,end-15))
  g.linearRampToValueAtTime(0,end)
  stopJob=setTimeout(stopNap,minutes*60000+20)
 }
 if($('clock71'))$('clock71').textContent=minutes?minutes+' 分钟':'未定时'
 if($('napStatus'))$('napStatus').textContent=minutes?minutes+' 分钟后淡出':'未定时'
}
document.addEventListener('visibilitychange',stopNap)
function nightPanel(){
 return '<details open><summary>固定声景 · '+rooms[roomId]+'</summary><div class="strip">'+rooms.map((r,i)=>'<button class="action" data-room="'+i+'">'+r+'</button>').join('')+'</div></details>'+
 '<details><summary>定时淡出与自定义混音</summary><div class="strip">'+[15,30,60,90,0].map(i=>'<button class="action" data-min="'+i+'">'+(i?i+' 分钟':'取消')+'</button>').join('')+'</div>'+
 '<label class="item">自定分钟<input id="napMin" type="number" min="1" max="720" value="45" style="width:72px"><button id="napSet" class="action">开始</button></label>'+
 '<label class="item">结束时暂停文明<input type="checkbox" id="stopWorld" '+(stopWorld?'checked':'')+'></label><small id="napStatus">'+(stopTime?'剩余 '+Math.ceil((stopTime-Date.now())/60000)+' 分钟':'未定时')+'</small>'+
 '<div class="strip"><button class="action" id="keepMix">保存我的混音</button><button class="action" id="loadMix">载入我的混音</button></div></details>'+
 '<button id="dimView" class="action">暗屏观察 · 轻触返回</button>'
}
function bindNight(){
 document.querySelectorAll('[data-room]').forEach(el=>el.onclick=()=>{
  applyRoom(+el.dataset.room)
  el.closest('details').querySelector('summary').textContent='固定声景 · '+rooms[roomId]
  if(!playing)$('sound').click()
 })
 document.querySelectorAll('[data-min]').forEach(el=>el.onclick=()=>nap(+el.dataset.min))
 $('napSet').onclick=()=>{if($('napMin').reportValidity()&&$('napMin').value)nap(+$('napMin').value)}
 $('stopWorld').onchange=e=>stopWorld=e.target.checked
 $('keepMix').onclick=()=>{if(localWrite('isle64:mix',{roomId,volumes,level71,rainChoice71}))$('keepMix').textContent='已保存'}
 $('loadMix').onclick=()=>{
  const mix=localRead('isle64:mix')
  if(!mix||!Array.isArray(mix.volumes)||![24,38,defaults.length].includes(mix.volumes?.length)||!mix.volumes.every(Number.isFinite))return toast('请先保存一套混音')
  roomId=mix.roomId;level71=clamp(mix.level71??level71);rainChoice71=mix.rainChoice71??rainChoice71;if(playing)studio.master.gain.setTargetAtTime(master71(),studio.a.currentTime,.25);volumes.splice(0,volumes.length,...migrateVolumes(mix.volumes))
  updateSliders();mixer()
 }
 $('dimView').onclick=()=>{dismiss();$('veil').hidden=false;$('veil').focus()}
}
$('veil').onclick=()=>{$('veil').hidden=true}
addEventListener('keydown',e=>{if(e.key==='Escape')$('veil').hidden=true})
let studio=null,playing=false;
// Source IDs are stable for old scores. Only these 16 groups have gain and reverb nodes.
const busGroup=[0,1,2,3,4,5,6,7,8,9,10,11,0,4,4,4,5,5,1,6,6,6,2,9,12,13,14,14,12,7,13,15,9,15,7,15,1,6]
const mixLabels=['海潮与碎浪','风与林野','居民与脚步','配乐','溪河与湖泊','雨声与远雷','鸟虫与兽群','机械与通讯','炉火','街市与交通','远方战事','庆典与发现','矿场与炉窑','木作与织染','农作与渔水','书写与起居']
const originalLevels=[.66,.56,.62,.52,.57,.32,.48,.45,.36,.39,.42,.38,.32,.39,.23,.22,.29,.23,.34,.31,.26,.32,.25,.28,.54,.57,.61,.53,.48,.43,.58,.63,.45,.61,.46,.51,.46,.39]
function migrateVolumes(old){
 return mixLabels.map((_,g)=>{
  if(old?.length===mixLabels.length)return clamp(old[g])
  const levels=(old||[]).filter((n,i)=>busGroup[i]===g&&Number.isFinite(n))
  if(levels.length)return max(...levels.map(n=>clamp(n)))
  const parent=[7,7,22,2][g-12]
  return old?.length===24&&old[parent]===0?0:max(...originalLevels.filter((_,i)=>busGroup[i]===g))
 })
}
const defaults=migrateVolumes(originalLevels),volumes=defaults.slice()
const sourceTrim=originalLevels.map((v,i)=>v/defaults[busGroup[i]])
const presets={'原野':originalLevels.slice(0,24),'雨屋':[.12,.29,0,.22,.13,.69,.09,0,.24,0,0,0],'潮眠':[.83,.21,0,.18,.33,.12,0,0,0,0,0,0],'夜林':[.08,.61,0,.19,.49,.18,.57,0,.21,0,0,0],'城巷':[.31,.32,.69,.36,.23,.21,.22,.59,.17,.72,.26,.48]}

for(const p of Object.values(presets))if(p.length<24)p.push(p[0]*.5,p[4]*.7,p[4]*.4,p[4]*.4,p[5]*.65,p[5]*.2,p[1]*.45,p[6],p[6]*.7,p[0]*.3,p[2]*.7,p[9]*.7)
for(const [key,p] of Object.entries(presets)){
 const amount=key==='原野'?1:key==='城巷'?1.12:0
 p.push(...originalLevels.slice(24,36).map(n=>n*amount),.46,.39)
 presets[key]=migrateVolumes(p)
}
presets['慢作']=defaults.map((v,i)=>i>=12?min(.81,v*1.35):i===3?.17:i===10?0:v*.52)
const rainNames71=words('晴 零星雨滴 毛毛雨 小雨 中雨 大雨 雨后滴水')
let rainChoice71=localRead('isle71:rain')??2,level71=localRead('isle71:master')??.9
const master71=()=>level71*(sleepMode?.58:.94)
function rainClock71(){
 let since=-1,last=-1,end=-Infinity,started=-1,peak=0,manual=0
 return (t,wet,fixed,pref,quiet)=>{
  if(fixed||pref===0){
   started=since=-1;end=-Infinity;manual=fixed
   return fixed?quiet?3:fixed:0
  }
  if(manual){manual=0;last=-1}
  if(wet){if(since<0)since=t;last=t}
  else if(t-last>3)since=-1
  const gap=(quiet?180:90)*[1,1.8,1,.65][pref]
  if(started>=0&&(t-last>4||t-started>=(pref===3?100:58))){
   started=-1;end=t;since=-1
  }
  if(started<0&&wet&&since>=0&&t-end>=gap&&t-since>=[0,5,2,1][pref]){
   started=t;peak=Math.random()
  }
  if(started<0)return t-end<12?6:0
  const d=t-started
  return d<4?1:d<10?2:d<22||quiet||peak<.36?3:d>=37&&peak>.86&&d<50?5:4
 }
}
function syncMute71(){
 document.querySelectorAll('[data-mute]').forEach(b=>b.textContent=volumes[+b.dataset.mute]?'静音':'恢复')
}
function audioWorld(offline){
 const a=offline||new (window.AudioContext||window.webkitAudioContext)(),rand=Math.random,
  gain=(v,out)=>{let g=a.createGain();g.gain.value=v;g.connect(out);return g},
  pan=(v,out)=>{let d=a.createStereoPanner();d.pan.value=clamp(v,-1,1);d.connect(out);return d},
  filter=(type,f,q,out)=>{let n=a.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(out);return n};
 const limiter=a.createDynamicsCompressor();limiter.threshold.value=-19;limiter.knee.value=13;limiter.ratio.value=5;limiter.attack.value=.008;limiter.release.value=.32;limiter.connect(a.destination);
 const fade=gain(1,limiter),master=gain(0,fade),channels=volumes.map(v=>gain(v,master));
 const room=a.createConvolver(),ir=a.createBuffer(2,Math.floor(a.sampleRate*.92),a.sampleRate);
 for(let ch=0;ch<2;ch++){
  let data=ir.getChannelData(ch);
  for(let j=0;j<data.length;j++)data[j]=(rand()*2-1)*(1-j/data.length)**4
 }
 const sends=volumes.map(v=>gain(v,room));
 room.buffer=ir;room.connect(filter('lowpass',3800,.4,gain(.13,master)));
 const noise=a.createBuffer(1,a.sampleRate*6,a.sampleRate),data=noise.getChannelData(0);
 for(let j=0;j<data.length;j++)data[j]=rand()*2-1;
 function source(out){
  let s=a.createBufferSource();s.buffer=noise;s.loop=true;s.connect(out);return s
 }
  const beds=[];
  // The event buses fade with sleep mode, including events already playing.
  const softness=[.9,.84,.56,1,.9,.76,.72,.57,.88,.41,0,.22,.65,.74,.75,.84]
  function groupLevel(i){return volumes[i]*(sleepMode?softness[i]:1)}
  function mixLevel(source){return sleepMode&&(source===17||source===37)?0:groupLevel(busGroup[source])}
  function refresh(){
   syncMute71()
   limiter.threshold.setTargetAtTime(sleepMode?-27:-19,a.currentTime,.35)
   limiter.ratio.setTargetAtTime(sleepMode?9:5,a.currentTime,.35)
   channels.forEach((ch,i)=>{
    for(let out of [ch,sends[i]])out.gain.setTargetAtTime(groupLevel(i),a.currentTime,.28)
   })
  }
  refresh()
 function bed(bus,kind,f,q,x,rate){
  let amp=gain(0,pan(x,channels[busGroup[bus]])),filt=filter(kind,f,q,amp),src=source(filt);
  src.playbackRate.value=rate;src.start(0,rand()*5);beds.push({gain:amp.gain,trim:sourceTrim[bus]})
 }
 bed(0,'lowpass',480,.42,-.52,1);bed(0,'lowpass',680,.35,.58,.917);
 bed(4,'bandpass',1040,.62,.12,1.13);
 bed(1,'bandpass',350,.94,-.37,.78);bed(5,'lowpass',1150,.42,.52,1.29);
 bed(5,'lowpass',690,.38,-.45,.81)
 bed(12,'bandpass',870,.55,-.26,.84)
 bed(13,'lowpass',270,.6,.19,.8)
 bed(14,'bandpass',510,.48,-.3,.92)
 bed(15,'lowpass',590,.42,.3,.71)
 bed(18,'bandpass',216,1.1,.16,.68)
 let nextWild=0,nextThunder=0
 let scoreQueue=[],highId=-1,theme='',themeEnd=0,blend=0
 const modes=[[0,3,5,7,10],[0,2,5,7,9],[0,2,4,7,9],[0,3,7,8,10],[0,2,3,7,9],[0,4,7,9,11],[0,2,6,7,11],[0,4,6,9,11]]
 let lastGrief=null,until=-1,nextScene=0,bar=0,scoreName='群岛'
 let sorrow=0,nextStep=0,nextBiome=0,nextTown=0,heardEvent=-1,nextFire=0,nextNote=0,nextBird=0,nextDrop=0,nextAction=0,nextRare=0,nextTone=0,lastKind='',lastAt=0,latest='';
  const rainClock=rainClock71()
 const taps71=[0,2.3,1.25,.48,.31,.2,2.35]
 const veil71=[0,0,.004,.009,.022,.034,0]
 const material71=[[420,1.6,.25],[740,.77,.14],[342,.91,.24],[505,.74,.13],[580,.96,.18],[246,.8,.29]]
 function droplet71(time,stage,surface){
  const [freq,bend,decay]=material71[surface]
  const x=rand()*1.65-.825,hz=freq*(.79+rand()*.38)
  const level=(.62+rand()*.54)*[0,.012,.005,.011,.008,.006,.014][stage]
  grain(5,time,x,hz*1.39,.76,level*2,.012,decay)
  tone(5,time,x,hz,hz*bend,level*(surface===1||surface===3?.31:.7),.012,decay)
  if(stage===6||surface===2)grain(5,time+.075,x*.7,hz*.81,.56,level*.78,.017,.21)
 }
 function rainSample71(stage,start=.08,duration=4){
  if(!mixLevel(5))return
  for(const b of [4,5]){
   const g=beds[b].gain
   g.setTargetAtTime(veil71[stage]*beds[b].trim*(b===5?.82:1),start,.33)
   g.setTargetAtTime(0,start+duration-.6,.14)
  }
  for(let t=start+.05;t<start+duration-.5;t+=taps71[stage]*(.55+rand()*.85))droplet71(t,stage,floor(rand()*6))
 }
 let previewEnd=0
 function preview71(i,stage){
  const t=a.currentTime+.08
  if(!groupLevel(i))return toast('此声部已静音')
  if(t<nextSample)return
  nextSample=t+1
  if(i===5){if(t<previewEnd)return;previewEnd=t+4;rainSample71(stage||3,t);return}
  const cue=Object.values(soundCues).find(q=>busGroup[q.bus]===i)
  if(cue)return playCue(cue,t,0,.9)
  const bus=busGroup.indexOf(i)
  if(i===3)for(let j=0;j<3;j++)bell(bus,t+j*.33,0,[196,246.94,293.66][j],.04,1.9)
  else if(i===6)tone(bus,t,0,1220,799,.012,.08,.41)
  else if(i===4)for(let j=0;j<4;j++)water(t+.28*j,rand()-.5,.012,4)
  else grain(bus,t,0,[360,525,380,210,800,700,990,165,485,492,120,800][i],.83,.12,.38,2.5)
 }
 const activity71=volumes.map(()=>0)
 function voice(bus,x,time,level,rise,len,wet){
  activity71[busGroup[bus]]=time+len
  if(sleepMode&&bus>=24&&bus<=35)rise=min(len*.6,max(rise,.024))
  let side=pan(x,channels[busGroup[bus]]);if(wet)side.connect(sends[busGroup[bus]]);
  if(sleepMode&&bus>=24&&bus<=35)side=filter('lowpass',busGroup[bus]===12?920:1380,.55,side)
  let v=gain(0,side),e=v.gain;e.setValueAtTime(0,time);
  e.linearRampToValueAtTime(level*sourceTrim[bus],time+rise);e.exponentialRampToValueAtTime(.00001,time+len);return v
 }
 function tone(bus,t,x,hz,end,level,attack,len){
  let o=a.createOscillator();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+min(len*.7,.19));
  o.connect(voice(bus,x,t,level,attack,len,true));o.start(t);o.stop(t+len+.02)
 }
 function grain(bus,t,x,hz,q,level,attack,len){
  let s=source(filter('bandpass',hz,q,voice(bus,x,t,level,attack,len,false)));
  s.start(t,rand()*5);s.stop(t+len+.02)
 }
 function bell(bus,t,x,f,v,d){
  tone(bus,t,x,f,f*.999,v,.067,d);
  tone(bus,t+.006,x+.06,f*2.003,f*2,v*.21,.023,d*.51)
 }
 function water(t,x,v,bus=1){
  let hz=bus===5?235+rand()*155:410+rand()*540;
  tone(bus,t,x,hz,hz*1.8,v,.008,.15);
  grain(bus,t+.02,x,bus===5?640:1900,.85,v*1.35,.01,.24)
 }
// Impact voices: fundamental, decay, overtone ratio, amplitude, strike noise.
const impacts={
 石:[286,.23,2.7,.054,830],镐:[379,.16,2.41,.049,1360],铁:[494,.57,2.09,.031,1230],
 铜:[330,.74,2.01,.042,760],晶:[784,.68,1.5,.019,1500],咚:[98,.37,2.13,.063,290],
 斧:[115,.21,1.73,.075,640],木:[196,.24,2.9,.051,460],枝:[605,.09,2,.024,1470],
 锤:[255,.2,2.04,.059,990],卡:[239,.12,2.1,.043,900],咔:[345,.08,2.6,.036,1120],
 蹄:[128,.16,2.73,.061,440],铃:[659,.86,1.51,.023,1230],果:[147,.23,1.98,.053,490],
 筐:[177,.15,2.36,.033,710],陶:[440,.35,1.63,.035,812],桶:[132,.39,1.68,.043,450],
 梭:[305,.135,2.78,.04,510],键:[386,.085,1.76,.028,986],竹:[349,.39,2.51,.042,790],
 剪:[560,.105,2.3,.019,1550]
}
// Friction and washes: noise centre, bandwidth Q, attack, duration, amplitude, strokes.
const textures={
 碎:[1240,1.42,.009,.14,.104,4],沙:[1080,.78,.059,.34,.105,2],砂:[735,.94,.03,.26,.122,3],
 砾:[519,1.24,.01,.16,.153,3],泥:[275,.86,.038,.32,.25,1],水:[900,.68,.05,.52,.122,2],
 扑:[340,.8,.02,.24,.21,1],气:[700,.95,.1,.68,.106,1],叶:[1430,.74,.05,.29,.094,2],
 锯:[740,1.9,.074,.38,.18,2],屑:[1630,.98,.02,.18,.061,3],刷:[960,1.32,.085,.36,.158,1],
 谷:[1260,1.6,.026,.21,.106,4],草:[870,.83,.07,.33,.131,2],绳:[609,2.1,.08,.3,.13,2],
 浪:[365,.57,.24,1.43,.149,1],溪:[762,.7,.16,1.06,.123,1],炉:[260,.61,.13,1.15,.18,2],
 风:[295,.67,.3,1.58,.134,1],布:[491,.72,.07,.31,.183,1],笔:[1080,2.3,.032,.17,.105,3],
 纸:[1220,.94,.04,.22,.105,2],雪:[468,.83,.13,.54,.144,1]
}
const contours={
 机:[92,103,.057,.56,.16],轴:[155,112,.04,.36,.057],嗡:[146.8,146.1,.032,1.2,.32],
 滴:[470,729,.021,.21,.009],泡:[203,398,.035,.16,.013],珠:[514,431,.023,.1,.008]
}
function playCue(cue,at,x,amp){
 const {bus,score}=cue
 if(!mixLevel(bus)||amp<=0)return false
 const pitch=(sleepMode?.84:.95)+.1*rand(),tempo=(bus>=36?.245:bus===34?.104:.165)*(.92+.16*rand())
 for(let i=0;i<score.length;i++){
  const ch=score[i]
  if(ch==='.')continue
  const time=at+i*tempo+rand()*.018,v=amp*(.82+rand()*.18),side=x+.044*(rand()-.5)
  if(impacts[ch]){
   const [hz,len,harm,level,hiss]=impacts[ch],f=hz*pitch*(.985+.03*rand())
   tone(bus,time,side,f*1.035,f,v*level,.008,len)
   tone(bus,time+.002,side,f*harm,f*harm*.994,v*level*.24,.006,len*.65)
   grain(bus,time,side,hiss,1.15,v*.103,.009,min(.12,len))
   if(ch==='镐')tone(bus,time+.135,side*.63,f,f*.98,v*.008,.018,.27)
  }else if(textures[ch]){
   const [hz,q,rise,len,level,n]=textures[ch]
   for(let j=0;j<n;j++)grain(bus,time+j*(.037+rand()*.029),side,hz*(.77+.44*rand()),q,v*level,rise,len)
  }else{
   const [f,end,level,len,rise]=contours[ch]
   tone(bus,time,side,f*pitch,end*pitch,v*level,rise,len)
   if(ch==='机'||ch==='轴'||ch==='嗡')grain(bus,time,side,f*2.2,.83,v*.14,rise,len)
   if(ch==='珠')tone(bus,time+.061,side,640,545,v*.014,.007,.08)
  }
 }
 latest=cue.source+' · '+cue.label;lastAt=at
 return true
}
const lastPlays=new Map()
let nextCraft=0,nextField=0,nextSample=0
function localCue(source,p,focus,t,strength=1){
 const cue=soundCues[source]
 if(!cue||!mixLevel(cue.bus)||t-(lastPlays.get(source)??-20)<(sleepMode?10:3.5))return false
 const dx=p.x-focus.x,range=selected?23:clamp(vw/scale/13,24,57)
 const level=clamp(1-dist(focus,p)/range)
 if(!level)return false
 if(!playCue(cue,t+.024,clamp((dx-W*round(dx/W))/range*1.35,-.88,.88),strength*level))return false
 lastPlays.set(source,t)
 return true
}
function craftSound(t,focus){
 if(t<nextCraft||!run||modal&&modal!=='mix'||roomId||skipTo)return
 nextCraft=t+.75
 const candidates=[]
 for(const p of v.visitors||[])if(soundCues[p.sound]&&dist(p,focus)<32&&tick-p.at>=6)candidates.push({source:p.sound,p,rank:10})
 for(const p of v.people){
  const source=p.sound==='木门'?'木门':p.walk?(p.pose==='guard'?'守夜':'步行'):p.sound
  if(!soundCues[source]||dist(p,focus)>45)continue
  const rank=p.id===pid?100:(p.walk?2:9)+rand()*6-dist(p,focus)*.29
  candidates.push({source,p,rank})
 }
 if(!night(tick))for(const b of v.buildings){
  if(!b.on||b.state!=='使用'||dist(focus,b)>33)continue
  const source=plans[b.type].name
  if(soundCues[source])candidates.push({source,p:b,rank:9+rand()*5-dist(focus,b)*.36})
 }
 for(const {source,p} of candidates.sort((a,b)=>b.rank-a.rank)){
  if(localCue(source,p,focus,t,p.id===pid&&p.profession?1.1:.83)){
   nextCraft=t+(sleepMode?4+rand()*5:1.55+rand()*.94);nextAction=t+1.05;break
  }
 }
}
function fieldSound(t,focus,rain){
 if(t<nextField||roomId||!run||modal)return
 nextField=t+4+rand()*5
 const zone=geo.z[cell(focus)]
 const migration=voyages.find(j=>j.animal&&j.start<=anim&&dist(tripPoint(j,(anim-j.start)/j.duration),focus)<32)
 if(migration&&localCue(['','兽群','捕食者','鱼群'][migration.animal],tripPoint(migration,(anim-migration.start)/migration.duration),focus,t,.62))return
 const canopy=geo.grove[cell(focus)]>48
 if(rain)return
 const key=canopy&&!night(tick)&&rand()<.18?'飞鸟':bio[zone]
 localCue(key,focus,focus,t,sleepMode?.23:rain?.32:.46)
}
function sample(source){
 const now=a.currentTime,cue=soundCues[source]
 if(!cue||now<nextSample)return
 if(!mixLevel(cue.bus))return toast('该声部已静音，请检查助眠模式和音量')
 nextSample=now+1.15
 playCue(cue,now+.09,0,1)
}
 function action(k,p){if(fast()||roomId)return;
  const source=({wood:'伐木营',build:'建屋',rock:'采石场',fish:'渔棚',fruit:'果园',walk:'步行',plant:'菜圃',study:'翻页',share:'分食',chat:'闲谈'})[k]
  if(source){
   const now=a.currentTime
   if(now>=nextCraft&&now>=nextAction&&localCue(source,p,selected||worldPoint(vw/2,vh/2),now,.82))nextCraft=nextAction=now+(sleepMode?4+rand()*5:1.7)
   return
  }
  if(sleepMode){
   if(k==='feast'&&a.currentTime>=nextRare){nextRare=a.currentTime+18;bell(11,a.currentTime+.08,0,196,.027,2.6)}
   return
  }
  if(['chant','cosmic','omen'].includes(k)){
   let t=a.currentTime;if(t<nextRare||t<nextAction)return;nextRare=t+6;nextAction=t+1;let x=clamp((screen(p).x/vw-.5)*1.8,-.9,.9);
   let seq=k=='chant'?[146.83,220,293.66]:k=='cosmic'?[220,330,659,880]:[196,246.94];
   seq.forEach((n,j)=>bell(11,t+.32*j,x,n,.018,2.8));return
  }


  let now=a.currentTime,rare=['birth','discover','hut','feast'].includes(k);
  if(rare?now<nextRare:now<nextAction)return;
  if(lastKind==k&&now-lastAt<2.8)return;
  let u=screen(p),x=clamp(selected?(p.x-selected.x)/18:(u.x/vw-.5)*1.9,-.94,.94);
  let proximity=selected?clamp(1-dist(selected,p)/20,.06,1):clamp(1.18-Math.hypot(u.x/vw-.5,u.y/vh-.5),.08,1);
  if(!rare&&p.id!=selected?.id&&rand()>proximity*.82)return;
  let volume=(.78+rand()*.26)*(rare?max(.57,proximity):proximity);
  if(rare)nextRare=now+5.8;
  nextAction=now+(rare?1.25:.62)+rand()*.94;lastKind=k;lastAt=now;
  let t=now+.015;
  if(rare){
   let chords={feast:[220,329.63],birth:[392,523.25,659.25],discover:[440,659.25],hut:[261.63,392]};
   chords[k].forEach((f,j)=>bell(11,t+j*.38,x+j*.07,f,.038*volume,2.6));nextNote=t+3
  }

  latest=({feast:'聚餐',hut:'新居落成',discover:'新知',birth:'新生'})[k]||''
 }
 function update(){
  stopNap();let t=a.currentTime;if(t<nextTone)return;nextTone=t+.16;
  let night=fast()?0:1-light(tick),rain=weather=='阵雨',wind=['林风','北风'].includes(weather),snow=weather=='落雪'
  if(roomId){
   night=roomId===4?.25:.94;rain=[1,6].includes(roomId)
   snow=roomId===5;wind=[3,4,5].includes(roomId)
  }
  const stage=rainClock(t,rain,roomId===1?3:roomId===6?4:0,roomId?0:rainChoice71,sleepMode)
  rain=stage>=1&&stage<=5
  const amount=veil71[stage]
  let focus=selected||worldPoint(vw*.5,vh*.5),seaDist=100,riverDist=100;for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++){let z=geo.z[cell(focus)+u+w*W],d=Math.hypot(u,w)*9;if(z===2)riverDist=min(riverDist,d);if(z<2)seaDist=min(seaDist,d)}
  let stream=clamp(1-riverDist/98),surf=.08+.92*clamp(1-seaDist/98)
  if(roomId){
   stream=roomId===4?1:roomId===3?.42:0
   surf=roomId===2?1:roomId===7?.64:0
  }
  let levels=[(.115+.06*sin(.79*t)+.025*sin(.33*t))*surf,(.091+.051*sin(.72*t+1.1))*surf,.054*stream,
    (wind?.095:.035)*(.7+(geo.grove[cell(focus)]||0)/270)*(.8+.2*sin(.57*t)),amount*(selected?.inside>=0?.49:1),amount*(stage===5?1.18:.68)];
  const valley=geo.e[cell(focus)]>18
  levels.push(.047*surf*(1+.42*sin(t*.68)),stream*.085,valley?stream*.045:0,stream*(valley?0:.044),snow?.081:0)
  if(t>nextWild){
   nextWild=t+2.5+rand()*5
   let x=rand()*1.6-.8
   if(roomId===1||roomId===5)for(let j=0;j<6;j++)grain(8,t+j*.48,x*.4,340+rand()*260,.82,.042,.16,.85)
   if(roomId===7){tone(23,t,-.5,138,137,.018,.55,4);grain(23,t+.3,.24,450,.56,.05,.32,1.5)}
   if(roomId===6)bell(3,t,.28,196,.012,4)
   if(roomId===8){tone(3,t,-.26,110,109.6,.022,2.4,11);tone(3,t+.6,.29,165,165.3,.012,1.7,8)}
   if(night>.54&&stream>.22&&!snow)for(let j=0;j<3;j++)tone(20,t+j*.32,x,387,226,.009,.047,.29)
   if(surf>.52&&night<.36&&!rain)tone(21,t,x,880,625,.006,.17,.59)

  }
  if(stage===5&&t>nextThunder&&!sleepMode&&rand()<.012){
   nextThunder=t+38+rand()*65
   grain(17,t,rand()-.5,96,.83,.057,.87,4.5)
  }
  beds.forEach((g,i)=>{if((i===4||i===5)&&t<previewEnd)return;g.gain.setTargetAtTime(levels[i]*g.trim,t,i<3?.39:1.18)});
  if(!fast()&&!sleepMode&&run&&!modal&&v.event&&v.event.t!==heardEvent){
   let e=v.event,p=v.towns[e.town];heardEvent=e.t;
   if(p&&dist(focus,p)<55&&tick-e.t<D){
    let x=clamp((screen(p).x/vw-.5)*1.8,-.85,.85);
    if(e.kind=='丰收'){[329.63,392,493.88].forEach((f,j)=>bell(11,t+.1+j*.43,x,f,.021,2.5))}
    else if(e.kind=='洪水'){for(let j=0;j<4;j++)grain(0,t+j*.45,x,390+j*190,.8,.062,.45,1.82)}
    else if(e.kind=='地震'){tone(2,t+.03,x,84,58,.024,.16,2.9);grain(2,t+.02,x,160,1.2,.072,.3,2.2)}
    else for(let j=0;j<8;j++)grain(1,t+j*.18,x+rand()*.19,1150+rand()*1100,1.5,.03,.015,.32)
   }
  }
  if(run&&!modal&&t>nextBiome){
   nextBiome=t+3+rand()*6;
   let b=geo.z[cell(focus)],place=v.towns[lastRegion],x=rand()*1.6-.8;
   if([13,14,22,24].includes(b))for(let i=0;i<6;i++)tone(6,t+i*.19,x,1930,2640,.0028,.03,.18);
   if([10,16,17,23,20].includes(b))grain(1,t,x,b==20?1460:300,.85,.042,.46,2.5);
   let mode=era(place);
   if(mode==3)bell(9,t,x,196,.016,3.9);
   if(mode>=5){grain(7,t,x,124,.67,.056,.76,3.8);if(mode==7)tone(7,t+.6,-x,441,662,.009,.18,1.32)}
   if(!sleepMode&&(place?.arts[7]>0||mode==2))for(let i=0;i<4;i++)grain(9,t+i*.14,x,1150+rand()*1500,.9,.035,.05,.31);
  }

  // Use the audio clock even when the simulation jumps several days.
  craftSound(t,focus);fieldSound(t,focus,rain)

  // Preserve missed transitions at high simulation speeds, measured on the audio clock.
  for(const [id,tag] of v.recentScore||[])if(id>highId){
   highId=id
   if(!scoreQueue.includes(tag))scoreQueue.push(tag)
  }
  if(t>themeEnd&&t>until){
   theme=scoreQueue.shift()||''
   themeEnd=t+(theme?19:1)
  }
  if(v.grief>=0 && (lastGrief===null?tick-v.grief<12*D:lastGrief!==v.grief)){
   if(t>until){nextNote=t+.2;bar=0}
   until=t+38
  }
  lastGrief=v.grief
  sorrow+=((t<until?1:0)-sorrow)*(t<until?.15:.04)
  const town=nearest(focus,v.towns,u=>u.pop,65)
  const age=roomId===8?7:roomId===6?3:era(town)
  const mood=theme||((town?.sentiment??.6)<.32?'衰落':town?.pop>10000?'繁荣':'')
  scoreName=sorrow>.35?'挽歌 · 暮渡':mood||['初岸','陶歌','铜铃','回廊','机杼','流光','星网','远航'][age]
  blend+=((mood==='衰落'||mood==='革命'?.6:0)-blend)*.04
  if(t>nextScene&&run&&!modal&&!sleepMode){
   nextScene=t+4+rand()*4
   if(town){
    let x=clamp((screen(town).x/vw-.5)*1.6,-.8,.8)
    if(v.routes.some(r=>r.war!=null&&(r.a===town.id||r.b===town.id))){
     for(let j=0;j<4;j++){
      tone(10,t+j*.49,x,106,58,.032,.035,.63)
      grain(10,t+j*.49,x,215,.7,.07,.05,.64)
     }
    }else if(night<.55){
     if(town.water>24&&age>=2){tone(23,t,x,147,146,.016,.44,3);grain(23,t+.7,-x,530,.5,.05,.32,2)}
     for(let j=0;j<3+age;j++)grain(9,t+rand()*2,x+rand()*.3,260+rand()*440,3,.026,.21,.73)
    }
   }
  }
  if(selected&&t>=nextStep&&run&&!sleepMode&&!fast()){
   nextStep=t+.43+rand()*.28;let interior=selected.inside>=0;
   if(selected.walk||interior)grain(22,t,rand()*.25-.125,interior?330:175,1.3,interior?.016:.05,.02,.14)
  }
  if(t>nextNote){
   // Keep the seed motif across eras, let the current harmony decay under the next phrase.
   const root=146.83*2**(floor(randCell(town?.country||0,seed)*5)/12)
   const motif=randCell(bar%8+(town?.country||0)*13,seed)
   const mode=modes[age],degree=(floor(motif*5)+(bar%16>=8?2:0))%5
   const f=root*2**(mode[degree]/12)*(night>.7?1:1.5)
   const dusk=max(blend,sorrow)
   const lament=[146.83,174.61,220,196,174.61,146.83,130.81,110][bar%8]
   if(bar%4===0){
    const base=dusk>.35?110:root*(bar%8===0?1:.75)
    tone(3,t,-.2,base,base*.999,.024,1.4,10)
    tone(3,t+.2,.2,base*1.5,base*1.499,.012,1.6,9)
   }
   if(dusk<.98)bell(3,t+.01,-.14,f,.033*(1-dusk),3.3+age*.29)
   if(dusk>.03)bell(3,t+.1,.12,lament,.038*dusk,5.6)
   if(age>=2&&bar%3===0)tone(3,t+.54,.29,f*2,f*2.002,.004*(1-dusk),.26,3)
   if(mood==='星海'||mood==='复兴'||mood==='繁荣')bell(3,t+.92,.35,f*1.5,.011*(1-dusk),4)
   bar++;nextNote=t+2.3+motif+1.6*dusk+(sleepMode?2.2:0)

  }
  if(t>nextFire){
   nextFire=t+.54+rand()*1.42;
   let hearth=nearest(focus,v.buildings,h=>h.fire>tick,selected?15:45);
   if(hearth&&run&&!modal){
    let x=clamp((screen(hearth).x/vw-.5)*1.8,-.85,.85);
    grain(8,t+.01,x,385,.82,.121,.23,1.87);
    for(let i=0;i<5;i++)grain(8,t+.04+rand()*.65,x+rand()*.08,950+rand()*1900,1.8,.037+rand()*.048,.003,.036+rand()*.1)
   }
  }
  if(t>nextBird){
   nextBird=t+4+rand()*9;
   let x=rand()*1.7-.85;
   if(night>.65&&(roomId===3||!roomId&&season()!=3)&&!rain){
    for(let i=0;i<6;i++)tone(19,t+.01+i*.108,x,2800,2940,.0056,.018,.105)
   }else if(night<.4&&!rain&&(roomId===4||!roomId&&season()!=3)){
    let pitch=1300+rand()*600;
    [1,1.29,.98].forEach((f,i)=>tone(6,t+.03+i*.205,x,pitch*f,pitch*f*(i==1?.78:1.22),.008,.033,.25))
   }
  }
  if(t>nextDrop){
   if(stage){
    nextDrop=t+taps71[stage]*(.55+rand()*.94)
    const i=cell(focus),surface=roomId===1?5:roomId===6||selected?.inside>=0?2:geo.z[i]<=2?0:geo.grove[i]>48?1:geo.z[i]>=12?4:3
    if(t>=previewEnd)droplet71(t+.02,stage,surface)
   }else{
    nextDrop=t+(weather==='鱼汛'?.66:2.1)+rand()*3
    if(weather==='鱼汛'||stream>.48)water(t+.015,rand()*1.8-.9,.012,4)
   }
   if(wind&&!stage)for(let i=0;i<6;i++)grain(1,t+.03+i*.16,-.8+i*.28,1300+rand()*700,1,.044,.12,.61)
  }
  if($('heard')){
   $('heard').textContent=scoreName+' · '+(roomId?rooms[roomId]:stage?rainNames71[stage]:weather==='阵雨'?'云下':weather)+'　'+(latest&&t-lastAt<3?latest:stream>.6?'溪水':surf>.35?'潮声':'林风')
   if($('clock71'))$('clock71').textContent=stopTime?Math.ceil((stopTime-Date.now())/60000)+' 分钟':'未定时'
   document.querySelectorAll('[data-bus]').forEach(b=>{
    const i=+b.dataset.bus
    b.closest('.lane71')?.classList.toggle('sounding71',!!(playing&&!sleepMode&&groupLevel(i)&&(activity71[i]>t||[0,1].includes(i)||i===5&&amount||i===4&&stream>.2)))
   })
  }
 }
 return {a,fade,master,refresh,preview71,rainSample71,channels,sends,action,renderCue:offline?playCue:undefined,sample,update,reset(){lastPlays.clear();nextCraft=nextField=0;scoreQueue=[];highId=-1;blend=themeEnd=0;theme='';until=-1;lastGrief=null;sorrow=bar=nextNote=0;nextAction=nextRare=nextTown=0;heardEvent=-1;lastKind=latest=''}}
}
function hear(k,p){if(playing&&studio)studio.action(k,p)}
let audioPark=false,musicBed=null,newsAudio=false;
function hiddenMusic(){
 if(!studio||musicBed)return;
 let {a,channels}=studio,rate=16000,len=60,buf=a.createBuffer(2,rate*len,rate);
 for(let c=0;c<2;c++){
  let samples=buf.getChannelData(c);
  for(let n=0;n<15;n++){
   let pitch=[220,329.63,246.94,415.3,277.18,493.88,330,277.18][(n*5+2)%8],off=n*4*rate;
   for(let i=0;i<rate*7;i++){
    let t=i/rate,u=t*pitch*2*pi,k=(i+off)%samples.length;
    samples[k]+=.023*(1-Math.exp(-9*t))*Math.exp(-.7*t)*(sin(u)+.28*sin(u*2.003))*((n+c)%2?.64:1)
   }
  }
 }
 let g=a.createGain(),src=a.createBufferSource();g.gain.value=0;src.buffer=buf;src.loop=true;src.connect(g);g.connect(channels[3]);src.start();musicBed=g.gain
}
function soundAway(flag){
 audioPark=flag;if(!playing||!studio)return;
 hiddenMusic();let a=studio.a;
 musicBed.setTargetAtTime(flag?1:0,a.currentTime,.65);
 if(!flag&&a.state!='running')a.resume().catch(()=>{})
}
function mediaSetup(){
 if(!navigator.mediaSession)return;
 try{
  navigator.mediaSession.metadata=new MediaMetadata({title:'浮屿纪',artist:'群岛声景'});
  for(let k of ['play','pause'])navigator.mediaSession.setActionHandler(k,()=>{if(playing!=(k=='play'))$('sound').click()});
  navigator.mediaSession.playbackState=playing?'playing':'paused'
 }catch{}
}

let muteTimer;
$('sound').onclick=async()=>{
 try{
  studio??=audioWorld();let {a,master}=studio;clearTimeout(muteTimer);
  playing=!playing
  if(!playing&&stopTime)nap(0)
  if(playing){studio.fade.gain.cancelScheduledValues(a.currentTime);studio.fade.gain.setTargetAtTime(1,a.currentTime,.16)}
  mediaSetup();if(playing){master.gain.setTargetAtTime(master71(),a.currentTime,.33);hiddenMusic();soundAway(sleeping);a.resume().catch(()=>{});toast('岛屿声景已开启　点击天气可调音量')}
  else{master.gain.setTargetAtTime(0,a.currentTime,.046);muteTimer=setTimeout(()=>{if(!playing)a.suspend()},330)}
  $('sound').title=playing?'关闭声景':'开启声景';$('sound').innerHTML=glyph(playing?10:9);$('sound').classList.toggle('on',playing);$('sound').setAttribute('aria-pressed',String(playing));$('atmos').classList.toggle('on',playing);
  if($('mixToggle'))$('mixToggle').textContent=playing?'关闭声景':'开启声景'
 }catch{playing=false;toast('当前浏览器无法播放声音')}
};
function auditionPanel(){
 return '<details id="listen66"><summary>试听 · '+Object.keys(soundCues).length+' 段声音</summary><div class="strip"><select id="cue66" aria-label="选择声音">'+craftBuses.map((name,i)=>'<optgroup label="'+name+'">'+Object.values(soundCues).filter(q=>q.bus===24+i).map(q=>'<option value="'+q.source+'">'+q.source+' · '+q.label+'</option>').join('')+'</optgroup>').join('')+'</select><button class="action" id="play66">试听</button></div><p>按当前声部音量播放。慢作预设突出近处的劳动声。</p></details>'
}
function mixer(){
 const rows=[[0,4,1,5,6],[2,8,9],[12,13,14,15,7],[3,10,11]]
 const names=['自然','人间','劳作','音乐与历史']
 const lane=i=>'<div class="lane71"><div>'+mixLabels[i]+'</div><input type="range" aria-label="'+mixLabels[i]+'" min="0" max="100" data-bus="'+i+'" value="'+round(volumes[i]*100)+'"><small>'+round(volumes[i]*100)+'%</small><button data-mute="'+i+'">静音</button><button data-listen="'+i+'">听</button><button data-reset="'+i+'" aria-label="恢复默认">↺</button></div>'
 show('岛屿声景','<section id="mixer71"><div class="now71"><small>此刻 · '+(isNight()?'夜晚':'白昼')+'</small><div id="heard">'+weather+'</div><button id="mixToggle" class="action primary">'+(playing?'关闭声景':'开启声景')+'</button></div>'+
 '<label class="item">总音量<input type="range" min="0" max="100" id="master71" value="'+round(level71*100)+'"><small id="masterPct">'+round(level71*100)+'%</small></label>'+
 '<div class="row71"><label>助眠模式 <input type="checkbox" id="lullaby" '+(sleepMode?'checked':'')+'></label><button id="timer71">定时淡出</button><small id="clock71"></small></div>'+
 '<div class="bar71">'+names.map((n,i)=>'<button data-band="'+i+'">'+n+'</button>').join('')+'</div>'+
 rows.map((list,g)=>'<div data-bank="'+g+'">'+list.map(lane).join('')+(g?'':'<div class="row71">雨声偏好<select id="rain71">'+['关闭','偶尔','跟随天气','偏爱雨天'].map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></div><div class="row71">'+rainNames71.slice(1).map((n,i)=>'<button data-stage="'+(i+1)+'">'+n+'</button>').join('')+'</div>')+'</div>').join('')+
 '<small>助眠时保留轻柔劳动声，静音战事、警报和远雷。固定雨景独立于天气偏好。</small>'+
 nightPanel()+auditionPanel()+'<details open><summary>混音预设</summary><div class="strip">'+Object.keys(presets).map(key=>'<button class="action" data-preset="'+key+'">'+key+'</button>').join('')+'</div></details></section>','mix')
 const restore={}
 const bind=(sel,fn)=>document.querySelectorAll('#mixer71 '+sel).forEach(b=>b.onclick=()=>fn(b))
 bind('[data-band]',b=>{
  document.querySelectorAll('[data-band]').forEach(e=>e.classList.toggle('active71',e===b))
  document.querySelectorAll('[data-bank]').forEach(e=>e.hidden=e.dataset.bank!==b.dataset.band)
 })
 document.querySelector('[data-band]').click()
 function showTimer(){if($('clock71'))$('clock71').textContent=stopTime?Math.ceil((stopTime-Date.now())/60000)+' 分钟':'未定时'}
 showTimer()
 $('timer71').onclick=()=>{const d=$('napMin').closest('details');d.open=true;d.scrollIntoView({block:'nearest'})}
 $('rain71').value=rainChoice71
 $('rain71').onchange=e=>{rainChoice71=+e.target.value;localWrite('isle71:rain',rainChoice71)}
 $('master71').oninput=e=>{
  level71=e.target.value/100;$('masterPct').textContent=e.target.value+'%'
  localWrite('isle71:master',level71)
  if(playing)studio.master.gain.setTargetAtTime(master71(),studio.a.currentTime,.19)
 }
 bind('[data-mute]',b=>{
  const i=+b.dataset.mute
  if(volumes[i]){restore[i]=volumes[i];volumes[i]=0}else volumes[i]=restore[i]||defaults[i]
  updateSliders()
 })
 bind('[data-reset]',b=>{const i=+b.dataset.reset;volumes[i]=defaults[i];updateSliders()})
 bind('[data-listen],[data-stage]',async b=>{
  if(!playing)await $('sound').onclick()
  if(playing)studio.preview71(+(b.dataset.listen??5),+b.dataset.stage)
 })
 syncMute71()
 bindNight()
 $('cue66').value='铁矿井'
 $('play66').onclick=async()=>{if(!playing)await $('sound').onclick();if(playing)studio.sample($('cue66').value)}
 $('lullaby').onchange=e=>{sleepMode=e.target.checked;localWrite('isle50:lullaby',sleepMode);studio?.refresh();if(studio)studio.master.gain.setTargetAtTime(playing?master71():0,studio.a.currentTime,.5)};
  $('mixToggle').onclick=()=>$('sound').click()
  document.querySelectorAll('[data-preset]').forEach(button=>button.onclick=()=>{
    roomId=0;document.querySelector('[data-room]').closest('details').querySelector('summary').textContent='固定声景 · 跟随地图'
    volumes.splice(0,defaults.length,...presets[button.dataset.preset])
    document.querySelectorAll('[data-bus]').forEach(input=>{
     input.value=round(volumes[input.dataset.bus]*100)
     input.nextSibling.textContent=input.value+'%'
    })
    studio?.refresh()
  })
 document.querySelectorAll('[data-bus]').forEach(input=>input.oninput=()=>{
  let i=input.dataset.bus;volumes[i]=input.value/100;syncMute71();input.nextSibling.textContent=input.value+'%';
  studio?.refresh()
 })
}
$('atmos').onclick=mixer;
$('debt').onclick=continueAway;resize();logo();storage();heartbeat()

