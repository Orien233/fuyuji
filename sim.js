importScripts('./common.js','./pixel.js','./guest-life.js','./atlas.js','./knowledge.js','./stories.js','./society.js')

let s,m,rand,active,regions,buildings,local,tiles,audio=[],focus=-1,mask,pathCache=new Map(),cellsByTown;
const tday=()=>days(s.t),S=()=>seas(s.t),bin=i=>floor(i%W/12)+floor(i/W/12)*300;
// Land occupation and living forest are shared by harvest, disasters and rendering.
let changedCells=new Set(),terrainRev=0,changes=new Set(),dryFires=0,calendarMemo=null;
function occupy(i,kind){
 if(i<0||i>=N||s.cover[i]===kind)return;
 s.cover[i]=kind;changedCells.add(i);terrainRev++
}
function footprint(b,w=2,h=1){for(let dy=-h;dy<=h;dy++)for(let dx=-w;dx<=w;dx++)occupy(cell(b)+dx+dy*W,1)}
function settleRoad(r){for(let i of r.road)occupy(i,3)}
function prepare(){
 changes.clear();changedCells.clear();terrainRev=0;calendarMemo=null;
 s.revision=50;
 if(!s.cover){
  s.cover={};for(let b of s.buildings)footprint(b);
  for(let w of s.wonders)footprint(w,3,2);
  for(let i in s.wear)if(s.wear[i]>8)occupy(+i,2);
  for(let r of s.routes)settleRoad(r)
 }
 s.fireHistory??=[];s.stats.clothes??=0;s.stats.repairs??=0;s.stats.burnt??=0;
 for(let p of active)wardrobe(p);
 if(s.event?.kind=='山火'&&!s.event.cells)s.event=null
}
function trees(i){return !!(m.zone[i]&&!s.cover[i]&&natural(m,i,s.seed)=='木材'&&resource(i)>=2)}
function fuel(t){
 let queue=nearCells(t,24),seen=new Set(),group=[],dir=dirs[(s.seed+tday()+t.id)%4];
 for(let i of queue){
  if(seen.has(i)||!trees(i))continue;
  let list=[i];seen.add(i);
  for(let j=0;j<list.length&&list.length<45;j++){
   let a=list[j];for(let step of [dir,...dirs]){
    let b=a+step;if(!seen.has(b)&&abs(b%W-a%W)<=1&&dist(t,pos(b))<=24&&trees(b)){
     seen.add(b);list.push(b)
    }
   }
  }
  if(list.length>group.length)group=list;
 }
 return group.length>=4?group:[]
}
function hazards(t,j){
 let c=climateAt(m,cell(t),s.seed,tday()),near=nearCells(t,26),river=false,sea=false,fish=false,volcano=false;
 if(j===1){
  if(c.temp<5||c.wet>.69||['阵雨','落雪'].includes(c.sky))return false;
  let f=fuel(t);if(!f.length)return false;
  let risk=clamp(.16+c.temp*.018-c.wet*.68+(c.sky=='干旱'?.38:0)+(c.sky=='林风'?.14:0),.04,.96);
  if(rand()>=risk)return false;
  return {cells:f.slice(0,4+floor(risk*34)),wet:c.wet,wind:dirs[(s.seed+tday()+t.id)%4]}
 }
 for(let x=-22;x<=22;x++)for(let y=-22;y<=22;y++){
  let i=cell(t)+x+y*W,z=m.z[i];if(z<2)sea=true;if(z==2)river=true;if(z==17)volcano=true
 }
 fish=near.some(i=>natural(m,i,s.seed)=='鲜鱼'&&resource(i)>0);
 let field=homeList(t).some(b=>done(b)&&plans[b.type].form=='田'),dry=c.wet<.36,hot=c.temp>14;
 let ok=[(river||sea)&&c.wet>.49,true,true,dry&&[9,10,15,18,23].includes(t.biome),sea,m.e[cell(t)]>16&&c.wet>.48,c.temp<3,c.wet>.42,sea&&c.wet>.41,c.temp<17&&c.wet>.44,river&&c.wet>.49,volcano,
 field,fish,hot&&t.eco>.4,near.some(i=>natural(m,i,s.seed)=='浆果'&&resource(i)>0),!dry,c.wet>.48,near.some(trees),sea,hot,river||sea,hot&&t.eco>.5,near.some(trees),
 dry,field&&hot,sea&&hot,dry&&field,dry&&!!t.services.水,fish,field,c.temp<6,c.wet>.62,field&&c.wet>.6,near.some(trees),dry&&[10,23].includes(t.biome)];
 return ok[j]?{}:false
}
function burn(t,h){
 let site=pos(h.cells[0]),affected=0,hurt=0;
 for(let i of h.cells){s.stocks[i]={t:s.t+9*D,n:0,ash:s.t};changes.add(i)}
 s.stats.burnt+=h.cells.length;
 const close=(p,d)=>h.cells.some(i=>dist(pos(i),p)<=d);
 for(let b of homeList(t))if(close(b,3.6)){b.dur-=t.pipes?6:19;affected++}
 for(let p of regions[t.id])if(close(p,2.5)){p.hp-=7;hurt++}
 t.eco=max(.2,t.eco-h.cells.length*.006);t.unrest=clamp(t.unrest+.03+affected*.03);
 let e=record(t,'自然',t.name+' · 山火','林地湿度 '+round(h.wet*100)+'% · '+(['东','西','南','北'][dirs.indexOf(h.wind)])+'向蔓延，烧过 '+h.cells.length+' 格。受损建筑 '+affected+'，受伤居民 '+hurt+'。焦土将休养九天，再逐渐长出新林。');
 s.event={town:t.id,t:s.t,kind:'山火',e,...site,cells:h.cells};t.shock=e;
 s.fireHistory.push([s.t,t.id,h.cells.length,h.wet]);if(s.fireHistory.length>80)s.fireHistory.shift();
 let [p,q]=regions[t.id];if(q)message(p,q,t.name+direction(site,t)+'的树林起火了，避开烧焦的地面。','见闻',cell(site));voice(site,'fire')
}
function cityBlaze(t){
 let homes=homeList(t).filter(done);if(homes.length<9)return;
 let old=homes.filter(b=>b.type<3||['坊','窑','厂'].includes(plans[b.type].form));
 let risk=clamp((old.length/homes.length*.42+min(.32,homes.length/300)+(t.load>t.grid?.19:0))*(t.pipes?.46:1)*(t.grid&&t.lv[11]>8?.66:1));
 if(!old.length||rand()>risk)return;
 let a=pick(old),hits=homes.filter(b=>dist(a,b)<(t.pipes?4:8));
 for(let b of hits)b.dur-=t.pipes?13:35;
 let e=record(t,'自然',t.name+' · 街区火灾',plans[a.type].name+' 起火，波及 '+hits.length+' 栋建筑。'+(t.pipes?'供水系统抑制了火势。':'缺少公共供水。'));
 s.event={town:t.id,t:s.t,kind:'街区火灾',x:a.x,y:a.y,e};voice(a,'fire')
}
// Clothing is held in individual wardrobes. Materials are withdrawn once.
function wardrobe(p){return p.dress??={bag:{草衣:100},item:'草衣',comfort:85,trim:(p.id*7+s.seed)%9,source:'随身衣物',last:-1}}
function attire(t,p,need){
 let d=wardrobe(p),bag=d.bag,k=need,day=tday(),cold=t.temp<=8;
 if(day!=d.last){
  d.last=day;bag[d.item]=max(0,bag[d.item]-(p.role==2||p.role==1&&R(t,6)<9?2:1));
  if(bag[d.item]<=16&&bag[d.item]&&d.item!='草衣'&&withdraw(t,d.item=='保暖衣'?'羊毛':'布匹')){
   bag[d.item]+=51;s.stats.repairs++;d.source='家庭缝补'
  }
  if(!bag[k]){
   let gift=age(p)<28||!p.money||!t.services.市;
   let price=bal(t,k)>t.pop/3?1:2;
   if((p.money>=price||gift)&&withdraw(t,k)){
    if(!gift){p.money-=price;t.civic+=price;t.sales[k]=(t.sales[k]||0)+1}
    bag[k]=100;s.stats.clothes++;d.source=gift?'公仓配给':'集市购入 · '+price+' 钱';rec(p,'在'+t.name+'领到'+k+'，'+d.source)
   }else if(cold&&!bag.皮袄&&withdraw(t,'皮革')){bag.皮袄=95;d.source='手缝皮袄'}
   else if(!bag.麻衣&&withdraw(t,'麻纤维')){bag.麻衣=80;d.source='家庭编织'}
  }
  if(!bag.草衣){bag.草衣=70;d.source='编草为衣'}
  if(p.money>2&&!d.dyed&&withdraw(t,'染料')){p.money--;t.civic++;d.dyed=true}
 }
 d.item=[k,...(cold?['皮袄','保暖衣']:[]),'成衣','麻衣','防护服','皮袄','草衣'].find(n=>bag[n])||'草衣';
 let miss=k!=d.item&&!(cold&&d.item=='皮袄');
 let unfit=miss?(cold?32:k=='防护服'?19:k=='雨披'?15:9):0;
 d.comfort=round(clamp(99-unfit-(d.item=='草衣'?8:0)-(bag[d.item]<19?9:0)-(t.temp>30&&d.item=='皮袄'?16:0),25,100));
 if(miss&&!t.need.includes(k))t.need.push(k);
 if((t.temp<-4||t.temp>38)&&d.comfort<60)p.hp-=.65;
 return d.comfort
}
function fashion(t,pop){
 let total=0,poor=0;t.prices={};let c=t.temp;
 for(let j=0;j<pop.length;j++){
  let p=pop[(j+tday())%pop.length],k=c<=8?'保暖衣':t.sky=='阵雨'?'雨披':([1,2,9].includes(p.role)&&age(p)>=28?'防护服':'成衣');
  let v=attire(t,p,k);total+=v;if(v<80)poor++;t.prices[k]=bal(t,k)>t.pop/3?1:2
 }
 t.comfort=round(total/max(1,pop.length));t.shabby=poor
}

function index(){
 active=(active||s.people).filter(p=>!p.dead);regions=s.towns.map(()=>[]);buildings=s.towns.map(()=>[]);cellsByTown=s.towns.map(()=>[]);
 for(let p of active)if(p.town>=0)regions[p.town].push(p);
 for(let b of s.buildings)if(b.state!='废墟')buildings[b.town].push(b);
}
const townOf=p=>s.towns[p.town],group=p=>regions[p.town]||active,homeList=t=>buildings[t.id],done=b=>b.state=='使用',isHome=b=>b.type<8,
bal=(t,k)=>t.stock[k]||0,food=t=>sum(foodSet,k=>bal(t,k)),gain=(t,k,n=1)=>{t.stock[k]=max(0,bal(t,k)+n);if(n>0)s.goods[k]=1},
withdraw=(t,k,n=1)=>{if(bal(t,k)<n)return false;gain(t,k,-n);return true},
meal=t=>foodSet.some(k=>withdraw(t,k)),related=(a,b)=>a.parents.includes(b.id)||b.parents.includes(a.id)||a.parents.some(i=>b.parents.includes(i)||s.people[i].parents.includes(b.id))||b.parents.some(i=>s.people[i].parents.includes(a.id)),
rec=(p,msg)=>{p.mem.unshift([s.t,msg]);p.mem.length=min(14,p.mem.length)},
log=(txt,obj,tag='日常',big=false)=>{let e={txt,tag,t:s.t,p:obj?.tr?obj.id:null,town:obj?.tr?obj.town:obj?.id};s.log.unshift(e);if(s.log.length>100)s.log.pop();if(big){let city=s.towns[e.town];if(city?.timeline&&tag!='争议'){city.timeline.unshift(e);city.timeline.length=min(36,city.timeline.length)}
 s.history.unshift(e);if(s.history.length>400)s.history.pop()}},
