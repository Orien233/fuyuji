const fs=require('fs'),assert=require('assert/strict')
global.importScripts=global.postMessage=()=>{}
const code=['common.js','atlas.js','knowledge.js','stories.js','society.js','sim.js'].filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n')
new Function('assert',code+'\n('+run.toString()+')()')(assert)
function run(){
 const [first,last,daysToRun]=process.argv.slice(2).map(Number)
 for(let seed=first;seed<=last;seed++){
  init(seed,null,seed%3!==0)
  assert.equal(s.towns.length,3)
  for(let p of s.towns)for(let q of s.towns)if(p!==q)assert(dist(p,q)>W*.1)
  let river=0,land=0,wide=0
  const widths=new Uint16Array(W)
  for(let i=0;i<N;i++){
   if(m.z[i]>=3)land++
   let x=i%W
   if(m.z[i]===2){river++;widths[x]++}else widths[x]=0
   if(widths[x]>=10&&x>=9&&widths.subarray(x-9,x+1).every(n=>n>=10))wide++
  }
  assert(!wide)
  for(let d=0;d<=daysToRun;d+=100){
   if(d)advance(D*100)
   assert(total5()>0)
   for(let t of s.towns)assert(Number.isFinite(t.census+t.eco+t.unrest))
   if(!d||d%600===0||d===daysToRun) console.log([seed,d,(river/land*100).toFixed(2),total5(),s.towns.length,Object.keys(s.tech).length,s.warCount,s.towns.reduce((a,t)=>a+t.chron.length,0),s.archive.filter(e=>e.tag==='纪事').length,s.states.filter(n=>!n.end).length].join(','))
  }
 }
}
