const fs=require('fs'),assert=require('node:assert/strict'),cp=require('node:child_process')
global.importScripts=global.postMessage=()=>{}
const current=['common.js','pixel.js','guest-life.js','atlas.js','knowledge.js','stories.js','society.js','sim.js'].map(k=>fs.readFileSync(k,'utf8')).join('\n')
const old=(v,k)=>cp.execFileSync('git',['show',v+':'+k],{encoding:'utf8'})
for(const tag of ['v5.1','v5.2','v6.0','v6.1','v6.2','v6.3','v6.4','v6.5','v6.6','v6.7','v6.8','v6.9','v7.0','v7.1','v7.2']){
 const html=tag==='v5.1'?old(tag,'index.html'):''
 const code=html?html.split('<script id="common">')[1].split('</script>')[0]+'\n'+html.split('<script id="sim" type="text/plain">')[1].split('</script>')[0]:
 (tag==='v7.2'?['common.js','pixel.js','guest-life.js','atlas.js','knowledge.js','stories.js','society.js','sim.js']:['v6.7','v6.8','v6.9','v7.0','v7.1'].includes(tag)?['common.js','atlas.js','knowledge.js','stories.js','society.js','sim.js']:['v6.2','v6.3','v6.4','v6.5','v6.6'].includes(tag)?['common.js','stories.js','society.js','sim.js']:['common.js','sim.js']).map(k=>old(tag,k)).join('\n')
 const [world,map]=new Function(code+'\ninit(13,null,true);advance(48*D);return [JSON.stringify(s),m.z]')()
 new Function('assert','world','map',current+'\n'+`
  const prev=JSON.parse(world),contactValue=prev.visitors
  const bits=prev.towns.map(t=>t.study7?.bits?.slice())
  init(13,prev);assert.deepEqual(m.z,map);assert.equal(s.visitors,contactValue)
  bits.forEach((a,i)=>{if(a)assert.deepEqual(a,s.towns[i].study7.bits)})
  advance(120*D);assert(total5()>0)
  for(let t of s.towns.filter(t=>t.pop&&t.city)){
   assert(t.city.voices.every(Number.isFinite))
   assert(Number.isFinite(t.city.need+t.unrest+t.city.rent))
  }
 `)(assert,world,map)
 console.log(tag,'migrated')
}
new Function('assert',current+'\n('+verify.toString()+')()')(assert)
function verify(){
 init(813,null,true);advance(12*D)
 assert.equal(tales.length,120)
 const ids=new Set(),texts=new Set()
 for(const b of tales){
  assert(!ids.has(b.id));ids.add(b.id)
  assert.equal(b.nodes.length,5)
  for(let [,body] of b.nodes){assert(!texts.has(body));texts.add(body)}
  assert(taleIndex[b.min].includes(b))
 }
 let t=s.towns[0],n=nation(t),o=nation(s.towns[1])
 const seedState=JSON.stringify(s)
 for(const path of [1,2]){
  init(813,JSON.parse(seedState));t=s.towns[0]
  t.city.thread={id:'1-0',actor:0,step:0};t.city.next=0
  chronicle(t)
  s.t+=12*D;t.city.thread.path=path;t.city.thread.step=2
  chronicle(t);assert(!t.city.thread)
  assert(s.archive.at(-1).txt.includes(tales.find(x=>x.id==='1-0').nodes[path+2][0]))
 }
 n=nation(t);o=nation(s.towns[1])
 const total=total5(),cash=n.cash+o.cash
 reunite(n,o)
 assert.equal(total,total5());assert.equal(t.country,s.towns[1].country)
 assert.equal(cash,n.cash+o.cash)
 assert(!/围火|围炉|夜火旁/.test(JSON.stringify(tales)))
 s.log.unshift({tag:'围炉',txt:'众人围火换口粮'})
 restoreText()
 assert(!/围火|围炉/.test(JSON.stringify(s.log)))
 init(813,JSON.parse(seedState))
 const [a,b]=s.towns
 const r={a:a.id,b:b.id,road:[cell(a),cell(b)],tension:1,war:null,flow:0}
 s.routes.push(r)
 diplomacy(a,b,r)
 assert(r.war!=null)
 const e=s.archive[r.war]
 assert.equal(e.battle.phase,'集结')
 assert.equal(s.log.find(q=>q.txt===e.txt).id,e.id)
 s.t+=D;diplomacy(a,b,r)
 assert.equal(e.battle.phase,'行进')
  s.t+=D;diplomacy(a,b,r)
  assert.equal(r.phase,'交战')
  const troops=[...a.soldiers,...b.soldiers].map(i=>projectedPerson(s.people[i]))
  assert(troops.every(p=>p.army&&p.inside===-1&&p.action!=='随军行动'))
  assert.equal(new Set(troops.map(p=>p.x+','+p.y)).size,troops.length)
  s.t+=D;r.mediation=true;diplomacy(a,b,r)
 assert.equal(e.battle.phase,'调停')
 assert(e.battle.sides.every(side=>side.kit&&side.left>=0))
 assert.equal(e.battle.sides.reduce((z,h)=>z+h.loss,0),r.deaths)
 passage(b,a,'重建',8,0,null,[s.people[0]])
 assert.deepEqual(journeys.at(-1).road,[cell(b),cell(a)])
 publish(true);assert.equal(journeys.length,0)
 const owners=s.towns.map(t=>t.country)
 s.t=108*D
 for(const n of s.states){
  n.reputation=.9
  n.partners=s.states.filter(q=>q!==n).map(q=>({id:q.id,trust:.98,grudge:0,kind:'友好条约'}))
 }
 assemblies()
 assert(joined(nation(a),nation(b)))
 assert.deepEqual(owners,s.towns.map(t=>t.country))
 assert(s.councils[0].ballot)
 // A consolidated realm with peripheral unrest can split without losing its population.
 init(813,JSON.parse(seedState))
 const core=s.towns[0],empire=nation(core),before=total5()
 for(const q of s.towns.slice(1)){nation(q).end=s.t;q.country=empire.id;q.unrest=.6}
 empire.members=s.towns.length;empire.burden=.7
 s.t=300*D
 for(let i=0;i<30&&s.states.length===3;i++){
  s.t+=12*D
  for(const q of s.towns.slice(1))provincialPressure(q,core,empire)
  devolve(empire,s.towns)
 }
 assert.equal(new Set(s.towns.map(q=>q.country)).size,2)
 assert.equal(total5(),before)
 console.log('catalog, wars, migration and councils passed')
 init(813,null,true)
 advance(24);nightPositions()
 const first=active.map(projectedPerson)
 assert.equal(first.filter(p=>p.pose==='guard').length,3)
 assert.equal(first.filter(p=>p.pose==='mat').length,33)
 advance(9);nightPositions()
 assert(!active.map(projectedPerson).some(p=>p.pose==='guard'&&first[p.id].pose==='guard'))
 advance(11);nightPositions();assert(!bivouacs.size)
 for(const p of plans)if(p.form!=='家')assert(soundCues[p.name],p.name)
 let jobs=0
 for(let i=0;i<80;i++){
  advance(20)
  for(const p of active)if(p.job?.k==='work'){
   const q=projectedPerson(p)
   assert(q.pose==='shift'&&q.inside===-1&&q.sound)
   const b=s.buildings[p.work]
   assert(b.on&&b.town===p.town)
   jobs++
  }
  advance(28)
 }
 assert(jobs>0);console.log('observable shifts',jobs)
  init(37,null,true)
  advance(24*D)
  assert(active.filter(p=>p.home>=0).length>active.length*.75)
  for(const b of s.buildings.filter(isHome))assert(active.filter(p=>p.home===b.id).length<=beds(b))
  advance(216*D)
  const clashes=s.archive.filter(e=>e.battle?.sides.every(side=>side.start<10))
  assert(clashes.length>0)
  for(const e of clashes)assert(e.battle.steps.at(-1)[0]-e.battle.started<=4)
  const town=s.towns[0],walker=regions[0][0]
  walker.home=-1;walker.job=null;town.urban=true;town.soldiers=[]
  s.t=days(s.t)*D+42;nightPositions()
  assert.equal(projectedPerson(walker).pose,'wander')
  town.lampDay=1;town.grid=1;town.lv[4]=4
  const lamp=goods7.get('电灯')
  town.study7.lots[lamp]={qty:1,life:30,q:1}
  assert(!cityView(town).litLamp)
  town.study7.lots[lamp].q=2;assert(cityView(town).litLamp)
  town.grid=0;assert(!cityView(town).litLamp)
  console.log('shelter, lamps and short conflicts passed',clashes.length)
}
