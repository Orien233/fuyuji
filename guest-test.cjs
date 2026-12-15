// Compare the full world state, excluding only the visitor journal.
const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto')
global.importScripts=global.postMessage=()=>{}
const src=['common.js','atlas.js','knowledge.js','pixel.js','guest-art.js','guest-life.js','stories.js','society.js','sim.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const run=new Function('seed','count','hash','assert',src+'\nreturn ('+check.toString()+')()')
const prior=['common.js','atlas.js','knowledge.js','stories.js','society.js','sim.js'].map(p=>require('child_process').execFileSync('git',['show','v7.1:'+p],{encoding:'utf8',maxBuffer:8e6})).join('\n')
const reference=new Function('seed','hash',prior+'\ninit(seed,null,true);const out=[];for(let day=1;day<=480;day++){advance(D);if(day%60===0)out.push(hash(JSON.stringify(s)))}return out')
for(const seed of [13,37]){
 const empty=run(seed,0,hash,assert),full=run(seed,5,hash,assert)
 assert.deepEqual(full,empty);assert.deepEqual(full,reference(seed,hash))
 console.log('world unchanged',seed,empty.at(-1))
}
function check(){
 init(seed,null,true)
 const hashes=[]
 const cmd=Guests72.command
 for(let i=0;i<count;i++)cmd({op:'add',town:i%3,name:'行者'+i,interest:i,code:examples72[i%3].code,item:examples72[i+3].code})
 if(count)assert.throws(()=>cmd({op:'add'}),/最多/)
 for(let day=1;day<=480;day++){
  advance(D)
  if(count&&day===10){
   cmd({op:'teleport',uid:1,town:2,fixed:true})
   assert.equal(s.travellers72[0].town,2)
   cmd({op:'equip',uid:1,item:examples72[8].code})
   assert.throws(()=>cmd({op:'equip',uid:1,item:'invalid'}))
  }
  if(day%60===0){
   assert.equal(typeof s.visitors,'number')
   const {travellers72,...rest}=s
   hashes.push(hash(JSON.stringify(rest)))
   if(count)assert.equal(travellers72.length,5)
  }
 }
 if(count){
  const q=s.travellers72
  assert(q.every(t=>t.notes.length<=200&&t.milestones.length))
  assert(q.some(t=>t.friends.length)&&q.some(t=>t.jobs.length))
  assert(q.some(t=>t.visits.length>1&&t.uid!==1))
  const saved=JSON.stringify(q)
  const contact=s.visitors
  Guests72.restore()
  assert.equal(s.visitors,contact)
  assert.deepEqual(JSON.parse(JSON.stringify(s.travellers72)),JSON.parse(saved))
  console.log('journals',s.travellers72.map(t=>[t.visits.length,t.friends.length,t.jobs.length,t.notes.length]))
  const id=s.travellers72[0].town;s.towns[id].pop=0;Guests72.update()
  assert.notEqual(s.travellers72[0].town,id)
  for(const t of s.towns)t.pop=0
  Guests72.update();Guests72.update();assert(s.travellers72.every(t=>t.town===-1))
  cmd({op:'remove',uid:3});assert.equal(s.travellers72.length,4)
  s.travellers72[0].code='not valid';Guests72.restore();assert.equal(s.travellers72.length,3)
 }
 return hashes
}
