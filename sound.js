// Soundscapes only override the listener's environment. The simulation keeps its own weather.
const rooms=['跟随地图','雨夜木屋','深海孤岛','夏夜虫鸣','溪谷晨雾','雪山壁炉','古城夜雨','远港灯火','星际漂流']
let roomId=0,stopTime=0,stopJob=0,stopWorld=false
function applyRoom(id){
 roomId=id
 const base=presets[['原野','雨屋','潮眠','夜林','夜林','夜林','雨屋','潮眠','原野'][id]]
 volumes.splice(0,24,...base)
 const custom=[{}, {8:.52,16:.43},{0:.35,12:.25,21:.075},{19:.68,20:.53},{4:.49,6:.45,14:.2},{8:.58,18:.56},{16:.55,5:.52,3:.34},{0:.46,12:.24,23:.3,15:.37},{3:.52}][id]
 if(id===8)volumes.fill(0)
 Object.assign(volumes,custom)
 updateSliders()
}
function updateSliders(){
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
 $('keepMix').onclick=()=>{if(localWrite('isle64:mix',{roomId,volumes}))$('keepMix').textContent='已保存'}
 $('loadMix').onclick=()=>{
  const mix=localRead('isle64:mix')
  if(!mix||mix.volumes?.length!==24||!mix.volumes.every(Number.isFinite))return toast('请先保存一套混音')
  roomId=mix.roomId;volumes.splice(0,24,...mix.volumes.map(k=>clamp(k)))
  updateSliders();mixer()
 }
 $('dimView').onclick=()=>{dismiss();$('veil').hidden=false;$('veil').focus()}
}
$('veil').onclick=()=>{$('veil').hidden=true}
addEventListener('keydown',e=>{if(e.key==='Escape')$('veil').hidden=true})
let studio=null,playing=false;
const defaults=[.66,.56,.62,.52,.57,.32,.48,.45,.36,.39,.42,.38,.32,.39,.23,.22,.29,.23,.34,.31,.26,.32,.25,.28]
const presets={'原野':defaults,'雨屋':[.12,.29,0,.22,.13,.69,.09,0,.24,0,0,0],'潮眠':[.83,.21,0,.18,.33,.12,0,0,0,0,0,0],'夜林':[.08,.61,0,.19,.49,.18,.57,0,.21,0,0,0],'城巷':[.31,.32,.69,.36,.23,.21,.22,.59,.17,.72,.26,.48]}
const volumes=defaults.slice(),mixLabels=['海潮','风与林叶','居民活动','配乐','溪流','柔雨','鸟虫','工坊与交通','炉火','集市与港湾','远方战事','庆典与发现','岸边碎浪','宽河','远瀑','湖岸','屋檐','远雷','雪风','夜虫','蛙声','海鸟','脚步与农作','港口船声']
for(const p of Object.values(presets))if(p.length<24)p.push(p[0]*.5,p[4]*.7,p[4]*.4,p[4]*.4,p[5]*.65,p[5]*.2,p[1]*.45,p[6],p[6]*.7,p[0]*.3,p[2]*.7,p[9]*.7)
function audioWorld(){
 const a=new (window.AudioContext||window.webkitAudioContext)(),rand=Math.random,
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
  const quiet=[2,7,9,10,11,17,22,23]
  function mixLevel(i){return sleepMode&&quiet.includes(i)?0:volumes[i]}
  function refresh(){
   limiter.threshold.setTargetAtTime(sleepMode?-27:-19,a.currentTime,.35)
   limiter.ratio.setTargetAtTime(sleepMode?9:5,a.currentTime,.35)
   channels.forEach((ch,i)=>{
    for(let out of [ch,sends[i]])out.gain.setTargetAtTime(mixLevel(i),a.currentTime,.28)
   })
  }
  refresh()
 function bed(bus,kind,f,q,x,rate){
  let amp=gain(0,pan(x,channels[bus])),filt=filter(kind,f,q,amp),src=source(filt);
  src.playbackRate.value=rate;src.start(0,rand()*5);beds.push(amp.gain)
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
 function voice(bus,x,time,level,rise,len,wet){
  let side=pan(x,channels[bus]);if(wet)side.connect(sends[bus]);
  let v=gain(0,side),e=v.gain;e.setValueAtTime(0,time);
  e.linearRampToValueAtTime(level,time+rise);e.exponentialRampToValueAtTime(.00001,time+len);return v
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
 function action(k,p){if(sleepMode||fast())return;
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
  }else if(k=='fish'){
   grain(2,t,x,920,.55,.13*volume,.065,.8);
   for(let j=0;j<4;j++)water(t+.08+rand()*.6,x+rand()*.18,.022*volume,2)
  }else if(['wood','build','rock'].includes(k)){
   for(let i=0;i<(k=='build'?3:2);i++){
    let d=t+i*(.24+rand()*.08),f=(k=='rock'?620:170)*(1+rand()*.24);
    grain(2,d,x,800+rand()*420,1.5,.18*volume,.012,.21);
    tone(2,d,x,f,f*.79,.049*volume,.008,k=='rock'?.32:.22);
    tone(2,d,x,f*2.43,f*2.31,.012*volume,.008,.19)
   }
  }else{
   let leaves=['fruit','plant','walk'].includes(k);
   for(let j=0;j<5;j++)grain(leaves?22:2,t+rand()*.53,x+rand()*.25-.13,leaves?1150+rand()*2100:470+rand()*970,.9,.075*volume,.04+rand()*.08,.27+rand()*.35);
   if(k=='share'||k=='study')bell(2,t+.24,x,k=='study'?493.88:392,.02*volume,1.5)
  }
  latest=({feast:'聚餐',hut:'新居落成',discover:'新知',birth:'新生',fish:'捞鱼水花',fruit:'摘果',wood:'采木',rock:'敲石',build:'建屋',walk:'草间脚步',share:'分享食物',study:'切磋',chat:'衣袖窸窣',plant:'栽种'})[k]||''
 }
 function update(){
  stopNap();let t=a.currentTime;if(t<nextTone)return;nextTone=t+.16;
  let night=fast()?0:1-light(tick),rain=weather=='阵雨',wind=['林风','北风'].includes(weather),snow=weather=='落雪'
  if(roomId){
   night=roomId===4?.25:.94;rain=[1,6].includes(roomId)
   snow=roomId===5;wind=[3,4,5].includes(roomId)
  }
  let focus=selected||worldPoint(vw*.5,vh*.5),seaDist=100,riverDist=100;for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++){let z=geo.z[cell(focus)+u+w*W],d=Math.hypot(u,w)*9;if(z===2)riverDist=min(riverDist,d);if(z<2)seaDist=min(seaDist,d)}
  let stream=clamp(1-riverDist/98),surf=.08+.92*clamp(1-seaDist/98)
  if(roomId){
   stream=roomId===4?1:roomId===3?.42:0
   surf=roomId===2?1:roomId===7?.64:0
  }
  let levels=[(.115+.06*sin(.79*t)+.025*sin(.33*t))*surf,(.091+.051*sin(.72*t+1.1))*surf,.054*stream,
    (wind?.095:.035)*(.7+(geo.grove[cell(focus)]||0)/270)*(.8+.2*sin(.57*t)),rain?(selected?.inside>=0?.024:.052):0,rain?.032:0];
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
   if(rain)for(let j=0;j<5;j++)water(t+rand()*2,x,.004,16)
  }
  if(rain&&t>nextThunder&&!sleepMode){
   nextThunder=t+38+rand()*65
   grain(17,t,rand()-.5,96,.83,.057,.87,4.5)
  }
  beds.forEach((g,i)=>g.setTargetAtTime(levels[i],t,i<3?.39:1.18));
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

  if(run&&!fast()&&!sleepMode&&!modal&&t>nextTown){
   nextTown=t+2.2+rand()*3.7;
   let nearby=v.buildings.filter(b=>b.on&&b.state=='使用'&&dist(focus,b)<25&&'轮风港舟厂窑站电塔'.includes(plans[b.type].form));
   if(nearby.length){
    let b=pick(nearby,rand),def=plans[b.type],x=clamp((screen(b).x/vw-.5)*1.8,-.88,.88);
    let level=(1-dist(focus,b)/31)*(1-night*.52)*(selected?1.38:1);
    if(def.form=='厂'||def.tag=='采'){for(let j=0;j<3;j++)grain(7,t+j*.51,x,def.tag=='采'?260:630,.84,level*.056,.05,def.tag=='采'?.16:.43)}
    if(def.form=='站'){
     for(let j=0;j<7;j++){
      let y=clamp(x-.4+j*.105,-1,1),time=t+j*.22;
      grain(7,time,y,210+rand()*150,1.25,level*.09,.013,.17);
      grain(7,time+.07,y,520,1.4,level*.053,.009,.14)
     }
     bell(7,t+.05,x,493.88,level*.016,2.1)
    }else if('轮港舟'.includes(def.form)){
     for(let j=0;j<5;j++){grain(23,t+.07+j*.48,x,725+rand()*490,.85,.079*level,.1,.73);water(t+.02+j*.48,x,.015*level,23)}
    }else if('电风塔'.includes(def.form)){
     for(let j=0;j<3;j++)grain(7,t+.06+j*.7,x,190+j*45,1.1,.074*level,.4,1.3)
    }else for(let j=0;j<4;j++){
     tone(7,t+.03+j*.36,x,212,147,.018*level,.006,.2);
     grain(7,t+.07+j*.36,x,955,1.9,.064*level,.02,.24)
    }
    if(t>lastAt+2){lastAt=t;latest=def.name}
   }
  }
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
   nextDrop=t+(rain?.2:weather=='鱼汛'?.66:2.1)+rand()*(rain?.4:3);
   if(rain||weather=='鱼汛'||stream>.48)water(t+.015,rand()*1.8-.9,rain?.003:.012,rain?5:4);
   if(wind)for(let i=0;i<6;i++)grain(1,t+.03+i*.16,-.8+i*.28,1300+rand()*700,1,.044,.12,.61)
  }
  if($('heard'))$('heard').textContent=scoreName+' · '+(roomId?rooms[roomId]:weather)+'　'+(roomId?'':latest&&t-lastAt<3?latest:rain?'柔雨':stream>.6?'溪水':surf>.35?'潮声':'林风')
 }
 return {a,fade,master,refresh,channels,sends,action,update,reset(){scoreQueue=[];highId=-1;blend=themeEnd=0;theme='';until=-1;lastGrief=null;sorrow=bar=nextNote=0;nextAction=nextRare=nextTown=0;heardEvent=-1;lastKind=latest=''}}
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
  mediaSetup();if(playing){master.gain.setTargetAtTime(sleepMode?.58:.94,a.currentTime,.33);hiddenMusic();soundAway(sleeping);a.resume().catch(()=>{});toast('岛屿声景已开启　点击天气可调音量')}
  else{master.gain.setTargetAtTime(0,a.currentTime,.046);muteTimer=setTimeout(()=>{if(!playing)a.suspend()},330)}
  $('sound').title=playing?'关闭声景':'开启声景';$('sound').innerHTML=glyph(playing?10:9);$('sound').classList.toggle('on',playing);$('sound').setAttribute('aria-pressed',String(playing));$('atmos').classList.toggle('on',playing);
  if($('mixToggle'))$('mixToggle').textContent=playing?'关闭声景':'开启声景'
 }catch{playing=false;toast('当前浏览器无法播放声音')}
};
function mixer(){
 show('岛屿声景','<label class="item">助眠模式<input type="checkbox" id="lullaby" '+(sleepMode?'checked':'')+'></label>'+'<div class="spread"><span id="heard" class="accent">'+weather+'　'+(isNight()?'夜晚':'白昼')+'</span><button id="mixToggle" class="action primary">'+(playing?'关闭声景':'开启声景')+'</button></div>'+nightPanel()+'<p>戴上耳机，靠近溪流听水声，选中居民听他们身边的动静。天气和活动会改变声景，倍速只影响模拟时间。</p><div class="strip">'+Object.keys(presets).map(key=>'<button class="action" data-preset="'+key+'">'+key+'</button>').join('')+'</div>'+[[0,4,12,13,14,15],[1,5,16,17,18],[6,19,20,21],[2,7,8,9,22,23],[3,10,11]].map((list,g)=>'<details '+(g===0?'open':'')+'><summary>'+['海岸与河谷','雨雪与风','野生动物','街巷与港口','音乐与历史'][g]+'</summary>'+list.map(i=>'<label class="item">'+mixLabels[i]+'<input type="range" min="0" max="100" data-bus="'+i+'" value="'+round(volumes[i]*100)+'"><small>'+round(volumes[i]*100)+'%</small></label>').join('')+'</details>').join('')+'<p>助眠时静音人群、设施、庆典和战事。预设跟随天气，固定声景独立于世界天气。将任意声部调至零即可单独静音。</p>','mix');
 bindNight()
 $('lullaby').onchange=e=>{sleepMode=e.target.checked;localWrite('isle50:lullaby',sleepMode);studio?.refresh();if(studio)studio.master.gain.setTargetAtTime(playing?(sleepMode?.58:.94):0,studio.a.currentTime,.5)};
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
  let i=input.dataset.bus;volumes[i]=input.value/100;input.nextSibling.textContent=input.value+'%';
  studio?.refresh()
 })
}
$('atmos').onclick=mixer;
$('debt').onclick=continueAway;resize();logo();storage();heartbeat()

