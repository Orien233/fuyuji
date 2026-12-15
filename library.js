const classification71='05000010140110102101013100000101023101312122020141343203011500451553020023151210020311321032000451000320100013004250150130553553552535535552355135553505355355503553551535053555355035550553501535550550055535535055311535311355351321223213155113533535325131553525535131553210435543420300503003200235512121555155511222125311113113111531513003111131134413333031303100104414141403001111221222133113131353515110151552151331313100010100411434115112522122153155151112315221222325515151555511111111020100111112311235232223333333213333333301033313111131113113110435030010300300543155340413151311345431252322303131300200313154531515101131332433333345340050005554150200304255445522220221333232030034011251101111121211132322424555505211330020003035545551041022122022253232420335340330313321313313341555525054103114113010030112113020110212021045302020010012012000110031040001003522100013010245301311110124111030042204100101214224504251311100210210310341124220020341052330101102220441204022100111114101024252011243414310021002051220011330030212111300203043000414102340304232102201421001554210502221443110243450224311413014014513040110332300011010230112030120114545020341000134220441001010442412115442030300010023045333041102444402250341031110200501120431001305031411351310104224243112341005311113441350042441432140203400013431021111443100302401150100432210001354025130135212013500101013120135500013014131104423050533211021313430510054023105111131150403410301311300121244523111015130124310533103413533311415110220343103110213023110112141010111450211412041331110051020511554203451110121114500120114111243413012421101515141135401552141354110304155352314320402242121131311100004101103110131031141345403011111321153320312021115352543132531102110101133024341002123411111214330123010310221332133111101142005051024221145100235321042402114130105051204121102020330004123030100130401120041101202410333500410224414113214003554300103111330333333003000535053505313333503222322320022333333013113513105530003010003333333300030053050333232223022322231100333333434043441311031101211010120220240505535503505535135505351311130454344333023323223035335051510151323304035545413510131133150353333323035325323105211233320253225323054333222301542020140450110040422320414544011410403054124101243132401012144223231144202012253344013214511103233352044314341301044203410121410130252003515524022331323105415234131125533130051115511155405011100033311110014414531501254451131431121004341115251342131101042515112142201103041121513441514215410133210444511111431004131543011144510541012542141511503520110434512411540125241531100110104331014114001213155001111013151214005204215140243021215005145520352403230434302100024342450343501135043233403111113424055355535035355351133113222324433033331341113553535301230333323333333333333033233510302311003022005001313320033322001211000300010333331300000044132400013443303310005034111113031300033145543410333340003335133004203340201011111400122003302401150002150053020533001140000033111020302133501405001151330212102232533000004010333330005042445'
const epochs71=words('史前 农耕 古典 中世 蒸汽 电气 现代 未来')
const category71=[["采集与种植","畜牧与乳业","渔业水产","粮食加工","果蔬与调味","农具与储藏"],["数理与几何","经典力学","光学与声学","热学与电磁","天文与宇宙","计量与实验"],["石材与矿物","金属冶炼","陶瓷与玻璃","纤维与纸材","颜料与化工","复合材料"],["木作与装配","传动与机械","纺织与缝制","精密加工","钟表与仪器","自动化"],["燃料与炉火","水力与风力","动力机械","发电与输配","照明与供热","储能与新能源"],["居住建筑","土木施工","道路桥梁","水利与灌溉","给排水","城市设施"],["日常卫生","医疗器具","公共健康","康复与护理","食品卫生","健身与防护"],["陆路运输","航海与船舶","铁路与车站","测绘导航","航空","运输网络"],["文字与印刷","声像记录","计算设备","电子技术","通信网络","信息处理"],["文学与书写","绘画与雕刻","宗教与礼俗","表演与音乐","服饰与装饰","教育与出版"],["货币与记账","市场与贸易","契约与法律","行政与组织","社会思想","外交与治理"],["动员与组织","后勤保障","外交与和平","救援与安置","重建与防灾","公共秩序"],["地形与地质","水文与海洋","气象与气候","生态保护","地理测绘","物候与历法"],["星图与历法","天体观测","空间探索","轨道设施","深空居住","未来社会"]]
const section71=[]
tracks7.forEach((ids,j)=>ids.forEach(i=>section71[i]=category71[graph7[i].g][+classification71[j]]))
const course71=i=>i<12?domains[i]:i<26?schools[i-12]:i<72?branches[i-26].name:projects51[i-72].name
const curriculum71=i=>i<12?'基础技术':i<26?'学术与思想':i<72?'交叉学科':'前沿工程'
function path71(n,tab){
 const g=groups7[n.g],era=epochs71[n.era],field=section71[n.id]||'关键突破'
 if(tab===3)return [n.mode==='site'?'建筑设施':n.mode==='stock'?'物资库存':shapes7[n.shape],g,era]
 if(tab===2)return [era,g,n.mode==='rank'?course71(n.d):field]
 return n.mode==='rank'?[g,curriculum71(n.d),course71(n.d)]:[g,field,era]
}
const order71=new Map(order7.map((id,i)=>[id,i]))
const shelves71=new Map()
function tree71(tab){
 if(shelves71.has(tab))return shelves71.get(tab)
 const root={ids:[],children:new Map(),key:''}
 const records=graph7.filter(n=>(n.shape>=0)===(tab===3)).sort((a,b)=>order71.get(a.id)-order71.get(b.id))
 for(const n of records){
  let p=root;p.ids.push(n.id)
  for(const name of path71(n,tab)){
   if(!p.children.has(name))p.children.set(name,{ids:[],children:new Map(),key:p.key+'/'+name})
   p=p.children.get(name);p.ids.push(n.id)
  }
 }
 shelves71.set(tab,root);return root
}
function diagram71(id,z){
 const n=graph7[id],prev=q=>[...q.need,...q.any],after=q=>q.next
 const columns=[[],prev(n).slice(0,6),[id],after(n).slice(0,6),[]]
 for(const side of [0,4])columns[side]=[...new Set(columns[side?3:1].flatMap(i=>(side?after:prev)(graph7[i])))].slice(0,6)
 const h=Math.max(...columns.map(c=>c.length))*46+8
 const top=(j,i)=>h/2+(i-(columns[j].length-1)/2)*46
 let edges='',labels=''
 columns.forEach((list,j)=>list.forEach((i,k)=>{
  const x=j*146+2,y=top(j,k),q=graph7[i]
  if(j)columns[j-1].forEach((a,b)=>{
   if(!prev(q).includes(a))return
   edges+='<path d="M'+(x-26)+' '+top(j-1,b)+' L'+x+' '+y+'" stroke="'+(q.any.includes(a)?'#e7bf77':'#82b7aa')+'" stroke-dasharray="'+(q.any.includes(a)?'3 2':'none')+'"/>'
  })
  labels+='<button data-edge="'+i+'" class="branch71 '+(i===id?'current71':z(i))+'" style="left:'+x+'px;top:'+(y-19)+'px">'+(q.shape>=0?'◆ ':q.mode==='rank'?'● ':'◇ ')+q.name+'</button>'
 }))
 return '<div class="spread"><small>前置 → 当前 → 后续　虚线为任选</small><button data-zoom="-1">−</button><button data-zoom="1">＋</button></div><div id="viewport71"><div id="map71" style="width:710px;height:'+h+'px;position:relative"><svg width="710" height="'+h+'">'+edges+'</svg>'+labels+'</div></div>'+muted('● 课程　◇ 专题　◆ 产物 · 每列预览六项，完整关系见下方')
}
function showAtlas7(data,initial,globalView=false){
 const towns=data.items.map(r=>({...r,lv:r.levels.slice(0,12),arts:r.levels.slice(12,26),craft:r.levels.slice(26,72),nx:r.levels.slice(72),study7:r,stock:Object.fromEntries(r.stock.map(k=>[k,1]))}))
 if(!towns.length)return show('知识图谱','没有常住聚落')
 const options=towns.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('')
 const select=(id,opts)=>'<select id="'+id+'">'+opts+'</select>'

 const tabs=['总览','学科','年代','产物','图谱']
 show('文明知识志','<section id="atlas7"><div class="bar71">'+tabs.map((n,i)=>'<button data-tab="'+i+'">'+n+'</button>').join('')+'</div>'+
 '<div class="row71">'+select('scope71','<option value="world">世界累计</option><option value="local">当地掌握</option><option value="both">两地对照</option>')+select('home7',options)+select('other7',options)+'</div>'+
 '<div id="total71"></div><input type="search" id="query7" placeholder="搜索知识或产物，定位到目录" aria-label="搜索知识或产物">'+
 '<div class="row71">'+select('filter7',['全部','已发现','前置满足','仅产物','进口','历史遗留','仅当地掌握','仅对方掌握','待复核原型','停用或损坏','未发现','研究中','失传'].map((n,i)=>'<option value="'+i+'">'+n+'</option>').join(''))+
 '<button id="fold71">收起全部</button><button id="back71">返回目录</button></div><div id="why7"></div><div id="focus7"></div><div id="list7"></div></section>','atlas')
 const el=$('atlas7')
 $('home7').value=towns.find(t=>t.id===initial)?.id??towns[0].id
 $('other7').value=(towns.find(t=>t.id!==+$('home7').value)||towns[0]).id
 let offset=0,id=goods7.get('动力飞机'),hist=[]
 const title7=(n)=>n.shape>=0?'<canvas data-icon="'+n.id+'" width="20" height="23"></canvas>':''

 let tab=0,previous=1,zoom=1,locate=-1
 const open=new Set(localRead('isle71:open')||[])
 const persist=()=>localWrite('isle71:open',[...open].slice(-160))
 $('scope71').value=globalView?'world':'local'
 const ever=new Set(Object.keys(data.first).map(Number))
 const live=new Set(),work=new Set()
 for(const t of towns){
  t.busy=new Set([...Object.keys(t.courses).map(Number),...t.active71])
  for(const i of t.busy)work.add(i)
  for(const n of graph7)if(known7(t,n.id)){live.add(n.id);ever.add(n.id)}
 }
 const recent=Object.keys(data.first).map(Number).filter(i=>data.first[i]?.[0]).sort((i,j)=>data.first[j][0]-data.first[i][0])
 function draw(){
  const scope=$('scope71').value,world=scope==='world',dual=scope==='both'
  $('other7').hidden=!dual&&tab!==4
  $('home7').hidden=world&&tab>0&&tab!==4
  $('back71').hidden=tab!==4
  $('fold71').hidden=tab===0||tab===4
  el.querySelectorAll('[data-tab]').forEach(p=>p.classList.toggle('active71',+p.dataset.tab===tab))
  const a=towns.find(t=>t.id===+$('home7').value),b=towns.find(t=>t.id===+$('other7').value)
  const text=$('query7').value.trim(),filter=+$('filter7').value
  const state=(t,i)=>{
   const q=graph7[i],lot=t.lots[i]
   if(lot){
    const from=lot.from===t.id?'本地':'进口 · '+v.towns[lot.from]?.name
    return from+' · '+(lot.q<2?'原型':!lot.life?'损坏':!condition7(t,i)?'停用':'在用 ×'+lot.qty)
   }
   if(known7(t,i))return q.shape<0?'已掌握':t.stockFrom[q.name]!=null?'上次到货 · '+v.towns[t.stockFrom[q.name]]?.name:'当地已有'
   if(t.legacy.includes(i))return '旧档遗留 · 待复核'
   if(t.busy.has(i))return '验证中'
   return ready7(t,i)?'前置已齐':'缺前置'
  }
  const chip=(i)=>'<button class="action" data-edge="'+i+'">'+((graph7[i].mode==='make'?condition7(a,i):known7(a,i))?'✓ ':'')+graph7[i].name+'</button>'
  const n=graph7[id],first=data.first[id],lot=a.lots[id]
  const pref=t=>line(esc(t.name),t.focus.map(i=>groups7[i]).join('、')||'尚在观察')
  const strength=t=>t.depth.map((d,i)=>[d,i]).sort((x,y)=>y[0]-x[0]).slice(0,3).filter(([d])=>d).map(([d,i])=>groups7[i]+' '+d).join(' · ')||'尚无专题成果'

  const has=(i,t)=>graph7[i].mode==='make'?t.lots[i]?.from===t.id&&t.lots[i]?.q>=2:known7(t,i)
  const found=i=>world?ever.has(i):has(i,a)
  const studying=i=>world?work.has(i):a.busy.has(i)
  const status=i=>found(i)?world&&!live.has(i)?graph7[i].shape>=0?'曾有记录':'失传':'已发现':studying(i)?'研究中':world?'未发现':state(a,i)
  const progress=ids=>{
   let x=0,y=0,r=0
   for(const i of ids){if(found(i))x++;if(dual&&has(i,b))y++;if(studying(i))r++}
   return '<span class="fig71">'+(r?'研究中 '+r+'　':'')+x+' / '+ids.length+(dual?'　·　'+y+' / '+ids.length:'')+'</span><i class="meter71"><i style="width:'+100*x/ids.length+'%"></i></i>'
  }
  const tag71=i=>a.lots[i]?.from!=null&&a.lots[i].from!==a.id?'import71':found(i)?'known71':studying(i)?'busy71':''
  const matches=i=>{
   const q=graph7[i]
   if(text&&!q.name.includes(text))return false
   switch(filter){
    case 1:return found(i)
    case 2:return !found(i)&&(world?towns.some(t=>ready7(t,i)):ready7(a,i))
    case 3:return q.shape>=0
    case 4:return tag71(i)==='import71'||q.mode==='stock'&&known7(a,i)&&a.stockFrom[q.name]!=null
    case 5:return a.legacy.includes(i)
    case 6:return has(i,a)&&!has(i,b)
    case 7:return !has(i,a)&&has(i,b)
    case 8:return a.lots[i]?.q===1
    case 9:return a.lots[i]?.q>=2&&!condition7(a,i)
    case 10:return !found(i)
    case 11:return studying(i)
    case 12:return ever.has(i)&&!live.has(i)&&q.shape<0
    default:return true
   }
  }
  const row=i=>{
   const q=graph7[i]
   return '<button class="item '+tag71(i)+'" data-edge="'+i+'"><span>'+title7(q)+(found(i)?'✓ ':studying(i)?'◉ ':'◇ ')+q.name+'</span><small>'+esc(dual?state(a,i)+' / '+state(b,i):world?status(i):state(a,i))+'</small></button>'
  }
  const section=p=>[...p.children].sort(([a],[b])=>epochs71.indexOf(a)-epochs71.indexOf(b)).map(([label,d])=>{
   if(filter&&!d.ids.some(matches))return ''
   const key=tab+d.key
   const show=open.has(key)
   return '<div class="node71"><button class="line71" data-folder="'+key+'" aria-expanded="'+show+'">'+(show?'▾ ':'▸ ')+label+progress(d.ids)+'</button>'+
    (show?'<div class="sub71">'+(d.children.size?section(d):d.ids.filter(matches).map(row).join(''))+'</div>':'')+'</div>'
  }).join('')
  $('total71').innerHTML='<div class="line71">'+(tab===3?'产物':'知识')+progress(tree71(tab===3?3:1).ids)+'</div>'
  $('why7').innerHTML=$('focus7').innerHTML=$('list7').innerHTML=''
  if(tab===4){
   $('focus7').innerHTML=diagram71(id,tag71)+
box(line('<b>'+title7(n)+n.name+'</b>',hist.length?'<button class="action" data-edge="-1">上一步</button>':groups7[n.g])+
   '<button class="action" id="locate71">在目录中定位</button>'+line(esc(a.name),esc(state(a,id)))+line(esc(b.name),esc(state(b,id)))+
   (first?.[0]?muted('首次记录 · '+esc(v.towns[first[1]]?.name)+' · '+short(first[0])+(first[2]?' · '+esc(first[2]):'')):'')+
   (n.mode==='rank'?line('作用',n.d<12?effects[n.d]:n.d<26?schools[n.d-12]+'研究':n.d<72?branches[n.d-26].effect:projects51[n.d-72].effect||'前沿工程'):n.mode==='study'?muted('积累'+groups7[n.g]+'经验，推动同领域研究'):'')+
   (n.mode==='stock'?line('当地库存',a.inventory71[n.name]||0):'')+
   (lot?line('工艺与状态',esc(lot.used)+' · 耐久 '+lot.life):'')+
   (n.shape>=0?line('展示位置',n.mode==='site'?'建筑':n.mode==='stock'?'集市摊位':placement7[n.shape]+' · 展台'):'')+
   (n.mode==='make'?muted(n.era>=5?'工坊需电力及可用工业材料，原型需再次复核':'工坊需当地材料，原型需再次复核'):'')+
   (n.need.length?title('全部前置')+'<div class="strip">'+n.need.map(chip).join('')+'</div>':'')+
   (n.any.length?title('任选其一')+'<div class="strip">'+n.any.map(chip).join('')+'</div>':'')+
   (n.next.length?title('后续用途 · '+n.next.length)+'<div class="strip">'+n.next.slice(0,12).map(chip).join('')+(n.next.length>12?'<details><summary>其余 '+(n.next.length-12)+' 项</summary>'+n.next.slice(12).map(chip).join('')+'</details>':'')+'</div>':muted('用于'+groups7[n.g]+'的实践积累')) )
   $('map71').style.zoom=zoom
   $('viewport71').scrollLeft=(710*zoom-$('viewport71').clientWidth)/2
  }else if(text||tab===0&&filter){
   const list=graph7.filter(q=>matches(q.id))
   $('list7').innerHTML=line('匹配 '+list.length+' 项','<button data-page="-1">上一页</button><button data-page="1">下一页</button>')+list.slice(offset,offset+24).map(q=>row(q.id)).join('')
   $('list7').dataset.count=list.length
  }else if(tab===0){
   const targets=featured7.filter(i=>!has(i,a)).map(i=>[i,graph7[i].need.filter(j=>!known7(a,j)).length+Number(graph7[i].any.length>0&&!graph7[i].any.some(j=>known7(a,j)))]).filter(x=>x[1]).sort((a,b)=>a[1]-b[1])
   $('why7').innerHTML=title('研究方向')+pref(a)+pref(b)+muted((a.why||[]).join(' · '))+
   '<details><summary>两地专长与研究条件</summary>'+line(esc(a.name),strength(a))+line(esc(b.name),strength(b))+
    muted('各地验证最多的三个专题领域 · 在用成品每件贡献 0.4% 同领域研究速度，最多 4%')+
    groups7.map((group,j)=>line(group,'专题 '+a.depth[j]+' / '+b.depth[j]+'　实物 '+(a.practice?.[j]||0)+' / '+(b.practice?.[j]||0))).join('')+'</details>'+
   (a.history.length?'<details><summary>当地近期成果</summary>'+a.history.map(([when,i,txt])=>line(chip(i),esc(txt)+' · '+short(when))).join('')+'</details>':'')

   $('list7').innerHTML=title(world?'最近突破':'当地突破')+(world?recent.slice(0,5):a.history.slice(0,5).map(x=>x[1])).map(i=>line(chip(i),world?esc(v.towns[data.first[i]?.[1]]?.name)+' · '+short(data.first[i][0]):esc(a.name)+' · '+short(a.history.find(h=>h[1]===i)[0]))).join('')+
   title('当地研究瓶颈')+targets.slice(0,4).map(([i,m])=>line(chip(i),'缺 '+m+' 项前置')).join('')+item('传统课程与物资记录','发现者、解锁与生产','archive71',0)
  }else $('list7').innerHTML=section(tree71(tab))||muted('没有符合条件的条目')
  el.querySelectorAll('canvas').forEach(c=>emblem7(c.getContext('2d'),graph7[c.dataset.icon],10,19))
  if(locate>=0){
   const hit=$('list7').querySelector('[data-edge="'+locate+'"]')
   hit?.classList.add('current71');hit?.scrollIntoView({block:'center'});locate=-1
  }
 }
 function clear(){offset=0;$('query7').value='';$('filter7').value=0}
 el.onclick=e=>{
  const p=e.target.closest('button');if(!p)return
  const d=p.dataset
  if(d.tab!=null){tab=+d.tab;clear();hist=[];$('dialog').scrollTop=0}
  else if(d.folder){if(open.has(d.folder))open.delete(d.folder);else open.add(d.folder);persist()}
  else if(p.id==='fold71'){open.clear();persist()}
  else if(p.id==='back71'){tab=previous;hist=[]}
  else if(p.id==='locate71'){
   tab=graph7[id].shape<0?1:3;clear();let path=String(tab)
   for(const key of path71(graph7[id],tab)){path+='/'+key;open.add(path)}
   persist();locate=id
  }else if(d.zoom)zoom=clamp(zoom+.15*Number(d.zoom),.5,1.6)
  else if(d.page)offset=clamp(offset+24*Number(d.page),0,24*max(0,floor((+$('list7').dataset.count-1)/24)))
  else if(d.edge!=null){
   if(tab!==4){previous=tab;tab=4}
   if(d.edge==='-1')id=hist.pop()
   else{hist.push(id);id=+d.edge}
  }else return
  draw()
  if(d.edge!=null)$('focus7').scrollIntoView({block:'start'})
 }
 el.oninput=e=>{
  if(e.target.id==='query7'||e.target.id==='filter7'){
   if(tab===4)tab=previous
   if(e.target.id==='filter7'&&[6,7].includes(+e.target.value))$('scope71').value='both'
   if(e.target.id==='filter7'&&[3,4,8,9].includes(+e.target.value))tab=3
  }
  if(towns.length>1&&$('home7').value===$('other7').value){
   $(e.target.id==='home7'?'other7':'home7').value=towns.find(t=>t.id!==+$('home7').value).id
  }
  offset=0;draw()
 };draw()
}
