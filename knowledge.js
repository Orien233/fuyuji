// The numeric id is append-only across releases. Edges point to prerequisites.
const groups7=words('食物与农业 基础理论 材料与矿业 机械制造 能源动力 营造水利 医疗卫生 交通航空 计算通信 人文艺术 经济制度 战争与救援 生态地理 星空与未来')
const goal7=[850,1200,850,850,600,700,700,650,850,650,550,500,400,650]
const quota7=[220,100,220,220,110,160,130,160,180,130,60,110,60,140]
const field7=[0,5,2,4,7,5,6,9,10,3,8,10,12,1,2,1,1,12,6,9,10,2,1,10,9,9,
 0,0,0,2,2,2,3,2,5,5,5,3,3,4,4,7,5,7,7,7,5,6,6,9,9,9,8,8,10,10,10,10,10,10,9,9,11,11,11,12,12,12,13,13,13,9,
 12,10,7,13,3,8,10,10,6,8,12,13,13,1,13,4]
const base7=[0,15,2,9,3,1,6,4,10,7,8,11,12,16]
const graph7=[],names7=new Map(),goods7=new Map(),levels7=[],tracks7=[],featured7=[]
const shapes7=words('器皿 工具 卷册 衣饰 设施 车船 仪器 食物 材料')
function node7(name,g,era,shape=-1,mode='study'){
 const id=graph7.length,index=shape<0?names7:goods7
 if(index.has(name)||!name||!groups7[g])throw Error('Duplicate or invalid node '+name+' '+g)
 const n={id,name,g,era,shape,mode,need:[],any:[],next:[]}
 graph7.push(n);index.set(name,id);return id
}
function require7(id,...deps){
 const n=graph7[id]
 for(const dep of deps)if(dep!==undefined&&dep>=0&&!n.need.includes(dep))n.need.push(dep)
}
const rankId7=(d,l)=>l>0?levels7[d][l-1]:-1
function baseGraph7(){
 const lists=[...tech,...canon,...branches.map(b=>b.list),...projects51.map(b=>b.list)]
 lists.forEach((list,d)=>{
  levels7[d]=list.map((name,i)=>{
   const id=node7(names7.has(name)?branches[d-26].name+' · '+name:name,field7[d],min(7,floor(i/2)+(d>=72?4:0)),-1,'rank')
   Object.assign(graph7[id],{d,l:i+1});return id
  })
 })
 for(const n of graph7){
  const {id,d,l}=n,i=l-1
  require7(id,rankId7(d,i))
  if(d<26){
   require7(id,rankId7(7,i-5),rankId7(13,i-6))
   if(i>=10&&![7,13,15].includes(d))require7(id,rankId7(15,i-5))
   if(d===15&&i===6)require7(id,rankId7(13,4),rankId7(16,2))
   if(d===3&&i===9)require7(id,rankId7(15,7),rankId7(9,5))
   if(d===1&&i===9)require7(id,rankId7(2,8),rankId7(9,6))
   if(d===10&&i===11)require7(id,rankId7(3,10),rankId7(22,7),rankId7(13,7))
   if(d===6&&i===10)require7(id,rankId7(18,6),rankId7(21,4))
  }else if(d<72){
   const b=branches[d-26]
   require7(id,rankId7(b.a,max(1,i)),rankId7(b.b,max(1,i-3)))
  }else{
   const z=projects51[d-72]
   require7(id,rankId7(26+z.a,i+3),rankId7(26+z.b,i+2))
  }
 }
 for(const p of plans){
  const id=node7(p.name,field7[p.d],min(7,floor(p.l/2)),4,'site')
  graph7[id].plan=p.id
  require7(id,rankId7(p.d,p.l))
 }
 for(const p of plans)for(const [name] of p.output){
  if(!goods7.has(name))node7(name,field7[p.d],min(7,floor(p.l/2)),foodSet.includes(name)?7:8,'stock')
  if(!raw.includes(name))graph7[goods7.get(name)].any.push(goods7.get(p.name))
 }
 const k=(name,g,e,...deps)=>{const id=node7(name,g,e);require7(id,...deps);featured7.push(id);return id}
 const o=(name,g,e,shape,...deps)=>{const id=node7(name,g,e,shape,'make');require7(id,...deps);featured7.push(id);return id}
 const rank=rankId7
 const kiln=k('陶坯干缩观察',2,0,rank(2,1)),wheel=o('手拨陶轮',3,1,1,kiln,rank(9,3)),slip=k('陶轮匀速修坯',2,1,wheel,rank(2,2))
 const vessel=o('刻度陶量器',0,1,0,slip,wheel),measure=k('谷物容重校验',0,1,vessel,rank(7,3))
 const seedBox=o('分仓种匣',0,2,0,measure,rank(0,4))
 k('种粮分仓留样',0,2,seedBox)
 const optics=k('透镜成像规律',1,3,rank(15,4),rank(2,8)),lens=o('研磨物镜',1,3,6,optics,rank(9,7))
 const scope=o('折射式望远镜',1,3,6,lens,rank(9,7)),clock=o('观测摆钟',1,3,6,rank(15,4),rank(9,5))
 k('恒星过中天测时',1,4,scope,clock,rank(16,5))
 const flow=k('流体力学',1,4,rank(15,8),rank(13,6)),lift=k('空气动力学',7,4,flow,rank(45,2))
 const dyn=k('飞行动力学',7,4,rank(15,7),rank(15,8),rank(13,6))
 const theory=k('动力飞行理论',7,4,lift,dyn)
 require7(rank(45,7),theory)
 require7(rank(4,13),theory)
 const timber=o('层压轻木梁',7,4,8,rank(9,8),rank(2,6))
 const alloy=o('轻合金型材',7,5,8,rank(2,13))
 const engine=o('航空发动机',7,5,6,rank(3,12),rank(9,8))
 const meter=o('飞行仪表组',7,5,6,rank(9,12),rank(15,8))
 const design=k('动力飞机设计',7,5,theory,rank(45,7))
 const proto=o('动力飞机原型',7,5,5,design,engine,meter)
 graph7[proto].any=[timber,alloy]
 const flight=k('试飞数据复核',7,5,proto,theory)
 const plane=o('动力飞机',7,5,5,flight,design,engine,meter)
 graph7[plane].any=[timber,alloy]
 require7(goods7.get('机场'),rank(45,8))
 const special=k('非常时期能源预算',11,4,rank(11,7),rank(3,7))
 const pulse=k('架空 · 星潮能理论',13,7,special,rank(15,9),rank(13,9))
 const ark=o('架空 · 逐浪远征艇',13,7,5,pulse,rank(9,9))
 k('脉冲远征纪要',13,7,ark)
 for(const [i,name] of words('石纹队旗 云羽队旗 铁环队旗 赤焰队旗 星辉队旗').entries()){
  const id=o(name,11,i+1,3,rank(64,[1,3,5,8,11][i]),rank(11,[1,2,4,6,8][i]))
  graph7[id].tier=i
 }
}
baseGraph7()
function addTrack7([g,e,name,shape,...concepts]){
 const root=rankId7(base7[g],[0,1,2,4,7,9,11,14][e])
 const track=[]
 const aviation=/飞机|航空|飞行|民航|机场|航天|卫星|宇航|轨道舱/.test([name,...concepts].join(' '))
 const put=(s,...parents)=>{
  const id=node7(s,g,e)
  require7(id,root,...parents);if(aviation)require7(id,names7.get("动力飞行理论"));track.push(id);return id
 }
 if(!name){
  for(const s of concepts)put(s)
 }else{
  const theory=put(concepts[0]),skill=put(concepts[1]),method=put(concepts[2],skill,theory)
  const p=node7(name==='飞机'?'通勤飞机':name,g,e,shape,'make')
  require7(p,method,skill)
  if(/飞机|客机/.test(name))require7(p,goods7.get('动力飞机'))
  if(/卫星|轨道舱/.test(name))require7(p,names7.get('人造卫星'))
  graph7[p].method=method
  graph7[p].any=(e<3?['木材','石料','黏土']:e<5?['木板','砖','工具','木材']:['零件','钢材','电力']).map(k=>goods7.get(k)).filter(i=>i!=null)
  track.push(p)
  if(concepts[3])put(concepts[3],p)
  if(concepts[4])put(concepts[4],p,track.at(-1))
 }
 tracks7.push(track)
}
for(const row of atlas7)addTrack7(row)
const lighting7=tracks7.find(path=>path.includes(goods7.get('电灯')))
const order7=[]
function validate7(nodes){
 const mark=new Uint8Array(nodes.length),path=[],result=[]
 function visit(i){
  if(!nodes[i])throw Error('Missing prerequisite '+i)
  if(mark[i]===1)throw Error('Cycle '+[...path.slice(path.indexOf(i)),i].map(j=>nodes[j].name).join(' → '))
  if(mark[i])return
  mark[i]=1;path.push(i)
  const n=nodes[i]
  for(const j of [...n.need,...n.any])visit(j)
  path.pop();mark[i]=2;result.push(i)
 }
 nodes.forEach((_,i)=>visit(i))
 return result
}
order7.push(...validate7(graph7))
for(const n of graph7)for(const j of [...n.need,...n.any])graph7[j].next.push(n.id)
const tracksByGroup7=groups7.map((_,g)=>tracks7.filter(a=>graph7[a[0]].g===g).sort((a,b)=>graph7[a[0]].era-graph7[b[0]].era))

