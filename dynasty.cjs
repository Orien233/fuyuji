const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict')
global.importScripts=global.postMessage=()=>{}
const ref=process.argv[2]
const code=['common.js','atlas.js','knowledge.js','stories.js','society.js','sim.js'].filter(f=>!ref.startsWith('v6.')||ref>='v6.7'||!['atlas.js','knowledge.js'].includes(f)).map(f=>ref==='local'||ref==='candidate'?fs.readFileSync(f,'utf8'):cp.execFileSync('git',['show',ref+':'+f],{encoding:'utf8'})).join('\n')
new Function('assert','fs',code+'\n('+run.toString()+')()')(assert,fs)
function run(){
 const seed=+process.argv[3],limit=+process.argv[4],file='.check-'+process.argv[2]+'-'+seed+'.csv'
 init(seed,null,seed%3!==0)
 fs.writeFileSync(file,'')
 let prev=0,merged=0,splits=0,peace=0
 for(let d=0;d<limit;d+=50){
  advance(50*D)
  const live=s.towns.filter(t=>t.pop||t.extra),n=new Set(live.map(t=>t.country))
  for(let e of s.archive.slice(prev)){
   if(e.tag==='统一'||e.tag==='吞并')merged++
   if(e.tag==='独立'||e.tag==='分治')splits++
   if(e.tag==='统一')peace++
  }
  prev=s.archive.length
  assert(live.every(t=>Number.isFinite(t.census)&&!nation(t).end))
  const counts=[...n].map(i=>live.filter(t=>t.country===i).length)
  fs.appendFileSync(file,[seed,d+50,live.length,n.size,Math.max(...counts),merged,splits,peace,s.warCount,total5(),s.councils?.length||0,s.councils?.find(c=>c.kind==='世界议会')?.members.length||0].join(',')+'\n')
 }
}