voice=(p,k)=>{if(audio.length<30||p.id==focus)audio.push({x:p.x,y:p.y,id:p.id,k})},
feel=(p,q)=>p.rel[q.id]?.v||0;
function pair(a,b,v,label){
 for(let [p,q] of [[a,b],[b,a]]){
  let r=p.rel[q.id]??={v:0};r.v=clamp(r.v+v,-100,100);r.last=label;r.t=s.t
 }
}
function spawn(loc,style,a,b){
 let id=s.people.length,name=names[id];
 if(a)do{name=pick(surname)+pick(given)+(id>480?pick(given):'')}while(active.some(p=>p.name===name));
 let tr=Array.from({length:5},(_,i)=>a?clamp((a.tr[i]+b.tr[i])/2+rand()*.62-.31):rand());
 let p={tutors:[],id,x:loc.x,y:loc.y,style,name,tr,born:s.t-(a?0:floor(45+rand()*36)*D),life:ceilAge(),gen:a?max(a.gen,b.gen)+1:1,parents:a?[a.id,b.id]:[],cool:0,food:a?1:0,hp:100,hunger:a?95:55+rand()*35,energy:78+rand()*22,town:a?a.town:-1,role:floor(rand()*12),exp:Array(12).fill(0),skills:Array(12).fill(0),mem:[],rel:{},belief:[],dialog:[],job:null,path:[],choices:[],speak:0,home:-1,rep:0,money:0,face:1};
 wardrobe(p);s.people.push(p);active.push(p);if(p.town>=0)regions[p.town].push(p);
 if(a)identity(p,a,b);
 if(a){
  for(let q of [a,b]){
   pair(p,q,58,'家人');rec(q,'和 '+(q==a?b:a).name+' 迎来了 '+name);
   p.skills=p.skills.map((v,i)=>max(v,floor(q.skills[i]*(.35+rand()*.4))))
  }
  p.skills.forEach((n,d)=>{if(n)p.tutors[d]=[s.t,a.skills[d]>b.skills[d]?a.id:b.id,'家学',n]});
  rec(p,'父母是 '+a.name+' 和 '+b.name);p.home=a.home;log(a.name+' 与 '+b.name+' 迎来了 '+name,a,'新生',false);voice(a,'birth');s.stats.birth++
 }else rec(p,'在河谷醒来，四周还没有人烟。');
 return p
}
function ceilAge(){return 182+floor(rand()*108)}
const age=p=>floor((s.t-p.born)/D);
let journeys=[]
function passage(a,b,kind,count,animal=0,road=null,crew=[]){
 if(!count||!a||a===b)return
 const link=!road&&s.routes.find(r=>r.a===a.id&&r.b===b.id||r.b===a.id&&r.a===b.id)
 if(link)road=link.a===a.id?link.road:link.road.slice().reverse()
 const sea=animal===3||m.zone[cell(a)]!==m.zone[cell(b)]
 if(!road&&animal!==3)road=path(m,cell(a),cell(b),sea,N)
 if(!link&&road&&road[0]!==cell(a))road=[cell(a),...road]
 journeys.push({a:a.id,b:b.id,kind,count,animal,sea,road:road?.length?road:[cell(a),cell(b)],crew:crew.map(p=>p.id),when:s.t})
 if(journeys.length>128)journeys.splice(max(0,journeys.findIndex(j=>!j.crew.length)),1)
}
function mobilize(r){
 const e=s.archive[r.war]
 const sides=[r.a,r.b].map(id=>{
  const t=s.towns[id],tier=gear7(t)
  return {id,name:nation(t).name,flag:nation(t).flag,tier,kit:tier<0?'地方民团':['石纹卫队','云羽卫队','铁环卫队','赤焰卫队','星辉卫队'][tier],start:t.militia,left:t.militia,loss:0,people:t.soldiers||[]}
 })
 // Prefer a dry stretch wide enough to deploy, close to the route midpoint.
 const mid=floor(r.road.length/2)
 let best=Infinity
 r.front=mid
 for(let i=0;i<r.road.length;i++){
  const center=r.road[i]
  let score=abs(i-mid)+(m.z[center]<3?500:0)
  if(score>=best)continue
  for(const x of [-3,-2,2,3])for(const y of [-3,0,3]){
   const k=center+x+y*W
   score+=m.z[k]<3?16:s.cover?.[k]===1?6:0
  }
  if(score<best){r.front=i;best=score}
 }
 const left=pos(r.road[max(0,r.front-4)]),right=pos(r.road[min(r.road.length-1,r.front+4)])
 r.facing=left.x>right.x?-1:1
 e.battle={sides,at:frontCell(r,s.t),phase:r.phase,started:r.started,rounds:0,steps:[[r.started,'集结']]}
 r.tiers=sides.map(o=>o.tier);r.impact7=0
 const small=Math.max(...sides.map(o=>o.start))<10
 r.march=small?2:clamp(2+floor(r.road.length/65),3,7)
 r.limit=small?2:5
}
function battleNote(r,phase){
 const report=s.archive[r.war].battle
 if(report.phase!==phase||phase==='交战')report.steps.push([tday(),phase])
 report.phase=phase;report.rounds=r.rounds
 for(const side of report.sides)side.left=s.towns[side.id].militia
}
function restoreText(){
 const fix=str=>typeof str==='string'?str.replace(/众人围火换口粮/g,'邻户合议分粮').replace(/围着火堆哭/g,'饿得直哭').replace(/围[火炉]/g,'邻里分食').replace(/火边守约/g,'守约分肉').replace(/夜火旁轮流治伤/g,'乡邻轮流治伤').replace(/火塘边的看秤伙计/g,'货栈的看秤伙计'):str
 for(const list of [s.log,s.history,s.archive,...s.towns.map(t=>t.timeline)])for(const e of list||[]){
  e.tag=fix(e.tag);e.txt=fix(e.txt);if(e.cause)e.cause=fix(e.cause)
 }
 for(const p of s.people){
  for(const a of p.mem||[])a[1]=fix(a[1])
  for(const r of Object.values(p.rel||{}))r.last=fix(r.last)
 }
}
function init(seed,saved,lite=false){
 journeys=[]
 let legacy=saved?.legacy??lite;dimensions(legacy);m=wideTerrain(seed,reveal,saved ? saved.terrainVersion||51 : 53);
audio=[];pathCache.clear();tiles={};local=new Map();mask=new Uint8Array(N);
 s=saved||{version:5,terrainVersion:53,legacy,states:[],grief:-99999,fallen:0,annex:0,heat:0,dispatch:[],ledger:{birth:0,death:0},seed,r:seed^3915,t:16,people:[],towns:[],buildings:[],routes:[],log:[],history:[],stats:{birth:0,death:0,talk:0,move:0,trade:0,disputes:0,resolve:0,feast:0,upgrade:0},issues:[],stocks:{},wear:{},goods:{},weather:'晴',next:34,event:null,tech:{},contacts:{},cargo:[],moves:[],ruins:0};
 rand=()=>((s.r=Math.imul(s.r,1664525)+1013904223>>>0)/4294967296);
 
 // Older editions used different outcomes under the same story IDs.
 if(saved)restoreText()
 if(!s.edition64){for(const t of s.towns)if(t.city)t.city.thread=null;s.edition64=true}
 active=null;setup(s,legacy);s.verdict??=-1;for(let t of s.towns)init51(t);m.warm=s.heat;index();prepare();s.first7??={};restore7()
 if(s.travellers72)Guests72.restore()
 if(saved){
  let messages=new Map();
  for(let p of s.people)for(let list of [p.dialog,p.belief]){
   for(let j=0;j<list.length;j++){
    let a=list[j],key=[a.at,a.via,a.to,a.when,a.target,a.text].join('/');
    if(!messages.has(key))messages.set(key,a);
    else{let b=messages.get(key);if(a.checked)b.checked=a.checked;list[j]=b}
   }
  }
 }else{
  for(let [j,camp] of m.camps.entries()){
   const group=camp.map((q,i)=>{
    spawn(q,i)
    const p=active.at(-1)
    if(j)p.name=surname[(i+12*j)%surname.length]+given[(i*3+j)%given.length]
    identity(p)
    return p
   })
   found(camp[0],group)
  }
  index()
  log('三支先民各自择水定居',null,'起源',true);
  for(let p of active)assign(p,townOf(p))
 }
}
function resource(i){
 let k=natural(m,i,s.seed),r=s.stocks[i];if(s.cover?.[i]&&k=='木材')return 0;if(!r)return k=='石料'?14:k=='木材'?9:6;
 if(k=='石料')return r.n;
 return min(k=='木材'?9:6,r.n+max(0,floor((s.t-r.t)/(k=='木材'?D*4:k=='鲜鱼'?D/2:D))))
}
function take(i,n,p){
 let k=natural(m,i,s.seed),have=resource(i);n=min(have,n);
 if(n>0){changes.add(i);s.stocks[i]={n:have-n,t:s.t,who:p?.id};s.goods[k]=1}return n
}
function nearCells(q,r){
 let id=cell(q),cached=id*64+r;
 if(r<=36&&local.has(cached))return local.get(cached);
 let a=[],b=bin(id),v=Math.ceil(r/12);
 for(let x=-v;x<=v;x++)for(let y=-v;y<=v;y++){
  let key=b+x+300*y,list=tiles[key];if(!list){list=tiles[key]=[];let ax=(key%300)*12,ay=floor(key/300)*12;
  for(let j=ay;j<min(H,ay+12);j++)for(let i=ax;i<min(W,ax+12);i++){let n=i+j*W;if(m.zone[n]&&natural(m,n,s.seed))list.push(n)}}if(list)for(let i of list)if(m.zone[i]==m.zone[id]&&(i%W-q.x)**2+(floor(i/W)-q.y)**2<r*r)a.push(i)
 }
 if(r<=36){if(local.size>6500)local.clear();local.set(cached,a)}return a
}
function freeSpot(q,r,lo=1){
 for(let j=0;j<32;j++){
  let a=rand()*pi*2,d=lo+(r-lo)*rand(),x=round(q.x+cos(a)*d),y=round(q.y+sin(a)*d),i=x+y*W;
  if(x>0&&x<W&&y>0&&y<H&&m.zone[i]&&m.zone[i]==m.zone[cell(q)]&&m.z[i]>=3)return {x,y}
 }
 return pos(cell(q))
}
function found(q,migrants,from=null){
 let id=s.towns.length,at=cell(q),water=0,wood=0,stone=0,rich=0;
 let deposits={};for(let i of nearCells(q,24)){
  let k=natural(m,i,s.seed);if(k=='鲜鱼')water++;if(k=='木材')wood++;if(k=='石料')stone++;
  rich+=m.rain[i];let ore=raw[m.ore[i]];
  deposits[ore]=(deposits[ore]||0)+1
 }
 let type=water>44||water>20&&wood<135?'河港':wood>193?'林谷':stone>98?'山城':'田乡';
 let name;do{name=pick('云青溪澄月白兰汐星南栖松岚晴潮竹湖沐川岩杉夕雪临浮')+pick(type=='河港'?'津浦湾港渡汀洲':'川林城岭田谷原野溪丘山泉屿')}while(s.towns.some(o=>o.name==name));
 let t={...pos(at),id,name,type,color:pick(['#ffb266','#7ad9f4','#e6c479','#99edb0','#ec9ab6','#c5b1fa']),born:s.t,stock:{},lv:Array(12).fill(0),xp:Array(12).fill(0),last:[],mines:{},deposits,water,wood,stone,soil:clamp(m.rain[at]/190,.35,1.2),poll:0,culture:pick(['好客','尚学','崇工','节俭','亲水']),rule:'共议',groups:[],leader:-1,services:{},production:{},grid:0,civic:0,pop:0,need:[],strife:0,nextMove:tday()+15,links:0,records:[],road:[],lastFest:-20};
 for(let r of raw.slice(4))t.mines[r]=floor((deposits[r]||0)*43);
 if(from){for(let d=0;d<12;d++)t.lv[d]=max(...migrants.map(p=>p.skills[d]),0);for(let k of ['木材','石料','口粮','麦谷','木板']){let n=min(12,floor(bal(from,k)*.25));if(withdraw(from,k,n))gain(t,k,n)}}
 t.special=type=='河港'?5:type=='山城'?2:type=='林谷'?1:0;
 t.openness=clamp((water+wood*.08+stone*.1)/85);
 t.expertise=[t.special, [3,4,6,7,8,9,10,11][(s.seed+at)%8]];
 t.contacts=[];t.timeline=[];
 s.towns.push(t);regions.push([]);buildings.push([]);cellsByTown.push([]);
 for(let p of migrants){p.town=id;p.home=-1;regions[id].push(p);rec(p,'来到 '+name+' 定居。')}
 t.pop=migrants.length;foundation(t,from,migrants);founding(t,from);name=t.name;log(name+' · '+migrants.length+' 人在'+type+'落脚',t,'聚落',true);
 return t
}
function camps(){
 for(let p of active)if(p.town<0){
  let t=nearest(p,s.towns,q=>m.zone[cell(q)]==m.zone[cell(p)],22);
  if(t){p.town=t.id;regions[t.id].push(p);continue}
  let nearby=active.filter(q=>q.town<0&&dist(p,q)<23&&m.zone[cell(q)]==m.zone[cell(p)]);
  if(nearby.length>=3)found(p,nearby)
 }
 for(let p of active)if(p.town<0){let t=nearest(p,s.towns,q=>m.zone[cell(q)]==m.zone[cell(p)]);if(t){p.town=t.id;regions[t.id].push(p)}}
}
function message(p,q,txt,kind='见闻',target=null,src=null){
 let u={origin:src?.origin??cell(p),text:txt,at:s.t,source:src?.source??p.id,when:src?.when??s.t,via:p.id,to:q.id,loc:cell(p),kind,target,trust:clamp((src?.trust??.99)*(.82+feel(q,p)*.0016),.15,.99),chain:[...(src?.chain||[]),p.id].slice(-5)};
 q.belief.unshift(u);q.belief.length=min(10,q.belief.length);
 for(let v of [p,q]){v.dialog.unshift(u);v.dialog.length=min(10,v.dialog.length)}
 p.say=txt;p.said=s.t;s.stats.talk++;
 if(s.t-(p.broadcast||-24)>D*2&&rand()<.32){log(p.name+' 说「'+txt+'」',p,kind);p.broadcast=s.t}
 return u
}
function lesson(p,q,d,title){
 let def=plans.find(b=>b.d==d&&b.l==q.skills[d]);
 let demo=def?def.form=='家'?'把旧房改成'+def.name+'，能住下'+def.tag+'人。':
 def.input.length?def.name+'要用'+def.input.map(([k])=>k).join('和')+'，才能产出'+def.output[0][0]+'。':
 def.name+'能供应'+def.output[0][0]+'。':'';
 let hint=[
 '冬天收成少，秋收时把余粮送进仓里。','修缮先备好木料，房子才不会荒废。','矿脉会枯竭，要留心新矿点。','用电多的工坊要靠近配电网。','两地通车后，同一趟货能更早到。','干旱时，水塔能保住农田的收成。','趁还有草药，先做些药物备用。','学堂里多教一遍，下一代就能接手。','看看邻镇缺什么，再从仓里调货。','工坊配了零件，后面的机器才能开工。','传来的采集地点要核实，旧消息未必可靠。','先请双方信任的人来调解，别急着停工。'
 ][d];
 let intro=['试试「'+title+'」。',q.name+'，记住「'+title+'」。','说起「'+title+'」，','我来教你「'+title+'」。'][(s.t+p.id+q.id)%4];
 return intro+(demo||hint)
}
function spread(p,q){
 let t=townOf(p),v=townOf(q);if(exchange(p,q,t,v))return;
 let choices=domains.map((_,i)=>i).filter(i=>p.skills[i]>q.skills[i]);
 let info=p.belief.find(u=>s.t-u.when<D*3&&u.target!=null&&!u.chain.includes(q.id)&&u.kind=='物产');
 if(choices.length&&(rand()<.57||p.role==7)){
  let d=pick(choices);q.skills[d]++;(q.tutors??=[])[d]=[s.t,p.id,"传授",q.skills[d]];let title=tech[d][q.skills[d]-1];
  if(v&&v.lv[d]<q.skills[d]){v.xp[d]+=3}
  message(p,q,lesson(p,q,d,title),'传授');rec(q,'向 '+p.name+' 学习了'+title);voice(p,'study');return
 }
 if(info&&rand()<.32){message(p,q,info.text,'物产',info.target,info);return}
 let known=p.seen;
 if(known&&s.t-known.time<3*D&&rand()<.56){
  let a=pos(known.i),dir=abs(a.x-p.x)>abs(a.y-p.y)?(a.x<p.x?'西':'东'):(a.y<p.y?'北':'南');
  message(p,q,(s.t-known.time<D?'今天':'前几天')+'在'+(t?t.name:'营地')+direction(a,t||p)+'见到'+known.n+'份'+known.k+'。','物产',known.i);return
 }
 if(t){
  let b=homeList(t).find(b=>!done(b)),missing=t.need[0];
  if(missing)message(p,q,t.name+' 缺'+missing+'，下趟带一些来吧。','求助');
  else if(b)message(p,q,plans[b.type].name+'还差 '+b.left+' 份工，能来帮忙吗？','共建');
  else if(t.poll>25)message(p,q,'这里的烟尘太重，孩子们该搬去上游。','环境');
  else message(p,q,t.name+'还存着 '+floor(food(t))+' 份食物，'+(food(t)<group(p).length*2?'得多留些过冬。':'今晚可以分给邻居。'),'村讯')
 }else message(p,q,'我叫'+p.name+'，想和你一起在这儿落脚。','相识')
}
function direction(a,b){return abs(a.x-b.x)>abs(a.y-b.y)?(a.x<b.x?'西边':'东边'):(a.y<b.y?'北边':'南边')}
function dispute(p,q,reason,t){
 if(!p||!q||p===q||p.dead||q.dead||p.issue||q.issue)return;
 let u={id:++s.stats.disputes,a:p.id,b:q.id,reason,when:s.t,town:p.town,heat:1,stage:'争执',support:[],next:s.t+D};
 s.issues.push(u);p.issue=q.issue=u.id;pair(p,q,-29,reason);message(p,q,({资源:'我赶到时已经被采空了，请留些给我。',分配:'我出了工，为什么领不到粮？',土地:'这片地是大家一起开垦的。',违约:'约好的货物到现在还没来。',污染:'水变浑了，先停工清理吧。',利益:'工钱一直没分清，再这样我就停工。'})[reason]||'我不同意这次分配。','争议');
 log(p.name+' 与 '+q.name+' 因'+reason+'发生争执',p,'争议',true);for(let a of [p,q])rec(a,'因'+reason+'与 '+(a===p?q:p).name+' 起了争执。')
}
function resolve(){
 for(let u of s.issues){
  if(u.end||s.t<u.next)continue;
  let p=s.people[u.a],q=s.people[u.b],t=s.towns[u.town],adj=regions[u.town]||[],third=adj.find(j=>j.id!=p.id&&j.id!=q.id&&j.rep>=2);
  u.next=s.t+3*D;
  let rate=.09+(third?.17:0)+(t?.lv[11]||0)*.018+(t?.services?.政||0)*.025;
  if(p.dead||q.dead||p.town!=q.town&&u.heat>=3||rand()<rate||u.heat>11){
   let result=p.dead||q.dead?'当事人离世':p.town!=q.town?'迁居分离':q.food>1?(q.food--,p.food++,'粮食补偿'):third?third.name+' 调解':'重新协商';
   u.end=s.t;u.stage=result;p.issue=q.issue=0;
   if(!p.dead&&!q.dead){pair(p,q,15,result);message(q,p,'关于'+u.reason+'，我们重新商量好了。','和解');s.stats.resolve++}
   log(p.name+' 与 '+q.name+' · '+result,p,'和解');continue
  }
  u.heat++;u.support=adj.filter(a=>a!=p&&a!=q&&feel(a,p)>feel(a,q)+15).map(a=>a.id).slice(0,6);
  u.stage=u.heat<3?'拒绝合作':u.heat<5?'停工':'分离';
  if(u.heat==3){p.strike=s.t+5*D;for(let i of u.support)s.people[i].strike=s.t+D;log(p.name+' 等 '+(1+u.support.length)+' 人因'+u.reason+'停工',p,'争议',true)}
  if(u.heat==5&&t){t.strife++;t.nextMove=min(t.nextMove,tday());t.unrest+=.12;log(t.name+' 的居民要求分迁',t,'分歧',true)}
 }
 s.issues=s.issues.filter(u=>!u.end||s.t-u.end<5*D)
}
const critical=words('麦田 伐木营 采石场 水井 渔棚 锯木坊 泥塘 砖窑 粮仓 菜圃 水车坊 风磨坊 市集 学堂 铁矿井 炭窑 冶铁炉 五金铺 煤井 铜矿井 铜炉 焦化厂 炼钢厂 水泥厂 石英砂场 火电站 变电站 机床厂 机车厂 火车站 商港 纸坊 印书馆 图书馆 医舍 药圃 驿舍 议事厅 船坞 水塔 排水站 电车站 石油井 油井 炼油厂 汽车厂 水电站 硅晶厂 芯片厂 计算中心 通信塔 数据中心 大学 研究院 光伏阵列 风电场 市政厅'),
priority=new Set(critical),beds=b=>+plans[b.type].tag||0;
function costs(def,upgrade=false){
 let l=def.l,arr=l<2?[['木材',2]]:l<4?[['木材',3],['石料',1]]:l<7?[['木材',2],['石料',2]]:l<10?[['木板',2],['砖',2]]:l<=11?[['木板',3],['砖',3],['生铁',1]]:[['钢材',2],['水泥',2],['零件',1]];
 if(def.name=='火车站')arr.push(['机车',1]);if(def.name=='通信塔'||def.name=='数据中心')arr.push(['芯片',1]);
 if(upgrade)arr=arr.map(([k,v])=>[k,max(1,v-1)]);return arr
}
function can(t,a){return a.every(([k,v])=>bal(t,k)>=v)}
function pay(t,a){for(let [k,v] of a)withdraw(t,k,v)}
function complete(t,b,p){
 if(b.to!=null){b.type=b.to;b.to=null;s.stats.upgrade++}
 b.left=0;b.state='使用';b.dur=100;b.when=s.t;b.notes.push([s.t,plans[b.type].name+' 落成']);
 log(t.name+' · '+plans[b.type].name+' 落成',p||t,'落成',true);voice(b,'hut');
 t.xp[1]+=.3;
 let road=path(m,cell(t),cell(b),false,9000);
 if(road)for(let i of road){s.wear[i]=max(12,s.wear[i]||0);occupy(i,2)}
}
function settleBeds(t,pop){
 const homes=homeList(t).filter(b=>isHome(b)&&done(b))
 const free=new Map(homes.map(b=>[b.id,beds(b)])),queue=[]
 t.beds=sum(homes,beds)
 for(const p of pop){
  if(free.get(p.home)>0)free.set(p.home,free.get(p.home)-1)
  else {p.home=-1;queue.push(p)}
 }
 // Keep existing tenancies. Children and people waiting longest get vacant beds first.
 queue.sort((a,b)=>Number(age(b)<28)-Number(age(a)<28)||(b.nights||0)-(a.nights||0))
 for(const p of queue){
  const h=homes.find(b=>free.get(b.id)>0)
  if(!h)break
  p.home=h.id;free.set(h.id,free.get(h.id)-1)
  if(p.nights>=3)rec(p,'搬进'+plans[h.type].name+'，结束了'+p.nights+'夜露宿')
 }
 t.unhoused=max(0,pop.length-t.beds)
}
function construct(t,crew,urgent=false){
 const all=homeList(t).filter(b=>b.state!=="废墟"),used=new Set(all.map(b=>b.type)),homes=all.filter(isHome),cnt=all.filter(b=>!done(b)).length;
 if(urgent?homes.some(b=>!done(b)):cnt>=max(2,min(6,crew.length*.22)))return;
 let choices=[],l=t.lv,stock=food(t),cap=sum(homes,beds),fav=t.type=='河港'?5:t.type=='山城'?2:t.type=='林谷'?1:0;
 let want=0;for(let i=0;i<8;i++)if(l[1]>=plans[i].l&&can(t,costs(plans[i])))want=i;
 let old=homes.filter(b=>done(b)&&b.type<want).sort((a,b)=>a.type-b.type)[0];
 if(old&&cap>=t.pop&&cap-beds(old)>=t.pop&&(cap<2*t.pop+5||old.type<3||rand()<.2))choices.push([plans[want],cap<t.pop?174:64+(want-old.type)*7,old,'已有更好的营造技艺，扩建旧居']);
 if(cap<t.pop+1||!homes.length)choices.push([plans[want],stock<t.pop*.5?105:220,null,'本地住处不足，优先安置无家者']);
 if(urgent&&(!can(t,costs(plans[want]))||cap>=t.pop))return;
 if(!urgent)for(let b of plans.slice(8)){
  if(l[b.d]<b.l||!ready7(t,goods7.get(b.name))||b.tag=='岸'&&!t.water||b.tag=='采'&&b.d!=1&&b.name!='采石场'&&!t.mines[b.output[0][0]])continue;
  let k=b.output[0][0],f=foodSet.includes(k),short=t.need.includes(k);
  if(used.has(b.id)&&!(f&&stock<t.pop*2&&all.filter(j=>j.type==b.id).length<4))continue;
  let val=(b.d==t.special?20:0)+12+rand()*12+(priority.has(b.name)?41:0)+(short?35:0)+(b.d==fav?14:0)+b.l*1.3;
  if(f&&stock<t.pop*2.8&&b.input.length==0)val+=99;
  if(['采石场','伐木营','砖窑','泥塘','锯木坊','炭窑'].includes(b.name))val+=38;
  if(['火电站','水电站','变电站','火车站','芯片厂','通信塔','钢晶厂','数据中心','汽车厂','市政厅'].includes(b.name))val+=34;
  if(b.id>=138)val+=short?16:k=='麻纤维'?8:-7;
  if(b.name=='粮仓'||b.name=='驿舍'||b.name=='商港')val+=20;
  choices.push([b,val,null,short?'本地急需'+k:f?'扩大食物供应':b.tag=='岸'?'利用河岸资源':'运用'+tech[b.d][b.l-1]+'发展'+domains[b.d]])
 }
 choices.sort((a,b)=>b[1]-a[1]);
 for(let [def,score,old,why] of choices){
  let cost=costs(def,!!old);
  if(!can(t,cost)){
   for(let [k,n] of cost)if(bal(t,k)<n&&!t.need.includes(k))t.need.push(k);
   continue
  }
  let spot=old;
  if(!old){
   let value=-1e5;
   for(let n=0;n<36;n++){
    let a=freeSpot(t,min(42,10+Math.sqrt(all.length)*2.2),2),i=cell(a);
    if(def.tag=='岸'&&!dirs.some(d=>m.z[i+d]<=2))continue;
    if(m.z[i]<3||def.tag!='岸'&&m.z[i]==3||s.wonders.some(w=>abs(a.x-w.x)<6&&abs(a.y-w.y)<6))continue;
    if(all.some(b=>b.state!='废墟'&&abs(a.x-b.x)<4&&abs(a.y-b.y)<4))continue;
    let v=-dist(a,t)+(s.wear[i]?3:0)+rand()*2+(a.x%4==0||a.y%4==0?2:0);
    if(v>value){value=v;spot=a}
   }
  }
  if(!spot)continue;
  pay(t,cost);let work=3+Math.ceil(def.l*.82);
  let b=old||{x:spot.x,y:spot.y,id:s.buildings.length,type:def.id,town:t.id,helpers:{},notes:[],labor:0,dur:100,born:s.t};
  if(old){b.to=def.id;b.state='改建'}else{b.state='施工';s.buildings.push(b);footprint(b);all.push(b)}
  b.cost=cost;b.left=work;b.total=work;b.reason=why;b.notes.push([s.t,why]);return
 }
}
function produce(t,crew){
 let all=homeList(t).filter(done),power=0,svc={},out={},short=new Set,lf=crew.length,eff=clamp(lf*3/max(all.length,1),.32,1);
 t.need=[];t.beds=sum(all.filter(isHome),beds);
 t.sales={};if(t.services.市){
  let basket=['茶叶','陶器','盐','布匹','玻璃','复材','报纸','仪表','数据','零售','燃油','牛奶'];
  let buyers=crew.filter(p=>p.money>0);
  for(let p of buyers){
   let k=basket[(p.id+tday())%basket.length];if(!withdraw(t,k))continue;
   t.sales[k]=(t.sales[k]||0)+1;p.money--;t.civic++;
   if(k=='报纸'||k=='数据')t.xp[p.role]+=.22;
   else p.energy=min(100,p.energy+3)
  }
 }t.grid=0;
 let list=all.filter(b=>!isHome(b)).sort((a,b)=>{let rank=b=>{let d=plans[b.type];return d.tag=='采'?0:d.output[0][0]=='电力'?1:d.input.some(c=>c[0]=='电力')?3:2};return rank(a)-rank(b)});
 let net=all.some(b=>plans[b.type].tag=='网'),water=all.some(b=>plans[b.type].tag=='水');
 t.stock['电力']=0;
 let industrial=0;
 for(let b of list){
  let def=plans[b.type],k=def.output[0][0],req=def.input,f=def.form;
  b.on=false;b.why='';
  if(!lf){b.why='无人值守';continue}
  if(!can(t,req)){let miss=req.find(([k,n])=>bal(t,k)<n)[0];short.add(miss);b.why='缺少'+miss;continue}
  if(req.some(([c])=>c=='电力')&&!net&&dist(t,b)>13){b.why='未接入配电网';continue}
  if(bal(t,k)>max(120,t.pop*6)&&!def.tag){b.why='库存充足';continue}
  let mult=(1+R(t,11)*.012+F51(t,4)*.05)*(is51(t,1)?.09:is51(t,8)?1.5:is51(t,9)?.58:1)*(1-(t.militia||0)/max(1,units(t)))*(.80+.0021*(t.comfort??90))*(.91+t.lv[def.d]*.04+t.arts[def.d]*.018+bonus(t,def.d))*eff*(b.labor?1+.22*min(1,b.labor):1);
  if(f=='田'||f=='林'||f=='牧'){
   mult*=t.yield*(.66+t.soil*.48)*(water?1.15:1)*(t.sky=='干旱'&&!water?.32:1);
   if(withdraw(t,'肥料'))mult*=1.25;
   if(withdraw(t,'农具'))mult*=1.16;
   if(withdraw(t,'再生水'))mult*=1.12;
   t.soil=clamp(t.soil-.001,.33,1.25)
  }
  if(k=='电力'){if(f=='光')mult*=t.sky=='晴'?1.4:.6;if(f=='风'&&t.sky=='林风')mult*=1.55}
  if(k=='鲜鱼')mult*=1+.18*t.herd; if(k=='鲜鱼')mult*=t.sky=='鱼汛'?1.7:1;
  if(f=='厂'&&withdraw(t,'机器人'))mult*=1.32;
  if(def.tag=='采'&&withdraw(t,'工具'))mult*=1.2;
  let qty=def.output.map(([c,v])=>max(1,floor(v*mult)));
  if(def.tag=='采'){
   if(k=='木材'||k=='石料'){
    let sources=cellsByTown[t.id];if(!sources.length)sources=cellsByTown[t.id]=nearCells(t,34);
    let left=qty[0];for(let j=0;j<sources.length;j++) {let i=sources[(j+b.id*71+tday())%sources.length];if(natural(m,i,s.seed)==k&&resource(i)>0){left-=take(i,left);if(left==0)break}
     }qty[0]-=left
   }else{qty[0]=min(qty[0],t.mines[k]||0);t.mines[k]=(t.mines[k]||0)-qty[0];if(!t.mines[k])t.lostMine=true;else if(R(t,4)>7&&qty[0])qty[0]+=floor(qty[0]*R(t,4)/60)}
   if(qty[0]<=0){b.why='资源耗尽';continue}
  }
  pay(t,req);b.on=true;b.labor=0;
  for(let j=0;j<qty.length;j++){let c=def.output[j][0];gain(t,c,qty[j]);out[c]=(out[c]||0)+qty[j]}
  if(k=='麦谷')gain(t,'秸秆',2);
  if(k=='电力')power+=qty[0];
  if(def.tag)svc[def.tag]=(svc[def.tag]||0)+1;
  if(['电','厂','窑'].includes(f))industrial++;
  t.xp[def.d]=min(18,t.xp[def.d]+.14)
 }
 for(let k of ['文献','研究','算力'])if(withdraw(t,k))t.xp[floor(rand()*12)]+=1;
 t.need=[...short];t.services=svc;t.production=out;t.grid=floor(power*(net?1:.4)*(1+.06*F51(t,15))*(is51(t,1)||is51(t,9)?.38:1));t.load=power-bal(t,'电力');
 t.lit=clamp((t.grid-t.load)/max(1,all.length*.36));t.pipes=water&&!!svc.净;
 t.poll=clamp(t.poll+industrial*.19-F51(t,10)*.13-(is51(t,3)?1.2:0)-(svc.净||0)*.69-(t.sky=='阵雨'?.9:.12),0,100);
 t.soil=clamp(t.soil+(t.sky=='阵雨'?.06:.006)-t.poll*.00012,.25,1.25);
 let limit=max(12,t.pop*3+(svc.仓||0)*55+bal(t,'库容')*.3);
 for(let k of Object.keys(t.stock)){
  if(foodSet.includes(k))t.stock[k]=max(0,floor(min(t.stock[k],limit)*(t.stock[k]>6?(svc.仓?.98:.91):1)));
  else t.stock[k]=min(t.stock[k],max(180,t.pop*9))
 }
}
function connect(a,b,existing){
 let sea=m.zone[cell(a)]!=m.zone[cell(b)],road=existing||path(m,cell(a),cell(b),sea,N);if(!road)return;
 let mode=sea?'航线':'小径';
 s.routes.push({a:a.id,b:b.id,mode,road:[cell(a),...road],sea,flow:0});settleRoad(s.routes.at(-1));log(a.name+' 与 '+b.name+' 开辟'+mode,a,'往来',true)
}

