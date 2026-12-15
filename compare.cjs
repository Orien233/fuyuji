const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict')
const [ref,limit,...seeds]=process.argv.slice(2)
if(seeds.length>1){
 let active=0
 function go(){
  while(seeds.length&&active<4){
   active++
   cp.spawn(process.execPath,[__filename,ref,limit,seeds.shift()],{stdio:'inherit',windowsHide:true}).on('exit',code=>{if(code)process.exitCode=1;active--;go()})
  }
 }
 go()
}else{
 global.importScripts=global.postMessage=()=>{}
 const files=['common.js','stories.js','society.js','sim.js']
 if(ref!=='v6.6')files.splice(1,0,'atlas.js','knowledge.js')
 const src=files.map(k=>ref==='local'?fs.readFileSync(process.env.ISLE_ATLAS&&k==='atlas.js'?process.env.ISLE_ATLAS:k,'utf8'):cp.execFileSync('git',['show',ref+':'+k],{encoding:'utf8',maxBuffer:8e6})).join('\n')
 new Function('seed','limit','ref','fs','assert',src+'\n('+inspect.toString()+')()')(+seeds[0],+limit,ref,fs,assert)
}
function inspect(){
 const machine=tech[9].indexOf('机床')+1,steam=tech[9].indexOf('蒸汽机')+1
 init(seed,null,seed%3!==0)
 const start=performance.now(),res={seed,ref}
 for(let day=12;day<=limit;day+=12){
  advance(12*D)
  const towns=s.towns.filter(q=>q.pop)
  if(!towns.length)break
  if(towns.some(t=>t.lv[9]>=machine&&(t.lv[9]>=steam||t.grid)))res.industry??=day
  if(towns.some(t=>t.airport))res.air??=day
  if(typeof condition7==='function'&&towns.some(t=>condition7(t,goods7.get('动力飞机'))))res.plane??=day
  if(day%600===0||day===+limit){
   assert(towns.every(t=>Number.isFinite(t.census)&&!nation(t).end))
   Object.assign(res,{day,towns:towns.length,countries:new Set(towns.map(t=>t.country)).size,ms:Math.round(performance.now()-start),known:Object.keys(s.tech).length})
   if(typeof progress7==='function')Object.assign(res,progress7(towns))
   fs.writeFileSync('.check-'+ref+'-'+seed+'.json',JSON.stringify(res))
  }
 }
 console.log(JSON.stringify(res))
}
