const fs=require('node:fs'), assert=require('node:assert/strict')
global.postMessage=()=>{}
global.importScripts=()=>{}
const code=['common.js','sim.js'].map(k=>fs.readFileSync(k,'utf8')).join('\n')
eval(code+'\n('+run.toString()+')()')
function run(){
 for(let seed=1;seed<=Number(process.argv[2]||4);seed++){
  init(seed,null,seed%3!==0)
  assert.equal(s.towns.length,3)
  assert.equal(active.length,36)
  let origins=m.camps.map(c=>c[0])
  for(let p of origins)for(let q of origins)if(p!==q)assert(dist(p,q)>W*.1)
  let river=0,land=0,block=0
  for(let i=0;i<N;i++){
   if(m.z[i]>=3)land++
   if(m.z[i]!==2)continue
   river++
   if(i%W>9&&i>W*9&&Array.from({length:100},(_,j)=>m.z[i-j%10-floor(j/10)*W]===2).every(Boolean))block++
  }
  assert.equal(block,0)
  advance(D*Number(process.argv[3]||240))
  assert(total5()>0)
  for(const t of s.towns)assert(Number.isFinite(t.census+t.eco+t.unrest))
  console.log({seed,riverPercent:round(1000*river/land)/10,pop:total5(),towns:s.towns.length,tech:Object.keys(s.tech).length,war:s.warCount,paths:s.towns.map(t=>t.chron.length).reduce((a,b)=>a+b),culture:s.towns[0].customs?.length})
 }
}