function drive51(t){
 let n=nation(t),stress=units(t)/max(50,t.capacity||0);
 return clamp(.18+(inherited(t,7)?.08:0)+t.open*.26+t.order*.26+min(1,stress)*.18+(t.strife?.1:0)+R(t,41)*.012+F51(t,0)*.02+(n.form=='帝国'?.12:0)+(t.poll>35?.09:0)-(n.approval<.42?.18:0)-(is51(t,1)?.55:0)+(is51(t,4)?.2:0),.1,1)
}
function budget51(){
 let q=Math.log2(max(12,total5()));
 return floor(6+q*1.24+max(0,...s.towns.map(t=>t.lv[4]*.31+F51(t,1)*.34))+Math.sqrt(sum(s.towns,t=>t.strife||0))*.3)
}
function aim51(t){
 let sea=bal(t,'船舶')>0&&t.lv[4]>=5&&rand()<.61+F51(t,2)*.04+(is51(t,6)?.22:0);
 let reach=100+(inherited(t,12)?55:0)+(inherited(t,17)?125:0)+t.lv[4]*15+R(t,41)*8+F51(t,0)*24+F51(t,12)*15+(is51(t,4)?330:0);
 let best=-1,spot,water=false;
 let settled=new Set(s.towns.filter(u=>u.pop).map(u=>m.zone[cell(u)]));let islands=sea?m.islands.filter(l=>l.length>160&&m.zone[l[0]]!=m.zone[cell(t)]):[];
 for(let j=0;j<48;j++){
  let ocean=j<40&&islands.length,q=ocean?pos(pick(pick(islands))):freeSpot(t,reach,63);
  let i=cell(q),d=dist(t,q);
  if(!m.zone[i]||m.z[i]<3||m.z[i]==10||d<52||ocean&&d>min(260+R(t,17)**2*6+F51(t,2)*85,reach*3.4))continue;
  let near=nearest(q,s.towns,()=>true),gap=dist(q,near);
  if(gap<52)continue;
  let suitability=climateAt(m,i,s.seed,tday())
  let score=clamp(1-abs(suitability.temp-18)/32)*.45-suitability.shadow+.2*suitability.wet+min(4,gap/150)*.82+rand()*.45+min(1,m.rain[i]/155)+m.grove[i]/310+(m.ore[i]>3?.35:0)-abs(q.y/H-.5)*1.1+(ocean&&!settled.has(m.zone[i])?1.6:0)-d/reach*.26;
  if(score>best){spot=q;best=score;water=!!ocean}
 }
 return {sea:water,target:spot}
}
const inherited=(t,i)=>!!t.customs?.includes(i)
function civicYear(t){
 const n=nation(t),war=t.war!=null,scarce=t.foodLevel<.55
 t.customs??=[]
 t.hoard??=0
 t.hawk??=randCell(cell(t),s.seed+91)
 t.greed??=randCell(cell(t),s.seed+94)
 const law=inherited(t,16),assembly=inherited(t,19)
 t.hawk=clamp(t.hawk*.975+.025*clamp(.29+(war?.42:0)+(scarce?.19:0)+t.unrest*.32+(1-t.open)*.24-(law?.15:0)-t.edu*.17))
 t.greed=clamp(t.greed*.97+.03*clamp(.35+(n.inequality||0)*.6+(scarce?.23:0)+t.jobless*.42+(is51(t,0)?.24:0)-(law?.17:0)-(assembly?.09:0)))
 t.unrest=clamp(t.unrest+max(0,t.greed-.52)*.057-(inherited(t,11)?.009:0)-(inherited(t,18)?t.jobless*.08:0))
 if(inherited(t,6)){
  if(t.foodLevel>1.5&&t.hoard<40&&withdraw(t,'口粮'))t.hoard++
  if(scarce&&t.hoard){let grain=min(6,t.hoard);gain(t,'口粮',grain);t.hoard-=grain}
 }
 if(inherited(t,4))t.eco=clamp(t.eco+.012,0,1.2)
 if(inherited(t,3))t.obs[5]+=1
 if(inherited(t,1))t.species[1]=min(200,t.species[1]*1.02)
 if(assembly)t.open=clamp(t.open+.003)
 if(tday()-(t.lastRite??days(t.born))<24||war)return
 let eligible=institutions.map((r,i)=>i).filter(i=>!inherited(t,i)&&(institutions[i][2]<0||inherited(t,institutions[i][2]))&&institutions[i][3](t))
 if(!eligible.length)return
 const i=pick(eligible),[name,d,,,effect]=institutions[i]
 t.customs.push(i);t.lastRite=tday();t.xp[d]+=8
 record(t,'制度',t.name+' · '+name,effect+'。'+(institutions[i][2]>=0?'沿袭'+institutions[institutions[i][2]][0]:'由居民共同约定'))
}
function init51(t){
 if(t.nx)return;
 t.nx=projects51.map(()=>0);t.fate=-1;t.chron=[];t.trial=0;t.ideals=[];t.pilot=-1;t.rupture=0;
}
const schools51=[[7,8,4],[4,5,15],[6,9,4],[10,11,15],[12,15,11],[13,8,5],[2,11,0],[14,13,9],[1,0,3]];
function inclinations(t){
 let n=nation(t),priv=1-n.press,lib=t.open,industry=R(t,11)/15,law=R(t,30)/15;
 // Small local traditions persist, but education, inequality, conflict and resources can redirect choices.
 return [
 (t.greed||0)*.7+.65*priv+t.order*.4+(n.inequality||.22)*1.7+R(t,29)/24,
 (t.hawk||0)*.56+industry*.64+t.order*.82+priv*.44+(t.clashes>2?.22:0),
 n.press*.57+law*.48+lib*.7+t.edu*.25,
 (t.wood>150?.39:.1)+t.eco*.41+t.poll*.009+R(t,40)/20,
 (t.spaceport?.48:0)+R(t,42)/21+t.edu*.44,
 t.art*.65+t.edu*.5+R(t,24)/22,
 (t.water>24?.98:-1)+R(t,17)/21,
 (t.contact>=3?1.18:-1)+R(t,44)/22,
 (n.members>=4?.6:0)+t.order*.74+drive51(t)*.55
 ].map((v,i)=>v+.48*randCell(cell(t)+193*i,s.seed^0xa13)+(t.ideals.includes(i)?.1:0)+.38*sin(tday()/210+i*2+cell(t)))
}
function lab51(t,pop){
 init51(t);
 if(tday()%12!=0||R(t,23)<2||!pop.length)return;
 let n=nation(t),scores=inclinations(t);
 t.ideals=scores.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]).slice(0,2);
 let demand=schools51[t.ideals[0]],next=schools51[t.ideals[1]];
 let best=-1,idx=-1;
 for(let i=0;i<projects51.length;i++){
  let z=projects51[i],l=F51(t,i);
  if(l>=8||!allowed7(t,72+i,l)||R(t,z.a)<l+3||R(t,z.b)<l+2||l>=4&&(!t.grid||t.lv[10]<8)||i==14&&!t.contact||i==12&&l>=5&&!t.spaceport)continue;
  if(l>=5&&!demand.includes(i)&&!next.includes(i)&&!(i==6&&t.rupture>.45))continue;
  let value=(.45+rand()*.65+(demand.includes(i)?2.25:next.includes(i)?1.03:0)+(i==0&&t.beds<t.pop?.4:0)+(i==6&&t.rupture>.45?1:0))/(1+l*.103);
  value*=bias7(t,field7[72+i]);if(value>best){best=value;idx=i}
 }
 if(idx<0)return;
 let rate=(.5+t.edu+.045*F51(t,5)+.06*F51(t,13))*(t.war!=null?.6:1)*(is51(t,1)?.24:1);
  // Each line of inquiry retains its own progress during a change of priorities.
  t.trials??=projects51.map(()=>0)
  t.trials[idx]+=rate; t.trial=t.trials[idx]
  if(t.trial<2.3+t.nx[idx]*.65+max(0,t.nx[idx]-4)**2*.46)return;
  t.trials[idx]=0
 t.trial=0;
 let z=projects51[idx],l=t.nx[idx]++,k=z.list[l],p=pick(pop);
 if(!s.tech[k]){
  let e=record(t,'前沿',t.name+' 率先应用'+k,branches[z.a].name+'与'+branches[z.b].name+'共同推进。'+z.effect,p);
  s.tech[k]={e,p:p.id,t:s.t,town:t.id}
 }else rec(p,'把'+k+'引入'+t.name);
}
function resolve51(t,pop,id,why){
 let n=nation(t),prior=t.fate;
 if(prior===id)return;
 let loss=0,evac=0;
 if(id==1){
  loss=min(t.extra,floor(units(t)*(.018+.047*t.rupture)));
  t.extra-=loss;s.ledger.death+=loss;s.grief=s.t;
  let escape=nearest(t,s.towns,u=>u!==t&&u.pop&&u.fate!==1&&s.routes.some(r=>r.war==null&&(r.a==t.id&&r.b==u.id||r.b==t.id&&r.a==u.id)));
  if(escape){evac=floor(t.extra*.086);escape.extra+=evac;escape.census=escape.pop+escape.extra;t.extra-=evac;s.stats.move+=evac;passage(t,escape,"撤离",evac)}
  t.census=t.pop+t.extra;t.unrest=.87;t.activity='铁人叛乱';t.activityEnd=tday()+96;
  why+='。'+loss+' 人死亡'+(evac?'，'+evac+' 人迁往'+escape.name:'')
 }
 if(id==8){
  if(s.towns.some(v=>v.country===n.id&&v!==t&&v.pop)){
   let a={...structuredClone(n),id:s.states.length,cap:t.id,root:t.name,name:t.name+'铁人自治领',born:s.t,flag:'#ea8059',form:'铁人自治领',members:1,allies:[],news:[],past:[],opinion:{},bonds:0};
   for(let k of ['cash','bank','debt','vault']){a[k]=n[k]*.18;n[k]-=a[k]}
   s.states.push(a);t.country=a.id;t.color=a.flag;t.sovereign=t.id;t.autonomy=0
  }else{n.past.push(n.name);n.name=n.root+'铁人自治领';n.form='铁人自治领'}
 }
 if(id===9){for(const i of [4,5])if(!t.nx[i]&&allowed7(t,72+i,0))t.nx[i]=1;t.rupture=0}
 if(id===2&&prior===1){t.rupture=.12;if(!t.nx[6]&&allowed7(t,78,0))t.nx[6]=1}
 if(prior===8&&n.form==='铁人自治领'&&n.cap===t.id){
   n.past.push(n.name);n.form='联邦';n.name=n.root+'联邦'
 }
 t.fate=id;t.since=tday();t.wait51=0;t.pilot=-1;
 let f=turns51[id],e=record(t,'世界线',t.name+'　'+f.name,why+'。'+f.effect,null,t.chron.at(-1)?.e);
 t.chron.push({id,e,at:s.t,loss,evac});
 if(!t.beacon){let q=freeSpot(t,24,12);t.beacon={...q};footprint(q,2,1)}
 for(let p of pop)rec(p,t.name+' 进入'+f.name+'时期，'+f.effect)
}
function crossing51(t,pop){
 if(tday()%12||!pop.length)return;
 let f=t.fate,n=nation(t),ago=tday()-(t.since||0),l=i=>F51(t,i);
 if(f===1){
  if(ago>=96&&t.war==null){
   let id=l(6)+l(9)+n.press*2>=9?2:t.grid&&l(5)>=6&&t.order+rand()>.65?8:9;
   resolve51(t,pop,id,id==2?'劳工和机体代表签署共同权利法案':id==8?'自主工坊接管供电和地方议会':'居民切断中枢连接，恢复人工生产')
  }
  return
 }
 if((f===8||f===9)&&ago<360)return;
 if(t.grid&&l(4)>=5&&l(5)>=4&&(f!==2||t.unrest>.54)){
  let stress=.034+.008*(l(4)+l(5))+.084*t.unrest+.03*(f===0)-.02*l(6)-.01*l(9)-n.press*.045;
  t.rupture=clamp(t.rupture+stress);
  if(t.rupture>=1){resolve51(t,pop,1,'自主度 '+l(5)+'/8，合成劳工 '+l(4)+'/8，数权法学 '+l(6)+'/8，劳资谈判破裂');return}
 }else t.rupture=max(0,t.rupture-.04);
 if(!t.grid||t.lv[10]<10||t.census<1500||f>=0&&f!==9&&ago<480){t.pilot=-1;t.wait51=0;return}
 let gates=[l(7)>=5&&l(8)>=4,false,l(6)>=5&&l(9)>=4,l(10)>=5&&l(11)>=4,t.spaceport&&l(12)>=5,l(13)>=5&&l(8)>=4,t.water>24&&l(2)>=5&&l(11)>=4,t.contact>=3&&l(14)>=5,n.members>=4&&l(1)>=5&&l(0)>=4];
 let scores=inclinations(t),idx=-1;
 for(let j=0;j<gates.length;j++)if((j===8?10:j)!==f&&gates[j]&&(idx<0||scores[j]>scores[idx]))idx=j;
 if(idx<0)return;
 let id=idx===8?10:idx;
  const current=f===10?8:f
  if(f>=0&&f!==8&&f!==9&&gates[current]&&scores[idx]<scores[current]-.12){
   t.pilot=-1;t.wait51=0;return
  }
 if(t.pilot!==id){t.pilot=id;t.wait51=0}
 if(++t.wait51>=6){
  let techs=schools51[idx].slice(0,2).map(i=>projects51[i].list[l(i)-1]).filter(Boolean);
  resolve51(t,pop,id,turns51[id].why+'。'+techs.join('、')+' 经六轮评估投入使用')
 }
}
function global51(){
 let weights=turns51.map(()=>0),total=total5();
 for(let t of s.towns)if(t.fate>=0)weights[t.fate]+=units(t);
 let lead=weights.indexOf(max(...weights)),state=weights[lead]>total*.5?lead:sum(weights,x=>x)>total*.65?-2:-1;
 if(s.verdict===state){s.proposal=state;s.streak=0;return}
 if(s.proposal!==state){s.proposal=state;s.streak=0}
 if(++s.streak<5)return;
 s.verdict=state;s.streak=0;
 if(state!=-1){
  let t=s.towns.filter(t=>t.fate===lead).sort((a,b)=>units(b)-units(a))[0];
  record(t,'世界格局',state===-2?'多极时代':turns51[state].name+' 成为世界主流',state===-2?'超过六成人口走上不同路线，未出现绝对多数。':'连续五轮调查中，超过半数人口生活在同一路线下。')
 }
}


function marches51(t){
 if(tday()%60||!t.pop)return;
 let r=t.marches||0,goal=min(9,floor(Math.log2(max(1,t.census/2000)))+floor(F51(t,1)*.35));
 if(r<goal&&t.war==null&&t.unrest<.4&&t.foodLevel>.5&&drive51(t)>.44&&!is51(t,1)){
  t.marches=r+1;
  if(!r||r===5)record(t,'拓境',t.name+(r?' 设立远郊行署':' 首次拓展边区'),'人口增长与交通改善，领土影响半径增加 '+(5+F51(t,0))+' 格')
 }else if(r>0&&(t.foodLevel<.2||t.unrest>.5||r>goal+1||is51(t,1)))t.marches=r-1;
}