// Legacy curricula remain compact prefix counters. Additional discoveries use a sparse bitset.
function band7(t,d){return d<12?t.lv:d<26?t.arts:d<72?t.craft:t.nx}
function slot7(d){return d<12?d:d<26?d-12:d<72?d-26:d-72}
function known7(t,id){
 const n=graph7[id],a=t.study7
 if(!n)return false
 if(n.mode==='rank')return band7(t,n.d)[slot7(n.d)]>=n.l
 if(n.mode==='site')return !!a?.sites[n.plan]
 if(n.mode==='stock')return (t.stock[n.name]||0)>0
 if(n.mode==='make')return !!a?.lots[id]?.qty
 return !!(a?.bits[id>>>5]&(1<<(id&31)))
}
function ready7(t,id){
 const n=graph7[id]
 const usable=i=>graph7[i].mode==='make'?condition7(t,i):known7(t,i)
 return n.need.every(usable)&&(!n.any.length||n.any.some(usable))
}
function allowed7(t,d,l){const id=levels7[d]?.[l];return id!=null&&ready7(t,id)}
function init7(t,inherit=false){
 if(t.study7)return t.study7
 const a=t.study7={bits:[],lots:{},sites:{},focus:[],depth:groups7.map(()=>0),courses:{},vault:[],history:[],legacy:[],stockFrom:{},visits:0}
 // Unverified inherited ranks remain documented, without granting their effects.
 for(const id of order7){
  const n=graph7[id]
  if(n.mode!=='rank'||!known7(t,id)||ready7(t,id))continue
  const b=band7(t,n.d),i=slot7(n.d)
  for(let j=n.l-1;j<b[i];j++)a.legacy.push(levels7[n.d][j])
  b[i]=n.l-1
 }
 t.gravity=t.arts[3]>=7
 return a
}
function restore7(){
 s.tally7=Object.keys(s.first7).filter(i=>graph7[i]?.mode==='study').length
 for(const t of s.towns){
  const a=init7(t)
  a.sites={}
  for(const b of buildings[t.id]||[])if(done(b))a.sites[b.type]=1
  if(t.airport)a.sites[byName['机场'].id]=1
 }
}
function bias7(t,g){return t.study7?.focus.includes(g)?1.32:1}
function interests7(t){
 const a=t.study7
 const scores=groups7.map((_,g)=>.22+randCell(t.id*41+g,s.seed)*1.15+(t.expertise.some(d=>field7[d]===g)?.64:0)+
  (field7[t.schoolOf+12]===g?.53:0)+(t.city?.focus?.some(d=>field7[d]===g)?.65:0))
 const reasons=groups7.map(()=> '地方学派与工匠传统')
 function boost(i,v,why){scores[i]+=v;if(v>.35)reasons[i]=why}
 if(t.water>18)boost(7,.83,'水道与船运需求')
 if(t.stone>24)boost(2,.71,'当地矿藏')
 if(t.foodLevel<.85)boost(0,1.55,'食物短缺')
 if(t.war!=null||t.repair>0){boost(11,2.25,'动员和灾后安置');boost(4,1.4,'应急能源');a.strain=8}
 if(a.strain){boost(11,.72,'战后重建');a.strain--}
 if(t.drought>.1||s.event?.town===t.id){boost(5,1.65,'灾害防备');boost(12,1.2,'气候压力')}
 if(t.poll>.28)boost(12,1.3,'环境污染')
 if(t.religion>=0){boost(9,t.faith,'信仰与艺术');if(sect(t)?.branch===1)boost(1,1,'历法学派')}
 if(t.open>.65)boost(8,.58,'开放交流')
 if(t.contact>0)boost(13,1.8,'星际接触')
 a.focus=groups7.map((_,i)=>i).sort((x,y)=>scores[y]-scores[x]).slice(0,3)
 a.why=a.focus.map(i=>reasons[i])
}
function note7(t,n,txt){
 const a=t.study7
 a.history.unshift([s.t,n.id,txt]);a.history.length=min(12,a.history.length)
 if(!s.first7[n.id]){
  s.first7[n.id]=[s.t,t.id]
  if(n.mode==='study')s.tally7++
  if(featured7.includes(n.id))record(t,n.shape<0?'验证':'制成',t.name+' · '+n.name,txt+'。前置成果为'+n.need.map(i=>graph7[i].name).join('、'))
 }
}
function learn7(t,id){
 const a=t.study7,n=graph7[id]
 if(n.mode!=='study'||known7(t,id)||!ready7(t,id))return false
 a.bits[id>>>5]=(a.bits[id>>>5]||0)|(1<<(id&31))
 a.depth[n.g]++
 note7(t,n,n.next.length?'验证完成，可继续研究'+graph7[n.next[0]].name:'经验已用于'+groups7[n.g])
 return true
}
function condition7(t,id){
 const lot=t.study7?.lots[id],n=graph7[id]
 return !!lot&&lot.qty>0&&lot.life>0&&lot.q>=2&&(n.era<5||t.grid>0||n.name==='架空 · 逐浪远征艇')
}
function showcase7(t,id){
 const a=t.study7
 a.vault=[id,...a.vault.filter(x=>x!==id)]
 if(a.vault.length>10)a.vault.length=10
}
function invent7(t,id){
 const n=graph7[id],a=t.study7
 if(n.mode!=='make'||!ready7(t,id)||!t.pop)return false
 if(n.era>=5&&!t.grid&&n.name!=='架空 · 逐浪远征艇')return false
 const prior=a.lots[id]
 if(prior?.qty&&prior.q===1&&prior.life>0){
  if(tday()<=prior.born)return false
  prior.q=2;prior.qty=2;showcase7(t,id)
  note7(t,n,'原型通过检验，投入使用');return true
 }
 if(prior?.life>0&&prior.qty>=2)return false
 const materials=n.era<3?['木材','石料','黏土']:n.era<5?['木板','砖','工具','木材']:['零件','钢材','电力']
 const used=materials.find(k=>bal(t,k)>=(n.era>=5&&k==='电力'?3:1))
 if(!used)return false
 withdraw(t,used,used==='电力'?3:1)
 if(prior?.from===t.id&&prior.life>0&&prior.q===2){prior.qty=2;showcase7(t,id);return true}
 a.lots[id]={from:t.id,born:tday(),q:1,qty:1,life:100,used}
 note7(t,n,'制成原型，等待复核');return true
}
function trade7(t,v,r){
 const a=t.study7,b=v.study7
 if(!a||!b||tday()%12||r.war!=null||r.suspend>s.t||!a.vault.length)return
 const plane=goods7.get('动力飞机')
 const id=condition7(t,plane)&&v.airport&&!condition7(v,plane)?plane:a.vault[(tday()/12+v.id)%a.vault.length]
 const lot=a.lots[id]
 if(!lot||lot.qty<2||lot.from!==t.id||!condition7(t,id)||b.lots[id]?.life>0||nation(v).cash<1)return
 const q=graph7[id]
 if(q.era>=5&&!v.grid)return
 lot.qty--;nation(t).cash++;nation(v).cash--
 b.lots[id]={...lot,qty:1,born:tday(),from:t.id}
 showcase7(v,id);note7(v,q,'成品来自'+t.name+'，未转移工艺')
 if(q.method!=null)b.sample=q.method
 if(id===plane)record(v,'进口',v.name+' 引入首架飞机','产地为'+t.name)
}
function stage7(t,id){
 const n=graph7[id],a=t.study7
 if(!n||!ready7(t,id))return false
 if(n.mode==='make')return invent7(t,id)
 if(known7(t,id))return false
 const count=(a.courses[id]||0)+1
 if(count>=((a.sample===id?1:2)+(n.era>=5?1:0))){delete a.courses[id];return learn7(t,id)}
 a.courses[id]=count;return true
}
function localStudy7(t){
 const a=t.study7||init7(t)
 if(!a.focus.length||tday()%36===0)interests7(t)
 if(tday()%6)return
 a.visits++
 const day=tday()
 if(day%12===0){
  a.sites={}
  for(const b of buildings[t.id])if(done(b))a.sites[b.type]=1
  if(t.airport)a.sites[byName['机场'].id]=1
  const z=a.depth
  a.practice=groups7.map(()=>0)
  if(z[5]+z[12]>6){t.drought=max(0,t.drought-.003);t.poll=max(0,t.poll-.001)}
  if(z[11]>4&&t.repair>0)t.repair=max(0,t.repair-1)
  if(z[9]>6&&t.religion>=0)t.open=clamp(t.open+.0008)
  if(z[10]>5)t.learning+=.09
  if(z[6]>5)t.edu=clamp(t.edu+.0003)
  for(const key in a.lots){
   const id=+key
   const l=a.lots[id]
   if(l.life>0&&condition7(t,id)){
    if(day-l.born>120)l.life--
    if(l.life)a.practice[graph7[id].g]++
   }
  }
 }
 // Ring scan for a ready milestone. Scarcity cannot block unrelated disciplines.
 for(let i=0;i<featured7.length;i++){
  const j=((a.milestone||0)+i)%featured7.length,id=featured7[j],n=graph7[id]
  if(n.mode==='study'&&known7(t,id))continue
  if(n.mode==='make'&&condition7(t,id)&&a.lots[id].qty>=2)continue
  if(stage7(t,id)){a.milestone=(j+1)%featured7.length;break}
 }
 // A powered settlement with paved roads can pursue street lighting within its research budget.
 let lighting=false
 if(t.grid&&t.lv[4]>=4&&!condition7(t,goods7.get('电灯'))){
  const next=lighting7.find(id=>graph7[id].shape>=0||!known7(t,id))
  lighting=stage7(t,next)
 }
 for(let k=lighting?1:0;k<1+min(4,floor(t.lv[7]/3));k++){
  const g=(a.visits+k)%3===0?(a.visits*5+k+t.id)%14:a.focus[((a.visits+k)%3-1+floor(a.visits/3))%3]
  const list=tracksByGroup7[g];if(!list.length)continue
  a.track??={}
  let j=a.track[g]??floor(randCell(t.id*17+g,s.seed)*max(1,list.length*.2))
  for(let tries=0;tries<5;tries++){
   const path=list[j%list.length]
   const id=path.find(id=>graph7[id].shape>=0?!condition7(t,id):!known7(t,id))
   if(id!=null&&stage7(t,id))break
   j=(j+1)%list.length
  }
  a.track[g]=j
 }
}
function gear7(t){
 const id=featured7.slice(-5).reverse().find(i=>condition7(t,i))
 return id==null?-1:graph7[id].tier
}
function report7(t){
 const a=t.study7
 return {name:t.name,id:t.id,inventory71:t.stock,active71:t.projects.map(p=>levels7[p.d]?.[p.l]).filter(Number.isInteger),levels:[...t.lv,...t.arts,...t.craft,...t.nx],stock:Object.keys(t.stock).filter(k=>t.stock[k]>0),grid:t.grid,...a}
}
function progress7(towns){return {discoveries:Object.keys(s.first7||{}).length,products:towns.reduce((v,t)=>v+Object.keys(t.study7.lots).length,0),profiles:new Set(towns.map(t=>t.study7.focus.join())).size}}
