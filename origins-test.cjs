const fs=require('fs'),cp=require('child_process')
const src=['common.js','atlas.js','knowledge.js','stories.js','society.js','sim.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')
if(process.argv[2]){
 global.importScripts=global.postMessage=()=>{}
 new Function('seed','rev',src.replace('||51 : 53','||51 : '+process.argv[3])+'\n('+test.toString()+')()')(...process.argv.slice(2).map(Number))
}else{
 const rows=[],jobs=[]
 for(let i=1;i<=12;i++)for(let rev of [52,53])jobs.push([i,rev])
 async function work(){
 while(jobs.length){
 const job=jobs.shift()
 const r=await new Promise((resolve,reject)=>cp.execFile(process.execPath,[__filename,...job],{windowsHide:true},(err,o)=>err?reject(err):resolve(JSON.parse(o))))
 rows.push(r);console.log(JSON.stringify(r))
 }}
 Promise.all(Array.from({length:4},work)).then(()=>{
 for(let rev of [52,53]){
 const sub=rows.filter(r=>r.rev===rev)
 if(sub.length!==12||sub.some(s=>s.alive!==3))throw Error('starting settlements lost')
 console.log(rev,Object.fromEntries(['mean','near','contact','trade','alive','count','land'].map(k=>[k,Math.round(sub.reduce((n,r)=>n+r[k],0)/sub.length*100)/100])))
 }
 })
}
function test(){
 init(seed,null,seed%3!==0)
 const [a,b,c]=s.towns,d=[dist(a,b),dist(a,c),dist(b,c)]
 const stats={seed,rev,mean:Math.round((d[0]+d[1]+d[2])/3),near:Math.round(min(...d)),land:Number(m.zone[cell(a)]===m.zone[cell(b)])}
 for(let day=6;day<=720;day+=6){
 advance(6*D)
 if(s.routes.length)stats.contact??=day
 if(s.stats.trade)stats.trade??=day
 }
 stats.alive=s.towns.slice(0,3).filter(t=>t.pop).length
 stats.count=s.stats.trade
 console.log(JSON.stringify(stats))
}
