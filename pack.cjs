const fs=require('fs'),assert=require('assert/strict')
const root='.check-v2/'
const ages=[
 '12111111222222222222','01222222333344445566','01222223333344555667',
 '012222233333445566','01222222333334455667','012233334566','0122334556'
]
const stories=[],seen=new Set()
for(const [g,row] of ages.entries()) for(let i=0;i<row.length;i++){
 const id=g+'-'+i
 const [group,index,name,nodes]=JSON.parse(fs.readFileSync(root+id+'.json','utf8'))
 if(id==='1-0'&&nodes[3][0]==='债缚猎人')[nodes[3],nodes[4]]=[nodes[4],nodes[3]]
 const edits={
  '0-5':['果园积水','合挖排洪沟','私引渠水','补坎分果','好水独占'],

  '2-13':['死亡簿上的疑点','工友合筹调查费','药铺竞买记录','互助会核对病案','死因记录封存'],
  '3-17':['合成公民候诊','邻里拼车送医','转卖诊所号源','互助接送','调度权易手']
 }
 if(edits[id])nodes.forEach((p,j)=>p[0]=edits[id][j])
 assert.equal(group,g);assert.equal(i,index)
 assert.equal(nodes.length,5)
 let min=Number(row[i])
 const txt=nodes.flat().join('')
 if(/里正|衙门|官府|县令|县衙|官差|地契|朝廷|银两|书院|大臣|税吏|私塾|账本|粮税|庄园|官员/.test(txt))min=Math.max(2,min)
 if(/蒸汽|火车|铁路|工厂|工会|报社/.test(txt))min=Math.max(4,min)
 if(/电力|电网|无线电|汽车|电视|电灯|电话/.test(txt))min=Math.max(5,min)
 if(/数字化|人工智能|算法|网络平台|软件|芯片|互联网/.test(txt))min=Math.max(6,min)
 for(let [title,body] of nodes){
  assert(!seen.has(body)&&!/[<>&{}]/.test(title+body),id)
  seen.add(body)
 }
 stories.push({id,g,name,min,max:Math.min(7,min<4?Math.min(min+2,3):min+1),nodes})
}
assert.equal(stories.length,120)
console.log('preindustrial',stories.filter(b=>b.min<4).length*5)
console.log(stories.map(b=>b.name+b.min).join(' '))
fs.writeFileSync('stories.js','// Validated DeepSeek story data. Plain strings only.\nconst tales=[\n'+stories.map(b=>JSON.stringify(b).replaceAll('围着火堆哭','饿得直哭').replaceAll('火边守约','守约分肉').replaceAll('众人围火换口粮','邻户合议分粮').replaceAll('夜火边','夜市上').replaceAll('夜火旁轮流治伤','乡邻轮流治伤').replaceAll('火塘边的看秤伙计','货栈的看秤伙计')).join(',\n')+'\n]\n')
