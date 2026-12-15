// The catalogue is static. Only local knowledge and provenance cross the worker boundary.
const placement7=words('作坊案头 居民手持 学者案头 居民穿戴 聚落地标 运输站场 观测台 集市摊位 工坊材料架')
const motifs7=['熏陶','织梭','水轮','风帆','观星','灯火','升降','雕刻','传动','旋盘','卷轴','波纹']
const pigment7=words('#df9a4e #80bed9 #a3acb9 #cb7f59 #ffd75f #cfbe93 #94d7b0 #7095cd #74d6df #dd82a4 #e8c475 #af8093 #7cb875 #b699ef')
const masks7=[
 ['..2222..','...11...','..1111..','.111111.','.211111.','.211111.','..1111..','..2222..'],
 ['....222.','...22222','...22122','....11..','...11...','..11....','.11.....','11......'],
 ['.222222.','21111112','21221212','21111112','21211212','21111112','21111112','.222222.'],
 ['.21..12.','11122111','11111111','21111112','..1221..','..1111..','..1111..','..2222..'],
 ['...22...','..2222..','.222222.','22222222','.111111.','.121121.','.111111.','22222222'],
 ['..222...','.21112..','.211122.','..11111.','22222222','.111111.','..2112..','..2..2..'],
 ['..2112..','.211112.','21122112','21121112','.211112.','..2112..','...22...','.222222.'],
 ['..12.11.','...21...','.111111.','12111111','12111111','11111111','.111111.','..1111..'],
 ['....22..','...2112.','..211112','.2111122','21111221','22112211','1222211.','.1111...']
]
const special7=new Set([...featured7.filter(i=>graph7[i].shape>=0),...plans.filter(b=>b.form!=='家').map(b=>goods7.get(b.name))])
const namedMasks7=[
 [/飞机|客机/,['...22...','...11...','..2112..','.111111.','11111111','...11...','..2112..','..1111..']],
 [/车|机车/,['...22...','..1112..','.12112..','11111112','12212111','11111111','.22..22.','.11..11.']],
 [/舟|船|艇|渡轮/,['...2....','...21...','..1211..','.112111.','...2....','22222222','.111111.','..1111..']],
 [/望远|镜筒/,['......22','....2112','..21112.','21112...','12.2....','..212...','..1.1...','.2...2..']],
 [/钟|表盘|陶轮/,['..2222..','.211112.','21121112','21121112','21112212','21111112','.211112.','..2222..']],
 [/队旗/,['122222..','12111122','12122111','12111122','122222..','1.......','1.......','1.......']],
 [/纸|历书|书卷|经卷/,['.222222.','21111112','.12221..','.11111..','.12221..','.11111..','21111112','.222222.']],
 [/灯|烛/,['...2....','..222...','...2....','..111...','.12121..','.12121..','..111...','.22222..']],
 [/桥/,['........','..2112..','.21..12.','21....12','22222222','11111111','.1....1.','.1....1.']],
 [/塔|观测台/,['...2....','..222...','.21212..','..111...','..121...','.11111..','.12121..','2222222.']]
]
const silhouette7=graph7.map(n=>n.shape<0?null:namedMasks7.find(([re])=>re.test(n.name))?.[1]||masks7[n.shape])
function emblem7(c,n,x,y,time=0){
 if(!n||n.shape<0)return
 const col=pigment7[n.g],mask=silhouette7[n.id],ink='#24313b'
 const seq=n.id
 c.save();c.translate(round(x),round(y))
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(mask[i][j]!=='.'){
  rect(c,j*2-9,i*2-17,4,4,ink)
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const k=mask[i][j];if(k!=='.')rect(c,j*2-8,i*2-16,2,2,k==='2'?'#ffda94':col)
 }
 // Two rows of inlaid marks give different objects distinct patterns at native scale.
 for(let i=0;i<14;i++)rect(c,i%7*2-7,-3+floor(i/7)*2,2,2,seq&(1<<i)?'#ffeaa2':ink)
 if(time&&special7.has(seq)&&fx&&!sleepMode){
  const u=(time*(.31+seq%7*.022)+seq*.11)%1,f=sin(u*pi*2),k=/水|磨|轮/.test(n.name)?2:/窑|炉|冶/.test(n.name)?0:/织|布|纱/.test(n.name)?1:/塔|星|望远/.test(n.name)?4:/港|船|艇/.test(n.name)?11:/矿|井/.test(n.name)?6:seq%12
  if(/飞机/.test(n.name))rect(c,-3-abs(f)*4,-17,6+abs(f)*8,1,'#d8f5ff')
  else if(/旗/.test(n.name))rect(c,4,-14+f,5,3,col)
  else if(k===0||k===5)oval(c,f*3,-17-u*6,2,3,k?'#ffe99e':'#ffe4ba99')
  else if(k===1||k===7)rect(c,round(f*6)-2,-10,6,2,'#fff3bf')
  else if(k===2||k===8||k===9)for(let i=0;i<4;i++)rect(c,cos(u*pi*2+i*pi/2)*4-1,-10+sin(u*pi*2+i*pi/2)*4,2,2,'#fff3bf')
  else if(k===6||k===10)rect(c,-4,-10+f*4,8,2,'#fff3bf')
  else if(k===4)rect(c,5*f,-16-u*5,2,2,'#fffbe6')
  else oval(c,0,-1,4+u*6,1,'#a6eff4aa')
 }
 c.restore()
}
function exhibits7(c,u,t){
 if(scale<1.35||!u.pop||!u.exhibit?.length)return
 const rows=u.exhibit
 for(let j=0;j<min(3,rows.length);j++){
  const [id,from]=rows[(j+floor(tick/(3*D)))%rows.length],n=graph7[id]
  const x=u.x*8+(j-1)*44,y=u.y*8+45+(j===1?12:0)
  oval(c,x,y,13,3,'#29233166')
  rect(c,x-11,y-3,22,3,'#955c40');rect(c,x-11,y-4,22,2,'#ebc482')
  emblem7(c,n,x,y-5,t)
  if(scale>=2.1){
   c.save();c.scale(.5,.5);c.font='11px sans-serif'
   tag(c,2*x,2*y+13,n.name.slice(0,6),'#ffe5ba','#23343bee')
   if(from!==u.id)tag(c,2*x,2*y+36,'来自 '+v.towns[from]?.name,'#97ecde','#23343bee')
   c.restore()
  }
 }
}
function accessory7(c,p,t){
 if(scale<2||p.age<28||p.id%4||!['shift','work'].includes(p.pose))return
 const row=v.towns[p.town]?.exhibit?.find(([i])=>[1,3].includes(graph7[i].shape))
 if(!row)return
 const n=graph7[row[0]]
 c.save();c.translate(n.shape===3?0:7,-4);c.scale(.46,.46);emblem7(c,n,0,0,t);c.restore()
}
function impact7(c,r,time){
 if(!r.impact7)return
 const high=r.impact7===3
 oval(c,0,3,high?24:12,high?8:4,'#3d282898')
 if(!time||sleepMode||!fx||scale<1.2)return
 const u=(time/(high?10:5)+r.a*.16)%1
 if(u>.74)return
 c.save()
 if(r.impact7>1&&u<.19){
  for(let i=0;i<9;i++)rect(c,(u-.19)*400-i*3,(u-.19)*365-i*3,4,3,i?'#f3c89694':'#ffe8be')
 }else{
  const f=(u-(r.impact7>1?.19:0))*1.8
  c.globalAlpha=clamp(1-f)
  const w=high?65:29
  for(let i=0;i<32;i++)rect(c,cos(i*pi/16)*w*f,sin(i*pi/16)*w*f*.38,4,2,'#ffdca7')
  for(let j=0;j<12;j++){
   const h=(j+1)/12
   oval(c,(high?3:15)*sin(j*7)*f,-w*h*f,4+6*f,4+7*f,j<4?'#f99b45':'#8d7467')
  }
  if(high)for(let j=0;j<9;j++)oval(c,(j-4)*7*f,-w*f+Math.abs(j-4)*2,6+9*f,6+10*f,j%2?'#b69478':'#c8ae98')
  for(let i=0;i<14;i++)rect(c,sin(i*13)*w*f,-w*(.2+i%4/6)*sin(f*pi),3,3,'#ffb061')
 }
 c.restore()
}
