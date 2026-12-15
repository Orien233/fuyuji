let pendingGuestSave72=false
const visitors72=(()=>{
 const starters=examples72.map((x,i)=>({...x,id:'sample'+i,type:i<3?1:2}))
 const hobbies=['漫游','自然','工艺','学术','人文']
 let library=starters,store=null,loaded=false,tab=0,edit=null,activeCode='',hand='',pose='walk',layer=-1
 const safeName=n=>String(n||'旅人').slice(0,24)
 const group=()=>v?.visitors||[]
 const all=()=>library
 const by=id=>all().find(x=>x.id===id)
 const act=(label,kind,id='',cls='')=>'<button class="'+cls+'" data-guest="'+kind+'" data-id="'+esc(id)+'">'+label+'</button>'
 const pick72=(id,label,values)=>'<select id="'+id+'" aria-label="'+label+'">'+values.map(([key,name,code])=>'<option value="'+esc(key)+'"'+(code?' data-prop="'+code+'"':'')+'>'+esc(name)+'</option>').join('')+'</select>'
 const destinations=()=>pick72('destination72','传送到聚落',v.towns.filter(t=>t.pop).map(t=>[t.id,t.name]))
 const gear=()=>pick72('gear72','手持物',[['','空手'],...all().filter(x=>x.type===2).map(x=>[x.id,x.name,x.code])])
 function init(){
  if(loaded)return
  loaded=true
  try{
   const q=indexedDB.open('FJTravellers',1)
   q.onupgradeneeded=()=>q.result.createObjectStore('skins',{keyPath:'id'})
   q.onsuccess=()=>{
    store=q.result
    const r=store.transaction('skins').objectStore('skins').getAll()
    r.onsuccess=()=>{
     const good=[]
     for(const x of r.result)try{const o=FJ72.read(x.code);good.push({...x,type:o.type,code:o.code})}catch{}
     library=starters.concat(good)
     if(modal==='guests'&&tab===1)open(1)
    }
   }
  }catch{}
 }
 function change(x,remove){
  if(!store)return toast('本地收藏不可用，可复制编码或直接派驻')
  const tx=store.transaction('skins','readwrite'),db=tx.objectStore('skins')
  if(remove)db.delete(x.id);else db.put(x)
  tx.oncomplete=()=>{
   if(remove)library=all().filter(q=>q.id!==x.id)
   else library.push(x)
   if(modal==='guests')open(1)
   toast(remove?'已删除收藏，派驻角色不受影响':'已保存在本机收藏')
  }
  tx.onabort=()=>toast('收藏失败，请复制编码备份')
 }
 function preview(){
  return '<div class="plate72"><canvas width="104" height="54" id="preview72"></canvas></div><div class="row71">'+['站立','行走','工作','休息','睡眠','交谈'].map((n,i)=>act(n,'pose',['idle','walk','work','sit','sleep','chat'][i])).join('')+'</div>'
 }
 function animate(){
  const node=$('preview72')
  if(!node)return
  let last=0
  function step(ms){
   if(!node.isConnected||modal!=='guests')return
   if(ms-last>50){
    last=ms
    const c=node.getContext('2d');c.clearRect(0,0,104,54)
    if(activeCode){
     c.save();c.translate(52,43)
     if(layer<0)paint72(c,activeCode,hand,pose,ms*.001)
     else{const pic=sheet72(activeCode).images[layer];if(pic)c.drawImage(pic,-pic.width/2,-pic.height)}
     c.restore()
    }
   }
   requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }
 function validate(){
  activeCode='';layer=-1
  const out=$('parse72'),raw=$('code72').value
  $('keep72').disabled=$('send72').disabled=true
  $('deploy72').hidden=true
  out.className='bad72'
  if(!raw.trim()){out.textContent='粘贴纯十六进制编码或分行矩阵。';return}
  try{
   const o=FJ72.read(raw)
   activeCode=o.code
   out.className=''
   out.innerHTML='<b>'+(o.type===1?'人物':'手持物')+' · '+o.colors.length+' 色</b><div class="palette72">'+o.colors.map((x,i)=>'<i title="'+(i+1).toString(16).toUpperCase()+' · #'+x+'" style="background:#'+x+'"></i>').join('')+'</div>'+
    '<div class="row71">'+act('完整','layer',-1)+(o.type===1?FJ72.body:FJ72.prop).map(([k],i)=>act(k,'layer',i)).join('')+'</div>'+
    (o.grip?muted('握点 '+o.grip.slice(0,2).join(', ')+' · '+['右手','左手','背部'][o.grip[3]]):'')
   $('keep72').disabled=false;$('deploy72').hidden=o.type!==1
   $('send72').disabled=group().length>=5
  }catch(e){out.textContent=e.message}
 }
 function hostCard(q){
  const u=v.towns[q.town]
  return '<div class="box"><div class="tile72"><span data-portrait="'+q.uid+'"></span><div><b>'+esc(q.name)+'</b> · '+hobbies[q.interest]+'<p>'+esc(u?.name||'荒野')+' · '+esc(q.action)+'</p>'+muted(esc(q.bio))+'</div></div><div class="row71">'+act('跟随','follow',q.uid)+act('传送与居住','travel',q.uid)+act('装备','equip',q.uid)+act('见闻','log',q.uid)+act('导出','export',q.uid)+act('离开','remove',q.uid)+'</div></div>'
 }
 function open(which=0,x=null,extra=''){
  init();tab=which;edit=x;layer=-1;hand='';activeCode=''
  const nav='<div class="bar71">'+['派驻 '+group().length+' / 5','收藏','导入','AI 提示词'].map((k,i)=>act(k,'tab',i,which===i?'active71':'')).join('')+'</div>'
  let h=extra
  if(which===0)h=group().map(hostCard).join('')+(group().length===5?muted('五个名额已满，仍可收藏新外观。'):act('＋ 从收藏派驻','tab',1))+(!group().length?'<p>来客拥有自己的旅行日记。旁听、访友、体验工作，不计入当地人口或生产。</p>':'')
  if(which===1)h=[1,2].map(kind=>title(kind===1?'人物':'手持物')+all().filter(o=>o.type===kind).map(o=>'<div class="tile72"><span data-skin="'+esc(o.id)+'"></span><div><b>'+esc(o.name)+'</b><div class="row71">'+act(kind===1?'预览与派驻':'查看','view',o.id)+act('复制','copy',o.id)+(o.id.startsWith('sample')?'':act('删除','delete',o.id))+'</div></div></div>').join('')).join('')
  if(which===2)h='<label>名称<input id="name72" maxlength="24" placeholder="输入名字"></label><label>像素编码<textarea id="code72" rows="4" maxlength="16384" spellcheck="false"></textarea></label><div id="parse72"></div>'+preview()+'<div class="row71"><button id="keep72">收藏</button>'+act('复制编码','raw')+act('请 AI 修改','modify')+act('复制纠错提示','fix')+'</div><section id="deploy72"><input id="bio72" placeholder="自我介绍" maxlength="100"><div class="row71">'+pick72('interest72','兴趣',hobbies.map((n,i)=>[i,n]))+gear()+'</div><div class="row71">'+destinations()+'<button id="send72">'+(group().length>=5?'名额已满':'派驻到此地')+'</button></div></section>'
  if(which===3)h='<p>在下方描述外观，复制完整提示词给你选择的 AI。得到编码后，回到「导入」预览。游戏不会发送任何数据。</p><div class="row71">'+act('生成人物','prompt',1)+act('生成手持物','prompt',2)+(x?act('修改当前外观','prompt',3):'')+'</div><textarea rows="3" id="idea72" placeholder="例如：银发、蓝斗篷、圆框眼镜的学者"></textarea><textarea id="prompt72" readonly rows="9"></textarea>'+act('复制提示词','promptCopy')
  show('异乡来客','<section id="guests72">'+nav+h+'</section>','guests')
  const el=$('guests72')
  el.onclick=click
  for(const n of el.querySelectorAll('[data-skin]'))n.append(thumbnail72(by(n.dataset.skin).code))
  for(const n of el.querySelectorAll('[data-portrait]'))n.append(thumbnail72(group().find(q=>q.uid===+n.dataset.portrait).code))
  if(which===2){
   if(x?.item){hand=x.item;let old=all().find(z=>z.code===hand);if(!old)$('gear72').add(new Option('随档物品','saved'));$('gear72').value=old?.id||'saved'}
   $('name72').value=x?.name||'';$('code72').value=x?.code||''
   $('bio72').value=x?.bio||'';$('interest72').value=x?.interest||0
   $('code72').oninput=validate;$('gear72').onchange=e=>hand=e.target.value==='saved'?x.item:by(e.target.value)?.code||''
   $('keep72').onclick=()=>{
    const o=FJ72.read(activeCode),item={id:'own'+Date.now(),name:safeName($('name72').value),type:o.type,code:o.code,bio:$('bio72').value,interest:+$('interest72').value}
    if(all().some(z=>z.code===item.code&&z.name===item.name))return toast('已在收藏中')
    change(item,false)
   }
   $('send72').onclick=()=>msg('guest',{op:'add',name:safeName($('name72').value),bio:$('bio72').value,interest:+$('interest72').value,code:activeCode,item:hand,town:$('destination72').value===''?-1:+$('destination72').value})
   validate()
  }
  if(which===3){$('idea72').oninput=()=>prompt(current);prompt(x?3:1)}
  animate()
 }
 let current=1
 function prompt(k){
  current=k;$('prompt72').value=prompt72(k,$('idea72').value,edit?.code)
 }
 async function copy(text){
  if(!text)return toast('请先输入有效编码')
  try{await navigator.clipboard.writeText(text);toast('已复制')}
  catch{
   const el=document.createElement('textarea');el.value=text;$('guests72').prepend(el);el.focus();el.select();toast('长按已选内容即可复制')
  }
 }
 function click(e){
  const b=e.target.closest('[data-guest]');if(!b)return
  const {guest:k,id}=b.dataset,q=group().find(t=>t.uid===+id)
  switch(k){
   case 'tab':open(+id);break
   case 'view':open(2,by(id));break
   case 'copy':copy(by(id).code);break
   case 'delete':open(4,null,'<p>从本机收藏删除「'+esc(by(id).name)+'」？已派驻角色不受影响。</p>'+act('取消','tab',1)+act('确认删除','drop',id));break
   case 'drop':change(by(id),true);break
   case 'raw':copy(activeCode);break
   case 'modify':if(activeCode)open(3,{code:activeCode});else toast('请先输入可解析的编码');break
   case 'fix':{
    const input=$('code72').value
    if(!input||activeCode)return toast('仅用于检查未通过的编码')
    const type=input.replace(/[^a-f0-9]/ig,'').slice(6,8)==='02'?2:1
    const rule=prompt72(type,'修复下面的编码，保留原造型和颜色').split('以下是可导入')[0]
    copy(rule+'\n解析器提示：'+$('parse72').textContent+'\n请只输出修复后的完整编码。待修复内容：\n'+input);break
   }
   case 'promptCopy':copy($('prompt72').value);break
   case 'prompt':prompt(+id);break
   case 'pose':pose=id;layer=-1;break
   case 'layer':layer=+id;break
   default:visitorAction(k,q)
  }
 }

 function visitorAction(k,q){
  if(!q)return open()
  const id=q.uid,header=title(esc(q.name))+'<div class="row71">'+act('‹ 返回','tab',0)+'</div>'
  if(k==='follow'){
   dismiss();closeProfile();watchedTrip=null;follow=id;tracking=true;scale=Math.max(3,scale);setLayer(0);viewDirty=1
  }else if(k==='travel'){
   open(4,q,header+line('当前',esc(v.towns[q.town]?.name||'荒野'))+'<label class="item">固定居住<input type="checkbox" id="fixed72" '+(q.fixed?'checked':'')+'></label><div class="row71">'+destinations()+act('传送','go',id)+'</div>'+act('只更新居住方式','stay',id))
   if(v.towns[q.town]?.pop)$('destination72').value=q.town
  }else if(k==='go'||k==='stay'){
   if(k==='go'&&!$('destination72').value)return toast('暂无可前往的聚落')
   msg('guest',{op:k==='go'?'teleport':'fixed',uid:id,town:+$('destination72').value,fixed:$('fixed72').checked})
  }else if(k==='equip'){
   open(4,q,header+preview()+'<div class="row71">'+gear()+act('换装','dress',id)+'</div>'+muted('工作时右手会暂时收起随身物品。')+(q.item?act('复制现有物品','item',id):''))
   activeCode=q.code;hand=q.item
   const old=all().find(z=>z.code===hand)
   if(hand&&!old)$('gear72').add(new Option('随档物品','saved'))
   $('gear72').value=old?.id||(hand?'saved':'')
   $('gear72').onchange=e=>hand=e.target.value==='saved'?q.item:by(e.target.value)?.code||''
  }else if(k==='dress')msg('guest',{op:'equip',uid:id,item:hand})
  else if(k==='remove')open(4,q,header+'<p>离开后将移除此世界的个人日记和随身外观。收藏不受影响。</p>'+act('确认离开','leave',id))
  else if(k==='leave')msg('guest',{op:'remove',uid:id})
  else if(k==='item')copy(q.item)
  else if(k==='export')open(2,q)
  else if(k==='log')msg('guest',{op:'journal',uid:id})
 }
 function accept(d){
  if(d.error)return toast(d.error)
  if(d.op==='journal'){
   if(modal!=='guests')return
   const q=d.journal
   const records=a=>a.map(([when,n])=>box(muted(short(when))+'<p>'+esc(n)+'</p>')).join('')||muted('还没有记录')
   open(4,q,title(esc(q.name)+' · 私人见闻')+grid([['到访',q.visits.length],['结识',q.friends.length],['体验',q.jobs.length]])+
    '<details><summary>足迹、朋友与职业</summary>'+line('足迹',q.visits.map(i=>esc(v.towns[i]?.name)).join('、'))+
    line('结识',d.names.map(n=>esc(n)).join('、'))+line('体验',q.jobs.map(i=>esc(plans[i]?.name)).join('、'))+'</details>'+
    '<details open><summary>里程碑</summary>'+records(q.milestones)+'</details>'+title('最近见闻')+records(q.notes))
   return
  }
  v.visitors=d.guests
  if(!group().some(q=>q.uid===follow))follow=0
  viewDirty=1
  if(modal==='guests')open()
  if(writing)pendingGuestSave72=true;else save('auto')
  if(d.op==='teleport')visitorAction('follow',group().find(q=>q.uid===d.uid))
 }
 let follow=0,hits=[]
 function coords(q){
  const u=clamp((tick-q.at+(run&&!modal?clamp((performance.now()-phase)*speed/1200):0))/(q.route?24:6))
  if(q.route){
   const r=q.route,road=v.routes[r.idx]?.road
   if(road?.length){
    const f=clamp((tick/D-r.begin)/(r.end-r.begin))
    return {...pos(road[round((r.back?1-f:f)*(road.length-1))]),walk:true}
   }
  }
  const x=q.from.x+(q.x-q.from.x)*u,y=q.from.y+(q.y-q.from.y)*u
  return {x,y,walk:u<1&&dist(q.from,q)>0}
 }
 function camera72(){
  if(!tracking||selected||watchedTrip){follow=0;return}
  const q=group().find(q=>q.uid===follow)
  if(q){const p=coords(q);cx=p.x;cy=p.y}
 }
 function draw(c,t,visible,coarse){
  hits=[]
  for(const q of group()){
   if(!q.code)continue
   const p=coords(q),x=round(p.x*8)+3*(q.uid-3),y=round(p.y*8)+5
   if(!visible(x,y))continue
   const dot=screen({x:x/8,y:y/8})
   hits.push({id:q.uid,x:dot.x,y:dot.y})
   c.save();c.translate(x,y)
   if(coarse||scale<.66){
    const size=round(4/scale);oval(c,0,0,size,size,'#ffeb93');oval(c,0,0,size*.56,size*.56,'#374758')
   }else{
    oval(c,0,0,10,3,'#11192778')
    const state=p.walk?'walk':q.pose==='sleep'&&tick%D<39?'sit':q.pose
    paint72(c,q.code,q.item,state,run?t:0,q.x<q.from.x?-1:1,q.sound)
    if(labels||follow===q.uid){
     c.save();c.scale(.68,.68)
     tag(c,0,-61,'✦ '+q.name.slice(0,9),'#ffdf9a','#28334fee')
     if(scale>1.55&&(follow===q.uid||state==='chat'))tag(c,0,-86,p.walk?'赶路':q.action,'#bfe7d2','#1c3746df')
     c.restore()
    }
   }
   c.restore()
  }
 }
 function hit72(p){
  const h=hits.find(q=>abs(q.x-p.x)<max(10,scale*10)&&p.y>q.y-max(12,33*scale)&&p.y<q.y+8)
  if(!h)return false
  open();$('guests72')?.querySelector('[data-portrait="'+h.id+'"]')?.closest('.box')?.scrollIntoView({block:'center'});return true
 }
 function merge(a,old){
  a.visitors=(a.visitors||[]).map(q=>({...old?.visitors?.find(z=>z.uid===q.uid),...q}))
 }
 init()
 return {open,accept,draw,camera72,hit72,merge,reset(){follow=0;hits=[]}}
})()

// Local-only prompt templates. Clipboard writes are always user initiated.
function prompt72(mode,idea,source){
 const modify=mode===3&&source
 const o=FJ72.read(modify?source:examples72[mode===2?3:0].code)
 const actor=o.type===1
 const parts=actor?FJ72.body:FJ72.prop
 return [
  '请'+(modify?'修改指定的外观，保留未要求修改的像素、色表和各层顺序。':'创作一个原创'+(actor?'像素旅行者':'像素手持物')+'。')+'主题：'+(idea.trim()||'温暖、清晰、适合河谷文明的像素画'),
  '仅返回一份 FJ Pixel v1 十六进制文本。不要输出说明、注释、图层名、Markdown、0x 或省略号。可用 Python 或 JavaScript 在内部绘制矩阵并实际运行校验，最终只给编码。',
  '第一行 464A01'+(actor?'01':'02')+'NN。将 NN 换成两位十六进制的非透明颜色个数（01 至 FF）。第二行顺序给出 NN 个六位 RGB 颜色（不用 #），用空格分开。推荐 8 至 15 色，最大 255 色。',
  '透明像素编号 0，调色板第一色编号 1，最后一色编号 NN。NN 在 01 至 0F 时每个像素写一位十六进制，NN 在 10 至 FF 时每个像素都写两位，不足补零。其余字段不缩短。按从上到下、从左到右的顺序写像素，每行宽度严格相同。',
  actor?'人物面向画面右方。站立画布为 24×32，左上角为原点。用清晰轮廓，除五官外保留正常肤色，四肢独立于躯干，眼睛只画在五官层。下列坐标为绘制参考，不写入编码。':'调色板后写 8 位 XXYYDDPP。XX、YY 是握点像素坐标，原点左上，00 到 0F。DD 为 00 正常或 01 左右翻转。PP 为 00 右手、01 左手、02 背部。让握点落在可抓握部位。',
  '接着按以下顺序写每层模式，每个模式独占一行。00 表示透明空层，不跟像素。01 后紧接该层全部像素行。人物右臂和右腿还可用 02 横向镜像前一层，不跟像素。',
  parts.map(([n,w,h],i)=>n+' 宽'+w+' 高'+h+(actor?' 起点 '+['0,1','4,0','6,8','2,0','6,14','2,14','16,15','6,24','12,24','4,14'][i]:'')).join('。'),
  '输出前逐层检查行数与像素数、索引范围、非空图层和握点，所有像素只用 0-9 A-F。'+(modify?'要修改的原始编码如下。':'以下是可导入的格式示例，请按新主题重新创作。'),
  FJ72.encode(o,true)
 ].join('\n')
}