function travel(){
 for(let t of s.towns){
  if(t.pop<1)continue;
  let neighbors=s.towns.filter(v=>v!==t&&v.pop&&dist(v,t)<64+t.lv[4]*26&&(m.zone[cell(v)]==m.zone[cell(t)]||bal(t,'船舶')));
  if(neighbors.length&&t.links<3+(F51(t,0)>=4)){
   let q=nearest(t,neighbors,a=>!s.routes.some(r=>r.a==a.id&&r.b==t.id||r.b==a.id&&r.a==t.id));
   if(q){connect(t,q);t.links++;q.links++}
  }
  let crew=regions[t.id],adults=crew.filter(p=>age(p)>=32&&age(p)<162);
  const isolated=!s.towns.some(q=>q!==t&&q.pop)
  if(t.war!=null||!isolated&&is51(t,1)||t.pop<(isolated?16:22)||adults.length<(isolated?7:10)||t.nextMove>tday())continue;
  let lost=nearest(t,s.towns,q=>q.empty&&m.zone[cell(q)]==m.zone[cell(t)]&&q.id!=t.id,W+H);
  if(!lost&&s.towns.filter(q=>!q.empty).length>=budget51())continue;
  let desire=drive51(t);
  if(!lost&&rand()>desire)continue;
  let {sea,target}=lost?{sea:false,target:pos(cell(lost))}:aim51(t);
  if(!target)continue;
  let pathTo=path(m,cell(t),cell(target),sea,N);
  if(!pathTo)continue;
  let crew2=adults.sort((a,b)=>(!!b.issue-!!a.issue)||b.tr[4]-a.tr[4]).slice(0,isolated?5:8);
  for(let kid of crew)if(age(kid)<28&&kid.parents.some(i=>crew2.some(p=>p.id==i)))crew2.push(kid);
  if(crew.length-crew2.length<(isolated?8:12))continue;
  if(sea)withdraw(t,'船舶');let newTown=lost||found(target,crew2,t);let moving=floor(t.extra*.16);t.extra-=moving;newTown.extra+=moving;
  if(lost){if(nation(lost).end)lost.country=t.country;for(let p of crew2){p.town=lost.id;p.home=-1;rec(p,'修复了旧聚落 '+lost.name)}lost.pop=crew2.length}
  if(!s.routes.some(r=>r.a==t.id&&r.b==newTown.id||r.b==t.id&&r.a==newTown.id))connect(t,newTown,pathTo);
  for(let p of crew2){p.job=null;p.work=-1;p.home=-1;p.x=target.x;p.y=target.y;p.path=[];p.cursor=0}
  record(newTown,'迁徙',t.name+' 的移民抵达 '+newTown.name,(sea?'跨海':'陆路')+round(dist(t,newTown))+' 格，拓殖意愿 '+round(desire*100)+'%，迁出 '+(moving+crew2.length)+' 人');passage(t,newTown,lost?"重建":sea?"渡海拓殖":"拓殖",moving+crew2.length,0,[cell(t),...pathTo],crew2);s.moves.push({road:[cell(t),...pathTo],a:t.id,b:newTown.id,when:s.t,arrive:s.t+min(D*2,pathTo.length),sea,mode:sea?'航线':'小径'});
  log(t.name+' 的 '+crew2.length+' 人'+(sea?'渡海':'远行')+(lost?'重返 ':'建立 ')+newTown.name,newTown,'迁徙',true);
  t.strife=max(0,t.strife-1);t.nextMove=tday()+round(235-desire*114-F51(t,1)*3);s.stats.move+=crew2.length+moving;index()
 }
 for(let r of s.routes){
  let a=s.towns[r.a],b=s.towns[r.b];if(!regions[r.a].length||!regions[r.b].length||!a.pop||!b.pop){if(r.war!=null){r.ended=tday();r.lastWar=r.war;r.phase="撤离";if(s.archive[r.war]?.battle)battleNote(r,"撤离");a.militia=b.militia=0;a.soldiers=[];b.soldiers=[];r.war=a.war=b.war=null;r.tension=0}continue}if(diplomacy(a,b,r)||is51(a,1)||is51(b,1))continue;
  if(!r.pact&&r.sent>=60&&r.back>=60&&min(a.lv[11],b.lv[11])>=5&&s.t>=(r.suspend||0)){
   r.pact=s.t;(a.contacts??=[]).push(b.id);(b.contacts??=[]).push(a.id);
   log(a.name+' 与 '+b.name+' 签订互助盟约，灾后优先供粮',a,'结盟',true)
  }
  let lvl5=max(R(a,18),R(b,18)),span=max(R(a,16),R(b,16)),length=r.road.length;
  r.bridge=1+span*2;r.range=40+lvl5*lvl5*4+max(F51(a,3),F51(b,3))*64;r.flight=120+min(R(a,19),R(b,19))**2*6+min(F51(a,12),F51(b,12))*110;r.ship=80+max(R(a,17),R(b,17))**2*6+max(F51(a,2),F51(b,2))*85;
  let rail=!r.sea&&lvl5>=5&&length<=r.range&&(r.mode=='铁路'||[a,b].some(t=>t.grid>0&&withdraw(t,'铁轨',Math.ceil(r.road.length/20)))),lvl=max(a.lv[4],b.lv[4]),mode=r.sea?'航线':rail?'铁路':lvl>=4?'公路':'小径';
  let plane=a.airport&&b.airport&&(condition7(a,goods7.get('动力飞机'))||condition7(b,goods7.get('动力飞机')))&&a.grid&&b.grid&&(bal(a,'燃油')||bal(b,'燃油'))&&length<r.flight&&a.sky!='阵雨'&&b.sky!='阵雨';
  if(plane)mode='航空';
  r.maxLoad=plane?12:rail?35+max(F51(a,3),F51(b,3))*4:r.sea?4+R(a,17)*2+max(F51(a,2),F51(b,2))*2+(is51(a,6)||is51(b,6)?18:0):3+span;r.speed=plane?(is51(a,4)||is51(b,4)?74:42):rail?12:r.sea?5:1+R(a,15)*.3;
  if(treaty(a,b)?.trade)r.maxLoad+=4;
  if(nation(a)!==nation(b)&&joined(nation(a),nation(b))?.freeUntil>tday())r.maxLoad+=6;
  if(!r.gap){let span=0;r.gap=0;for(let i of r.road){span=m.z[i]==2?span+1:0;r.gap=max(span,r.gap)}}
  if(!plane&&(r.sea&&length>r.ship||!r.sea&&r.gap>r.bridge)){r.vehicle='';r.mode=mode;continue}
  if(r.mode!=mode){r.mode=mode;if(!plane)log(a.name+' 至 '+b.name+' 的'+mode+'通车',a,'交通',true)}
  for(let [t,v] of [[a,b],[b,a]]){
   let region=regions[t.id],other=regions[v.id];
   if(!region.length||!other.length)continue;
   let p=pick(region),q=pick(other);
   if(t.lv[10]>=2&&rand()<.05+F51(t,14)*.02+(is51(t,7)?.19:0)+t.lv[10]*.023+(t.services.信||0)*.025)spread(p,q);
   if(t.lv[8]<1)continue;
   trade7(t,v,r)
   let priority=[...v.need,...foodSet,...raw,...Object.keys(t.stock)];
   let relief=r.pact&&(food(v)<v.pop*2||s.event?.town==v.id&&s.t-s.event.t<3*D)&&food(t)>3*t.pop;
   let k=relief&&foodSet.find(k=>bal(t,k)>8)||priority.find(k=>k!='电力'&&bal(t,k)>8&&bal(t,k)>bal(v,k)*2+4);
   if(!k)continue;
   let n=min(floor(bal(t,k)*.36),round(2+(rail?F51(t,3)*2:r.sea?F51(t,2):0)+t.lv[8]*.6+t.arts[8]*.17+(t.services.市||0)));
   n=min(r.maxLoad,n);if((plane||rail)&&!withdraw(t,plane?"燃油":"电力"))continue;if(!withdraw(t,k,n))continue;
   let eta=Math.ceil(r.road.length/(r.speed+t.lv[4]*.22+(rail?6:0)+(t.services.路||0)*.33+(bal(t,'汽车')?1:0)));
   if(t.country!=v.country&&R(v,28)>=2){let seller=nation(t),buyer=nation(v),money=min(buyer.cash,n*.02*(1+R(t,28)/12)*seller.rate/max(.1,buyer.rate));seller.cash+=money;buyer.cash-=money}
   s.cargo.push({k,n,from:t.id,to:v.id,at:s.t,due:s.t+eta});
   r.flow+=n;if(t==a)r.sent=(r.sent||0)+n;else r.back=(r.back||0)+n;
   if(relief&&foodSet.includes(k)){r.aid=(r.aid||0)+n;log(t.name+' 依盟约向 '+v.name+' 援助 '+n+' 份'+k,t,'互助')}
   r.last=s.t;r.vehicle=plane?'动力飞机':rail&&bal(t,'机车')?'机车':r.sea&&bal(t,'船舶')?'船舶':bal(t,'汽车')?'汽车':'';r.origin=t.id;s.stats.trade++;
   if(rand()<.13)message(p,q,'已从'+t.name+'运出'+n+'份'+k+'，约'+Math.ceil(eta/2)+'小时到。','商讯')
  }
 }
}
function setup(world,legacy){
 if(world.version===5&&world.archive)return;
 Object.assign(world,{version:5,legacy,archive:[],religions:[],wonders:[],nextOmen:27+floor(rand()*33),visitors:rand(),sites:[],warCount:0,firstModern:null,firstPower:null,firstIndustry:null});
 for(let p of world.people){
  identity(p);p.born=s.t-(s.t-p.born)*3;p.life*=3;p.job=null;p.path=[];p.cursor=0
 }
 for(let t of world.towns)foundation(t,null,world.people.filter(p=>p.town==t.id&&!p.dead));
 for(let b of world.buildings)b.notes=b.notes||[]
}
function identity(p,a,b){
 p.values=virtues.map((n,i)=>a?clamp((a.values[i]+b.values[i])*.5+(rand()-.5)*.46):rand());
 p.religion=a?pick([a,b]).religion:-1;p.mentor=-1;p.opinion='';p.theories={};p.books=[];
}
function record(t,tag,txt,cause='',actor=null,prev=null){
 let e={id:s.archive.length,t:s.t,town:t?.id??-1,tag,txt,cause,p:actor?.id??null,prev:prev??t?.lastStory??null};
 s.archive.push(e);if(t){t.lastStory=e.id;t.news=e.id}
 log(txt,actor||t,tag,true);s.log[0].id=e.id;if(actor)rec(actor,txt);return e.id
}
function foundation(t,from,people){
 let mean=i=>sum(people,p=>p.values[i])/max(1,people.length),lead=people[0];
 let origin=cell(t),c=climateAt(m,origin,s.seed,tday()),key=randCell(origin,s.seed^3345);
 Object.assign(t,{...c,biome:m.z[origin],yield:1,faith:clamp(mean(0)*.52+key*.48),open:clamp(mean(4)*.48+rand()*.52),order:mean(2),art:mean(3),unrest:0,wealth:0,
  language:from?from.language:pick('洛岚泉汐凌南越清星晴')+'语',accent:from?from.accent:floor(rand()*9),root:from?.root??t.id,sovereign:t.id,patron:-1,
  religion:from?.religion??-1,books:{},arts:schools.map((_,i)=>from?max(...people.map(p=>p.theories[i]||0)):0),
  projects:[],awards:[],boost:Array(14).fill(0),obs:Array(14).fill(0),success:{},contact:0,frontier:0,revision:0,digital:false,cred:0,
  schoolOf:floor(key*14),influence:[.4,mean(0),mean(2),.3,mean(5),mean(4)],policy:'分粮',policyUntil:0,patterns:[],strain:0,
  eco:1,herd:0,script:0,dialect:0,era:0,lastRite:-120,lastForum:-100,legacyArts:0});
 t.custom=floor(randCell(origin,s.seed+92)*6);t.constitution=.12+key*.32;
 t.schoolSupport=.63+.42*randCell(s.seed,3749)+.16*key;
 t.special=c.wet<.28?5:[6,16,17,23].includes(t.biome)?2:t.water>24?4:t.special;
 t.expertise=[...new Set([...t.expertise,t.special])];if(!t.timeline)t.timeline=[];
 if(lead)t.leader=lead.id;
 record(t,'起源',t.name+' · '+bio[t.biome]+'上的新聚落',from?'移民来自'+from.name+'，随身只带家学与抄本':'河谷中的家庭开始共同储粮',lead,from?.lastStory)
}
const bonus=(t,d)=>t.boost[d]||0, techName=(d,l)=>d>=12?canon[d-12][l]:tech[d][l],
fieldName=d=>d>=12?schools[d-12]:domains[d],level=(t,d)=>d>=12?t.arts[d-12]:t.lv[d],
sect=t=>s.religions[t.religion],orthodox=t=>sect(t)?.branch==0||sect(t)?.branch==3;
function creed(t,leader,parent=-1){
 let id=s.religions.length,branch=parent>=0?(s.religions[parent].branch+1+floor(rand()*3))%4:t.open>.63?1:t.faith>.56?0:floor(rand()*4);
 let faith={id,parent,branch,name:t.name[0]+pick('辉明真海天风光灵岩穹')+'教',rite:parent>=0?s.religions[parent].rite:rites[(t.schoolOf+id)%6],town:t.id,founder:leader.id,t:s.t};
 s.religions.push(faith);t.religion=id;t.faith=clamp(t.faith+.11);
 for(let p of regions[t.id])if(p==leader||rand()<p.values[0]+.24)p.religion=id;
 t.lastRite=tday();t.riteStory=record(t,parent>=0?'分裂':'信仰',leader.name+' 创立'+faith.name+' · '+faithStyles[branch],(parent>=0?'对'+s.religions[parent].name+'教义的争论。':'居民以仪式解释最近的遭遇。')+faith.rite,leader)
}
function exchange(p,q,t,v){
 if(!t||!v)return false;
 if(t!==v){
  let chance=clamp(.86-abs(t.accent-v.accent)*.067+v.arts[7]*.028);
  if(rand()>chance){message(p,q,'我听得出你在说货物，却听不懂那几个地名。','方言');return true}
  if(t.religion>=0&&t.faith>.52&&rand()<.12){q.religion=t.religion;v.faith=clamp(v.faith+.013);message(p,q,'祖辈教我们「'+sect(t).rite+'」，你也可以参加祭典。','传教');return true}
  let d=floor(rand()*26);if(level(t,d)>level(v,d)){let j=v.projects.find(a=>a.d==d);if(j)j.progress+=1.8;v.obs[d%14]+=1}
 }
 if(t.news!=null&&s.t-s.archive[t.news].t<8*D&&p.id%3==0){
  let e=s.archive[t.news];message(p,q,e.txt+'。'+(p.values[0]>p.tr[0]?'我想听听长者的解释。':'我想亲眼核实。'),'见闻');
  if(e.tag=='天象'){q.values[0]=clamp(q.values[0]+(p.values[0]-.5)*.04);v.obs[4]+=.2}return true
 }
 if(p.theories&&rand()<.18){
  let j=+pick(Object.keys(p.theories));if((p.theories[j]||0)>(q.theories[j]||0)){
   let n=q.theories[j]=(q.theories[j]||0)+1;q.mentor=p.id;v.obs[j]+=.4;
   message(p,q,'我想把「'+canon[j][n-1]+'」教给你。它与'+benefits[j]+'有关。','传授');return true
  }
 }
 return false
}
function politics(t,crew){
 if(!crew.length)return;
 let adult=crew.length,chief=crew.reduce((a,b)=>a.rep+a.values[2]*9>b.rep+b.values[2]*9?a:b),old=s.people[t.leader];
 if(t.rule==forms4[2]&&old&&!old.dead&&old.town==t.id&&t.unrest<.66)chief=old;
 else if(t.rule==forms4[2]&&old?.dead)chief=crew.find(p=>p.parents.includes(old.id))||chief;
 t.leader=chief.id;
 let avg=j=>sum(crew,p=>p.values[j])/adult;
 t.faith=clamp(t.faith*.955+avg(0)*.045+(sect(t)?.branch==2?.002:0));
 t.open=clamp(t.open*.966+avg(4)*.034+(t.renew>tday()?.015:0));
 t.order=.75*t.order+.25*avg(2);t.art=.8*t.art+.2*avg(3);
 if(t.religion<0&&!t.irreverent&&t.faith>.49&&rand()<.07+t.faith*.09)creed(t,chief);
 else if(t.religion>=0&&tday()-t.lastRite>122&&t.unrest>.44&&rand()<.18)creed(t,chief,t.religion);
 if(t.religion>=0&&tday()-t.lastRite>330&&tday()-days(t.born)>62&&t.revision<3&&rand()<(t.contacts.length?.009:.034)+t.unrest*.094){
   creed(t,chief,t.religion);t.revision++
  }
 if(t.religion>=0)for(let p of crew){
  if(rand()<.28)p.values[0]=clamp(p.values[0]+(t.faith-p.values[0])*.1);
  if(rand()<.07*t.faith)p.religion=t.religion
 }
 let commerce=clamp(t.wealth/450),school=clamp((t.services.学||0)/4),ritual=orthodox(t)?1.18:.88;
 t.influence=[.53+avg(1)*.36-.04*t.lv[11],t.religion<0?0:t.faith*ritual*.8+.18*avg(1),t.order+.18*avg(1)+.12*(!!t.war),commerce*.51+t.open*.32+.19*avg(5),avg(5)*.61+t.open*.37+.012*t.arts[11],school*.45+t.open*.45+.02*t.arts[12]];
 let best=t.influence.map((n,i)=>n+(t.rule==forms4[i]?.068:0)+(i==t.schoolOf%6?.12:0)+rand()*.075);
 best[t.custom]+=t.constitution;
 let k=best.indexOf(max(...best)),angry=t.unrest>.68;
 if(angry&&forms4[k]==t.rule)k=(k+1+floor(rand()*5))%6;
 if(t.rule!=forms4[k]&&(angry||tday()>t.policyUntil)){
  let old=t.rule;t.rule=forms4[k];t.policy=words('公仓救济 圣地优先 世袭征税 开港互市 公共教育 资助实验')[k];
  t.policyUntil=tday()+108;t.unrest*=.35;
  record(t,angry?'革命':'立法',t.name+' 从'+old+'转向'+t.rule,'新主张「'+t.policy+'」获得支持，'+(angry?'旧制度失去民心':'组织影响力最高'),chief)
 }
 if(t.religion>=0&&t.open>.65&&tday()-t.lastRite>95&&orthodox(t)&&t.arts[12]>=4&&rand()<.12)creed(t,chief,t.religion);
 if(t.renew<tday()||!t.renew){
  if(t.arts[13]+t.arts[7]>=8&&(t.services.学||t.relics)&&t.art+t.open>.96&&tday()-(t.lastRev||-450)>380&&rand()<.23){
   t.renew=tday()+145;t.lastRev=tday();t.open=clamp(t.open+.14);
   record(t,'复兴',t.name+' 的文艺复兴','艺术家重读旧典，学社公开授课。未来数代的研究与艺术赞助增加',chief)
  }
 }
 if(rand()<.08&&!t.contacts.length){t.accent=(t.accent+1)%9;t.dialect++;if(t.dialect%3==0)t.language=t.name[0]+pick('罗兰西亚黎')+'语'}
 t.groups=[t.rule,t.religion>=0?sect(t).name:'',t.services.学?'学社':'',t.services.市?'商团':'',t.lv[9]>=4?'行会':'',t.lv[11]>=7?'工会':''].filter(Boolean);
 t.unrest=clamp(t.unrest*.8+(t.rule==forms4[2]?.045:0)+t.poll*.0008-t.arts[11]*.002);
 if(t.rule==forms4[1])t.faith=clamp(t.faith+.011);
 if(t.rule==forms4[4])t.open=clamp(t.open+.019);
 if(t.rule==forms4[0]||sect(t)?.branch==2)for(let p of crew)if(p.hunger<45&&meal(t))p.hunger+=32;
}
function reveal(p,label,ht,w,water,z){
 if(typeof postMessage!='function')return;
 let a=new Uint8Array(192*126);
 for(let i=0;i<a.length;i++){
 let j=floor(i%192*w/192)+floor(i/192*w/192)*w;
 a[i]=z&&z[(floor(j/w)*4)*W+(j%w)*4]|| (ht[j]<0?0:water?.[j]?2:ht[j]>40?7:ht[j]>25?6:3)
 }
 postMessage({type:'stage',p,label,a})
}
const nation=t=>s.states[t.country],R=rank5;
function founding(t,from){
 let L=pick(words('洛川 岭南 越 泽 兰陵 岚 桐 冀 云中 宁 川 蜀 岷 吴 凉 砚 澜 潇 永 夏 海陵 燕 河西 南越 金陵 晋 鲁 齐 楚 梁')),dial=from&&rand()<.47?from.dial:floor(rand()*5);
 let root=dial==0?L:pick(words(['','维 奥 塞 艾 卡 莱 佛 塔','阿尔 卡 纳 哈 巴 麦 萨 曼','毗 兰 伊 梵 孟 波 乌 迦','桑 基 鲁 阿 马 加 姆 塔'][dial]))+pick(words(['','纳尔 兰德 西亚 森 利亚 里昂 维尔 特','迪亚 米尔 哈德 普尔 兹 沙尔 拉姆 拉巴','罗 摩达 罗那 勒沙 塔罗 那罗 室利 伽尔','贝拉 巴卡 纳 科拉 尔加 比亚 利 马科'][dial]));
 if(s.states.some(n=>n.root==root))root+=pick(words('东 西 北 南 新'));
 let id=s.states.length,values=virtues.map((_,i)=>sum(regions[t.id],p=>p.values[i])/max(1,t.pop));
 let n={id,root,cap:t.id,name:root+'文明',past:[],flag:t.color,born:s.t,form:'文明',values,bank:100,cash:200,vault:20,debt:0,tax:.14,press:rand(),rate:1,approval:.6,opinion:{},news:[],allies:[],members:1,regime:0,currency:root+'铢'};
 let linked=from&&nation(from)&&from.lv[11]>=2&&rand()<.26+drive51(from)*.55;
 if(!linked)s.states.push(n);else n=nation(from);
 let title=dial==0?root+(['津','岭','邑','谷'][['河港','山城','田乡','林谷'].indexOf(t.type)]||'乡'):root+pick(words('港 堡 谷 城 湾'));
 let base=title;for(let j=2;s.towns.some(q=>q!=t&&q.name==title);j++)title=base+j;
 Object.assign(t,{name:title,language:linked?n.root+'语':from&&from.dial==dial?from.language:root+'语',dial,country:n.id,sovereign:n.cap,craft:branches.map(()=>0),learning:0,extra:0,census:t.pop,children:0,elders:0,edu:.035,schooling:'家庭传授',none:1,irreverent:rand()<.27,minor:[],species:[36,72,8,36],budget:0,cityAge:0,aliases:[],income:1,jobless:0,drift:0,autonomy:linked?.24:0,colonial:!!(linked&&m.zone[cell(t)]!=m.zone[cell(from)]),militia:0,oldType:t.type,clashes:0});
 if(from){t.customs=(from.customs||[]).filter(i=>institutions[i][2]<0);t.greed=from.greed;t.hawk=from.hawk;t.craft=from.craft.map(q=>max(0,q-floor(rand()*3)));t.edu=from.edu*.8}
 init51(t);
 if(from){t.mother=from.id;t.nx=from.nx.map(l=>l?max(0,l-(is51(from,5)?0:F51(from,13)>=4?1:2)):0);t.lastVoyage=round(dist(from,t))}
 t.favor=pick([0,1,2,3,4,5]);t.faith*=t.irreverent?.36:1;t.riteBase=t.faith;
 t.hawk??=randCell(cell(t),s.seed+91)
 t.greed??=randCell(cell(t),s.seed+94)
 init7(t,true)
 t.specialty=t.water>27?'渔猎':t.stone>90?'采石':'采集'
 record(t,'建制',n.name+'　'+t.name,linked?'移民延续原有行政体系':'居民共同建立自治聚落')
}
function academy(t,crew){
 let pts=t.learning+(1+.04*F51(t,8)+.035*F51(t,5)+.022*F51(t,13)+.025*F51(t,14)+(is51(t,7)?.26:0))*(1+R(t,24)*.035+R(t,26)*.021)*(1+t.edu*1.6)*(t.war?.6:1);
 if(pts<10+sum(t.craft)*.009){t.learning=pts;return}
 t.learning=0;let idx=-1,score=-1;
 for(let i=0;i<branches.length;i++){
 let l=t.craft[i];if(l>=branches[i].list.length||!gate(t,i,l))continue;
 let n=(.45+rand()+((i==16||i==17)&&t.water>18?.6:0)+(t.war&&i>=36&&i<=38?2:0)+(i==23&&t.edu<.5?.6:0)+(t.anomaly&&i>=42?1:0))/(1+l*.13);
 n*=bias7(t,field7[26+i]);if(n>score)idx=i,score=n
 }
 if(idx<0)return;
 let k=branches[idx],l=t.craft[idx]++,name=k.list[l],p=pick(crew);
 if(!s.tech[name]){
 let e=record(t,'应用',t.name+'　'+name,techName(k.a,max(0,level(t,k.a)-1))+'与'+fieldName(k.b)+'研究推动了'+k.effect+'的改善',p);
 s.tech[name]={town:t.id,p:p.id,t:s.t,e}
 }
 rec(p,'参与'+name+'的研究，改进'+k.effect);
 if(idx==43&&l>=12){let ok=t.contact>=3||rand()<.23;t.warp=ok?l:0;
 record(t,'星海',name+(ok?'获得异常观测支持':'未通过复核'),'假说不保证可实现',p);if(!ok)t.craft[idx]--}
}
function society(t,pop){
 let n=nation(t),day=tday(),e=era(t),u=t.species,z=R(t,23),l=t.lv[7],q=R(t,31),school=t.services.学||0;
 t.cityAge=day-days(t.born);t.edu=clamp(t.edu*.98+(.04+F51(t,9)*.025+l*.021+z*.027+school*.058+R(t,30)*.007+(t.rule==forms4[4]?.08:0))*.02-(t.war?.002:0),.01,.995);
 t.schooling=l>=12&&school?'大学与研究院':l>=9?'职业学校':z>=7?'公立学校':school&&t.religion>=0?'教团学校':school?'私塾':l>=2?'学徒制':'家庭传授';
 t.poorEdu=t.edu*clamp(.61+.021*R(t,30)+.01*q);
 let prof=R(t,11),jobs=homeList(t).length;
 t.jobless=clamp(.22+F51(t,4)*.019-F51(t,6)*.012-F51(t,9)*.009+(is51(t,0)?.11:is51(t,8)?.26:is51(t,1)?.46:is51(t,2)?-.11:0)-jobs*.003-.12*t.edu-.004*R(t,12)+(t.war?.18:0)+(n.crisis>day?.15:0),.014,.55);
 t.income=(t.repair>0?.78:1)*(1-min(.24,(t.city?.commute||0)*.006))*(is51(t,1)?.23:is51(t,0)?1.6:1)*(1+F51(t,7)*.055)*(1+prof*.16+t.lv[9]*.2)*(1-t.jobless);
 let power=t.grid?1.48+R(t,14)/16:1;
 let density=(1+F51(t,11)*.05+(is51(t,3)?.38:0))*Math.exp(.32*t.lv[1]+.245*t.lv[0]+.14*t.lv[3]+.125*t.lv[6])*(1+R(t,8)*.12)*power;
 let housing=(12+(t.beds||6)*.76)*Math.exp(.32*t.lv[1]+.22*t.lv[9]+.15*R(t,8))*power,
 water=(inherited(t,8)?1.14:1)*(50+jobs*3)*Math.exp(.34*t.lv[5]+.29*R(t,20)+.08*t.lv[1])*(t.pipes?1.8:1),
 grain=(inherited(t,0)?1.06:1)*(45+t.beds)*Math.exp(.35*t.lv[0]+.28*R(t,2)+.08*t.lv[8])*clamp(.52+t.eco,.52,1.5);
 t.capacity=max(32,round(min(housing*(1-(t.city?.need||0)*.16),water,grain)*(1-t.jobless)));
 t.bottleneck=water<=min(housing,grain)?'供水':grain<housing?'粮食':'住宅';
 let served=clamp(.45+t.foodLevel*.26+R(t,2)*.02+(t.pipes?.08:0),.35,1.22);
 let ageLoad=t.elders/max(1,t.census);
 if((t.pop>=10||t.extra>24)&&t.beds>8&&t.lv[0]>=1){
 let births=t.census*(.009+.00015*R(t,21))*(1-t.edu*.29)*(1-ageLoad)*served*clamp(1.22-t.census/t.capacity*.65,.18,1)*(t.war?.6:1);
 let deaths=t.census*(.0039-F51(t,11)*.00006-(is51(t,5)?.00094:0)-.00008*R(t,22)+(served<.64?.006:0)+clamp(t.census/t.capacity-1,0,2)*.004+min(.002,t.poll*.000012));
 let born=floor(births+rand()),died=min(t.extra,floor(deaths+rand()));t.extra+=born-died;s.ledger.birth+=born;s.ledger.death+=died;
 t.children=round(t.extra*(.29-.14*t.edu));t.elders=round(t.extra*(.045+t.edu*.13))
 }
 t.census=t.extra+t.pop;
 t.workerCount=round(max(0,t.census-t.children-t.elders-t.militia)*(1-t.jobless));
 t.scale5=t.workerCount/max(1,t.pop);

 if(day%6==0){
 let c=t.eco,prey=u[1],pred=u[2];
 u[0]=clamp(u[0]+(1+R(t,3)*.06)*c*(.6+t.aquifer)-t.drought-t.poll*.006-.002*prey,0,100);
 u[1]=prey<=0?0:clamp(prey+prey*(.04*u[0]/65-.003*pred-.00032*prey)-t.pop*.004,0,200);
 u[2]=pred<=.08?0:clamp(pred+pred*(.001*prey-.057),0,35);
 u[3]=u[3]<=0?0:clamp(u[3]+c*1.8+sin(day/6)-.5-t.poll*.006,0,110);
  // Recolonisation requires a neighbouring habitat, with land and water routes kept separate.
  if(day%12===0){
   let land=m.zone[cell(t)]
   for(let j of [1,2,3]){
    if(u[j]>(j===2?3:16))continue
    const donor=nearest(t,s.towns,o=>o!==t&&o.pop&&o.species[j]>(j===2?10:40)&&
     (j===3?o.water>10&&t.water>10:m.zone[cell(o)]===land),j===3?320:220)
    if(!donor||t.eco<.45||j===2&&u[1]<32)continue
    const n=j===2?2:6
    if(!u[j])record(t,'迁徙',t.name+' · '+['','兽群迁入','捕食者回归','鱼群洄游'][j],donor.name+' 附近的种群在这里重新定居')
    donor.species[j]-=n;u[j]+=n;passage(donor,t,['','兽群迁徙','捕食者迁徙','鱼群洄游'][j],n,j)
   }
  }
 if(t.lv[0]>2&&u[1]>20)gain(t,'牛奶',1+floor(R(t,1)/4));
 if(t.lv[0]>1&&food(t)<t.pop*2)gain(t,'麦谷',round((1+R(t,0)*.18)*t.yield*(1+R(t,13)*.08)*t.pop*.78));
 if(t.lv[9]>=6||t.urban){
 for(let k of ['木材','石料'])if(bal(t,k)<12){
 let a=nearCells(t,32).find(i=>natural(m,i,s.seed)==k&&resource(i));if(a)gain(t,k,take(a,5))}
 }
 t.poll=max(0,t.poll-(R(t,7)+R(t,40))*.22);
 t.specialty=e<1?(t.water>27?'渔猎':t.stone>90?'采石':'采集'):t.water>27?(t.links&&t.lv[4]>=4?'商埠':'渔业'):t.stone>90?(e>=4?'工业':'矿业'):t.links&&e>=2?'商贸':'农业';t.profession=t.edu>.72&&school>1?'大学城':t.grid&&R(t,29)>9?'金融中心':e>=4&&t.poll>49?'老工业区':t.lostMine?'转型矿城':t.lv[9]>=9?'工业城':t.specialty;
 let rural=t.pop<18;
 for(let p of pop){
 let access=p.money<2?t.poorEdu:t.edu;
 if(age(p)<36&&rand()<access*(rural?.83:1)){p.degree=t.schooling;p.skills[p.role]=max(p.skills[p.role],floor(t.lv[p.role]*access))}
 let i=(p.id+floor(day/6))%6;p.values[i]=clamp(p.values[i]*.96+n.values[i]*.025+(t.dial==0?.6:.44)*.015+(rand()-.5)*.035);
 if(p.religion>=0&&rand()<.013+t.edu*.045+(t.irreverent?.14:0))p.religion=-1;
 else if(t.religion>=0&&rand()<.04*t.faith*(1+R(t,34)*.08))p.religion=t.religion;
 }
 if(is51(t,2))t.unrest*=.7;if(is51(t,0))t.unrest=clamp(t.unrest+.06);let old=t.none;t.none=pop.filter(p=>p.religion<0).length/pop.length;
 t.hiddenFaith=t.none>=.5||t.hiddenFaith&&t.none>=.45;
 if(t.none==1&&t.religion>=0&&rand()<.15){record(t,'世俗化',sect(t).name+' 在'+t.name+'失去最后一批信徒','代际变化与人口迁徙');t.religion=-1;t.faith*=.7}
 if(t.census>=500&&!t.aliases.length){t.aliases.push(t.name);t.name=t.name+'市';record(t,'更名',t.aliases[0]+' 升为 '+t.name,'人口增长，城市建制改变')}
 if(day%30==0&&t.census>200){
 t.activity=pick(words(t.war!=null?'避难 安置':t.unrest>.45?(e<4?'请愿 迁居':'游行 罢工'):e<2?'收获宴 婚礼 赶集':e<5?'庆典 集市 庙会':'庆典 婚礼 音乐会'));t.activityEnd=day+2
 }
 if(t.grid&&ready7(t,goods7.get('机场'))&&!t.airport&&t.census>3000)t.airport=landmark5(t,'机场');
 if(t.grid&&R(t,42)>=8&&!t.spaceport)t.spaceport=landmark5(t,'航天中心');
 if(day%72==0&&t.census>1000&&e>=3){
 let type=pick(words(e>=5?'体育场 中央车站 高架桥 地铁站 展览馆 金融塔 大剧院 未来社区':'商业街 学院 公园 仓库 码头'));
 if(!t.district?.some(u=>u.type==type))landmark5(t,type)
 }
 }
}
function landmark5(t,type){
 let place=freeSpot(t,38,15);if(!place)return;
 let u={...place,type,born:s.t};(t.district??=[]).push(u);footprint(u,3,2);
 record(t,'建设',t.name+' 建成'+type,'当地的产业规模与技术满足新设施要求');return u
}
function accounts(){
 let day=tday(),emissions=0;
 for(let n of s.states){
 if(n.end)continue;
 let towns=s.towns.filter(t=>t.country===n.id&&t.pop);n.members=towns.length;n.total=sum(towns,units);
 if(!towns.length){n.end=s.t;continue}
 if(!towns.includes(s.towns[n.cap]))n.cap=towns[0].id;
 let t=s.towns[n.cap],e=era(t),old=n.form;
 n.form=e<2?'文明':n.members>2&&t.order>.5?'帝国':n.members>1&&t.open>.54?'联邦':e>=4?['合众国','教国','王国','自由邦','共和国','联邦'][forms4.indexOf(t.rule)]||'共和国':['联盟','教国','王国','商盟','城邦','公国'][forms4.indexOf(t.rule)]||'城邦';
 if(n.regime>day)n.form='共和国';
 if(old=='帝国'&&n.members>=3&&t.order>.41&&n.regime<=day)n.form=old;
 if(old=='联邦'&&n.members>1&&t.order<.61&&n.regime<=day)n.form=old;
 if(is51(t,8))n.form='铁人自治领';if(n.form!=old&&day>=(n.rebrand||0)){n.past.push(n.name);n.name=n.root+n.form;record(t,'改制',n.past.at(-1)+' 改称 '+n.name,t.rule+'，辖地 '+n.members+' 城');n.rebrand=day+180}else n.form=old;
 n.output=sum(towns,v=>units(v)*v.income);
 n.economy=e<1?'共享':e<2?'庄园':e<4?'行会':R(t,11)>=14?'自动化经济':R(t,30)>11?'福利经济':t.order>.56?'计划经济':t.open>.52?'市场经济':'混合经济';
 n.tax=.07+.012*R(t,30);let levy=n.cash*n.tax;n.cash-=levy;n.vault+=levy;
 let expense=n.vault*(t.war?.35:.15),welfare=expense*(t.war?.3:.9);n.cash+=welfare;n.bank+=expense-welfare;n.vault-=expense;
 let repay=min(n.cash*.02,n.debt);n.debt-=repay;n.bank+=repay;n.cash-=repay;
 if(R(t,29)>3&&n.cash<n.output*.2){let loan=min(n.bank*.16,n.output*.015);n.debt+=loan;n.cash+=loan;n.bank-=loan}
 let prev=n.price||1;n.price=(n.cash+n.debt*.4)/max(1,n.output);n.inflation=clamp(n.price/prev-1,-.8,2);
 n.index=clamp((n.index||100)*(1+clamp((n.approval-.57)*.1-n.inflation*.06+(n.crisis>day?-.08:0),-.14,.06)),18,1200);
 n.inequality=clamp(.36+sum(towns,u=>F51(u,7)*.031+(is51(u,0)?.23:0))/towns.length+abs(n.inflation)*.16+t.jobless*.5-R(t,30)*.014);
 if(R(t,29)>=10&&n.vault<20){let bond=min(n.bank*.1,20);n.vault+=bond;n.bank-=bond;n.bonds=(n.bonds||0)+bond}
 n.rate=clamp(1/max(.05,n.price),.1,20);
 if(R(t,29)>5&&n.debt>n.cash*.4&&rand()<.052){n.crisis=day+54;record(t,'金融',n.name+' 信贷危机','债务增长，企业开始削减岗位')}
 n.approval=clamp(1-sum(towns,v=>v.jobless+v.unrest*.52)/towns.length);
 n.values=n.values.map((v,i)=>clamp(v*.94+.06*sum(regions[t.id],p=>p.values[i])/t.pop));
 for(let u of towns){
 u.sovereign=n.cap;u.color=n.flag;emissions+=(u.poll||0)*(1-R(u,40)/18);
 if(u.id!=n.cap){
 provincialPressure(u,t,n)

 }
 }
 devolve(n,towns)
 }
 s.heat=clamp(s.heat*.998+emissions*.000016,0,5);m.warm=s.heat;
 for(let t of s.towns)if(t.pop&&s.heat>1&&m.e[cell(t)]<=floor(s.heat*.75))t.soil=max(.23,t.soil*.98)
}
function radius(t){return 21+(t.marches||0)*(5+F51(t,0))+Math.log2(1+units(t))*3.6+t.lv[11]*3+drive51(t)*15+F51(t,0)*3+(is51(t,10)?32:0)+R(t,32)+min(12,t.links*3)}
function bulletin(t,tag,txt,why){
 let e=record(t,tag,txt,why);
 for(let n of s.states)if(!n.end&&n.id!=t.country){
 let v=s.towns[n.cap],delay=1+floor(dist(v,t)/(5+R(v,27)**2+t.lv[10]*10)),trust=clamp(.37+R(v,25)*.031+n.press*.17);
 s.dispatch.push({event:e,by:t.country,n:n.id,due:tday()+delay,trust})
 }
}
function politics5(){
 for(let d of s.dispatch)if(d.due<=tday()){
 let n=s.states[d.n],v=s.towns[n.cap],e=s.archive[d.event],ok=rand()<d.trust;
 d.official=ok?'获悉冲突':'报告待查';d.headline=ok&&n.press>.38?'披露战事':'边界纠纷';d.public=round(100*d.trust*(ok?.86:.28)*(v.edu+.15));
 n.news.unshift(d);n.news.length=min(16,n.news.length);
 n.opinion[d.by]=clamp((n.opinion[d.by]||0)-d.public/200+.01*R(v,33),-1,1);
 if(d.public>46&&v.pop){v.unrest=clamp(v.unrest+.05);v.activity='反战游行';v.activityEnd=tday()+3}
 }
 s.dispatch=s.dispatch.filter(d=>d.due>tday());
}
function diplomacy(a,b,r){
 let n=nation(a),o=nation(b),day=tday();
 if(n==o&&r.war==null){r.disputed=false;return false}
 let crowded=radius(a)+radius(b)>dist(a,b)+abs(m.e[cell(a)]-m.e[cell(b)])*.4,opposed=a.religion>=0&&b.religion>=0&&!a.hiddenFaith&&!b.hiddenFaith&&a.religion!=b.religion;
 r.disputed=crowded&&n!=o;
 if(r.war==null){
 if(rand()<.08+(inherited(a,10)||inherited(b,10)?.05:0)+(R(a,35)+R(b,35))*.006){
 let [t,v]=rand()<.5?[a,b]:[b,a],idx=floor(rand()*branches.length);
 if(!t.city?.blocked&&!v.city?.blocked&&t.craft[idx]>v.craft[idx]&&gate(v,idx,v.craft[idx]))v.craft[idx]++;
 v.bilingual=t.language;
 if(opposed&&v.open>.54&&rand()<.03){let old=sect(v);creed(v,regions[v.id][0],v.religion);sect(v).inspired=t.religion;record(v,'融合',sect(v).name+' 博采两家',old.name+' 和 '+sect(t).name+' 的信众长期往来')}
 }
 if(r.pact&&n!=o&&!n.allies.includes(o.id)){n.allies.push(o.id);o.allies.push(n.id)}
 r.union=r.pact&&min(R(a,33),R(b,33))>=9;
 if(r.union){a.poll*=.98;b.poll*=.98}
 let sanctions=(n.opinion[o.id]||0)<-.65||(o.opinion[n.id]||0)<-.65;
 r.tension=clamp((r.tension||0)-(treaty(a,b)?.defend?.044:treaty(a,b)?.trade?.025:0)-(joined(n,o)?.012:0)+(crowded?.046+.017*max(drive51(a),drive51(b)):0)+(opposed?.018:0)+(a.unrest+b.unrest)*.054+rand()*.045+(sanctions?.034:0)-.049+((a.hawk??.4)+(b.hawk??.4)-.8)*.048+(sanctions?((a.greed||0)+(b.greed||0))*.012:0)-(inherited(a,2)&&inherited(b,2)?.004:0)-(r.pact?.022:0)-(n.press+o.press)*.007);
 if(r.truce>s.t||a.war!=null||b.war!=null||r.tension<.82||min(a.pop,b.pop)<9)return sanctions;
 const eligible=t=>regions[t.id].filter(p=>age(p)>=28&&age(p)<180&&p.hp>=45&&p.energy>=20)
 if(!eligible(a).length||!eligible(b).length)return sanctions
 if(units(a)*drive51(a)<units(b)*drive51(b)){let c=a;a=b;b=c}
 r.deaths=0;r.war=record(a,opposed?'宗教战争':'领土冲突',nation(a).name+' 与 '+nation(b).name+' 交战',crowded?'两地的边疆发生重叠':opposed?'信仰与地方治理冲突':'长期供给与外交争议');
 bulletin(a,'国际',a.name+' 动员',s.archive[r.war].cause);
 r.pact=0;r.union=0;r.started=day;r.direction=a.id;r.rounds=0;r.phase='集结';s.warCount++;
 for(let t of [a,b]){
 const ready=eligible(t).sort((u,v)=>v.hp+v.energy-u.hp-u.energy)
 t.war=r.war
 const levy=min(ready.length,8,max(1,round(ready.length*.3)))
 t.soldiers=ready.slice(0,levy).map(p=>p.id)
 t.militia=levy+floor(t.extra*min(.15,.045+R(t,36)*.003))
 for(let i of t.soldiers)rec(s.people[i],'离开岗位，随队集结')
 }
 mobilize(r);return true
 }
 if(!s.archive[r.war]?.battle)mobilize(r);
 const report=s.archive[r.war].battle
 r.march??=2;r.limit??=max(...report.sides.map(q=>q.start))<10?2:5
 for(const t of [a,b]){
  const live=(t.soldiers||[]).filter(i=>!s.people[i].dead&&s.people[i].town===t.id)
  t.militia=min(t.extra+live.length,max(0,t.militia-((t.soldiers?.length||0)-live.length)))
  t.soldiers=live.slice(0,t.militia)
 }
 const duration=day-r.started
 r.phase=duration<r.march?'行进':'交战'
 if(duration<=r.march&&min(a.militia,b.militia)>0){battleNote(r,r.phase);return true}
 if(!min(a.militia,b.militia)){
  r.ended=day;r.lastWar=r.war;r.phase='撤离';battleNote(r,'撤离')
  for(const t of [a,b]){t.war=null;t.militia=0;t.soldiers=[]}
  r.war=null;r.tension=0;r.truce=s.t+240*D;return true
 }
 let beforeLoss=s.fallen;let strength=t=>Math.sqrt(t.militia)*(1+max(0,gear7(t)+1)*.11+R(t,37)*.035)*(.68+rand()*.62);
 let w=strength(a)>strength(b)?a:b,l=w===a?b:a;
 for(let t of [a,b]){
 const beforeSide=s.fallen,reserves=max(0,t.militia-t.soldiers.length)
 const loss=min(t.extra,reserves,round(t.militia*(t===l?.24:.06)))
 t.extra-=loss;t.militia-=loss;t.census=t.pop+t.extra
 const target=t.soldiers.length&&s.people[t.soldiers[r.rounds%t.soldiers.length]]
 if(target&&min(a.militia,b.militia)>0){
  target.hp=max(0,target.hp-round((t===l?24:7)+rand()*(t===l?54:23)))
  target.energy=max(0,target.energy-18)
  rec(target,'第'+(r.rounds+1)+'轮交锋，'+(target.hp?'负伤，余下健康 '+round(target.hp):'阵亡'))
  if(!target.hp){
   target.dead=s.t;target.job=null;s.stats.death++;s.fallen++;t.militia--
   t.soldiers=t.soldiers.filter(i=>i!==target.id);log(target.name+' 阵亡',target,'离世')
  }
 }
 s.ledger.death+=loss;s.fallen+=loss;t.unrest=clamp(t.unrest+.084);t.clashes++;s.archive[r.war].battle.sides.find(q=>q.id===t.id).loss+=s.fallen-beforeSide;
 }
 if(l.extra>10){let k=floor(l.extra*.012);passage(l,w,"战时迁移",k);l.extra-=k;w.extra+=k;s.stats.move+=k;if(w.craft[0]<l.craft[0]-1&&allowed7(w,26,w.craft[0]))w.craft[0]++}
 r.deaths+=s.fallen-beforeLoss;if(s.fallen-beforeLoss>=max(2,(units(a)+units(b))*.001))s.grief=s.t;
 r.rounds++
 const peak=max(...r.tiers||[-1])
 r.impact7=peak<3?0:peak===3?1:[a,b].some(t=>condition7(t,goods7.get('架空 · 逐浪远征艇')))?3:2
 if(s.archive[r.war]?.battle)s.archive[r.war].battle.impact7=r.impact7
 battleNote(r,r.phase)
 if(!r.mediation&&r.rounds<r.limit&&min(a.militia,b.militia)>0&&[a,b].every(t=>t.militia*2>report.sides.find(q=>q.id===t.id).start)&&rand()>.19)return true;
 aftermath(w,l,r)
 let prev=nation(l),newGov=nation(w),takeover=!r.mediation&&prev!=newGov&&units(w)>units(l)*.73&&(crowded||l.unrest>.54)&&rand()<(.55+.24*drive51(w))*(prev.members===1?.54:1)*(1-.55*(newGov.burden||0));
 let outcome=r.mediation?'调停':'停战';
 if(takeover){
 l.country=newGov.id;l.sovereign=newGov.cap;l.autonomy=.27;l.color=newGov.flag;
 let rest=s.towns.filter(t=>t.country==prev.id&&t.pop);
 if(rest.length){prev.cap=rest[0].id;outcome='割地'}
 else{
 prev.end=s.t;newGov.bonds=(newGov.bonds||0)+(prev.bonds||0);prev.bonds=0;
 for(let n of s.states)n.allies=n.allies.filter(i=>i!==prev.id);
 outcome='吞并';s.annex++;
 for(let key of ['vault','bank','cash','debt']){newGov[key]+=prev[key];prev[key]=0}
 }
 }else if(!r.mediation&&l.unrest>.58){l.rule=forms4[4];prev.regime=day+240;l.unrest=.24;outcome='政权更替'}
 r.phase=takeover?'占领':'撤离';r.ended=day;r.lastWar=r.war;battleNote(r,outcome);
 record(l,outcome,w.name+' 与 '+l.name+' 结束交战',prev.name+(takeover?' 失去 '+l.name+'，由 '+newGov.name+' 管辖':' 同意议和')+'。本次冲突持续 '+duration+' 天，阵亡 '+r.deaths+' 人',null,r.war);
 for(let t of [a,b]){
 for(let i of t.soldiers||[])if(!s.people[i].dead&&s.people[i].hp>0)rec(s.people[i],'停战后返回'+t.name);
 t.war=null;t.militia=0;t.soldiers=[]
 }
 r.mediation=false;r.war=null;r.truce=s.t+240*D;r.tension=0;return true
}
function service(t,p){
 if(!t)return '探索者';
 if(t.soldiers?.includes(p.id))return '士兵';
 if(age(p)<28)return t.lv[7]>=2?'学生':'孩童';
 if(age(p)>188&&R(t,30)>8)return '退休居民';
 if(p.id%4==1&&t.fate>=0)return words('义体医生 应急调度员 机体调解员 生态设计师 轨道工程师 记忆保管员 浮岛技师 星语译员 工坊联络员 手工匠人 议会翻译')[t.fate];
 if(p.id%11==0&&t.lv[11]>=4&&era(t)>=3)return '巡警';
 if(p.id%13==0&&t.airport)return '飞行员';
 if(p.id%7==0&&R(t,25)>6&&era(t)>=4)return '记者';
 if(p.role===3&&!t.grid)return t.lv[3]>=4?'动力工匠':t.lv[3]?'窑工':'取火者'
 if(p.role===10&&!t.digital)return '信使'
 if(p.role===8&&t.urban&&R(t,29)<4)return '商人'
 return (t.urban?words('农艺师 建筑师 勘探员 电气工程师 交通调度 水务工程师 医师 教师 银行职员 技师 软件工程师 公务员'):t.lv[0]>=1?roles:words('采集者 搭棚者 采石者 取火者 探索者 渔民 照料者 传习者 交换者 编织者 信使 协调者'))[p.role]
}
const total5=()=>active.length+sum(s.towns,t=>t.extra||0);


