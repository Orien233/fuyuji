// Annual simulation, once per 12 game days. All choices use the world's RNG.
const availableGroups = [0,1,5,6]
const sections=words('乡土 生计 发明 思潮 列国 人物 生态')
const taleIndex=Array.from({length:8},(_,e)=>tales.filter(b=>b.min<=e&&e<=b.max&&availableGroups.includes(b.g)))
function qualifies(t,b){
 const name=b.name
 if(/海|船|港|渔|渡口|水轮/.test(name)&&t.water<10)return false
 if(/河|堤|水渠|泉/.test(name)&&t.water<5&&t.wet<.45)return false
 if(/贸易|商队|商约|互市|商路|丝路/.test(name)&&!t.links)return false
 if(/林|山火/.test(name)&&t.species[0]<24)return false
 if(/矿|矿区/.test(name)&&t.stone<35)return false
 if(/数字|平台|机器翻译/.test(name)&&!t.digital)return false
 if(/议会|参政|选举/.test(name)&&t.order<.35)return false
 if(/祭|宗教/.test(name)&&t.religion<0)return false
 if(/旱/.test(name)&&t.wet>.38)return false
 if(/星际|异星/.test(name)&&!t.contact)return false
 if(/冰川/.test(name)&&t.temp>5)return false
 if(/铁路/.test(name)&&!s.routes.some(r=>(r.a===t.id||r.b===t.id)&&r.mode==='铁路'))return false
 if(/战后/.test(name)&&!t.clashes)return false
 if(b.g===4&&!s.routes.some(r=>(r.a===t.id||r.b===t.id)&&s.towns[r.a].country!==s.towns[r.b].country))return false
 return true
}
function chronicle(t){
 const day=tday(),city=t.city
 if(day<(city.next||0))return
 let h=city.thread
 if(!h){
  const e=era(t),pool=taleIndex[e]
  if(!pool.length)return
  // Sample by epoch, prefer episodes the world has not seen yet.
  let choices=[],start=floor(rand()*pool.length)
  for(let k=0;k<min(pool.length,18);k++){
   let b=pool[(start+k)%pool.length]
   if(!city.seen.includes(b.id)&&qualifies(t,b))choices.push(b)
  }
  if(!choices.length){city.next=day+60;return}
  s.readTales??={}
  choices.sort((a,b)=>(s.readTales[a.id]||0)-(s.readTales[b.id]||0))
  let b=choices[0]
  s.readTales[b.id]=(s.readTales[b.id]||0)+1
  city.seen.push(b.id)
  h=city.thread={id:b.id,step:0,actor:pick(regions[t.id]).id}
 }
 const b=tales.find(z=>z.id===h.id)
 if(!b||era(t)>b.max+1||era(t)<b.min-1){city.thread=null;return}
 const n=nation(t)
 if(h.step===1)h.path=rand()<clamp(.48+t.open*.25+t.edu*.24-(t.greed||0)*.32-t.unrest*.16,.1,.9)?1:2
 const node=h.step===0?0:h.path+(h.step===2?2:0)
 const [title,body]=b.nodes[node]
 const actor=s.people[h.actor]
 let effect=''
 if(node===0){t.obs[b.g]+=2;effect='积累地方见闻'}
 else{
  const sign=h.path===1?1:-1,scale=h.step
  t.unrest=clamp(t.unrest-sign*.012*scale)
  t.greed=clamp(t.greed-sign*.009*scale)
  if(sign<0){n.cash+=2*scale;effect='短期收入增加，矛盾加剧'}
  else{effect='协作缓解不满';t.open=clamp(t.open+.008)}
  switch(b.g){
   case 0: if(sign>0)gain(t,'麦谷',scale*2);else t.soil=clamp(t.soil-.01);break
   case 1: city.need=clamp(city.need-sign*.045);break
   case 2: t.learning+=sign>0?3:1;t.edu=clamp(t.edu+sign*.01);break
   case 3: n.press=clamp(n.press+sign*.03);break
   case 4: t.hawk=clamp(t.hawk-sign*.04);break
   case 5: t.art=clamp(t.art+.02);t.obs[13]+=scale*2;break
   case 6: t.eco=clamp(t.eco+sign*.03,.16,1.2);break
  }
 }
 h.prev=record(t,'纪事',t.name+' · '+title,body+'　'+effect,actor&&!actor.dead&&actor.town===t.id?actor:null,h.prev)
 city.last=h.prev
 if(++h.step===3){city.thread=null;city.next=day+96+floor(rand()*9)*12}
 else city.next=day+12
}
function urbanYear(t){
 const n=nation(t),e=era(t),crew=regions[t.id],day=tday()
 if(!crew.length)return
 const city=t.city??={need:0,seen:[],next:days(t.born)+24+12*(t.id%5)}
 const work=homeList(t).filter(b=>b.on&&done(b))
 const market=t.links+(t.services.市||0),mills=work.filter(b=>plans[b.type].form==='厂').length
 const crowd=clamp(units(t)/max(1,t.capacity),0,2)
 const guild=e>=2&&market>0,union=e>=4&&(t.services.政||t.edu>.4),bank=R(t,29)>4
 city.org=[e<2?'宗族':'乡社',guild?'行会':'',union?'工会':'',bank?'银行':'',e>=4&&mills?'企业':'',t.open>.55&&t.foodLevel>1?'合作社':''].filter(Boolean)
 city.land=clamp(.22+crowd*.39+market*.055+t.edu*.18-t.jobless*.45, .1,2)
 city.rent=clamp(city.land*(.48+(n.inequality||0)*.55)/(1+t.income*.21),.04,.95)
 city.need=clamp(city.need*.7+.3*clamp(city.rent+t.jobless-(union?.16:0)-(city.org.includes('合作社')?.08:0)))
 city.commute=round((city.need*22+(t.district?.length||0)*1.6+crowd*7)/(1+R(t,18)*.12))
 city.classes={}
 for(const p of crew){
  const before=p.stratum
  const capital=p.money+sum(p.parents,id=>s.people[id]?.money||0)*.12
  p.stratum=age(p)<28?'学徒':p.id===t.leader?'执政者':capital>15&&e>=4?'业主':p.degree&&p.role===7?'学者':capital>6&&market?'商人':p.role===0||e<1?'农猎户':e>=4?'产业工人':'手艺人'
  city.classes[p.stratum]=(city.classes[p.stratum]||0)+1
  if(before&&before!==p.stratum)rec(p,'从'+before+'转为'+p.stratum)
  if(p.stratum==='学徒'&&rand()<clamp(t.edu+capital*.01))p.degree=t.schooling
 }
 t.unrest=clamp(t.unrest+max(0,city.need-.47)*.07-(union?.009:0))
 if(bank&&n.crisis>day)city.need=clamp(city.need+.09)
 if(guild)t.learning+=.4
 if(city.need>.62&&t.pop>22)t.nextMove=min(t.nextMove,day+9)
 if(day%36===0&&t.census>=36){
  const areas=[['住宅区',true],['商业区',market>0],['工坊区',e>=1&&work.length>3],['学术区',t.edu>.28],['行政区',n.cap===t.id&&e>=2],['棚户区',city.need>.52],['工业区',mills&&e>=4]]
  const want=areas.find(([k,ok])=>ok&&!t.district?.some(d=>d.type===k))
  if(want){let b=landmark5(t,want[0]);b.ward=true;b.condition=1}
  for(let d of t.district||[])if(d.ward){
   const old=d.condition
   d.condition=clamp(old+(t.war!=null||t.jobless>.32||t.foodLevel<.4?-.23:.12))
   if((old<.3)!==(d.condition<.3))record(t,'街区',t.name+d.type+(d.condition<.3?'荒废':'重建'),'就业、供给和治安改变了街区的人流')
  }
 }
 chronicle(t)
}
function annual(){
 for(const t of s.towns)if(t.pop)urbanYear(t)
}
