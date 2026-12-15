// Offline compiler. Never imported by the game.
const fs=require('fs'),dir='.check-codex7/',read=p=>fs.readFileSync(p,'utf8')
const setup=read('common.js')+'\n'+read('knowledge.js')
const make=rows=>new Function('atlas7',setup+'\nreturn {graph7,groups7,quota7,goal7,names7,goods7,shapes7}')(rows)
const {graph7,groups7,quota7,goal7,names7,goods7,shapes7}=make([])
const names=new Set([...names7.keys(),...goods7.keys()])
const reserved=new Set(names)
const pool=groups7.map(()=>[]),extra=pool.map(()=>[]),seen=new Set()
let reviews=0,rawCount=0
const bad=/火药|武器|炸|枪|刀剑|毒|核[能弹裂]|导弹|火箭|炮|弹药|弩|陷阱|军械|地雷|兵器|步枪|穿甲|侵入|漏洞|密码破|病原|致病|病毒|细菌|菌株|培养基|基因|杀菌|抗生素|药方|疫苗|传染|手术|伤口|疫病|弓箭|海洛因|伪造|致幻|针灸|止血|感染|止痛|治疗|消炎|退烧|驱虫|放血|避孕|壮阳|手榴|防空|雷达|爆|铀|石矛|长矛|砍刀|剑|弓弦|枪|作战|战术|瞄准|投石|刺杀|处刑|致死|刑具|祭品|迷药|核反|无人机|伪装|鱼雷|攻城|战车|弩|箭|杀伤|卫星侦察|步兵|重甲|燃烧瓶/
const clean=s=>/^[\u3400-\u9fff]{2,16}$/.test(s)&&!bad.test(s)
const rows=[]
for(let i=0;i<280;i++){
 let p=dir+i
 if(!fs.existsSync(p+'.txt')||!fs.existsSync(p+'.review'))continue
 reviews++
 const review=read(p+'.review')
 for(let l of read(p+'.txt').split(/\n/)){
  const [name,e,...tail]=l.trim().replace(/^[\d.、\s-]+/,'').split('|').map(s=>s.trim())
  if(tail.length!==6||!/^[0-7]$/.test(e)||bad.test(l)||!clean(name)||review.includes(name))continue
  let shape=shapes7.indexOf(tail.pop())
  if(shape<0||tail.some(s=>!clean(s))||new Set(tail).size!==5)continue
  let g=i<168?Math.floor(i/12):Math.floor((i-168)/8),era=+e
  if(/电动|电气|电灯|电话|电子|无线电|广播|电报/.test(l))era=Math.max(5,era)
  if(/数字|软件|传感器|卫星|激光|光纤|芯片|计算机|智能|互联网|网络|太阳能电池|高速铁路/.test(l))era=Math.max(6,era)
  if(/架空|星际|行星际|反重力|曲速|星门|全息|外星/.test(l))era=7
  if(/航空|飞机|民航|机场|机翼|飞行器/.test(l))era=Math.max(5,era)
  if(/蒸汽|火车|铁路|内燃/.test(l))era=Math.max(4,era)
  if(/火铳|核武|弓|弩|枪|军用|火器|火绳|毒|雷管|战斗|绞刑|惩罚/.test(l))continue
  rows.push({g,era,name,shape,tail,i,seq:rawCount++})
 }
}
rows.sort((a,b)=>a.seq%27-b.seq%27||a.i-b.i)
for(let {g,era,name,shape,tail} of rows){
 if(tail.every(x=>!reserved.has(x))&&!reserved.has(name)&&!seen.has(name)){
  pool[g].push([g,era,name,shape,...tail])
  for(let k of [name,...tail])reserved.add(k)
  seen.add(name)
 }
}
let stock=quota7.map((v,g)=>v-graph7.filter(n=>n.g===g&&n.shape>=0).length)
let left=goal7.map((v,g)=>v-graph7.filter(n=>n.g===g&&n.shape<0).length)
for(let {g,era,name,shape,tail} of rows){
 if(pool[g].length>=stock[g]||reserved.has(name))continue
 const rest=tail.filter(x=>!reserved.has(x))
 if(rest.length>=3){
  pool[g].push([g,era,name,shape,...rest])
  for(let k of [name,...rest])reserved.add(k)
 }
}
const spare=[]
for(const [g,list] of pool.entries()){
 const ranked=list.slice().sort((a,b)=>a[1]-b[1])
 const picks=new Set(Array.from({length:Math.min(stock[g],list.length)},(_,i)=>ranked[Math.floor(i*ranked.length/stock[g])]))
 pool[g]=[...picks].sort((a,b)=>(a[1]>=4)-(b[1]>=4))
 spare.push(...ranked.filter(q=>!picks.has(q)))
}
for(let g=0;g<14;g++){
 const similar=[[12,2,5],[13,8],[3,5,4],[2,4,7],[3,2],[12,3],[0,9,12],[3,4],[1,3],[10,11],[9,11],[10,9],[5,0],[1,8]]
 for(let k of similar[g])for(let r of spare)if(r[0]===k&&pool[g].length<stock[g]&&!r.used){r.used=true;pool[g].push([g,...r.slice(1)])}
}
const chosen=new Set(names)
for(let g=0;g<14;g++){
 let num=left[g]
 for(let [i,row] of pool[g].entries()){
  const amount=Math.max(3,Math.min(row.length-4,Math.ceil(num/(stock[g]-i))))
  row.length=4+amount;num-=amount
  for(const s of [row[2],...row.slice(4)])chosen.add(s)
 }
 left[g]=num
}
for(const {g,era,tail} of rows)for(let s of tail){
 if(chosen.has(s)||left[g]<=0)continue
 extra[g].push([g,era,'',-1,s]);left[g]--;chosen.add(s)
}
console.log({reviews,rawCount,short:stock.map((n,i)=>n-pool[i].length),left})
if(left.some(Boolean)||stock.some((n,i)=>n!==pool[i].length))process.exit(1)
const stages=[[2500,400],[5000,1000],[7500,1500],[10000,2000]]
const output=[]
const interleave=arr=>arr.flatMap(a=>a.map((r,i)=>[r,i/a.length])).sort((a,b)=>a[1]-b[1]).map(([r])=>r)
const items=interleave(pool),supp=interleave(extra)
let n=names7.size,p=goods7.size
for(let stage=0;stage<4;stage++){
 const [tn,tp]=stages[stage]
 while(p<tp){
  let r=items.shift()
  while(n+r.length-4+(tp-p-1)*3>tn&&r.length>7){
   const s=r.pop();supp.push([r[0],r[1],'',-1,s])
  }
  n+=r.length-4;p++;output.push(r)
 }
 while(n<tn){if(!supp.length)throw Error('missing concepts');output.push(supp.shift());n++}
 if(n!==tn)throw Error('stage count '+n)
 const result=make(output)
 if(result.names7.size!==tn||result.goods7.size!==tp)throw Error('count mismatch')
 fs.writeFileSync(dir+'atlas'+stage+'.js','// Reviewed offline catalogue · stage '+stage+'\nconst atlas7=[\n'+output.map(a=>JSON.stringify(a)).join(',\n')+'\n]\n')
 console.log(stage,n,p,result.graph7.filter(r=>r.era<4&&r.shape<0).length)
}