function research(t,crew){
 if(!crew.length)return;
 let P=t.projects,school=t.services.学||0,library=bal(t,'书籍')>0,priest=sect(t),free=t.renew>tday(),strict=orthodox(t)&&t.faith>.57;
 let slots=min(6,1+(crew.length>=8)+(t.lv[7]>=3&&crew.length>12)+(school>=1&&t.lv[7]>=6)+(school>=3)+(t.grid>0&&t.lv[7]>=10));
 if(t.war!=null||food(t)<crew.length*.25||strict&&t.rule==forms4[1])slots=max(1,slots-1);
 let count=0;
 while(P.length<slots&&count++<7){
  let top=-1,d=-1;
  for(let i=0;i<26;i++){
   let l=level(t,i),a=i>=12,j=i%12;
   if(l>=16||!allowed7(t,i,l)||P.some(o=>o.d==i))continue;
   if(l>=4&&(t.lv[7]<l-5||t.arts[1]<l-6))continue;
   if(l>=8&&!school&&t.lv[7]<7)continue;
   if(l>=10&&t.arts[3]<l-5&&![15,13,7].includes(i))continue;
   if(l>=12&&(!school||!t.grid&&![3,7,9,2,13,15].includes(i)))continue;
   if(i==15&&l==6&&(t.arts[1]<4||t.arts[4]<2))continue;
   if(i==3&&l>=9&&(t.arts[3]<7||t.lv[9]<5))continue;
   if(i==10&&l>=11&&(t.lv[3]<10||t.arts[10]<6))continue;
   if(i==1&&l>=9&&(t.lv[2]<8||t.lv[9]<6))continue;
   if(l>=11&&i===10&&(t.arts[1]<7||t.arts[10]<7))continue
   if(l>=10&&i===6&&(t.arts[6]<6||t.arts[9]<4))continue
   let need=(!a&&[0,1,2,5,7].includes(i)&&l<3?4:0)+(i==7||i==13||i==15?1.72:0)+(a?min(2,t.obs[i-12]*.08):min(1,t.xp[i]*.04));
   let score=bias7(t,field7[i])*(rand()*2.8+(t.city?.focus?.includes(i)?.86:0)+(t.drought>.1&&(i===5||i===0)?.9:0)+(t.war!=null&&(i===1||i===6)?.65:0)+need+(!a&&t.expertise.includes(i)||a&&t.schoolOf==i-12?1.6:0)+(!a&&[1,2,3,9].includes(i)?1:0))/(1+l*.29);
   if(score>top){d=i;top=score}
  }
  if(d<0)break;
  let l=level(t,d),goal=round(10+l*2.2+l*l*.55+max(0,l-8)**2*.95);
  P.push({d,l,goal,progress:0,phase:0,began:s.t,leader:-1,why:d>=12?'来自'+bio[t.biome]+'的观察与学者兴趣':t.expertise.includes(d)?'本地专长与产业需求':'居民实践与生活需求'})
 }
 t.slots=slots;
 for(let i=P.length-1;i>=0;i--){
  let r=P[i],d=r.d,j=d>=12?d-12:d,l=r.l,science=d>=12,subject=techName(d,l);
  if(!allowed7(t,d,l)){P.splice(i,1);continue}
  if(i>=slots){r.pause='资源优先保障食物与公共事务';continue}
  let expert=s.people[r.leader];
  if(!expert||expert.dead||expert.town!=t.id||expert.strike>s.t){
   expert=crew.reduce((a,p)=>p.tr[0]+(p.role==j)+p.exp[j%12]*.001>a.tr[0]+(a.role==j)+a.exp[j%12]*.001?p:a);
   r.leader=expert.id
  }
  let scienceBias=1,empirical=[13,14,15,16,17,18,21,22].includes(d);
  if(strict&&empirical)scienceBias*=t.rule==forms4[1]?.14:.56;
  if(priest?.branch==1&&[7,13,16,19,24].includes(d))scienceBias*=1.55;
  let funding=.53+t.open*.39+t.arts[12]*.012+bonus(t,12)*.24+min(.26,school*.042)+(free?.38:0)+(t.rule==forms4[5]?.19:0);
  let practice=science?min(.34,t.obs[j]*.024):min(.32,t.xp[j]*.024);
  let rate=(t.city?.focus?.includes(d)?1.18:.97)*(t.city?.blocked&&science?.82:1)*t.schoolSupport*(.46+expert.tr[0]*.26+practice+(expert.role==j?.12:0)+(library?.08:0))*scienceBias*funding;
  if(l>=6&&crew.length<8)rate*=.54;
  if(d===2&&inherited(t,5)||d===1&&inherited(t,9)||science&&inherited(t,13)||d===1&&inherited(t,14))rate*=1.09
  if(l>=8&&!t.expertise.includes(d))rate*=.92
  if(d===7&&inherited(t,19))rate*=1.08
  if(l>=8)rate*=l>=12?.68:.84;
  if(l>=7&&t.gravity&&[3,9,16].includes(d))rate*=1.12;
  if(strict&&empirical&&t.rule==forms4[1]&&rand()<.09){r.pause='教团否决公开验证';continue}
  if(l>=10&&!science&&!homeList(t).some(b=>b.on&&plans[b.type].d==d))rate*=.65;
  if(!science&&expert.skills[j]>l)rate*=1.6;
  if(t.rule==forms4[1]&&orthodox(t)&&t.faith>.79&&empirical&&l>=5&&t.arts[12]<9&&!free){
   r.pause='祭司封存手稿，等待学社改革';continue
  }
  if(t.rule==forms4[3]&&d==8)rate*=1.36;
  if(t.rule==forms4[4]&&[7,11,23,24].includes(d))rate*=1.28;
  if(t.rule==forms4[2]&&[1,2].includes(d))rate*=1.32;
  if(t.contact>=4&&science)rate*=1.42;rate*=1+R(t,45)*.003;
  if(r.progress>=r.goal*.64&&l>=8&&!r.paid){
   if(!(withdraw(t,'纸张')||withdraw(t,'仪器')||withdraw(t,'书籍')||withdraw(t,'木材',2))){r.pause='缺少验证和记录用的材料';continue}
   r.paid=true
  }
  rate*=.85+t.edu*.20; rate*=l<9?.48:l<12?.72:.9;rate*=1+min(.12,t.study7.depth[field7[d]]*.002+min(.04,(t.study7.practice?.[field7[d]]||0)*.004));r.rate=rate;r.pause='';r.progress+=rate;
  if(r.phase<3&&r.progress>r.goal*.72&&rand()<.065){r.progress*=.56;r.pause='复核失败，修订假说';rec(expert,'关于「'+subject+'」的推测未能重复验证。')}
  let phase=min(4,floor(r.progress/r.goal*5));
  if(phase!=r.phase&&science&&(d==15&&l==6||d==16&&l==15||l==0&&d==15)){
   r.event=record(t,'求证',subject+' · '+words('观察 猜想 理论 验证 应用')[phase],r.pause||r.why,expert,r.event)
  }
  r.phase=phase;
  if(r.progress<r.goal)continue;
  P.splice(i,1);expert.rep+=3;
  if(science){t.arts[j]=l+1;expert.theories[j]=l+1;t.obs[j]*=.4}
  else{t.lv[j]=l+1;t.xp[j]=0;expert.skills[j]=max(expert.skills[j],l+1);expert.tutors[j]=[s.t,expert.id,'研习',l+1]}
  if(library&&withdraw(t,'书籍'))t.books[d]=l+1;
  if(!s.tech[subject]){
   let e=record(t,'发现',expert.name+' 提出「'+subject+'」',fieldName(d)+' · '+(science?benefits[j]:effects[j]),expert,r.event);
   s.tech[subject]={p:expert.id,t:s.t,town:t.id,e};voice(expert,'discover')
  }
  rec(expert,'在'+t.name+'完成「'+subject+'」的验证。');
  if(j==3&&science&&l==6){t.gravity=true;rec(expert,'引力定律得到验证，天文、机械及动力研究加快。')}
 }
 if(tday()%12==0){
  for(let d=0;d<26;d++){
   let l=level(t,d);if(l<2||t.books[d]>=l||P.some(r=>r.d==d))continue;
   if((crew.length<5||t.war||!school&&t.unrest>.4)&&rand()<(inherited(t,13)?.04:.075)&&!crew.some(p=>(d<12?p.skills[d]:p.theories[d-12])>=l)){
    if(d<12)t.lv[d]--;else t.arts[d-12]--;if(d==15&&l==7)t.gravity=false;
    record(t,'失传',t.name+' 失去「'+techName(d,l-1)+'」','没有找到懂得这门技艺的传人或完整抄本')
   }
  }
 }
}
function monument(t,crew){
 let w=s.wonders.find(w=>w.town==t.id&&!['落成','遗址'].includes(w.state));
 if(!w){
  let ruin=s.wonders.find(w=>w.town==t.id&&w.state=='遗址');
  if(ruin&&t.art>.38&&tday()%36==0&&crew.length>=8&&!t.war){
   ruin.health=100;ruin.work=floor(ruin.goal*.22);ruin.started=s.t;ruin.state='复建';
   ruin.story=record(t,'复建',ruin.name+' 将再现旧貌','居民收集旧图，重新分配石材与劳力',null,ruin.story);return
  }
  if(t.awards.length>=4||crew.length<9||t.lv[1]<1||tday()%12||rand()>.14+t.art*.25+bonus(t,13)*.2)return;
  let opts=motifs.map((_,i)=>i).filter(i=>{let a=wonderRule(i);return (!a.coast||t.water>=10)&&t.lv[1]>=a.need&&(i!=29||t.contact>=3)&&!s.wonders.some(q=>q.kind==i&&q.state!='遗址')});
  if(!opts.length)return;let best=opts.map(i=>[i,rand()+t.arts[wonderRule(i).d]*.055+([0,2,3,12,14,15].includes(i)?t.faith:0)]).sort((a,b)=>b[1]-a[1])[0][0];
  let site;
  for(let i=0;i<60;i++){
   let p=freeSpot(t,34,10);
   if(m.z[cell(p)]>=3&&!homeList(t).some(b=>dist(p,b)<6)&&!s.wonders.some(q=>dist(p,q)<9)){site=p;break}
  }
  if(!site)return;
  let def=wonderRule(best),name=t.name[0]+pick('月光海山霞川松金')+motifs[best];
  w={...site,id:s.wonders.length,kind:best,town:t.id,name,started:s.t,goal:78+def.need*21,work:0,health:100,state:'倡议',d:def.d,material:def.need>8?'钢材':def.need>3?'砖':'石料',patron:t.leader};
  w.story=record(t,'奇观',name+' 开始筹建','工匠提出以'+w.material+'建造，预计 '+w.goal+' 份工',s.people[t.leader]);s.wonders.push(w);footprint(w,3,2)
 }
 let pause=t.war?'战乱':food(t)<t.pop*.42?'粮荒':t.unrest>.65?'反对征工':w.work%4==0&&!withdraw(t,w.material)?'缺'+w.material:'';
 if(pause){w.state='停工';w.why=pause;return}
 w.why='';w.work++;w.state=w.work<w.goal*.25?'奠基':w.work<w.goal*.83?'营建':'雕饰';
 if(w.work>=w.goal){w.state='落成';w.finished=s.t;t.awards.push(w.id);t.boost[w.d]+=.18;t.art=clamp(t.art+.07);w.story=record(t,'奇观',w.name+' 落成','历时 '+days(s.t-w.started)+' 天 · '+benefits[w.d],s.people[t.leader],w.story);voice(w,'hut')}
}
function damage(t,n){
 for(let b of homeList(t))if(rand()<.3)b.dur-=n;
 if(n>32&&Object.keys(t.books).length&&rand()<.22){let k=pick(Object.keys(t.books));delete t.books[k];record(t,'散佚',t.name+' 的抄本损毁',fieldName(+k)+'只能靠师徒口授保存')}
 for(let id of [...t.awards]){
  let w=s.wonders[id];w.health-=n;
  if(w.health<=0){t.boost[w.d]=max(0,t.boost[w.d]-.18);w.state='遗址';t.awards=t.awards.filter(k=>k!=id);w.story=record(t,'遗址',w.name+' 化为遗迹','当地手艺人保存了残存图样',null,w.story)}
 }
}
function encounter(t,kind,index){
 if(!t.pop||!regions[t.id].length)return;
 if(kind<=2){
  let h=hazards(t,kind*12+index);if(!h)return;
  if(!kind&&index==1)return burn(t,h)
 }
 let p=pick(regions[t.id]),name=(kind==9?rareTypes:dramas[kind])[index],where=freeSpot(t,13),effect='',mark='自然';
 // Match the event to the infrastructure, season and institutions on site.
 const eNow=era(t)
 if(kind===7&&[0,3].includes(index)&&!s.routes.some(r=>r.sea&&(r.a===t.id||r.b===t.id)))return
 if(kind===7&&[4,6].includes(index)&&eNow<3||kind===5&&index===10&&t.season!==1)return
 if(kind===3&&t.religion<0&&[2,5,9,11].includes(index))return
 if(kind===6){
  if(eNow<2)name=words('分粮争议 首领推举 采集地争执 家族不和 存粮失窃 牧场纠纷 分工不均 狩猎争端 谣言四起 水源争夺 家庭出走 交换争议')[index]
  if(eNow>=5)name=words('税率争议 选举争议 工会请愿 社区纠纷 仓储失窃 征地争议 官员贪腐 司法争议 谣言四起 财团游说 资本外流 工资拖欠')[index]
 }
 if(kind===7&&eNow>=5)name=words('港区拥堵 物流延误 供应链中断 货运事故 信贷危机 仓库起火 汇率震荡 市场萧条 行业抵制 外资撤离 物流枢纽受损 企业停产')[index]
 if(kind==9){t.anomaly=true;
  mark='天象';let a=index==0?'陨石':name;
  if(index==0){damage(t,38);gain(t,'铁矿',9);t.soil*=.85;s.sites.push({...where,name:'陨坑',town:t.id,t:s.t})}
  let religious=t.faith+p.values[0]+(orthodox(t)?.36:0)>1.06+t.open*.53;
  let rational=t.open+p.tr[0]+t.arts[4]*.03>1.01||!religious;
  if(religious){t.faith=clamp(t.faith+.18);p.values[0]=clamp(p.values[0]+.16);effect='人们在目击处祭祀，虔诚上升。'}
  if(rational){t.obs[4]+=19;t.obs[3]+=9;p.tr[0]=clamp(p.tr[0]+.07);t.open=clamp(t.open+.08);effect+='学者绘制星图，积累天文与落体证据。'}
  p.opinion=a+(religious?'是先祖的警告。':'的轨迹值得再算一遍。');rec(p,p.opinion)
 }else if(kind==0){damage(t,(25+index*2)*(index===0&&inherited(t,15)?.65:1));t.unrest+=.13;for(let q of regions[t.id])if(rand()<.34)q.hp-=rand()*23;t.eco*=.87;effect='房屋受损，居民受伤，土地需要休养'}
 else if(kind==1){gain(t,index%2?'鲜鱼':'浆果',t.pop+index);t.eco=clamp(t.eco+.16);effect='储备增加，生态恢复'}
 else if(kind==2){t.eco*=.62;t.soil*=.72;for(let k of foodSet)if(bal(t,k))withdraw(t,k,floor(bal(t,k)*.28));effect='庄稼减产，居民开始动用储粮'}
 else if(kind==3){t.faith=clamp(t.faith+.075);t.unrest+=index==9?.26:0;t.obs[12]+=6;mark='信仰';effect='信徒聚集，教义引发讨论'}
 else if(kind==4){t.relics=(t.relics||0)+1;t.obs[[7,11,2,9,3,12,2,4,5,4,7,4][index]]+=13;t.open=clamp(t.open+.07);mark='遗迹';effect='学社收集证物，重新审视地方传说';s.sites.push({...where,t:s.t,town:t.id,name})}
 else if(kind==5){t.art=clamp(t.art+.12);t.unrest=max(0,t.unrest-.18);t.obs[13]+=8;t.patterns.unshift('《'+t.name+name.slice(0,2)+'》');t.patterns.length=min(t.patterns.length,6);mark='艺术';effect=p.name+'的作品让不同家族聚在一起'}
 else if(kind==6){t.unrest=clamp(t.unrest+.38);dispute(p,s.people[t.leader],'分配',t);effect='公共信任下滑，有人要求更换领袖';mark='政局'}
 else if(kind==7){t.wealth*=.48;t.unrest+=.2;for(let r of s.routes)if(r.a==t.id||r.b==t.id)r.suspend=s.t+24*D;mark='商路';effect='贸易中断 24 天，商团受损'}
 else{let k=raw[index+4];t.mines[k]=(t.mines[k]||0)+150;t.obs[2]+=6;effect='勘探队发现'+k+'，可采储量上升'}
 let e=record(t,mark,t.name+' · '+name,effect,p);s.event={town:t.id,t:s.t,kind:name,e};t.shock=e;
 let other=regions[t.id].find(q=>q!=p);if(other)message(p,other,'我看见了'+name+'。'+(kind==9?p.opinion:effect),'见闻');
 voice(p,kind==9?'cosmic':'omen')
}
function cosmos(t){
 if(t.contact>=5||t.arts[4]+R(t,44)<1||s.visitors+R(t,43)*.004<.33)return;
 let stage=t.contact;
 if(stage==1&&s.visitors<.61||stage>=2&&s.visitors<.79||stage==3&&(t.lv[10]<8||t.arts[10]<5)||stage==4&&(t.lv[10]<13||t.open<.52))return;
 let names=['夜空传闻','不规则光点','陌生访客降落','双向信号译出','共同探索深空'];
 let note=['目击者给出了互相矛盾的描述','观星人记录到周期闪烁，来源未明','访客留下异常晶体。教团和学社争论其意义','访客回应了数列，联合研究开启','合作建造探测器，轨道之外出现新的航路'];
 t.contact++;t.obs[4]+=15;t.obs[10]+=12;if(stage==2){t.unrest+=.39;t.faith=clamp(t.faith+.18);s.sites.push({...freeSpot(t,12),t:s.t,town:t.id,name:'来访遗物'})}
 if(stage>=3)t.open=clamp(t.open+.24);
 t.spaceStory=record(t,'星海',t.name+' · '+names[stage],note[stage],s.people[t.leader],t.spaceStory);
 s.event={town:t.id,t:s.t,kind:names[stage],e:t.spaceStory};voice(t,'cosmic')
}
function nature(){
 let live=s.towns.filter(t=>t.pop&&regions[t.id].length);
 if(!live.length)return;
 if(tday()>=s.nextOmen){
  let t=pick(live),k=floor(rand()*10),j=floor(rand()*(k==9?8:12));
  
  
  if(k==7&&!t.links)k=6;
  if(k==0&&rand()<.07)cityBlaze(t);else encounter(t,k,j);s.nextOmen=tday()+6+floor(rand()*16)
 }
 if(tday()%48==0&&rand()<.46)cosmos(live.slice().sort((a,b)=>b.contact-a.contact||b.arts[4]-a.arts[4])[0])
}

