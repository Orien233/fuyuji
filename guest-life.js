// Sole writer to the private visitor journal. Never enroll a guest in regions or use the world's RNG.
const Guests72=(()=>{
 const text=(v,n=100)=>String(v??'').slice(0,n)
 const next=q=>(q.r=(Math.imul(1664525,q.r)+1013904223)>>>0)/4294967296
 const choose=(q,list)=>list[Math.floor(next(q)*list.length)]
 const places=()=>s.towns.filter(t=>t.pop>0)
 const spot=(p,r=0)=>{
  for(let k=0;k<20;k++)for(let dx=-k;dx<=k;dx++)for(const dy of k===0?[0]:[-k,k]){
   const x=round(p.x)+r+dx,y=round(p.y)+dy
   if(x<0||x>=W||y<0||y>=H)continue
   const z=m.z[x+y*W]
   if(z>=4&&z!==17)return {x,y}
  }
  return {x:round(m.origin.x),y:round(m.origin.y)}
 }
 function log72(q,line,major=false){
  const list=major?q.milestones:q.notes
  list.unshift([s.t,line]);if(!major&&list.length>200)list.length=200
 }
 function arrive(q,t,why){
  q.cursor=s.archive.length;q.town=t?.id??-1
  Object.assign(q,spot(t||m.origin,1+q.uid%3),{route:null,pose:'idle',action:'熟悉周围',sound:'',at:s.t,meeting:null})
  q.from={x:q.x,y:q.y}
  const fresh=!q.visits.includes(q.town)
  if(fresh&&t)q.visits.push(q.town)
  q.stay=days(s.t)+4+floor(next(q)*6)
  log72(q,why+(t?t.name:'山野')+'。',fresh)
 }
 function checked(code,type){
  const o=FJ72.read(code)
  if(o.type!==type)throw Error('资源类型不符')
  return o.code
 }
 function command(d){
  const list=s.travellers72??=[]
  const t=s.towns[d.town]
  if(d.op==='add'){
   if(list.length>=5)throw Error('每个世界最多五位考察者')
   if(!t?.pop&&places().length)throw Error('聚落已消亡，请重选')
   const uid=[1,2,3,4,5].find(i=>!list.some(q=>q.uid===i))
   const q={uid,name:text(d.name,24)||'旅人',bio:text(d.bio),interest:clamp(d.interest|0,0,4),code:checked(d.code,1),item:d.item?checked(d.item,2):'',
    r:(s.seed^Math.imul(uid,71413)^s.t)>>>0,fixed:false,visits:[],friends:[],jobs:[],notes:[],milestones:[],cursor:s.archive.length}
   arrive(q,t?.pop?t:null,'初到');list.push(q)
   return uid
  }
  const q=list.find(x=>x.uid===d.uid)
  if(!q)throw Error('未找到考察者')
  if(d.op==='remove')list.splice(list.indexOf(q),1)
  else if(d.op==='equip')q.item=d.item?checked(d.item,2):''
  else if(d.op==='teleport'){
   if(!t?.pop)throw Error('聚落已消亡，请重选')
   arrive(q,t,'抵达');q.fixed=!!d.fixed
  }else if(d.op==='fixed'){
   q.fixed=!!d.fixed
   if(q.fixed&&q.route)arrive(q,s.towns[q.town],'返回')
  }
  return q.uid
 }
 function restore(){
  if(!Array.isArray(s.travellers72)){delete s.travellers72;return}
  const list=s.travellers72.slice(0,5)
  s.travellers72=[]
  for(const old of list)try{
   const q={...old,code:checked(old.code,1),item:old.item?checked(old.item,2):'',name:text(old.name,24),bio:text(old.bio),interest:clamp(old.interest|0,0,4)}
   if(![1,2,3,4,5].includes(q.uid)||s.travellers72.some(x=>x.uid===q.uid))continue
   for(const key of ['notes','milestones'])q[key]=Array.isArray(q[key])?q[key].filter(Array.isArray).slice(0,key==='notes'?200:undefined).map(([t,n])=>[Number(t)||0,text(n,240)]):[]
   for(const k of ['visits','friends','jobs'])q[k]=Array.isArray(q[k])?q[k].filter(Number.isInteger):[]
   q.cursor=clamp(q.cursor|0,0,s.archive.length)
   if(!Number.isFinite(q.x+q.y+q.from?.x+q.from?.y+q.at)||q.x<0||q.x>=W||q.y<0||q.y>=H||q.route&&(!Number.isFinite(q.route.begin+q.route.end)||q.route.end<=q.route.begin||!s.routes[q.route.idx]?.road?.length))arrive(q,places()[0],'再次来到')
   s.travellers72.push(q)
  }catch{}
 }
 function move(q,target,pose,action,sound='',person=null){
  q.from={x:q.x,y:q.y}
  Object.assign(q,spot(target),{at:s.t,pose,action,sound,meeting:person?.id??null})
 }
 function step(q){
  const t=s.towns[q.town],day=days(s.t),morning=s.t%D===12
  if(!t?.pop){
   const home=places()[0]
   if(home||q.town!==-1){arrive(q,home,'迁居');return}
   move(q,{x:q.x+floor(next(q)*9)-4,y:q.y},morning?'idle':'sleep',morning?'野外考察':'露宿')
   return
  }
  if(q.route){
   const r=q.route,road=s.routes[r.idx]?.road,to=s.towns[r.to]
   if(!to?.pop||!road?.length){arrive(q,t,'结束旅途，返回');return}
   if(day>=r.end){q.cursor=s.archive.length;arrive(q,to,'沿商路抵达');return}
   const f=clamp((s.t/D-r.begin)/(r.end-r.begin))
   q.from={x:q.x,y:q.y}
   Object.assign(q,pos(road[round((r.back?1-f:f)*(road.length-1))]),{pose:'walk',action:'前往'+to.name,sound:'',at:s.t,meeting:null})
   return
  }
  for(let i=q.cursor;i<s.archive.length;i++){
   const e=s.archive[i]
   if(e.town===t.id&&['发现','制成','验证','奇观','复兴','分裂','革命','都市','宗教改革','战争'].includes(e.tag)){
    log72(q,'在'+t.name+'见证了「'+text(e.txt,90)+'」。',true)
   }
  }
  q.cursor=s.archive.length
  if(!morning){
   const bed=choose(q,buildings[t.id].filter(b=>done(b)&&isHome(b)))
   const street=!bed&&(t.urban||era(t)>=3)
   move(q,bed||t,street?'idle':'sleep',bed?'借宿民居':street?'沿街寻找借宿处':'在草席上过夜')
   return
  }
  if(!q.fixed&&day>=q.stay){
   const ways=s.routes.filter(r=>(r.a===t.id||r.b===t.id)&&r.road?.length&&r.war==null&&!(r.suspend>s.t)&&s.towns[r.a===t.id?r.b:r.a]?.pop)
   const road=choose(q,ways)
   if(road){
    const back=road.b===t.id,to=back?road.a:road.b
    q.route={idx:s.routes.indexOf(road),to,back,begin:s.t/D,end:day+clamp(Math.ceil(road.road.length/60),2,14)}
    log72(q,'告别'+t.name+'，沿着'+road.mode+'前往'+s.towns[to].name+'。')
    step(q);return
   }
  }
  const all=buildings[t.id].filter(b=>done(b)&&!isHome(b)&&b.on)
  const people=regions[t.id]||[]
  if(t.activityEnd>day&&['收获宴','婚礼','赶集','庆典','集市','庙会','音乐会'].includes(t.activity)){
   move(q,t,'chat','参加'+t.activity,'闲谈')
   log72(q,'赶上了'+t.name+'的'+t.activity+'，我也在人群里停了下来。')
   return
  }
  const key=choose(q,['wjnnr','nwnnrjnn','wwwjn','rrwjr','jjjrnwj'][q.interest])
  const friend=choose(q,people)
  if(key==='j'&&friend){
   const first=!q.friends.includes(friend.id)
   if(first)q.friends.push(friend.id)
   move(q,{x:friend.x+2,y:friend.y},'chat','和'+friend.name+'闲谈','闲谈',friend)
   log72(q,(first?'在'+t.name+'结识了':'又见到了')+friend.name+'，聊起了当地的生活。')
  }else if(key==='w'&&all.length){
   const b=choose(q,all),name=plans[b.type].name,first=!q.jobs.includes(b.type)
   if(first)q.jobs.push(b.type)
   move(q,{x:b.x-2,y:b.y+1},'work','在'+name+'帮工',name)
   log72(q,'在'+t.name+'的'+name+(first?'头一次跟班学习。':'又跟了一天班。'),first)
  }else if(key==='r'){
   const k=q.interest===3?'研读地方记录':'坐下翻书'
   move(q,t,'sit',k,'翻页')
   log72(q,'在'+t.name+'停下来'+k+'，今天'+t.sky+'。')
  }else{
   const target=spot({x:t.x+round(next(q)*18)-9,y:t.y+round(next(q)*18)-9})
   move(q,target,'idle','观察'+bio[m.z[cell(target)]])
   log72(q,'走出'+t.name+'，在'+bio[m.z[cell(target)]]+'驻足。')
  }
 }
 function update(){for(const q of s.travellers72||[])step(q)}
 function view(full=false){
  return (s.travellers72||[]).map(q=>{
   const {code,item,notes,milestones,jobs,friends,visits,...rest}=q
   return full?{...rest,code,item}:rest
  })
 }
 return {command,restore,update,view}
})()