function relocate(p,t){
 passage(s.towns[p.town],t,p.degree?"学者迁居":"迁居",1);let old=regions[p.town];if(old)old.splice(old.indexOf(p),1);
 p.town=t.id;p.home=p.work=-1;p.x=t.x;p.y=t.y;p.job=null;p.path=[];p.cursor=0;
 regions[t.id].push(p);s.stats.move++
}
function supplyPoint(p,t,k){
 let q=t||p,id=t?.id??-1,pool=id<0?nearCells(p,10):(cellsByTown[id].length?cellsByTown[id]:cellsByTown[id]=nearCells(q,31));
 let n=pool.length,start=floor(rand()*n),win=null,score=-1;
 for(let j=0;j<min(40,n);j++){
  let i=pool[(start+j)%n],kind=natural(m,i,s.seed);
  if(k?kind!=k:kind!='鲜鱼'&&kind!='浆果')continue;
  let v=resource(i);if(!v)continue;
  let u=pos(i),r=60+v-dist(p,u);if(r>score){score=r;win={...u,i,k:kind}}
 }
 return win
}
function duty(t,p){
 const r=s.routes.find(r=>r.war!=null&&r.war===t.war)
 if(!r)return {title:'整队待命',why:'等待编队'}
 const side=r.a===t.id?0:1,enemy=s.towns[side?r.a:r.b],tier=r.tiers?.[side]??-1
 const title=r.phase==='集结'?'领取行装':r.phase==='行进'?'向前线行军':p.hp<40?'后撤包扎':tier===1?'张弓掩护':tier>=3?'远程支援':t.soldiers.indexOf(p.id)<3?'前排接战':'侧翼警戒'
 return {title,why:r.phase+' · '+(r.phase==='交战'?'第'+(r.rounds+1)+'轮 · ':'')+t.name+' '+t.militia+' 人，对阵 '+enemy.name+' '+enemy.militia+' 人',tier,side,r}
}
function assign(p,t){
 let group=t?regions[t.id]:active,young=age(p)<28,work=s.buildings[p.work],choices=[],project=t?.projects.find(r=>r.leader==p.id),[cur,kind,talk,care,bold]=p.tr;
 let add=(k,title,v,why,q=p,ref=-1)=>choices.push({k,title,v:round(v+rand()*9),why,x:q.x,y:q.y,ref});
 p.profession=service(t,p);if(t&&p.profession=="士兵"){const d=duty(t,p);add("army",d.title,210,d.why,t)}else if(p.profession=="巡警")add("patrol","沿街巡逻",76,"维护街区秩序",freeSpot(t,14));else if(t?.activityEnd>tday()&&p.id%3==0)add("rally","参加"+t.activity,74,"当地的公共活动",t);else if(t?.urban&&p.hunger<52)add("shop","领取配给",86,"城市食品供应",t);let low=!t||t.foodLevel<1.15||p.hunger<52;
 if(p.energy<24||p.hp<38)add('rest','歇息养病',91,'身体需要恢复',s.buildings[p.home]||p);
 if(!t?.urban&&!t?.digital&&(low||!p.food&&rand()<.14)){
  let u=p.belief.find(q=>q.kind=='物产'&&q.target!=null&&!q.checked&&q.trust>.54&&s.t-q.when<5*D&&m.zone[q.target]==m.zone[cell(p)]&&dist(p,pos(q.target))<36);
  let a=u?{...pos(u.target),i:u.target,k:natural(m,u.target,s.seed)}:supplyPoint(p,t);
  if(a)add(a.k,'采集'+a.k,low?68+(100-p.hunger)*.35+care*10:37,u?'据'+s.people[u.via].name+'说，'+u.text:'留够下一季的口粮',a,a.i)
 }
 if(t&&young&&p.degree)add('learn','去'+t.schooling,64,'家庭和本地的教育机会',t);
 if(t&&!young&&!(p.strike>s.t)){
  if(tday()<36&&!t.urban&&p.energy>=24&&p.hp>=38){
   const duty=(p.id+tday())%6
   if(duty<4){
    const target=supplyPoint(p,t,['木材','浆果','石料','鲜鱼'][duty])||supplyPoint(p,t)
    if(target)add(target.k,({木材:'伐木',浆果:'摘果',石料:'采石',鲜鱼:'捕鱼'})[target.k]||'采集',73,'为新聚落储备食物和建材',target,target.i)
   }
  }
  if(!t.urban&&!t.digital&&t.raw&&rand()<.39){let a=supplyPoint(p,t,t.raw);if(a)add(a.k,'采集'+a.k,56+kind*21,'公仓缺少'+a.k,a,a.i)}
  let b=t.site>=0?s.buildings[t.site]:null;
  const need=t.unhoused>0&&p.energy>=24&&p.hp>=38&&p.hunger>=35
  const shelter=need&&b&&isHome(b)
  const help=(p.id+tday())%4===0
  if(need&&!shelter&&bal(t,'木材')<2&&(help||p.home<0)){
   const wood=supplyPoint(p,t,'木材')
   if(wood?.k==='木材')add('木材','为搭棚伐木',low?74:104,'聚落缺少住处，先备足梁木',wood,wood.i)
  }
  if(b&&!done(b)&&(shelter||!work?.on||help||p.role===1)){
   const priority=shelter&&(p.home<0||help)&&(!low||help)
   add('build','修建'+plans[b.to??b.type].name,priority?104+min(15,p.nights||0):46+kind*26,b.reason,b,b.id)
  }
  if(project&&!project.pause)add('study','钻研'+techName(project.d,project.l),53+cur*27,project.why,work||t);
  if(work&&done(work)&&p.profession!='退休居民'){
   if(!work.on){
    const open=buildings[t.id].filter(b=>b.on&&done(b)&&!isHome(b))
    work=open.find(b=>plans[b.type].d===p.role)||(open.length?open[(p.id+tday())%open.length]:null)
   }
   if(work?.on){
    const plant=plans[work.type],task=soundCues[plant.name]?.label||'当班'
    add('work',task+' · '+plant.name,(t.urban?55:41)+care*18,'为下一批'+plant.output[0][0]+'出力，领取工钱',work,work.id)
   }
  }
  if(!t.hiddenFaith&&t.religion>=0&&p.religion==t.religion){
   let rite=(tday()+t.religion)%6==0,urgent=t.war||t.unrest>.68;
   let pull=(rite?35:urgent?23:10)+p.values[0]*(rite?40:32)+t.faith*6-(tday()-(p.prayer??-60)<3?30:0);
   add('faith','参加'+sect(t).name+'集会',pull,(rite?'祭日相聚，':urgent?'动荡中寻求慰藉，':'日常祈愿，')+'与同伴讨论「'+sect(t).rite+'」',t)
  }
 }else if(p.strike>s.t)add('strike','停工请愿',85,'分配纠纷尚未处理',t||p);
 let q=pick(group);if(q&&q!=p&&q.issue!==p.issue||q&&q!=p&&!p.issue){
  if(p.food>=1&&q.hunger<51&&p.hunger>55)add('share','分享口粮',59+kind*32,'邻人饥饿',q,q.id);
  if(dist(p,q)<34)add('chat','拜访'+q.name,23+talk*31+(young?12:0)+min(10,feel(p,q)*.15),'听取见闻并学习技艺',q,q.id)
 }
 let a=t&&dist(t,p)>20?t:freeSpot(p,9+bold*8);
 add('explore',a===t?'返回聚落':'探查附近',20+cur*20,'观察水源和新的物产',a);
 choices.sort((a,b)=>b.v-a.v);p.choices=choices.slice(0,4);
 p.job=choices[0];if(p.job.k==='work')p.work=p.job.ref;p.start=s.t;p.ox=p.x;p.oy=p.y;p.face=Math.sign(p.job.x-p.x)||p.face;
 p.path=[];p.cursor=0
}
function finish(p){
 if(!p.job)return;
 let {x,y,k,ref}=p.job,t=townOf(p),q=s.people[ref],i=cell(p.job);
 if(!m.zone[i]||m.zone[i]!=m.zone[cell(p)]){p.job=null;return}
 p.resultAt=s.t;p.result="";p.x=x;p.y=y;p.energy=clamp(p.energy-17+rand()*12,0,100);
 if(k=='shop'&&t&&meal(t))p.hunger=min(100,p.hunger+40);else if(k=='chat'&&q&&!q.dead&&q.town==p.town&&!(p.issue&&q.issue==p.issue)){
  p.result="交换见闻";pair(p,q,6,'交流');spread(p,q);voice(p,'chat')
 }else if(k=='share'&&p.food&&q&&!q.dead){
  p.result="送出口粮";p.food--;q.food++;pair(p,q,16,'互助');message(p,q,'这一份留给你，等丰收再还。','互助');voice(p,'share')
 }else if(raw.includes(k)){
  let n=take(ref,3,p),u=p.belief.find(v=>v.target==ref&&!v.checked);
  p.result=n?k+" +"+n:"已采空";if(u){u.checked=n?'已核实':'已经采空';rec(p,'按消息去找'+k+'，'+u.checked);let d=p.dialog.find(z=>z.target==ref&&z.at==u.at);if(d)d.checked=u.checked}
  if(!n){if(t&&rand()<.36)dispute(p,s.people[s.stocks[ref]?.who],'资源',t)}
  else{
   p.seen={i:ref,time:s.t,n,k};
   if(foodSet.includes(k)&&p.food<2){p.food++;n--}
   if(t)gain(t,k,n);else p.food+=n;
   if(t&&k=='木材')t.eco=max(.16,t.eco-.002);
   voice(p,k=='木材'?'wood':k=='石料'?'rock':k=='鲜鱼'?'fish':'fruit')
  }
 }else if(k=='build'&&t){
  let b=s.buildings[ref];if(b&&!done(b)&&b.state!='废墟'&&b.town==p.town){
   b.helpers[p.id]=1;if(--b.left<=0)complete(t,b,p);p.result=done(b)?"落成":"施工 · 余"+b.left;p.rep++;voice(p,'build')
  }
 }else if(k=='study'&&t){let r=t.projects.find(r=>r.leader==p.id);if(r&&!r.pause)r.progress+=.13;p.exp[p.role]++;voice(p,'study')}
 else if(k=='work'&&t){
  const b=s.buildings[ref]
  if(b?.on&&done(b)&&b.town===t.id){
   p.money++;p.exp[plans[b.type].d]++;p.rep+=.08;b.labor+=.6+p.dress.comfort*.004
   p.result='工钱 +1'
  }
 }
 else if(k=='rest'){p.hp=min(100,p.hp+5);p.energy=100}
 else if(k=='faith'&&t){p.prayer=tday();p.values[0]=clamp(p.values[0]+.003);t.unrest=max(0,t.unrest-.003);voice(p,'chant')}
 else if(k=='explore'&&t){t.obs[4]+=.03;t.obs[2]+=.06;p.exp[4]++}
 p.job=null
}
function household(t){
 let a=regions[t.id],adults=a.filter(p=>age(p)>=28&&age(p)<166&&p.hunger>33&&p.cool<s.t&&!p.dead);
 let cap=round(22+6*t.eco+min(5,(t.beds||0)*.13));
 if(adults.length<2||a.length>=cap||t.war&&rand()<.68||rand()>clamp(.07+a.length*.012,.17,.49)*clamp((cap-a.length)/11,.08,1))return;
 for(let n=0;n<7;n++){
  let p=pick(adults),q=pick(adults);if(p==q||related(p,q)||feel(p,q)<0||q.issue&&p.issue==q.issue)continue;
  if(feel(p,q)<15){pair(p,q,8,'一同劳作');if(rand()<.35)message(p,q,'等下一季有了余粮，我们可以一起安家。','家事');continue}
  if(!meal(t)){if(p.food)p.food--;else if(q.food)q.food--;else continue}
  p.cool=q.cool=s.t+(14+rand()*18)*D;spawn(pos(cell(p)),pick([p.style,q.style]),p,q);break
 }
}
function runTown(t){
 let pop=regions[t.id],all=homeList(t);t.pop=pop.length;
 if(!pop.length&&t.extra>0){let p=spawn(t,t.id%12);p.name=t.name+"民"+p.id;p.town=t.id;identity(p);pop.push(p);t.extra--;t.pop=1}if(!pop.length){if(!t.empty){t.empty=s.t;record(t,'衰落',t.name+' 沦为空城','最后一户人家已经离去');t.grid=t.lit=0;for(let b of all)b.on=false}
  if(tday()%12==0)for(let b of all)if((b.dur-=3)<0)b.state='废墟';return
 }
 if(t.empty){t.empty=0;record(t,'复兴',t.name+' 恢复定居','迁来的家庭重新利用旧城')}
 t.urban=!!(t.digital||t.lv[9]>=7||t.lv[0]>=8||t.urban&&t.lv[9]>=4);let memo=s.heat?null:calendarMemo?.[tday()]?.[cell(t)],c=memo?.[0]||climateAt(m,cell(t),s.seed,tday()),crew=pop.filter(p=>age(p)>=28&&!(p.strike>s.t));
 Object.assign(t,c);
  // Local water balance. Snow stores winter rain until the spring thaw.
  const thaw=c.temp>0?min(t.snowpack||0,c.temp*.009):0
  t.snowpack=clamp((t.snowpack||0)+(c.temp<1?c.wet*.065:0)-thaw,0,2)
  t.aquifer=clamp((t.aquifer??.5)*.90+(c.temp>0?c.wet*.105:0)+thaw+.014*(t.water>15)-max(0,c.temp-22)*.0015,0,1.4)
  const drainage=R(t,20)*.009+(inherited(t,15)?.12:0)
  t.flood=clamp(t.aquifer-.86-drainage)
  t.drought=clamp(.27-t.aquifer-(inherited(t,8)?.05:0))
  if(tday()%12===0){
   let crisis=t.flood>.12?'漫滩':t.drought>.13?'枯水':''
   if(crisis!==t.waterCrisis&&crisis&&tday()-(t.lastDry??-120)>=120){
    record(t,'水文',t.name+' · '+crisis,crisis==='漫滩'?'河岸农田积水，堤岸工役与排水建设可减少损失':'作物缺水，井渠公约与义仓帮助居民渡过旱季')
    t.lastDry=tday()
   }
   t.waterCrisis=crisis
  }
  t.herd=sin(tday()*.14+t.y/43);
 t.sea=sin(tday()/213+s.seed)*.7+sin(tday()/91)*.25+s.heat*.095-c.glacial*.06;
 if(t.sea>.66&&m.e[cell(t)]<4)t.eco=max(.2,t.eco-.005);t.eco=clamp(t.eco+.002+c.wet*.002-t.poll*.00007,.16,1.2);
 t.yield=clamp((1+F51(t,10)*.033+(is51(t,3)?.25:0))*(memo?.[1]??(1-abs(20-c.temp)*.023)*(.5+c.wet))*t.eco*(1+t.arts[0]*.03+bonus(t,0))*(1+.12*t.herd)*(1-t.flood*.68-t.drought*1.15)*(.93+.07*min(1,t.species[0]/50)),.18,1.6);
 if(tday()%3==0||!t.beds){
  produce(t,crew);
  for(let b of all)if(done(b)){
   b.dur-=.26-R(t,9)*.006+t.poll*.002;
   if(b.dur<50&&crew.length&&withdraw(t,'木材')){b.dur+=36+R(t,10);b.notes.push([s.t,era(t)<4?'更换梁木':'检修结构']);gain(t,'废料')}
   if(b.dur<=0){b.state='废墟';s.ruins++;b.on=false}
  }
  let homes=all.filter(b=>done(b)&&isHome(b)),work=all.filter(b=>done(b)&&!isHome(b));
  for(let p of pop){
   if(age(p)>=28&&work.length&&(!done(s.buildings[p.work]||{})||rand()<.14)){
    let b=work.find(b=>plans[b.type].d==p.role&&b.on)||pick(work);p.work=b.id;if(rand()<.52)p.role=plans[b.type].d
   }
   if(rand()<.19+(t.services.学||0)*.04){
    let j=p.role;if(p.skills[j]<t.lv[j]){p.skills[j]++;p.tutors[j]=[s.t,-1,t.name+'研习',p.skills[j]]}
   }
   if(t.services.医)p.hp=min(100,p.hp+2+t.arts[6]*.2)
  }
  if(crew.length&&t.beds>=pop.length&&all.length<max(14,4*t.pop)&&tday()%6==0)construct(t,crew);
  if(tday()%60==0){
    for(let b of all)if(done(b)&&b.dur<48&&s.t-b.born>300*D&&t.lv[1]>=5&&b.type>7&&!b.on){
     b.state='废墟';b.notes.push([s.t,'建筑拆除']);gain(t,'废料',2);break}
   }
  if(tday()%12==0){
   politics(t,crew);civicYear(t);t.records.push([tday(),pop.length,food(t),floor(t.poll)]);if(t.records.length>120)t.records.shift()
  }
  if(t.pop>6&&rand()<.077+t.unrest*.15)dispute(pick(pop),s.people[t.leader],t.poll>40?'污染':food(t)<pop.length?'分配':t.beds<pop.length?'土地':'利益',t);
  let e=era(t);if(e!=t.era){if(e>(t.era||0))record(t,'变迁',t.name+' · '+ages4[e]+'风貌','本地设施与学术发展改变了城市');t.era=e}
  if(t.grid&&!s.firstPower)s.firstPower=tday();
  if(!s.firstIndustry&&t.lv[9]>=8)s.firstIndustry=tday();
  t.digital=!!t.grid&&t.lv[10]>=13&&work.some(b=>b.on&&plans[b.type].d==10&&plans[b.type].l>=10)&&homes.some(b=>b.type>=5);
  if(t.digital&&!s.firstModern){s.firstModern=tday();record(t,'都市',t.name+' 的第一座信息都市','商业用电、电子通信和多层住宅在此地同时运转')}
 }
 settleBeds(t,pop)
 if(t.unhoused&&crew.length&&food(t)>=pop.length*.5)construct(t,crew,true)
 if(crew.length){localStudy7(t);research(t,crew);academy(t,crew);monument(t,crew)}
 if(!t.lampDay&&t.grid&&t.lv[4]>=4&&condition7(t,goods7.get('电灯'))){
  t.lampDay=tday()
  record(t,'营造',t.name+' 安装首批路灯','将检验合格的电灯接入街道电网，夜里按余电供灯')
 }
 household(t);
 fashion(t,pop);t.foodLevel=food(t)/max(1,pop.length);
 const pending=all.filter(b=>!done(b)&&b.state!='废墟')
 t.site=(t.unhoused&&pending.find(isHome)||pending[0])?.id??-1;
 society(t,pop);lab51(t,crew);crossing51(t,pop);marches51(t);t.raw=bal(t,'木材')<12?'木材':bal(t,'石料')<15?'石料':''
}
function dawn(){
 const beforeDeaths=s.stats.death+s.ledger.death
 index();
 if(tday()>=2&&active.some(p=>p.town<0)){
  let z=active.filter(p=>p.town<0);if(!s.towns.length&&z.length>=3){let loc=nearest(m.origin,z);found(loc,z);index()}else camps()
 }
 resolve();
 for(let p of active){
  let t=townOf(p);p.energy=min(100,p.energy+(p.nights>=3?6:10));p.hunger=max(0,p.hunger-(t?.temp<2?26:21));
  if(p.hunger<61){if(p.food>0){p.food--;p.hunger+=39}else if(t&&meal(t))p.hunger+=39}
  p.hp=clamp(p.hp+(p.hunger>35?1:p.hunger<10?-6:-.5)-(t?.poll>72?.75:0),0,100);
  if(p.hp<=0||age(p)>=p.life){
   p.dead=s.t;p.job=null;s.stats.death++;log(p.name+' 离世',p,'离世');p.choices=[];p.dialog=p.dialog.slice(0,2);p.belief=[];p.path=[];p.mem.length=min(5,p.mem.length)
  }
 }
 index();for(let t of s.towns)runTown(t);
 // Trade and new disputes stay on the nine-day cycle. Active fronts advance every dawn.
 if(tday()%9===0)travel()
 else for(const r of s.routes)if(r.war!=null)diplomacy(s.towns[r.a],s.towns[r.b],r)
 index()
 if(tday()%60===0)for(let p of s.people)if(!p.archived&&p.dead&&s.t-p.dead>240*D&&p.rel&&!p.archived){
  p.archived=true;p.dialog=[];p.theories={};p.tutors=[];p.exp=[];p.rel=Object.fromEntries(Object.entries(p.rel).filter(([k,r])=>!s.people[k].dead||p.parents.includes(+k)||s.people[k].parents.includes(p.id)));
 }
 politics5();if(tday()%12==0){accounts();annual();global51()}
 nature();s.weather=climateAt(m,cell(m.origin),s.seed,tday()).sky;
 for(let t of s.towns){t.pop=regions[t.id].length;t.census=t.pop+t.extra;t.militia=min(t.census,t.militia)}
 const losses=s.stats.death+s.ledger.death-beforeDeaths
 if(losses>=max(4,total5()*.007))s.grief=s.t
 for(let p of active)assign(p,townOf(p))
}
function dusk(){
 for(let p of active)finish(p);
 for(let t of s.towns){
  settleBeds(t,regions[t.id])
  for(const p of regions[t.id]){
   if(p.home>=0)p.nights=0
   else if(!t.soldiers?.includes(p.id)){
    p.nights=(p.nights||0)+1
    if(p.nights===3)rec(p,'连续三夜无处安身，开始寻找临时落脚处')
   }
  }
  let period=era(t),gather=['分食','乡宴','市集聚餐','街坊长桌宴','工友聚餐','社区晚餐','邻里夜市','轨道连线晚宴'][period]
  if(!t.pop||t.foodLevel<1||t.war!=null||rand()>.13)continue;
  let h=homeList(t).find(b=>done(b)&&isHome(b));if(!h||period===0&&!withdraw(t,'木材'))continue
  if(period===0)h.fire=s.t+16;let p=pick(regions[t.id]);if(!p)continue;
  let n=0;for(let q of regions[t.id])if(q!=p&&n<4&&dist(p,q)<16&&meal(t)){
   q.hunger=min(100,q.hunger+25);if(!p.issue||q.issue!=p.issue)pair(p,q,4,gather);n++
  }
  if(n){s.stats.feast++;voice(p,'feast')}
 }
}
function advance(n){
 let end=s.t+n;
 while(s.t<end&&active.length){
  let at=s.t%D,dt=at<12?12-at:at<36?36-at:60-at;
  s.t=min(end,s.t+dt);
  if(s.cargo.length&&(s.t%D==12||s.t%D==36))s.cargo=s.cargo.filter(c=>{
   if(c.due>s.t)return true;
   const dst=s.towns[c.to];gain(dst,c.k,c.n);dst.study7.stockFrom[c.k]=c.from;return false
  });
  if(s.moves.length)s.moves=s.moves.filter(r=>r.arrive>s.t);
  if(s.t%D==12)dawn();else if(s.t%D==36)dusk()
  if(s.travellers72?.length&&(s.t%D===12||s.t%D===36))Guests72.update()
 }
}

let reported=-1,knownCount=-1,routeN=0,lastPhase=-1,viewMode=0,watch=null,replicate=false,buildingKeys=[],vault=null,began=0,firstCount=0;
 function smallRead(page,id){
  if(page==='atlas'){
   const first={...s.first7}
   for(const [k,o] of Object.entries(s.tech))if(names7.has(k))first[names7.get(k)]=[o.t,o.town,s.people[o.p]?.name]
   for(const k of Object.keys(s.goods))if(goods7.has(k))first[goods7.get(k)]??=[0,-1]
   for(const b of s.buildings)if(done(b))first[goods7.get(plans[b.type].name)]??=[0,b.town]
   return {items:s.towns.filter(t=>t.pop).map(report7),first}
  }
  let population=['residents','town','faith','building','family','issues'].includes(page);
  let people=page=='family'?s.people.map(({id,name,gen,parents,dead})=>({id,name,gen,parents,dead})):population?active.map(p=>({id:p.id,name:p.name,inside:inside(p),profession:p.profession,gen:p.gen,town:p.town,role:p.role,job:p.job?.title?{title:p.job.title}:null,strike:p.strike,work:p.work,home:p.home,religion:p.religion})): [];
  let towns=s.towns.map(t=>page=='town'&&t.id==id?t:{name:t.name,id:t.id,x:t.x,y:t.y,fate:t.fate,pilot:t.pilot,since:t.since,rupture:t.rupture,nx:t.nx,chron:t.chron,ambition:drive51(t),ideals:t.ideals,mother:t.mother,lastVoyage:t.lastVoyage,pop:t.census,country:t.country,aliases:t.aliases,type:t.type,rule:t.rule,faith:t.faith,religion:t.religion,stock:page=='supply'?t.stock:null});
  let buildings=page=='building'?[s.buildings[id]]:page=='town'?s.buildings.filter(b=>b.town==id).map(({id,state,type,town})=>({id,state,type,town})):['knowledge','supply'].includes(page)?s.buildings.map(({id,state,type,town})=>({id,state,type,town})):[];
  return {tally7:s.tally7,councils:s.councils||[],origins:s.terrainVersion>=52,epochs:page=='futures'?s.archive.filter(e=>e.tag=='世界格局'):[],verdict:s.verdict,potential:budget51(),people,towns,buildings,states:s.states,heat:s.heat,fallen:s.fallen,ledger:s.ledger,count:total5(),stats:s.stats,names:s.people.map(p=>p.name),gen:s.people.reduce((x,p)=>max(x,p.gen),1),log:s.log,issues:s.issues,cargo:page=='town'?s.cargo:[],archive:page=='history'?s.archive.slice(-60):['futures','plab','local51','recent','issues','town','building','knowledge','residents','cities','family','wonder','domain','supply'].includes(page)?[]:s.archive,goods:s.goods,tech:s.tech,wonders:s.wonders,religions:s.religions,routes:['cities','country'].includes(page)?s.routes.map(({road,...r})=>r):[]}
 }
 function cityView(t){return {logs:era(t)<2&&t.pop?min(6,floor(bal(t,'木材')/4)):0,lamps:!!t.lampDay,litLamp:condition7(t,goods7.get('电灯')),cars:bal(t,'汽车'),fleet:condition7(t,goods7.get('动力飞机')),id:t.id,repair:t.repair,water:t.water,fate:t.fate,beacon:t.beacon,ambition:drive51(t),x:t.x,y:t.y,pop:t.census,representatives:t.pop,name:t.name,country:t.country,flag:nation(t).flag,sentiment:nation(t).approval,nation:nation(t).name,radius:radius(t),edu:t.edu,urban:t.urban,none:t.none,hiddenFaith:t.hiddenFaith,lang:t.language,profession:t.profession,district:t.district,army:t.militia,animals:t.species,activity:t.activity,activityEnd:t.activityEnd,mines:t.mines,known:t.lv[2],dial:t.dial,type:t.type,lv:t.lv,lit:t.lit,grid:t.grid,poll:t.poll,pipes:t.pipes,culture:t.culture,color:t.color,rule:t.rule,sovereign:t.sovereign,faith:t.faith,religion:t.religion,belief:t.hiddenFaith?'':sect(t)?.name,arts:t.arts,digital:t.digital,contact:t.contact,art:t.art,sky:t.sky,war:t.war,temp:t.temp,custom:t.custom,biome:t.biome}}
 function structure(b){let key=[b.type,b.state,b.left,b.on,b.fire,Math.floor(b.dur/5)].join();
 if(buildingKeys[b.id]===key)return;buildingKeys[b.id]=key;
 return {id:b.id,x:b.x,y:b.y,town:b.town,type:b.type,state:b.state,left:b.left,total:b.total,fire:b.fire,on:b.on,dur:b.dur}}
 function relations(){return active.flatMap(p=>Object.entries(p.rel).filter(([k,r])=>+k>p.id&&s.people[k]&&!s.people[k].dead&&(r.v>40||r.v<0)).slice(0,6).map(([k,r])=>[p.id,+k,r.v]))}
 
function publish(full=false,stopAt){
 let changed=full||lastPhase!==floor((s.t-12)/24);lastPhase=floor((s.t-12)/24);
 nightPositions();let overview={visitors:s.travellers72?.length?Guests72.view(full):[],stopAt,seed:s.seed,t:s.t,weather:s.weather,event:s.event,stats:s.stats,log:s.log.slice(0,7),count:total5(),samples:active.length,heat:s.heat,fallen:s.fallen,grief:s.grief,discovered:Object.keys(s.tech).length+s.tally7,
  people:active.map(projectedPerson),legacy:s.legacy,recentScore:s.archive.slice(-10).filter(e=>['星海','复兴','衰落','革命','世界线','丰收','改制'].includes(e.tag)).map(e=>[e.id,e.tag]),lastStory:s.archive.at(-1),
  trips:journeys,sounds:audio.slice(-18),moves:s.moves,cargo:s.cargo,issues:s.issues.filter(v=>!v.end),
  follow:focus>=0?s.people[focus]:null};
 if(focus>=0&&s.people.length!=knownCount){
  overview.names=s.people.map(p=>p.name);overview.kids=s.people.filter(p=>p.parents.includes(focus)).map(p=>p.id);knownCount=s.people.length
 }
 if(changed){
   overview.towns=s.towns.map(cityView);overview.wonders=s.wonders;overview.sites=s.sites;
   overview.diff=s.buildings.map(structure).filter(Boolean);
   overview.routes=s.routes.map(({road,...r},i)=>i<routeN?r:{...r,road});routeN=s.routes.length;
   overview.stocks=full?s.stocks:Object.fromEntries(Array.from(changes,i=>[i,s.stocks[i]]));
   overview.cover=full?s.cover:Object.fromEntries(Array.from(changedCells,i=>[i,s.cover[i]]));
   changes.clear();changedCells.clear();
   if(viewMode==2)overview.contacts=relations();
   if(replicate&&s.t%48>=12&&s.t%48<36)overview.ways=active.filter(p=>p.job&&(!watch||dist(p,watch)<watch.range+50)).map(p=>[cell(p),cell(p.job)]).filter(([i,q])=>i!=q&&!pathCache.has(i*N+q));
 }
 overview.elapsed=performance.now()-began;overview.steps=full?0:s.t-firstCount;
 audio=[];postMessage({type:'view',v:overview,geo:full?{z:m.z,e:m.e,rain:m.rain,ford:m.ford,grove:m.grove,ore:m.ore,origin:m.origin}:null});journeys=[]
}
onmessage=e=>{
 try{
  let d=e.data;began=performance.now();firstCount=s?.t||0;
  if(d.kind=='port'){vault=d.port;return}
  if(d.kind=='paths'){for(let [i,r] of d.paths){if(pathCache.size>5600)pathCache.clear();pathCache.set(i,r)}return}
  if(d.kind=='relations'){postMessage({type:'relations',contacts:relations()});return}
  if(d.kind=='climate'){calendarMemo=d.memo;return}
  if(d.kind=='start'){focus=-1;init(d.seed,d.data,d.lite);publish(true)}
  if(d.kind=='advance'){watch=d.watch;viewMode=d.layer;replicate=false;
   let stopAt;if(d.stop){let n=d.n,from=s.archive.length;while(n>0&&active.length){let k=min(n,D);advance(k);n-=k;stopAt=s.archive.slice(from).find(e=>d.stop==='future'?['世界线','世界格局'].includes(e.tag):['世界线','世界格局','起源','宗教战争','星海','奇观','天象','复兴','革命','衰落','都市','信仰','分裂'].includes(e.tag)||e.tag=='发现'&&/万有引力|宇宙学|落体观察/.test(e.txt));if(stopAt)break}}
   else advance(d.n);publish(false,stopAt)
  }
  if(d.kind=='focus'){focus=d.id;if(focus<0)return;postMessage({type:'detail',p:s.people[focus],names:s.people.map(p=>p.name),kids:s.people.filter(a=>a.parents.includes(focus)).map(p=>p.id)})}
  if(d.kind=='read'){
   postMessage({type:'read',page:d.page,id:d.id,token:d.token,data:smallRead(d.page,d.id)})
  }
  if(d.kind==='guest'){
   try{
    if(d.op==='journal'){
     const q=s.travellers72?.find(x=>x.uid===d.uid)
     if(!q)throw Error('来客已离开')
     postMessage({type:'guest',op:d.op,journal:q,names:q.friends.map(i=>s.people[i]?.name||'旧友')})
    }else{
     const uid=Guests72.command(d)
     postMessage({type:'guest',op:d.op,uid,guests:Guests72.view(true)})
    }
   }catch(e){postMessage({type:'guest',error:e.message})}
   return
  }
  if(d.kind=='save'){
   const req={type:'save',mode:d.mode,slot:d.slot,camera:d.camera,at:d.at,data:JSON.stringify(s),seed:s.seed,t:s.t};
   if(vault&&d.mode!='export')vault.postMessage(req);else postMessage(req)
  }
 }catch(e){postMessage({type:'error',msg:e.message,stack:e.stack})}
}

// Build the bivouac only when drawing a night frame. No changes to simulation RNG.
let bivouacs=new Map()
function nightPositions(){
 bivouacs.clear()
 if(!night(s.t))return
 const shift=(s.t%D>=39?0:1),evening=days(s.t-12)
 for(const t of s.towns){
  const group=[],places=buildings[t.id].filter(done)
  for(const p of regions[t.id]){
   if(p.job||t.soldiers?.includes(p.id)||done(s.buildings[p.home]||{}))continue
   if(!t.urban&&era(t)<3&&!(p.nights>=3)){group.push(p);continue}
   const b=places[(p.id+evening+shift)%places.length]||t
   bivouacs.set(p.id,{x:b.x,y:b.y+1,pose:'wander'})
  }
  if(!group.length)continue
  const adults=group.filter(p=>age(p)>=28&&age(p)<188&&p.hp>35)
  const guard=group.length>1&&adults.length?adults[(evening*2+shift+t.id)%adults.length]:null
  let index=0
  for(const p of [guard,...group.filter(q=>q!==guard)]){
   if(!p)continue
   let q=t
   while(index<100){
    const i=index++,row=floor(i/5),col=[0,-1,1,-2,2][i%5]
    const x=t.x+col*5+(row%2?2:0),y=t.y+4+(row%2?-1:1)*floor((i+5)/10)*4+round(sin(i*13+t.id))
    if(x<1||x>=W-1||y<1||y>=H-1||m.z[y*W+x]<3||m.zone[y*W+x]!==m.zone[cell(t)])continue
    if((m.z[y*W+x-1]<3||m.z[y*W+x+1]<3))continue
    if(buildings[t.id].some(b=>abs(b.x-x)<3&&abs(b.y-y)<2))continue
    q={x,y};break
   }
   bivouacs.set(p.id,{x:q.x,y:q.y,pose:p===guard?'guard':'mat'})
  }
 }
}
function inside(p){
 if(p.job&&['rest'].includes(p.job.k)&&s.t-p.start>=min(17,3+dist(p,p.job)*.44)){
  let b=s.buildings[p.home];
 if(b&&done(b)&&b.x==p.job.x&&b.y==p.job.y)return b.id
 }
 if(!p.job&&night(s.t)&&done(s.buildings[p.home]||{}))return p.home;
 return -1
}
function projectedPerson(p){
 let x=p.x,y=p.y,walk=false;
 if((!watch?.quick||s.t-p.start>=17||focus===p.id)&&p.job&&s.t>=p.start&&(!watch||focus==p.id||dist(p,watch)<watch.range+55)){
  let f=clamp((s.t-p.start)/max(3,min(17,3+dist(p,p.job)*.44)));
  if(f>=1){x=p.job.x;y=p.job.y}else{
   let i=cell(p),q=cell(p.job),key=i*N+q;
   let road=pathCache.get(key);
   if(!road){road=path(m,i,q,false,9000)||[];if(pathCache.size>5600)pathCache.clear();pathCache.set(key,road)}
   if(road.length){
    let u=f*road.length,j=floor(u),a=pos(road[j-1]??i),b=pos(road[j]??q);
    x=a.x+(b.x-a.x)*(u-j);y=a.y+(b.y-a.y)*(u-j);walk=true
   }
  }
 }
 const site=p.job?.k==='work'?s.buildings[p.job.ref]:null
 const cue=site?.on?soundCues[plans[site.type].name]:null
 const camp=bivouacs.get(p.id)
 let pose=camp?.pose||(!walk&&cue?'shift':''),sound=camp?(pose==='guard'?'守夜':pose==='mat'&&s.t%D===39?'草席':null):cue?.source||({share:'分食',study:'翻页',learn:'翻页',chat:'闲谈',build:'建屋',木材:'伐木营',浆果:'果园',鲜鱼:'渔棚',石料:'采石场'})[p.job?.k]
 if(p.home>=0&&walk&&s.t%D<=13)sound='木门'
 if(camp){x=camp.x;y=camp.y}
 if(pose==='shift'){y+=1;x+=(p.id%3-1)*.7}
 let interior=inside(p),army=townOf(p)?.soldiers?.includes(p.id);
 if(interior>=0){x=s.buildings[interior].x;y=s.buildings[interior].y}
 if(army){
  const town=townOf(p),{r,tier,side,title}=duty(town,p)
  if(r?.road?.length){
   const o=pos(frontCell(r,s.t,side))
   const i=town.soldiers.indexOf(p.id),dir=(side?-1:1)*(r.facing||1),row=floor(i/3)
   const rank=i%3-(min(3,town.soldiers.length-row*3)-1)/2
   x=o.x-dir*((tier===1||tier>=3?21:13)+row*22+(p.hp<40?8:0))/8
   y=o.y+(rank*27+row*4)/8
   return {id:p.id,x,y,inside:-1,army:true,profession:'士兵',style:p.style,look:p.look,item:p.dress.item,trim:p.dress.trim,age:age(p),role:p.role,town:p.town,face:dir,rankY:8*(y-o.y),pose:'army',action:title,k:'army',walk:r.phase==='行进',tier,engaged:r.phase==='交战'&&p.hp>=40}
  }
 }
 if(pose==='wander')walk=true
 return {id:p.id,x,y,inside:interior,army,profession:p.profession,style:p.style,look:p.look,item:p.dress.item,trim:p.dress.trim,dyed:p.dress.dyed,worn:p.dress.bag[p.dress.item]<19,rich:p.money>8,faith:p.religion,name:p.name,age:age(p),role:p.role,town:p.town,face:p.face,pose,sound,action:camp?(pose==='wander'?'流浪寻宿':pose==='guard'?'巡夜':'草席安睡'):p.job?.title,result:!camp&&s.t-p.resultAt<7?p.result:"",k:p.job?.k,issue:p.issue,strike:p.strike,say:s.t-p.said<4?p.say:'',walk}
}

