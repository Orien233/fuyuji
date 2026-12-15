
const $=id=>document.getElementById(id), paths={
mute:'M11 4 5.5 9H2v6h3.5L11 20ZM16 9l6 6m0-6-6 6',sound:'M11 4 5.5 9H2v6h3.5L11 20ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14',full:'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',settings:'M10 2h4l.8 2.6 2 .9 2.5-1.1 2.1 3.5-2.1 2.1v4l2.1 2.1-2.1 3.5-2.5-1.1-2 .9L14 22h-4l-.8-2.6-2-.9-2.5 1.1-2.1-3.5L4.7 14v-4L2.6 7.9l2.1-3.5 2.5 1.1 2-.9ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0',
globe:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',up:'m6 15 6-6 6 6',pulse:'M1 12h5l4-9 4 18 4-9h5',expand:'M4 10V4h6m4 16h6v-6M4 4l6 6m4 4 6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',locate:'M3 12h4m10 0h4M12 3v4m0 10v4M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',x:'m6 6 12 12M6 18 18 6',map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15',box:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',ties:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18h8M6 15l5-7m2 0 5 7',pause:'M7 5h3v14H7zM14 5h3v14h-3z',play:'M7 4v16l13-8Z'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const randomSeed=()=>1+Math.floor(Math.random()*99999998);
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{alpha:true,willReadFrequently:true})}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(c,x,y,w,h,col){for(let j=-floor(h);j<=h;j++){let r=round(w*Math.sqrt(1-(j/(h+.25))**2));rect(c,x-r,y+j,2*r+1,1,col)}}
function stamp(c,x,y,data,colors,s=1){data.split('/').forEach((line,j)=>[...line].forEach((ch,i)=>{if(ch!='.')rect(c,x+i*s,y+j*s,s,s,colors[parseInt(ch,16)])}))}
const pix=[
['....0000......./...012210..000./...032230.04540/...033330.06660/....0700..06660/..0888880..00../.0899999800aa0./.038888830abba0/.038888830aaaa0/..000000000000.', ['#142633','#593527','#854d29','#ffc690','#8d532b','#dd9754','#fbb780','#d88357','#4893dc','#8dcff6','#30978d','#6fd2ae']],
['......33..66./......3.6556./...11136556../..12221111.../.1244222221../.12422222221./.12222222221./.12222222211./..122222211../..111221111../...111.111...', ['','#b9313e','#fa5648','#6b4529','#ffd6a0','#8bdd63','#41b453']],
['.......00.../.....00330../...00243330./.0002443330./0121023330../013102300.../.000000.000./.....000330./...00214330./..012103300./..0131000.../...000......',['#633e2c','#f4b865','#9c5629','#be7036','#ef9d50']],
['.....0000..../....012230.../...01122330../..012223330../..0222333440./.02333344440./.03334444440./..000000000..',['#435467','#d9ebee','#adbfca','#758c9f','#56667b']],
['.0000000000./01222222220./01233332220./01233332220./01222222220./01222222220./01222222220./01444444440./0555555550../.0000000000.',['#685134','#e29943','#d69036','#ffe29b','#935032','#ffe9b6']],
['......0....../.....010...../....01210..../...0123210.../..012333210../.01233333210./0121111111210/..044555440../..044666440../..044666440../..000000000..',['#683e2c','#ffb457','#e47c39','#c55538','#ffdf96','#aa6837','#693d2c']]];
function solar(night){let c=$('sun').getContext('2d');c.clearRect(0,0,16,16);if(night){oval(c,7,8,6,6,'#fff0ba');c.globalCompositeOperation='destination-out';oval(c,10,5,5,5,'black');c.globalCompositeOperation='source-over';rect(c,12,4,2,2,'#fff')}else{for(let i=0;i<8;i++)rect(c,7+6.7*cos(i*pi/4),7+6.7*sin(i*pi/4),2,2,'#ffcf50');oval(c,7.5,7.5,4,4,'#f8a32a');oval(c,7.5,7,4,3,'#ffda47');rect(c,6,5,3,2,'#fff8b5')}}
function rock(r){
 let c=canvas(2*r+5,r*2+5),x=r+2,y=r*2+2;oval(c,x,y,r+1,2,'#31473e4d');oval(c,x,y-2,r,r*.66,'#455862');
 oval(c,x-1,y-3,r-1,r*.63,'#88959a');oval(c,x-1,y-3-r*.35,r*.72,r*.31,'#c5c9ba');rect(c,x-r+1,y-3,2,2,'#a7b4b4');rect(c,x+1,y-2,r*.6,1,'#65727c');return c.canvas
}
function bush(fruit){
 let c=canvas(19,16);oval(c,10,13,8,2,'#39652e66');
 for(let [x,y,r] of [[6,9,4],[10,7,5],[14,10,3],[9,11,3]]){
 oval(c,x,y,r,r-1,'#226136');oval(c,x-1,y-1,r-1,r-2,'#438f38');rect(c,x-2,y-r+1,3,2,'#84c73f')}
 if(fruit)for(let [x,y] of [[4,7],[9,4],[13,8],[8,10]]){oval(c,x,y,1,1,'#a52c38');rect(c,x-1,y-1,2,2,'#fa5240');rect(c,x-1,y-1,1,1,'#ffb851')}
 return c.canvas
}
function tree(pine,v){
 let h=(pine?36:29)+v*3,w=pine?27:37,c=canvas(w,h),x=w>>1,y=h-4;
 oval(c,x+3,y,9,3,'#275e375e');oval(c,x,y,5,1,'#254c3288');rect(c,x-2,y-14,5,15,'#503c2b');rect(c,x-1,y-11,2,11,'#97562d');rect(c,x-1,y-6,1,4,'#c9863b');
 let pal=pine?['#174e3e','#186544','#218051','#389344','#62b646','#9ccf50']:v%2?['#245a36','#2c7639','#489134','#6aad35','#90c839','#b9de54']:['#12573e','#1a733d','#279144','#48ab3d','#6fc43c','#a9dd4e'];
 if(pine){
 for(let j=0;j<4;j++){
 let b=y-5-j*(h-11)*.21,r=11-j*1.85+v*.35,len=r*1.45+3;
 for(let k=0;k<len;k++){let t=k/len,R=round(r*t**1.35);
 for(let l=-R;l<=R;l++){let q=l/(R+1),Y=round(b-len+k+abs(l)*.28+((abs(l)+j)%4==0?1:0));let z=(l<0?3.7:2.2)+art()*1.3-t*2.5+(abs(q)>.76?1:0);
 rect(c,x+l,Y,1,3,pal[0]);rect(c,x+l,Y,1,2,pal[clamp(floor(z),1,5)])}}
 for(let k=0;k<12;k++){let t=art(),a=round(x-r*t*.68+art()*3);rect(c,a,b-len+len*t,2,1,pal[pick([3,4,5],art)])}
 }
 }else{
 let ls=[[0,-13,11],[-8,-12,6],[8,-12,7],[-6,-17,7],[6,-18,7],[0,-21,7],[-2,-12,6]];
 for(let [a,b,r] of ls){a+=x;b+=y-v*1.85;if(r>8)b+=1;
 oval(c,a,b,r,r*.9,pal[0]);oval(c,a-1,b-1,r-1,r*.77,pal[1]);oval(c,a-2,b-2,r-2,r*.6,pal[2]);
 for(let j=0;j<18;j++){let q=art()*5+3.2,t=art()*(r-1),dx=cos(q)*t-1,dy=sin(q)*t;
 let z=clamp(round(2.7-(dx+dy)*.24+art()-.5),1,5);oval(c,a+dx,b+dy,1+art()*1.6,1+art(),pal[z]);rect(c,a+dx-1,b+dy-1,2,1,pal[min(5,z+1)])}
 }}
 return c.canvas
}
function peak(w,h){
 let c=canvas(w*2+1,h+6);
 for(let y=1;y<h+3;y++){
 let f=y/h,r=w*f*.95,m=w+sin(y/7)*3;
 for(let x=floor(m-r);x<=m+r;x++){
 let d=(x-m)/r,edge=h-abs(d)*6+noise(x,2,7,481)*6;if(y>edge)continue;
 let q=noise(x,y,5,481)*.44+noise(x,y,2,481)*.2,light=-d+.24*sin(x*.38+y*.15)+q+sin(x*.61-y*.26)*.13,level=clamp(floor(2.4+light*2.4-f*.6),0,5);
 let col=['#414b58','#515c66','#6d777f','#919998','#b0b5aa','#d6d5b8'][level];
 if(f<.34+sin(x*.48)*.068+q*.4+abs(d)*.05)col=['#98afc0','#adbfce','#cedde4','#e7efee','#fbfffa','#fffef1'][level];
 if(y>edge-4)col=level<3?'#465e43':'#65783e';rect(c,x,y,1,1,col)
 }}
 return c.canvas
}

function person(c,p,x,y,walk,t,o=outfit(p)){
 c.save();c.translate(round(x),round(y));c.scale(p.face||1,1);
 let i=p.style,s=walk?floor(t*6)%2:0,b=walk?s:sin(t*2+i)>.84?1:0;
 const pal=['#302437',hair[i],['#ffc499','#f7b584','#d99464'][i%3],coats[i],'#fff2c5','#623e33','#fff8e1','#e78862','#e4a548','#423044','#ffffff80','#230e263f'];
 let h=['....1111..../..11111111../.1111111111./.1111.11111./.11....11.1./.1........1.','..11..11..../.1111111111./111111111111/111111111111/11111..11111/11........11/11........11/11........11/11........11/11........11','.....11..1../..111111111./.11111111111/11111111111./.111111...1./.11.......1.','...111111.../..11111111../.1111111111./111111111111/1111..111111/111.......11/11........11/11........11'][i%4];
 let rows=h.split('/');for(let j=0;j<rows.length;j++)for(let k=0;k<12;k++)if(rows[j][k]=='1')rect(c,k-7,j-21-b,3,3,pal[0]);
 stamp(c,-4,-6,'..000000../.03333330./0233333320/0b335533b0/.00000000.',pal);
 rect(c,-3,-2+s,3,2,pal[0]);rect(c,1,-2-s,3,2,pal[0]);
 stamp(c,-6,-20-b,'...000000.../..01111110../.0111111110./.0111111110./.0122222210./.0222222220./022220222020/072220222020/.0222222220./..07722220../...000000.../..03344330../.0343333330./.0b33333b30./.0223553220./..00000000.',pal);
 stamp(c,-6,-20-b,h,pal);
 rect(c,-3,-18-b,3,1,'#fff0ba45');rect(c,-4,-17-b,2,1,'#fff0ba45');rect(c,-2,-12-b,2,1,pal[7]);
 if(i%4==1){rect(c,-6,-17-b,12,1,pal[3]);rect(c,-6,-17-b,2,2,pal[4])}
 if(i%4==3){oval(c,-4,-20-b,3,3,pal[0]);oval(c,-4,-20-b,2,2,pal[1]);rect(c,-5,-19-b,4,1,pal[3])}
 if(i%4==2){rect(c,-6,-17-b,12,2,pal[3]);rect(c,-6,-16-b,12,1,pal[11])}
 tailor(c,p,o,b);c.restore()
}
function logo(){
 let c=$('logo').getContext('2d');
 for(let k=0;k<8;k++)oval(c,15,21+k,14-k*1.7,3,k<2?'#623e35':'#975232');
 oval(c,15,20,15,5,'#f4b954');oval(c,15,19,15,5,'#64b33e');oval(c,14,18,12,4,'#a6e455');
 stamp(c,9,3,'.......8......../......888......./.....88888....../....7888888...../...677888876..../..66777777665.../.6777767666555../677766676655555./..66665554444.../...44445544.....',['','','','','#538b62','#52747a','#8ea6a7','#d2ede9','#ffffff']);
 for(let [x,y] of [[7,18],[11,21],[24,19]]){rect(c,x-1,y-4,2,6,'#74412b');for(let j=0;j<10;j++){rect(c,x-floor(j/3),y-12+j,1+floor(j/3)*2,1,j<5?'#96eb58':'#2c974a')}}
 rect(c,16,20,5,5,'#56e5f1');rect(c,16,24,4,5,'#91faff');rect(c,17,29,1,2,'#fff')
}
let atlasImage;let atlas=canvas(1,1);let world=$('world'),ctx=world.getContext('2d'),mini=$('mini').getContext('2d');
let seed=1,art=rng(1),geo=null,v=null,vw,vh,dpr,cx=0,cy=0,scale=2,ox=0,oy=0,selected=null,tracking=false,hover=null,fx=true,labels=true,layer=0,anim=0,weather='晴',tick=16,hits=[],objects=[],snapshot,nowRender=0;
const fast=()=>!!(run&&(skipTo||speed>=500)),season=()=>localSeason,isNight=()=>(!fast()&&night(tick)),light=t=>clamp((sin((hh(t)-6)*pi/12)+.23)*2.2),
screen=p=>({x:ox+p.x*scale*8,y:oy+p.y*scale*8}),worldPoint=(x,y)=>({x:(((x-ox)/scale/8)%W+W)%W,y:(y-oy)/scale/8}),
C=192,parcels=new Map(),sprites=[],rocks=[],peaks=[],fruit=[],previous=new Map(),glow=document.createElement('canvas');
let frame=canvas(10,10),bounds=[],override=0,phase=0,showTown=-1;
const coastColors=words('#135a92 #156ca1 #1679aa #1d8cb5 #209cbf #28afca #2cbccd #40d2d1 #7de4d4 #ecffdf');
const estates=new Map(),lanes=new Map(),trunks=new Set(),actorCache=new Map();
let chartMode=false,depth;
function coastDepth(){
 // 海岸距离在不同缩放下保持连续
 depth=new Float32Array(N);
 for(let i=0;i<N;i++)depth[i]=geo.z[i]>=2?0:30;
 for(let i=W+1;i<N;i++)depth[i]=min(depth[i],depth[i-1]+1,depth[i-W]+1,depth[i-W-1]+1.41);
 for(let i=N-W-2;i>=0;i--)depth[i]=min(depth[i],depth[i+1]+1,depth[i+W]+1,depth[i+W+1]+1.41);
 for(let i=0;i<N;i++)if(geo.z[i]<2){
  let h=geo.e[i],limit=-depth[i]*(.97+noise(i%W,floor(i/W),6,seed)*.6);
  geo.e[i]=max(h,limit)
 }
}
let districts=new Map(),blocks=new Map(),townRoads=new Map(),segments=new Map(),peopleBins=new Map(),lastSector=-1,onScreenRoads=[],mapIcons=null;
const bucket=(x,y)=>(x>>5)+(y>>5)*100;
function addIndex(table,x,y,q){let k=bucket(x,y);if(!table.has(k))table.set(k,[]);table.get(k).push(q)}
function spatial(table,pad=14){
 let [X,Y,B,L]=bounds,near=[];
 for(let j=max(0,(Y/8-pad)>>5);j<=min(H>>5,((Y+L)/8+pad)>>5);j++)
 for(let i=max(0,(X/8-pad)>>5);i<=min(W>>5,((X+B)/8+pad)>>5);i++){
 let list=table.get(i+j*100);if(list)near.push(...list)
 }
 return near
}
function mergeView(a,first){
 let old=first?null:v;
 if(!a.towns)for(let k of ['towns','routes','sites','wonders'])a[k]=old[k];
 else if(old)for(let i=0;i<a.routes.length;i++)a.routes[i].road??=old.routes[i].road;
 a.contacts??=old?.contacts||[];a.buildings=old?.buildings||[];
 if(first){districts.clear();blocks.clear();townRoads.clear();segments.clear();trunks.clear();lanes.clear();weatherSheet=null}
 let parts=a.diff||[];delete a.diff;
 for(let b of parts){
  let o=a.buildings[b.id];if(o)Object.assign(o,b);else {a.buildings[b.id]=b;addIndex(blocks,b.x,b.y,b)}
 }
 if(a.cover){
  for(let z in a.cover){
   let i=+z,q=pos(i);
   if(a.cover[z]==2&&!lanes.has(i)){
    let t=nearest(q,a.towns);if(!t)continue;
    lanes.set(i,t.id);addIndex(townRoads,q.x,q.y,[i,t.id])
   }
   if(a.cover[z]==3)trunks.add(i)
  }
 }
 for(let k of ['stocks','cover'])a[k]=old?Object.assign(old[k],a[k]):a[k];
 if(!old||old.routes.length!=a.routes.length){
  segments.clear();for(let r=0;r<a.routes.length;r++)for(let j=0;j<a.routes[r].road.length;j++){
   let q=pos(a.routes[r].road[j]);addIndex(segments,q.x,q.y,[r,j])
  }
 }
 peopleBins.clear();for(let p of a.people)addIndex(peopleBins,p.x,p.y,p);
 if(first||parts.length||a.steps>10)mapIcons=null;
 workerCost=workerCost*.75+a.elapsed*.25;if(!first){daysDone+=a.steps;msgCost=msgCost*.8+(performance.now()-lastReq)*.2}
 return a
}
function mapForest(i){
 let stock=v.stocks[i];
 if(v.cover[i])return false;
 return !stock||stock.n+max(0,floor((tick-stock.t)/(4*D)))>=2
}
const sprouts=new Set();function redrawForest(delta){
 if(!geo||!v)return;
 if(!delta)sprouts.clear();
 for(let k of delta?new Set([...sprouts,...delta]):new Set([...Object.keys(v.stocks),...Object.keys(v.cover)])){
  let i=+k;
  if(natural(geo,i,seed)!='木材')continue;
  let col=mapForest(i)?'#368653':v.stocks[i]?.ash&&tick-v.stocks[i].ash<9*D?'#635345':'#97ad68';
  if(v.cover[i]||mapForest(i))sprouts.delete(i);else sprouts.add(i);
  rect(atlas,i%W,floor(i/W),1,1,col)
 }
}

let pool=[],workQ=[],queued=new Set(),urlPool='',blockedPool=false,perfMode=Number(localRead('isle50:perf'))||0;
const mobileCPU=()=>navigator.maxTouchPoints>0&&min(innerHeight,innerWidth)<=900,deviceCores=navigator.hardwareConcurrency||2;
let lastAdjust=0,loss=0,stable=0,slow=0,idles=0,parallel=0,drawCost=0,workerCost=0,msgCost=0,lastReq=0,framesDone=0,daysDone=0,frameRate=0,throughput=0,tilesDone=0,viewDirty=0,paintCycle=0,autoQuality=0,layoutSeason=-1,pendingBudget=1,nextCalendar=0;
const deviceLimit=()=>mobileCPU()?1:min(3,max(1,deviceCores-2),navigator.deviceMemory<=4?3:8);
const limit=()=>blockedPool||!window.OffscreenCanvas?0:perfMode==1?min(1,deviceLimit()):deviceLimit();
const modeNames=['自动','节能','流畅','高画质'];
function quality(){return perfMode==1?2:perfMode==2?max(1,autoQuality):perfMode==3?0:autoQuality}
function goalFPS(){return perfMode==1?24:mobileCPU()?(quality()==2?24:quality()?30:deviceCores>5?45:30):quality()==2?30:60}
function stopPool(){
 for(let w of pool)w.terminate();pool=[];workQ=[];queued.clear();urlPool='';nextCalendar=0
}
function grow(){
 if(!geo||pool.length>=limit())return;
 try{
 if(!urlPool)urlPool='./terrain-worker.js'
 let w=new Worker(urlPool);
 w.onerror=()=>{blockedPool=true;stopPool();lastView=''};
 w.onmessage=e=>{
  let a=e.data;if(!pool.includes(w)){a.img?.close?.();return}
  queued.delete(w.key);w.key=null;
  if(a.img){
   for(let z of a.arr)if(z.img)z.img=z.img[0]=='T'?sprites[a.k][+z.img.slice(1)]:z.img[0]=='B'?fruit[+z.img[1]]:z.img[0]=='R'?rocks[+z.img[1]]:peaks[+z.img[1]];
   if(!sleeping&&!parcels.has(a.key)&&paintCycle-a.cycle<100){keepTile(a.key,a);tilesDone++;lastView=''}
   else a.img.close?.()
  }else if(a.paths)msg('paths',a);else if(a.memo)msg('climate',a);else if(a.grid){weatherSheet=a;lastView=''}
  dispatchJobs()
 };
 w.solver=pool.length===0;
 let {z,grove,e,rain,zone,ford}=geo;
 w.postMessage({init:true,seed,legacy:v?.legacy??W===512,map:{z,e,rain,grove,ford,zone:w.solver?zone:null}});
 pool.push(w);dispatchJobs()
 }catch{blockedPool=true;stopPool()}
}
function initPool(){
 stopPool();if(!limit())return;
 let n=min(limit(),mobileCPU()?1:deviceCores>=12?4:2);while(pool.length<n&&!blockedPool)grow()
}
function addJob(d,front=false){
 if(!pool.length||queued.has(d.key))return;
 if(workQ.length>125){let old=workQ.shift();queued.delete(old.key)}
 queued.add(d.key);front?workQ.unshift(d):workQ.push(d);dispatchJobs()
}
function dispatchJobs(){
 if(sleeping)return;
 for(let w of pool){
  if(w.key!=null)continue;
  let j=workQ.findIndex(d=>!d.ways||w.solver);if(j<0)continue;
  let task=workQ.splice(j,1)[0];w.key=task.key;w.postMessage(task)
 }
}
function setPower(i){
 perfMode=i;localWrite('isle50:perf',i);autoQuality=0;stable=slow=idles=0;
 if(v){initPool();fit()}if(modal=='settings')settings()
}
function adjust(now){
 if(now-lastAdjust<2000||!v)return;
 let dt=now-lastAdjust;lastAdjust=now;frameRate=round(framesDone*1000/dt);throughput=daysDone*1000/dt/D;framesDone=daysDone=0;
 let lag=drawCost>1000/goalFPS()*.84||loss>2,pressure=workQ.length>pool.length*2||msgCost>55&&workerCost<35;
 if(!fast()&&pressure&&pool.length<limit()){grow();idles=0}
 else if(!workQ.length&&++idles>5&&pool.length>1&&!pool.at(-1).key){pool.pop().terminate();idles=0}
 if(lag){slow++;stable=0}else{stable++;slow=0}
 if(perfMode!=3&&(slow>=2&&autoQuality<2||stable>=4&&autoQuality>0)){
  autoQuality+=lag?1:-1;slow=stable=0;fit()
 }
 let s=modeNames[perfMode]+'　'+frameRate+' FPS　'+throughput.toFixed(2)+' 日/秒\n模拟 '+workerCost.toFixed(1)+' ms　往返 '+msgCost.toFixed(1)+' ms　绘制 '+drawCost.toFixed(1)+' ms\n计算线程 '+pool.length+' / '+limit()+'　排队 '+workQ.length+'　图块 '+parcels.size+'　衣装 '+actorCache.size;
 if(!$('perf').hidden)$('perf').textContent=s;
 if($('perfRead'))$('perfRead').textContent=s;
 loss=0
}
function keepTile(key,obj){
 let cap=max((Math.ceil((bounds[2]+64)/C)+1)*(Math.ceil((bounds[3]+80)/C)+1)+4,mobileCPU()?(quality()==2?46:74):quality()==2?92:165);
 while(parcels.size>=cap){let id=parcels.keys().next().value;parcels.get(id).img.close?.();parcels.delete(id)}
 parcels.set(key,obj);return obj
}
function tile(tx,ty,k){
 if(k==3){let z=climateAt(geo,tx*24+12+(ty*24+12)*W,seed,days(tick));if(z.temp>4)k=z.temp>18?1:2}
 let key=tx+ty*128+k*16384,o=parcels.get(key);
 if(o){parcels.delete(key);parcels.set(key,o);return o}
 if(pool.length){
  addJob({key,tx,ty,k,cycle:paintCycle},abs(tx*24+12-cx)<14&&abs(ty*24+12-cy)<14);
  for(let a=1;a<=3;a++){let other=parcels.get(tx+ty*128+(k+4-a)%4*16384);if(other){viewDirty++;return other}}
 }
 else if(pendingBudget-->0)return keepTile(key,makeTile(tx,ty,k,key));
 viewDirty++;return null
}
function forecast(a){
 if(!pool.length||!a.towns?.length||fast())return;
 if(days(a.t)>=nextCalendar){
  nextCalendar=days(a.t)+20;
  addJob({key:'climate',from:days(a.t),cells:a.towns.map(cell)})
 }
 
}
let weatherSheet=null;
function climateLayer(){
 let step=chartMode?18:48,key=[ox,oy,scale,days(tick),vw,vh,seed].join(',');
 if(pool.length&&weatherSheet?.key!=key)addJob({key,weather:true,warm:v.heat,step,ox,oy,scale,day:days(tick),vw,vh},true);
 const dots=weatherSheet?.key===key?weatherSheet.dots:(!pool.length?weatherDots({step,ox,oy,scale,day:days(tick),vw,vh}):null);
 if(dots)for(let i=0;i<dots.length;i+=3)rect(ctx,dots[i],dots[i+1],step,step,['#bce5ff99','#ffb44488','#32c6ac77','#9ce77566'][dots[i+2]])
}
function weatherDots(q){
 let a=[];for(let y=0;y<q.vh;y+=q.step)for(let x=0;x<q.vw;x+=q.step){
 let u=round((x-q.ox)/q.scale/8),w=round((y-q.oy)/q.scale/8),i=u+w*W;
 if(u<0||u>=W||w<0||w>=H||geo.z[i]<3)continue;
 let z=climateAt(geo,i,seed,q.day);a.push(x,y,z.temp<=0?0:z.wet<.27?1:z.wet>.6?2:3)
 }return a
}


const dyes=words('#c0543c #287398 #437759 #a76b29 #6e558a #b34853 #236a72 #46598d #94703a'),threads=words('#ffe8b5 #fff8de #71e1d3 #ffcf5a #b6b9ec #a6e48d');
function outfit(p){
 let t=v?.towns[p.town],d=p.dress,j=p.item||d?.item||'草衣',r=p.role,style=p.style,born=p.age??days((p.dead||tick)-p.born),child=born<28;
 let kind=p.k||p.job?.k,rite=kind=='faith',boat=t?.biome==14||t?.type=='河港',cold=t?.temp<=8,rain=t?.sky=='阵雨',sun=t?.temp>29,modern=t&&(t.grid||t.lv[9]>=8);
 let trim=p.trim??d?.trim??(p.id%9),worn=p.worn??(d?.bag[j]<19),wealth=(p.rich??p.money>8)||p.dyed||d?.dyed;
 let clan=t?.custom??(p.id%6),tone=t?.color||coats[style],faith=p.faith??p.religion;
 let base=rite?dyes[((faith||0)+9)%9]:j=='草衣'?['#b4874a','#9f6a3d','#a38948','#896440'][trim%4]:j=='皮袄'?'#774738':j=='保暖衣'?'#404968':j=='雨披'?'#689657':j=='防护服'?'#b06637':modern?['#486383','#57764f','#84536c','#317b87'][clan%4]:dyes[(trim+clan)%9];
 let coat=modern&&r==6?'#f4f4dc':base,edge=wealth?'#ffcd55':threads[clan],hood=cold&&['保暖衣','皮袄'].includes(j),cape=rain&&j=='雨披',nightHome=!kind&&isNight();
 let key=[p.profession,style,r,j,trim,clan,tone,child,modern,rite,faith%9,hood,cape,sun,worn,!!wealth,boat,nightHome,kind=='explore',p.id%4].join('.');
 return {coat,edge,clan,tone,r,child,hood,cape,modern,rite,worn,wealth,sun,boat,nightHome,j,key}
}
function tailor(c,p,o,b){
 let {coat,edge,clan,tone,r,child,hood,cape,modern,rite,worn,wealth,sun,boat,nightHome,j}=o;
 let ink='#322637',paper='#fff2c7',bronze='#d49245',dark='#563b38';
 const R=(x,y,w,h,k)=>rect(c,x,y-b,w,h,k);
 R(-3,-10,7,6,coat);R(-3,-5,7,1,tone);R(-3,-9,1,4,'#ffffff36');R(2,-9,2,5,'#261b333f');
 if(clan%3==0){R(-2,-10,1,2,edge);R(-1,-8,1,4,edge)}
 else if(clan%3==1){R(-3,-10,7,1,edge);R(0,-9,1,5,ink)}
 else{for(let i=0;i<5;i++)R(-3+i,-10+i,2,1,edge)}
 R(-4,-4,8,1,dark);if(wealth)R(0,-5,2,2,'#ffd35a');
 if(worn){R(-3,-7,2,2,'#795146');R(-2,-6,1,1,paper)}
 if(cape||hood){R(-6,-10,12,3,hood?paper:'#6a8652');R(-6,-7,2,5,coat);R(4,-7,2,5,coat)}
 if(nightHome&&!hood&&!cape){R(-4,-10,8,2,tone);return}
 if(rite){
  R(-7,-23,14,4,ink);R(-6,-23,12,3,coat);R(-5,-21,10,1,edge);R(-2,-25,4,4,edge);R(-1,-24,2,2,coat);
  R(-5,-10,2,8,edge);R(3,-10,2,8,edge);R(-1,-8,2,2,paper);return
 }
 if(!child){
  if(r==1||r==9){R(-3,-8,7,5,r==1?'#854337':'#594440');R(-2,-7,5,1,bronze);R(0,-6,1,1,edge)}
  if(r==2||r==3||r==9){R(-5,-9,2,6,modern?'#ffc43d':bronze);R(3,-9,2,6,modern?'#ffc43d':bronze)}
  if(r==4||r==8||p.k=='explore'){R(-8,-11,4,9,ink);R(-7,-10,3,7,bronze);R(-8,-8,4,1,paper);R(-4,-9,2,5,dark)}
  if(r==5){R(-4,-10,8,2,'#49b2ce');R(1,-9,2,5,paper)}
  if(r==6){R(-4,-10,8,6,paper);R(-2,-8,5,1,'#d4433b');R(0,-10,1,5,'#d4433b')}
  if(r==7||r==10){R(3,-9,4,6,dark);R(4,-9,3,5,r==10?'#f4c55b':paper);R(4,-7,3,1,bronze)}
  if(r==11){R(-5,-10,10,2,'#8b3651');R(-1,-9,2,2,'#f6c350')}
 }
 if(hood||cape){
  R(-8,-20,3,9,coat);R(5,-20,3,9,coat);R(-6,-23,12,4,coat);R(-6,-20,12,2,hood?paper:edge);R(-5,-23,8,1,'#ffffff70')
 }else if(child){R(-5,-20,10,2,tone);R(3,-22,3,3,edge)}
 else if(r==0||r==5||sun&&!modern){
  R(-10,-20,20,2,ink);R(-9,-21,18,2,'#df9e48');R(-6,-23,12,3,'#edb85a');R(-3,-25,6,3,'#ffe58c');R(-6,-21,12,1,r==5?'#3c8997':tone)
 }else if([1,2,3,9].includes(r)){
  let k=modern?'#ffbb39':r==2?'#776456':tone;R(-7,-22,14,4,ink);R(-5,-24,10,5,k);R(-6,-21,13,3,k);R(-4,-23,5,1,'#fff2ab');R(-7,-19,15,1,dark);
  if(r==2){R(-2,-23,5,5,dark);R(-1,-22,3,3,'#fff79c')}
 }else if(r==6){R(-5,-23,10,4,paper);R(-1,-24,1,5,'#e44b42');R(-3,-22,5,1,'#e44b42')}
 else if(r==7||r==11){R(-7,-23,14,3,ink);R(-5,-21,10,3,modern?'#325173':'#532f48');R(-1,-20,2,2,edge);R(6,-22,1,5,edge)}
 else if(modern||boat){R(-6,-22,12,4,coat);R(-6,-20,15,2,edge);R(-1,-22,3,2,tone)}
 else{R(-6,-19,12,2,tone);R(-7,-20,3,3,edge)}
}
function actor(c,p,t){
 let o=outfit(p),a=p.walk?floor(t*6)%2:sin(t*2+p.style)>.84?1:0;
 let key=o.key+'/'+p.face+'/'+Number(p.walk)+'/'+a;
 if(!actorCache.has(key)){
  if(actorCache.size>=(mobileCPU()?320:750))actorCache.delete(actorCache.keys().next().value);
  let r=canvas(26,32);person(r,p,13,28,p.walk,t,o);actorCache.set(key,r.canvas)
 }
 c.drawImage(actorCache.get(key),-13,-28)
}


let pavement,roadKey,glowReady=false;
function roadsBelow(c,visible,x,y,w,h){
 if(onScreenRoads.length<75)return avenueTiles(c,visible);
 let key=[seed,x,y,w,h,lanes.size,v.towns.map(t=>t.grid>0?2:t.lv[1]>=5?1:0).join('')].join();
 if(!pavement||roadKey!=key||rebuilding){
  roadKey=key;pavement=canvas(w+4,h+4);pavement.translate(1-x,1-y);avenueTiles(pavement,visible)
 }
 c.drawImage(pavement.canvas,x-1,y-1)
}
function avenueTiles(c,inView){
 for(let [i,id] of onScreenRoads){
  let x=i%W*8,y=floor(i/W)*8;
  if(!inView(x,y))continue;
  let town=v.towns[id],asphalt=town.grid>0,stone=town.lv[1]>=5;
  let col=geo.z[i]<3?'#9f6234':asphalt?'#6a7479':stone?'#b2a68f':'#c59958';
  rect(c,x-4,y-4,9,9,stone?'#d1c6a7':'#e4c782');
  rect(c,x-3,y-3,7,7,col);
  for(let d of dirs)if(lanes.has(i+d))rect(c,x-3+(d==1?4:d==-1?-4:0),y-3+(d==W?4:d==-W?-4:0),7,7,col);
  if(geo.z[i]<3){for(let j=-3;j<4;j+=2)rect(c,x+j,y-3,1,7,'#d7ab64')}
  else if(asphalt&&i%3==0)rect(c,x,y,2,1,'#efdc93')
 }
}
function services(c,inView){
 for(let [i,id] of onScreenRoads){
  let x=i%W*8,y=floor(i/W)*8;if(!inView(x,y))continue;
  let town=v.towns[id],lamp=town.lit>randCell(i,seed)&&town.grid;
  if(i%11==0&&town.grid){
   rect(c,x-4,y-8,1,9,'#394052');rect(c,x-4,y-9,4,1,'#394052');
   rect(c,x-2,y-8,2,2,lamp&&isNight()?'#fff595':'#9ca1a6');
  }
  if(layer==3)for(let d of [1,W])if(lanes.get(i+d)==id){
   if(town.grid)rect(c,x-1,y-1,d==1?9:1,d==W?9:1,'#fadc64');
   if(town.pipes)rect(c,x+1,y+1,d==1?9:1,d==W?9:1,'#65fff9')
  }
 }
}
function battleFront(c,r,t,inView){
 if(!r.road?.length)return
 if(r.phase!=='交战'){
  const f=clamp((tick/D-r.started)/18)*.47
  for(const side of [0,1])for(let j=0;j<12;j++){
   const q=pos(r.road[floor((side?1-f:f)*(r.road.length-1))])
   const x=q.x*8+(j%3-1)*10,y=q.y*8+floor(j/3)*10+sin(t*6+j)
   if(!inView(x,y))continue
   const color=v.towns[side?r.b:r.a].flag
   uniform(c,x,y,color,side?1:-1,t+j)
   kitSprite(c,x,y,side?1:-1,r.tiers?.[side]||0,sin(t*5+j))
  }
  return
 }
 const mid=floor(r.road.length/2),p=pos(r.road[mid])
 if(!inView(p.x*8,p.y*8,120))return
 const q=pos(r.road[min(mid+6,r.road.length-1)])
 c.save();c.translate(p.x*8,p.y*8)
 // Keep figures upright even on northbound roads.
 if(q.x<p.x)c.scale(-1,1)
 const moving=run&&!fast()&&fx&&!sleepMode
 const time=moving?t:0
 for(let side of [-1,1]){
  const town=v.towns[side<0?r.a:r.b],tier=r.tiers?.[side<0?0:1]||0,color=town.flag||town.color
  const ranks=min(4,1+floor(Math.log10(1+(town.army||0))))
  for(let i=0;i<ranks*7;i++){
   const row=floor(i/7),y=(i%7-3)*12+row*2,x=side*(12+row*14+sin(time*4+i)*3)
   uniform(c,x,y,color,side,time+i)


   kitSprite(c,x,y,side,tier,sin(time*5+i))
   if(i===3){rect(c,x,y-27,1,22,'#53392d');for(let j=0;j<16;j++)rect(c,x+j*side,y-26+sin(j*.4+time*4)*2,2,8,color)}
  }
  if(!moving)continue
  for(let j=0;j<9;j++){
   const f=(time*.84+j*.37)%1,x=side*(32-61*f),y=(j-4)*7
   if(tier===1)rect(c,x,y-4-25*sin(pi*f),5,1,'#ffe7a3')
   if(tier>=3)rect(c,x,y-2,tier===4?10:4,2,tier===4?'#8ef8ff':'#ffe7a3')
   oval(c,side*5+sin(j)*6,y-22*f,2+6*f,3+6*f,'#68534a4d')
   if(f>.76)for(let k=0;k<6;k++)rect(c,x+cos(k)*9,y+sin(k)*10,2,2,'#ffbe5c')
  }
 }
 c.restore()
}
// Travelling parties run on the presentation clock even at high simulation speeds.
let voyages=[],dispatchBox=null,frontHits=[],watchedTrip=null
function enqueueTrips(batch,init){
 if(init){voyages=[];watchedTrip=null;frontHits=[]}
 for(const j of batch||[]){
  if(!v.towns[j.a]||!v.towns[j.b])continue
  j.start=anim
  if(j.crew.length){
   const previous=voyages.findLast(q=>q.crew.length)
   if(previous)j.start=max(anim,previous.start+2.6)
  }
  j.duration=j.crew.length?12:j.animal?6:8
  voyages.push(j)
 }
}
function tripPoint(j,f){
 const r=j.road,u=clamp(f)*(r.length-1),i=floor(u),a=pos(r[i]),b=pos(r[i+1]??r[i])
 let dx=b.x-a.x;if(abs(dx)>W/2)dx-=Math.sign(dx)*W
 return {x:(a.x+dx*(u-i)+W)%W,y:a.y+(b.y-a.y)*(u-i),dir:dx<0?-1:1}
}
function procession(c,j,t,x,y,col,dir=1){
 c.save();c.translate(round(x),round(y));c.scale(dir,1)
 const count=min(j.count,j.animal?6:5)
 for(let i=0;i<count;i++){
  const q=t*7+i*2,a=i%2,b=sin(q)*1.5
  c.save();c.translate(-i*11,round(a*6+b))
  if(j.animal===3){
   oval(c,0,b,5,2,'#90e2e6');rect(c,-6,b-2,2,5,'#f2b567');rect(c,2,b-1,1,1,'#254456')
   rect(c,-9,b+2,6,1,'#ffffff98')
  }else if(j.animal){
   let hide=j.animal===2?'#76778a':'#c78954'
   oval(c,0,2,6,1,'#19373766')
   for(let k of [-3,3])rect(c,k+b*(k<0?-1:1),-3,2,5,hide)
   rect(c,-5,-7,10,5,hide);rect(c,3,-10,5,5,hide);rect(c,6,-9,1,1,'#20282e')
   rect(c,-7,-8,3,2,'#ffecba')
   if(j.animal===1){rect(c,3,-14,1,5,'#593c28');rect(c,1,-13,5,1,'#593c28')}
   else rect(c,3,-12,2,3,hide)
  }else{
   rect(c,-3,-9,6,7,i%2?'#ffcf82':col);rect(c,-3,-14,6,5,'#ffd9ac');rect(c,-4,-15,7,2,'#533836')
   rect(c,-5,-10,3,6,'#b98250');rect(c,1,-12,1,1,'#282332')
   for(let k of [-1,1])rect(c,k*(2+b),-3,2,4,'#453635')
   if(!i){rect(c,4,-23,1,19,'#71523b');rect(c,5,-23,8,5,col);rect(c,6,-22,2,2,'#fff7cd')}
   if(j.sea){rect(c,-8,0,16,3,'#75432b');rect(c,-6,3,12,2,'#cd9559');rect(c,-11,5,15,1,'#bcf2fb')}
  }
  c.restore()
 }
 c.restore()
}
function drawVoyages(){
 voyages=voyages.filter(j=>anim-j.start<j.duration)
 const silent=sleepMode||document.body.classList.contains('zen')
 if(!dispatchBox){
  dispatchBox=document.createElement('button')
  dispatchBox.id='trip65';dispatchBox.hidden=true
  dispatchBox.innerHTML='<strong></strong><canvas width="200" height="36"></canvas><span></span>'
  document.body.append(dispatchBox)
  dispatchBox.onclick=()=>{if(!dispatchBox.trip)return;closeProfile();setLayer(0);tracking=false;watchedTrip=dispatchBox.trip;scale=max(2,scale);followParty()}
 }
 const activeTrips=voyages.filter(q=>q.start<=anim)
 const j=activeTrips.find(q=>q.crew.length&&(q.shown==null||anim-q.shown<2.5))||activeTrips.find(q=>q.shown==null||anim-q.shown<2)||activeTrips.at(-1)
 dispatchBox.hidden=silent||!j||!!modal
 if(dispatchBox.hidden)return
 if(j.shown==null)j.shown=anim
 const a=v.towns[j.a],b=v.towns[j.b],c=dispatchBox.children[1].getContext('2d'),f=clamp((anim-j.start)/j.duration)
 if(dispatchBox.trip!==j){
  dispatchBox.trip=j
  dispatchBox.firstChild.textContent=j.kind+' · '+compact(j.count)+(j.animal?' 只':' 人')
  dispatchBox.lastChild.textContent=a.name+' → '+b.name+'　定位 ›'
 }
 c.clearRect(0,0,200,36)
 rect(c,0,28,200,6,j.sea?'#336880':'#406052')
 rect(c,0,34,200*f,2,'#ffe29c')
 for(let i=0;i<10;i++)rect(c,(220+i*23-anim*10%220)%220,29+i%3,5,1,'#a4c8ab')
 procession(c,j,anim,52+f*135,24,a.flag)
}
function followParty(){
 if(!watchedTrip)return
 if(!voyages.includes(watchedTrip)){watchedTrip=null;return}
 const j=watchedTrip,q=tripPoint(j,(anim-j.start)/j.duration)
 cx=q.x;cy=q.y
}
function traffic(c,t){
 for(const j of voyages){
  if(j.start>anim)continue
  let u=tripPoint(j,(anim-j.start)/j.duration)
  procession(c,j,anim,u.x*8,u.y*8,v.towns[j.a].flag,u.dir)
 }
}
function gestures(c,p,t){
 if(!p.k||p.army||p.age<28||scale<1.1)return
 c.save();c.scale(p.face||1,1)
 let wave=sin(t*5+p.id),swing=p.walk?0:wave,up=round(4*swing)
 const arm='#f9c790',wood='#80512f',metal='#ccdee2'
 if(p.walk){
  rect(c,-8,-11,5,7,wood);rect(c,-8,-10,5,2,'#e1b56e')
  if(fx)rect(c,-7-wave*4,-1,4,1,'#f1dfb4ad')
 }
 if(['木材','石料','build','work'].includes(p.k)){
  rect(c,3,-10+up,5,3,arm)
  c.save();c.translate(7,-9+up);c.rotate(.58+swing*.85)
  rect(c,0,-10,2,13,wood);rect(c,-2,-11,8,3,metal);rect(c,3,-10,3,3,'#859cac');c.restore()
  if(!p.walk){
   rect(c,10,-4,8,4,p.k==='木材'?wood:'#7d8989')
   if(fx&&wave>.4)for(let i=0;i<3;i++)rect(c,11+i*4,-3-wave*(i+3),2,2,'#ffe5ac')
  }
 }else if(p.k==='鲜鱼'){
  for(let i=0;i<14;i++)rect(c,4+i,-9-i*.8+up*.4,2,2,'#c89552')
  if(!p.walk){rect(c,18,-19+up*.4,1,19-up*.4,'#fff8d6');oval(c,18,-1,4+wave*2,1,'#bcefff')}
 }else if(p.k==='浆果'||p.k==='share'){
  rect(c,4,-9+up,5,2,arm);rect(c,6,-10+up,3,3,'#ef6849')
  rect(c,6,-4,7,4,'#e4a250');rect(c,5,-5,9,2,'#ffe3a6')
 }else if(p.k==='study'||p.k==='learn'){
  rect(c,4,-12,9,6,'#fff1c7');rect(c,8+wave,-12,1,6,wood)
 }else if(p.k==='chat'||p.k==='rally'){
  rect(c,4,-12+up,3,6,arm)
  if(!p.walk)for(let i=0;i<3;i++)rect(c,6+i*3,-19+sin(t*4+i),2,2,'#fff7bf')
 }else if(p.k==='explore')rect(c,6,-16,1,17,wood)
 c.restore()
}
function kitSprite(c,x,y,side,tier,beat){
 c.save();c.translate(x,y);c.scale(-side,1)
 const shaft='#a7784c',edge=tier===4?'#90f7fb':'#f9edc5'
 if(tier===1){
  for(let i=-5;i<=5;i++)rect(c,6-i*i*.12,i-2,2,2,shaft)
  rect(c,3,-7,1,11,edge);rect(c,2,-2,8,1,edge)
 }else if(tier>=3){
  rect(c,1,-4,11,3,'#26313c');rect(c,4,-4,8,1,edge)
  if(beat>.86)rect(c,12,-5,3,4,tier===4?edge:'#ffbd55')
 }else{
  c.translate(3+2*beat,-2);c.rotate(-.38+.32*beat)
  rect(c,-3,0,13,1,shaft);rect(c,9,-1,3,3,edge);rect(c,12,0,2,1,edge)
  if(tier===2){oval(c,1,1,3,5,'#985726');oval(c,2,1,2,4,'#ffcf70')}
 }
 c.restore()
}
function markFront(r){
 const id=r.war??r.lastWar
 if(id==null||!r.road?.length||document.body.classList.contains('zen'))return
 const f=clamp((tick/D-r.started)/18)*.49
 const fractions=r.war!=null&&r.phase!=='交战'?[f,1-f]:[.5]
 for(const g of fractions){
  const p=screen(pos(r.road[floor(g*(r.road.length-1))]))
  let y=p.y-min(144,30+scale*35)
  if(p.x<0||p.x>vw||y>vh||y<0)continue
  tag(ctx,p.x,y,r.phase+' ›','#ffedc8','#803833')
  frontHits.push({x:p.x,y,id,phase:r.phase})
 }
}
function battlePanel(b,data){
 const sides=b.sides.map(q=>box(line(q.name,btn(data.towns[q.id].name,'town',q.id))+
   grid([['集结',compact(q.start)],['余部',compact(q.left)],['阵亡',compact(q.loss)]])+
   line('装备',q.kit)+'<div class="strip">'+q.people.map(i=>btn(data.names[i],'person',i)).join('')+'</div>')).join('')
 return title('战报 · '+b.phase)+line('交战 '+b.rounds+' 轮',btn('定位战场','goto',b.at))+sides+
  muted(b.steps.map(([d,k])=>'第 '+d+' 天 '+k).join(' → '))
}
function councilPanel(data,id){
 const groups=data.councils.filter(c=>id==null||c.members.includes(id))
 return groups.length?title('国际组织')+groups.map(c=>{
  const b=c.ballot
  return box(line('<b>'+c.name+'</b>',muted(c.kind+' · '+c.members.length+' 国'))+
   line('轮值主席',data.states[c.chair].name)+
   (b?line(b.issue+' · '+(b.passed?'通过':'未通过'),b.votes+' / '+b.total+' 票')+meter(b.votes*100/b.total)+muted(b.aid||''):'')+
   '<div class="strip">'+c.members.map(i=>btn(data.states[i].name,'country',i)).join('')+'</div>')
 }).join(''):''
}









function resize(){
 if(!innerWidth||!innerHeight)return;vw=innerWidth;vh=innerHeight;dpr=min(devicePixelRatio||1,quality()==2?1:quality()?1.25:vw<761?1.5:2,Math.sqrt(4500000/(vw*vh)));lastView='';world.width=vw*dpr;world.height=vh*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false
}
function island(reset=true){actorCache.clear();frame=canvas(2,2);
 estates.clear();parcels.clear();art=rng(481);previous.clear();
 let trees=Array.from({length:8},(_,j)=>tree(j<4,j%4));
 for(let k=0;k<4;k++){
  sprites[k]=trees.map((a,j)=>{let c=canvas(a.width,a.height);c.drawImage(a,0,0);let d=c.getImageData(0,0,a.width,a.height);
  for(let i=0;i<d.data.length;i+=4){let z=d.data,g=z[i+1];if(g<=z[i])continue;
   if(k==3){z[i]=g>143?210:z[i]*.76;z[i+1]=g>143?238:g*.91;z[i+2]=g>143?248:g+28}
   if(k==2&&j>=4){z[i]=g*1.35;z[i+1]=g*(j%2?.77:.55);z[i+2]=g*.17}
  }
  c.putImageData(d,0,0);return c.canvas})
 }
 for(let i=0;i<5;i++){rocks[i]=rock(2+i);peaks[i]=peak(27+i*7,35+i*9)}
 fruit[0]=bush(false);fruit[1]=bush(true);
 atlas=canvas(W,H);
 if(!reset&&atlasImage&&atlasImage.width===W){atlas.putImageData(atlasImage,0,0);return}
 let map=atlas.createImageData(W,H),z=map.data,pal={};
 for(let i=0;i<N;i++){
  let b=geo.z[i],d=randCell(i,seed),col=b<2?coastColors[clamp(floor(7+geo.e[i]*.68),0,8)]:geo.grove[i]>75?'#368653':biocol(b);
  let code=pal[col]??=parseInt(col.slice(1),16),o=i*4,g=b>2?(d-.55)*22+clamp((geo.e[i]-geo.e[i+1])||0,-1,1)*6:d>.97?24:0;
  z[o]=(code>>16)+g;z[o+1]=(code>>8&255)+g;z[o+2]=(code&255)+g;z[o+3]=255
 }
 atlasImage=map;atlas.putImageData(map,0,0);if(reset)homeView()

}
function homeView(){if(!geo)return;cx=geo.origin.x;cy=geo.origin.y;scale=clamp(min(vw/376,vh/246),2.15,3.6);tracking=false;camera()}
function camera(){
 let side=!$('detail').hidden&&vw>760?170:0,up=!$('detail').hidden&&vw<=760?vh*.19:0;
 if(tracking&&selected){let p=interp(selected);cx=p.x;cy=p.y}
 let z=scale*8;cx=(cx%W+W)%W;cy=clamp(cy,0,H);
 ox=round(vw*.5-side-cx*z);oy=round(vh*.516-up-cy*z);
 if(W*z<=vw) ox=round((vw-W*z)*.5);
 if(H*z>vh)oy=clamp(oy,vh-H*z,0);else oy=round((vh-H*z)*.5);
 bounds=[floor(-ox/scale),floor(-oy/scale),Math.ceil(vw/scale),Math.ceil(vh/scale)]
}
function zoomBy(f,x=vw*.5,y=vh*.5){
 let pt=worldPoint(x,y);scale=clamp(scale*f,min(vw/W,vh/H)/8,6);
 camera();let after=worldPoint(x,y);if(!tracking){cx+=pt.x-after.x;cy+=pt.y-after.y}camera()
}
const grasses=[
 words('#76b451 #82bf53 #90ca58 #9cd462 #acda68 #bae074'),
 words('#6da947 #81b94d #8cc553 #96c955 #a6cf59 #b3d463'),
 words('#afaa43 #bcb14a #cbb453 #dabd57 #e1c560 #e6cf6f'),
 words('#accacc #c1d9df #cde3e8 #daedf1 #e2f3f8 #eeffff')];
function makeTile(tx,ty,k,key){
 let c=canvas(C,C),r=rng(seed^Math.imul(key%16384,195793)),arr=[],sp=[],cx=tx*C,cy=ty*C;
 const m=geo,grass=grasses[k],tint=words('#477e433d #457e3933 #8f682644 #8fb2c356')[k];
 let patch=c.createImageData(C,C),colors={};
 function color(col){return colors[col]??=(255<<24|parseInt(col.slice(5),16)<<16|parseInt(col.slice(3,5),16)<<8|parseInt(col.slice(1,3),16))}
 let data=new Uint32Array(patch.data.buffer);
 const height=i=>m.z[i]==2?-1.5:m.e[i]??-11;
 for(let j=0;j<C;j++)for(let i=0;i<C;i++){
  let X=cx+i,Y=cy+j,x=X>>3,y=Y>>3,b=x+y*W,u=(X%8)/8,w=(Y%8)/8;
  let rand=r(),h=(height(b)*(1-u)+height(b+1)*u)*(1-w)+(height(b+W)*(1-u)+height(b+W+1)*u)*w;
  let it=round(X/8)+round(Y/8)*W,z=m.z[it];
  let stream=m.z[b]==2||m.z[b+1]==2||m.z[b+W]==2||m.z[b+W+1]==2;
  if(stream){
    let river=i=>m.z[i]==2?-1.3:m.z[i]<2?-1.7:1.4;
    let a=(river(b)*(1-u)+river(b+1)*u)*(1-w)+(river(b+W)*(1-u)+river(b+W+1)*u)*w;
    h=a*1.86+noise(X,Y,11,seed+3)*1.1
  }
  let n=noise(X,Y,9,seed)*.48+noise(X,Y,29,seed)*1.28;h+=n*.7+(rand-.5)*.15;
  let col;
  if(h<0){
   col=stream?(h>-.46?'#69e3cc':n>.07?'#28c4ca':'#2bb9c6'):coastColors[h< -15?0:h< -11?1:h< -8?2:h< -5.5?3:h< -3.2?4:h< -2?5:h< -1.1?6:h<-.48?7:h<-.23?8:9];
   if(r()<.009)sp.push([X,Y,r()*5+1,r()*7])
  }else if(!stream&&h<1.94)col=h<.19?'#fff2b8':h<.82?'#ffdc91':h<1.18?'#fad286':h<1.4?'#d69954':h<1.71?'#926438':'#c89249';
  else if(stream&&h<1.04)col=h<.42?'#b3854a':h<.72?'#946b43':'#669848';
  else{
   let v=clamp(floor(3.25+4*n+noise(X+159,Y,4,seed)*.85+rand*.34-(m.grove[it]||0)/130),0,5);
   col=grass[v];
   if(k!=3){
    if(z==10)col=['#e6b76b','#f3ca84','#ffdb96'][v%3];
    if(z==8)col=['#7dbc76','#89c580','#8acc81'][v%3];
    if(z==12)col='#d4e4e2';
    if(z>=13)col=terrainInk[z][v];
    if(z==9)col=['#c4c467','#d6cf75','#d5d871'][v%3]
   }
  }
  data[i+j*C]=color(col)
 }
 c.putImageData(patch,0,0);
 for(let n=0;n<3300;n++){
  let x=floor(r()*C),y=floor(r()*C),i=round((x+cx)/8)+round((y+cy)/8)*W,b=m.z[i];
  if(b<3){rect(c,x,y,r()*4+1,1,r()<.6?'#cfffff31':'#064d8725');continue}
  let shade=r()<.5?tint:'#f9ffd14c';rect(c,x,y,1+r()*3,1,shade);
  if(r()<.22)rect(c,x+1,y-1,1,2,shade);
  if(b>3&&b<10&&r()<.029&&k!=3){
   let f=pick(['#fffad7','#fcaa4c','#ffe455','#fffbef','#fff0b6'],r);for(let n=0;n<4;n++){let a=x+r()*7,b=y+r()*5;rect(c,a,b,1,2,'#488d35');rect(c,a,b,1+r(),1,f)}
  }
 }
 for(let y=ty*24;y<min(H,(ty+1)*24);y++)for(let x=tx*24;x<min(W,(tx+1)*24);x++){
  let i=x+y*W,q=m.z[i],type=natural(m,i,seed),f=randCell(i,seed^1131),a=x*8+round(f*4-2),b=y*8+round(randCell(i,seed^555)*5-2),img;
  if(q==7||type!='木材'&&(q==17&&f<.115||q==6&&f<.07)){if(x%3==0&&y%2==0)img=peaks[floor(f*4)]}
  else if(type=='木材')img=sprites[k][(q==11||q==6||q==12||noise(x,y,13,seed)<-.01?0:4)+floor(f*4)];
  else if(type=='浆果')img=fruit[1];
  else if(type=='石料'&&f<.55)img=rocks[floor(f*8)];
  else if(q==1&&f<.036||q==3&&f<.08)img=rocks[2+floor(r()*3)];
  else if(q>3&&q<7&&f<.046)img=fruit[0];
  if(type=='浆果'&&f>.64)img=fruit[0];
  if(img||type)arr.push({i,x:a,y:b,img,type});
  if(m.ford[i]&&f<.22){let X=x*8-cx+f*15-3,Y=y*8-cy;oval(c,X,Y+1,2,1,'#228f95');rect(c,X,Y,3,1,'#b4e0bd')}

 }
 return {img:c.canvas,arr,sp}
}

const roofPaint=words('#d77439 #bf6334 #4b8a92 #a45234 #d19b47 #51768c #c56048 #87989f #916685 #895747 #307e87 #648199');
function house(c,b,time){
 const u=v.towns[b.town],f=plans[b.type].form,light=isNight()&&(!u.grid?b.type<8:u.lit>randCell(b.id,seed));
 if(b.left>0||!fast()&&b.on&&['风','轮','厂','窑','浴','电'].includes(f))return drawHouse(c,b,time);
 let k=[b.town,b.type,b.state,b.dur<55,light,b.on,localSeason,u.rule,u.color].join();
 let sprite=estates.get(k);
 if(!sprite){
  if(estates.size>=690)estates.delete(estates.keys().next().value);
  let a=canvas(50,96);a.translate(25-b.x*8,84-b.y*8);drawHouse(a,b,1);
  sprite=a.canvas;estates.set(k,sprite)
 }
 c.drawImage(sprite,b.x*8-25,b.y*8-84)
}
function drawHouse(c,b,time){
 let def=plans[b.type],x=b.x*8,y=b.y*8,form=def.form,id=b.type,s=def.l,t=v.towns[b.town],on=b.on,lit=(!fast()&&night(tick))&&(!t.grid?b.type<8:t.lit>randCell(b.id,seed));
 c.save();c.translate(x,y);oval(c,3,0,15,4,'#1b423f55');
 let R=(x,y,w,h,k)=>rect(c,x,y,w,h,k),base='#493939',white='#ffebbe',dark='#314553',wood='#8d5035',light='#ffd56c',brick='#c67751',glass=lit?'#ffdf83':'#5891a4',top=s<9&&id%2?localRoof(t):roofPaint[def.d];
 if(b.state=='废墟'){for(let i=-9;i<=9;i+=4)R(i,-(abs(i)%4),4,4,'#8c8070');c.restore();return}
 if(b.left>0){
  R(-12,-4,25,6,'#85634d');for(let j of [-11,-1,10])R(j,-15,2,15,wood);
  let h=3+floor(9*(1-b.left/b.total));R(-12,-h,24,h,'#bf8862');R(-12,-15,24,2,'#f3c480');R(-16,-1,32,2,dark);R(-16,-1,round(32*(1-b.left/b.total)),2,'#72f8d1');c.restore();return
 }
 function box(x,y,w,h,f,roof){
  R(x-1,y-1,w+2,h+2,dark);R(x,y,w,h,f);R(x+w-4,y,4,h,'#21213931');R(x-2,y-2,w+4,3,roof);R(x-1,y-2,w+2,1,'#fff6c990')
 }
 function pane(x,y){R(x,y,3,4,dark);R(x,y,3,3,glass);R(x,y,1,2,'#fffecf77')}
 function gable(w,h,col){
 if(t.dial===2||t.dial===4){
 oval(c,0,-h,w,round(h*.74),base);oval(c,-1,-h,w-1,round(h*.66),t.dial==2?'#4f9990':'#dfab52');R(-w,-h-2,w*2,3,base);R(-1,-2*h,2,5,light);return}
 if(t.dial===0){R(-w-2,-h-1,2*w+4,2,dark);R(-w-3,-h-3,3,3,dark);R(w,-h-3,3,3,dark);col='#627079'}
 if(t.dial===3){R(-w,-h-4,2*w,5,base);R(-w+1,-h-5,2*w-2,4,'#bc6552');R(-w+3,-h-9,2*w-6,5,'#e09258');return}

  for(let j=0;j<=h;j++){let r=round(j/h*w);R(-r,-h*2+j-1,2*r+1,3,base);R(-r,-h*2+j-1,r*2,2,col);R(-r,-h*2+j-1,r,1,'#fff79e58');if(j%3==0)R(-r,-h*2+j,2*r,1,'#57343835')}
 }
 function rotor(x,y,r){for(let i=0;i<4;i++){let a=time*(on?1:0)+i*pi/2;for(let j=0;j<r;j++)R(x+j*cos(a),y+j*sin(a),j<4?1:3,2,white)}oval(c,x,y,1,1,wood)}
 function smoke(x,y){if(on||id<8&&lit)for(let j=0;j<3;j++){let a=(time*4+5*j)%15;oval(c,x+sin(.46*a)*2,y-a,1+a*.11,1+a*.12,'#fff5de85')}}
 if(['田','渠','光','牧','林'].includes(form)){
  R(-15,-14,30,17,wood);R(-14,-13,28,15,form=='渠'?'#40acbd':'#b08447');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   let a=i*5-12,z=j*4-10;
   if(form=='林'){oval(c,a,z,4,4,'#397449');oval(c,a-1,z-2,3,3,'#75b337');R(a,z-4,2,1,'#f6b552')}
   else if(form=='光'){R(a,z-3,5,4,'#d1f6f7');R(a,z-3,4,3,'#3570a0')}
   else if(form=='牧'){if(i%2==0&&j==1){oval(c,a,z+sin(time+i),3,2,white);R(a+2,z,2,2,dark)}}
   else{let col=form=='渠'?'#82e7ec':season()==3?'#edf3e6':season()==2?'#ffce54':def.id%2?'#76c14b':'#a7d642';R(a,z,4,2,col);R(a+2,z-2,1,3,col)}
  }
  for(let i of [-14,13])R(i,-16,2,18,'#fae5b3')
 }else if(form=='家'&&id<5){
  let h=7+id*2,w=8+id;box(-w,-h,w*2,h,id==0?'#ae7747':id==1?'#e6ac62':id==2?'#c1c6ad':'#ffe3af',wood);
  R(5,-h-8,4,7,wood);smoke(7,-h-8);
  gable(w+3,h,id==0?'#c49449':id==1?'#e68c39':id==2?'#546b78':id==3?'#ba4c32':'#386776');
  R(-3,-7,6,8,wood);pane(4,-h+2);if(id>1)pane(-8,-h+3)
 }else if(form=='楼'||form=='家'||form=='校'||form=='医'){
  let stories=form=='家'?4+(id-5)*3:2+floor(s/4)+(id%2),h=stories*6+4,w=10+id%3;
  box(-w,-h,w*2,h,form=='医'?'#f6f5e3':form=='校'?'#dc9667':id%2?'#b7d1d2':'#8eb2c6',top);
  for(let j=0;j<stories;j++)for(let k=-w+2;k<w-3;k+=5)pane(k,-h+2+j*6);
  R(-4,-4,8,5,dark);R(2,-h-6,5,4,'#4e686d');R(-8,-h-8,1,7,dark);R(-8,-h-9,2,2,'#ff7761');
  if(form=='医'){R(-3,-h-8,7,3,'#e95744');R(-1,-h-10,3,7,'#e95744')}
  if(id==7)R(-w,-h-4,w*2,3,'#74ae48')
 }else if(['塔','风','井','矿','电'].includes(form)){
  let h=form=='塔'?33:form=='风'?26:16;
  box(-10,-8,20,8,'#cda875',top);pane(3,-5);
  for(let j=0;j<h;j++){let d=round(2+j/6);R(-d,-h+j,2*d,1,form=='电'||form=='风'?white:j%7<3?'#866459':'#c69a6e')}
  R(-5,-h-3,10,4,top);
  if(form=='风')rotor(0,-h,13);else if(form=='塔'){R(-1,-h-12,2,10,dark);oval(c,0,-h-12,1,1,light);R(-6,-h-6,12,3,lit?light:white)}
  else if(form=='电'){R(-10,-25,5,20,brick);R(-10,-21,5,3,white);smoke(-8,-25)}
  else {R(-5,-h-4,12,2,dark);R(5,-h,1,h-2,dark);R(4,-4,4,4,wood)}
 }else if(['厂','窑','浴','温','轮','仓'].includes(form)){
  box(-14,-13,28,14,form=='温'?'#9bddcc':s<7?'#d0a061':'#bf9681',top);
  for(let i=0;i<4;i++){let a=i*6-11;pane(a,-10);if(form!='温')for(let j=0;j<5;j++)R(a+j,-15-j,2,j+2,top)}
  R(-5,-5,9,6,dark);
  if(form=='轮'){oval(c,-10,-6,8,8,wood);rotor(-10,-6,7)}
  else if(form!='仓'&&form!='温'){R(5,-28,5,13,brick);R(5,-25,5,2,white);smoke(7,-28)}
 }else if(form=='港'||form=='舟'||form=='空'||form=='站'){
  R(-16,-5,32,8,form=='空'?dark:wood);for(let j=-14;j<16;j+=5)R(j,-4,2,6,white);
  box(-12,-15,16,11,white,top);pane(-7,-11);
  if(form=='港'||form=='舟'){R(8,-18,1,16,dark);for(let j=0;j<10;j++)R(9,-17+j,j*.7,1,white);R(4,-6,14,3,top)}
  else{R(-15,-9,30,3,top);R(8,-17,3,15,dark);R(5,-18,9,4,glass)}
 }else{
  box(-12,-12,24,13,white,top);gable(15,12,top);
  for(let j=-10;j<13;j+=5)R(j,-10,3,11,form=='殿'?'#f8f5dc':wood);R(-2,-8,5,9,dark);
  if(form=='市'||form=='坊')for(let i=-14;i<14;i+=4)R(i,-11,4,5,(i+14)%8?white:'#e55938')
 }
 if(id>=8){
  let paint=['#f4c652','#6bc8ab','#ff9963','#91d1ed','#e2a6bc','#ef7141','#b9d064','#f7eee1'][id%8];
  let beacon=lit?'#ffd867':paint;
  if(form=='厂'||form=='窑'||form=='浴'){
   let h=5+(id%4)*2;R(-12,-18-h,4,h+5,dark);R(-11,-17-h,2,h+4,paint);
   if(id%2){R(-14,-19-h,9,2,top);R(-14,-20-h,9,1,white)}
   if(id%3==0){R(-19,-11,8,12,base);R(-18,-10,6,10,paint);R(-18,-7,6,1,white)}
   if(s>9){R(-13,-17,27,3,'#24465c');for(let j=-12;j<11;j+=5)R(j,-17,4,2,'#77c7d0')}
   R(-13,-6,25,2,beacon)
  }else if(form=='矿'||form=='井'){
   R(-13,-12,2,12,wood);R(-13,-13,11,2,wood);
   if(id%2)R(-15,-14,14,2,paint);
   for(let j=0;j<3;j++)oval(c,-12+j*3,-j%2*2,2,2,j%2?paint:top);
   if(form=='矿'){R(-8,-9,10,8,dark);R(-7,-10,8,2,paint);R(-7,-2,8,2,wood)}
  }else if(form=='坊'||form=='书'||form=='殿'||form=='驿'||form=='会'||form=='市'){
   R(-15,-12,30,2,paint);R(-13,-10,2,11,dark);R(11,-10,2,11,dark);
   if(id%2){R(-1,-32,1,10,dark);R(0,-32,7,4,beacon)}
   if(form=='殿'){for(let j=-11;j<=11;j+=7){R(j,-10,3,10,white);R(j,-10,3,1,paint)}R(-16,-1,32,2,'#d5b997')}
   if(form=='书'){R(-5,-18,10,6,wood);R(-4,-17,4,4,white);R(1,-17,3,4,white)}
   else {R(-4,-17,9,5,dark);R(-3,-16,7,3,paint);R(-2,-15,5,1,white)}
   if(form=='坊'){for(let j=0;j<3;j++){R(4+j*4,-4,4,5,wood);R(4+j*4,-5,4,3,j==1?white:paint)}}
   if(form=='驿'){R(-17,-10,2,10,dark);R(-19,-11,6,4,paint);R(-18,-10,3,1,white)}
  }else if(form=='塔'){
   for(let j=0;j<1+id%3;j++)R(-4,-26+j*5,8,2,paint);
   if(def.d==10){for(let j=-1;j<2;j+=2){R(j*6,-40,1,7,dark);R(j*6,-41,2,2,beacon)}
    if(on&&sin(time*3)>0)R(-1,-46,2,2,'#ffe185')}
  }else if(['校','医','家','楼'].includes(form)){
   let h=(form=='家'?4+(id-5)*3:2+floor(s/4)+(id%2))*6+4;
   if(id%3==1||s>=14){R(-11,-h,2,h,paint);R(9,-h,2,h,top);R(-10,-h-3,20,1,beacon)}
   if(form=='楼'&&s>12){R(-8,-h-6,16,3,dark);R(-7,-h-6,14,2,beacon)}
   if(form=='校'){R(-17,-12,6,13,brick);R(-18,-14,7,3,paint);R(-16,-9,2,4,glass)}
  }else if(form=='仓'){
   R(-18,-12,8,13,top);R(-18,-13,8,2,paint);R(-18,-8,8,1,white);
   for(let i=0;i<=id%4;i++){R(5+i*3,-6,4,7,wood);R(5+i*3,-6,3,5,paint)}
  }else if(form=='电'){R(-10,-19,5,3,paint);if(id%2){R(10,-19,3,19,wood);R(10,-17,3,2,white);smoke(11,-19)}}
  else if(form=='站'||form=='空'){R(-14,-6,29,2,paint);R(-10,-19,1,4,dark);R(-9,-19,6,3,paint)}
  else if(form=='港'||form=='舟'){for(let i=0;i<=id%4;i++){R(-14+i*4,-6,4,6,dark);R(-14+i*4,-6,3,4,i%2?white:paint)}}
  if(['田','林','牧','渠'].includes(form)){R(-12,-17,1,10,wood);R(-11,-17,6,4,paint);R(-11,-16,6,1,white)}
 }
 if(s<9&&id>=1&&id%3==0){R(-12,-8,2,8,localRoof(t));R(-13,-9,4,2,t.color)}if(b.dur<55){R(4,-8,2,5,'#564032');R(5,-5,3,1,'#4d3b36');R(-9,-2,3,2,'#605145')}

 c.restore()
}

function interp(p){
 let a=previous.get(p.id);
 if(!a||dist(a,p)>12)return p;
 let f=fast()?1:clamp((performance.now()-phase)/max(32,1200/speed));return {x:a.x+(p.x-a.x)*f,y:a.y+(p.y-a.y)*f}
}
function tag(c,x,y,text,col='#f4fbff',bg='#0b2833e6',big=false){
 c.font=(big?'bold 14':'600 12')+'px system-ui,"Microsoft YaHei",sans-serif';
 let w=c.measureText(text).width+16;c.fillStyle=bg;c.beginPath();c.rect(round(x-w/2),round(y-11),round(w),23);c.fill();c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);return w
}
function vehicle(c,r,t,j){
 let road=r.road,idx=floor((t*(r.mode=='铁路'?8:3)+r.a*43+j*71)%road.length);
 let a=pos(road[idx]),x=a.x*8,y=a.y*8;
 if(r.mode=='航线'&&geo.z[cell(a)]<3){rect(c,x-6,y,13,2,'#4e3935');rect(c,x,y-9,1,10,'#573832');for(let n=0;n<8;n++)rect(c,x+1,y-9+n,n*.8,1,'#ffeed6');rect(c,x-8,y+2,7,1,'#ddffff')}
 else if(r.mode=='铁路'){
  for(let n=0;n<4;n++){let b=pos(road[(idx-n+road.length)%road.length]);rect(c,b.x*8-4,b.y*8-4,8,6,'#293e4e');rect(c,b.x*8-3,b.y*8-4,6,4,n?'#fff6c7':'#fa8754')}
 }else if(r.mode=='公路'){rect(c,x-3,y-3,6,4,'#333541');rect(c,x-2,y-4,5,3,j?'#f2bc54':'#fff4e3')}
}
function render(t){
 if(!v||!geo||sleeping)return;followParty();frontHits=[];camera();localTheme();hits=[];objects=[];paintCycle++;viewDirty=0;pendingBudget=1;onScreenRoads=spatial(townRoads);
 let [X,Y,B,L]=bounds,k=localSeason,m=geo,coarse=chartMode=scale<.43||B*L>C*C*78,far=scale<.25;
 let inView=(x,y,ext=70)=>x>X-ext&&x<X+B+ext&&y>Y-ext&&y<Y+L+ext;
 ctx.fillStyle='#135a92';ctx.fillRect(0,0,vw,vh);
 let c=frame,arr=[],foliage=[],persons=[],cityLabels=[];
 if(coarse){c=ctx;c.save();c.translate(ox,oy);c.scale(scale,scale);c.drawImage(atlas.canvas,0,0,W*8,H*8)}
 else{
  if(c.canvas.width!=B+4||c.canvas.height!=L+4){c=frame=canvas(B+4,L+4)}
  c.imageSmoothingEnabled=false;c.setTransform(1,0,0,1,0,0);rect(c,0,0,B+4,L+4,'#135a92');c.translate(1-X,1-Y);
  for(let x=max(0,floor((X-32)/C));x<=min(Math.ceil(W/24)-1,floor((X+B+32)/C));x++)for(let y=max(0,floor(Y/C));y<=min(Math.ceil(H/24)-1,floor((Y+L+80)/C));y++){
   let part=tile(x,y,k);if(!part){c.drawImage(atlas.canvas,x*24,y*24,24,24,x*C,y*C,C,C);continue}c.drawImage(part.img,x*C,y*C);arr.push(...part.arr);
   for(let [a,b,r,f] of part.sp){let d=sin(t*1.72+f*3);if(d>.16)rect(c,a+2*sin(t+f),b,d*r,1,d>.88?'#eeffffc2':'#bdffff60')}
  }
 }
 if(!coarse)roadsBelow(c,inView,X,Y,B,L);
 for(let [ri,j] of spatial(segments,2)){
   let r=v.routes[ri],i=r.road[j],x=i%W*8,y=floor(i/W)*8;
   if(r.sea&&geo.z[i]<3){if(j%3==0)rect(c,x,y,3,3,'#fffee999');continue}
   let rail=r.mode=='铁路',sz=far?9:rail?6:8,col=geo.z[i]<3?'#946332':rail?'#4f4c49':r.mode=='小径'?'#c6a05e':'#7b8787';
   rect(c,x-4,y-4,9,9,col);if(!far&&r.mode!='小径'){let vert=abs(r.road[j+1]-i)==W;
    if(rail){for(let d of [-2,2])rect(c,x+(vert?d:-4),y+(vert?-4:d),vert?1:8,vert?8:1,'#d2d4c7')}
    else rect(c,x-1,y-1,2,2,'#ffefb2')}
 }
 for(let b of spatial(blocks)){
  let x=b.x*8,y=b.y*8;if(!inView(x,y,90))continue;

  objects.push(b);
  if(coarse)rect(c,x-10,y-9,20,15,b.type<8?'#fff2c8':roofPaint[plans[b.type].d]);
  else foliage.push({x,y,b})
 }
 if(!coarse){
  for(let o of arr){
   if(!inView(o.x,o.y)||v.cover[o.i])continue;
   let q=v.stocks[o.i],depleted=o.type=='木材'?!mapForest(o.i):q&&q.n==0&&(o.type=='石料'||tick-q.t<D);
   if(depleted&&q?.ash){oval(c,o.x,o.y,6,4,'#514748');rect(c,o.x-1,o.y-5,2,5,'#332e34');if(tick-q.ash>10*D)rect(c,o.x+1,o.y-3,3,1,'#8fcc64');continue}
   if(o.img&&!depleted){
 if(o.type==='木材'&&randCell(o.i,seed+39)<(dist(pos(o.i),geo.origin)<24?.84:.56)){
 let g=randCell(o.i,seed+27);if(g>.6){rect(c,o.x-2,o.y-2,5,3,'#43834e');rect(c,o.x-1,o.y-3,3,2,k==2?'#eab656':'#88bd57')}
 }else foliage.push(o)
 }
   if(o.type=='木材'&&depleted){rect(c,o.x-3,o.y-3,6,4,'#81512d');rect(c,o.x-3,o.y-3,6,1,'#ecb267')}
   if(o.type=='鲜鱼'&&!depleted){for(let d of dirs)if(m.z[o.i+d]<3){let u=pos(o.i+d);oval(c,u.x*8+sin(t+o.i)*3,u.y*8+cos(t+o.y)*2,2,1,'#176786a3');break}}
  }
  foliage.sort((a,b)=>a.y-b.y);
  for(let o of foliage){
   if(o.b){house(c,o.b,t);neon51(c,o.b,t);if(o.b.fire>tick){oval(c,o.x+10,o.y+3,4,2,'#914631');oval(c,o.x+10,o.y+1,3,3+sin(9*t),'#f55423');oval(c,o.x+10,o.y+1,2,2,'#ffdd56')}}
   else c.drawImage(o.img,round(o.x-o.img.width/2),o.y-o.img.height+3)
  }
  services(c,inView);
  for(let r of v.routes)if(r.flow&&r.road.length&&r.last+20*D>tick&&r.war==null)for(let j=0;j<min(3,1+floor(r.flow/260));j++)vehicle(c,r,t,j);


  if(!coarse)for(const town of v.towns)if(town.repair>0&&inView(town.x*8,town.y*8)){
   for(let j=0;j<8;j++){
    let dx=town.x*8+j*6-20,dy=town.y*8+sin(j)*10
    rect(c,dx,dy,5,3,'#785d50')
    oval(c,dx,dy-8-(fx&&!sleepMode?(t*4+j)%18:0),5,6,'#51453b52')
   }
  }
  if(!fast()&&fx){
   for(let i=0;i<16;i++){
    let x=(i*121+t*11)%900+geo.origin.x*8-460,y=geo.origin.y*8-130+sin(t*.55+i)*12+floor(i/4)*66+(i%4)*4;
    if(i<4){rect(c,x-2,y,3,1,'#fff');rect(c,x+1,y+sin(t*4+i),3,1,'#fff')}
    else rect(c,x,y,2,2,isNight()?'#f9e982':'#fff6d0')
   }
  }
 }
 if(!coarse){landmarks(c,inView,t);scenes(c,inView,t)}traffic(c,t);let spots={};const travelling=new Set(voyages.filter(j=>j.crew.length&&anim-j.start<j.duration*.96).flatMap(j=>j.crew))
 for(let p of spatial(peopleBins,19)){
 if(travelling.has(p.id)&&!p.army&&p.id!==pid)continue;
 if(days(tick)>90&&scale<2.6&&v.samples>45&&p.id!=pid&&!p.army&&p.profession!='巡警'&&p.k!='rally'&&v.towns[p.town]?.representatives>14&&randCell(p.id,seed+floor(days(tick)/48))>.44)continue;
 if(p.inside>=0||fast()&&days(tick)>90&&p.id!=pid&&!p.army)continue;
  let u=interp(p),x=round(u.x*8),y=round(u.y*8);if(!inView(x,y,42))continue;
  if(coarse){rect(c,x-4,y-4,9,9,'#ffe286');continue}
  let id=cell(p),n=spots[id]||0;spots[id]=n+1;
  x+=round(sin(n*2.39)*Math.sqrt(n)*11);y+=round(cos(n*2.39)*Math.sqrt(n)*8);
  persons.push({x,y,p})
 }
 for(let a of persons.sort((a,b)=>a.y-b.y)){
  let p=a.p;
  oval(c,a.x+1,a.y,8,2,'#142e3566');
  if(p.id===selected?.id||p.id===hover?.id){oval(c,a.x,a.y,10,4,'#fffac1');oval(c,a.x,a.y,9,3,'#41c69e')}
  c.save();c.translate(a.x,a.y);
  let z=(p.age<28?.76:1)*(days(tick)>90&&v.count>70&&p.id!=selected?.id?.8:1);c.scale(z,z);
  actor(c,p,t);if(p.army||p.profession=='巡警'){rect(c,-6,-21,12,4,p.army?v.towns[p.town].flag:'#385188');rect(c,-7,-18,14,2,'#25313c');rect(c,-1,-20,2,2,'#ffe68a')}
  gestures(c,p,t)
  if(p.strike>tick){rect(c,-9,-24,1,16,'#8b6043');rect(c,-14,-28,11,7,'#fae5ae');rect(c,-12,-25,7,2,'#c23332')}
  if(p.issue){rect(c,7,-24,2,4,'#ff5d3a');rect(c,7,-19,2,2,'#ffe36e')}
  c.restore()
 }
 if(!coarse&&scale>.65)for(const r of v.routes)if(r.war!=null)battleFront(c,r,t,inView)
 if(coarse)c.restore();else ctx.drawImage(c.canvas,ox+(X-1)*scale,oy+(Y-1)*scale,c.canvas.width*scale,c.canvas.height*scale);
 if(scale*8*W>vw&&(ox>0||ox+W*8*scale<vw)){let dx=ox>0?ox-W*8*scale:ox+W*8*scale;ctx.drawImage(atlas.canvas,dx,oy,W*8*scale,H*8*scale)}
 let darkness=fast()?0:1-light(tick),h=fast()?12:hh(tick),warm=max(0,1-abs(h-18)/2.3,1-abs(h-6)/2.3);
 if(warm)rect(ctx,0,0,vw,vh,'rgba(254,116,37,'+warm*.25+')');
 if(darkness){
  rect(ctx,0,0,vw,vh,'rgba(10,21,68,'+darkness*.53+')');
  ctx.globalCompositeOperation='lighter';
  function halo(x,y,r,a){
 if(!glow.width||glow.width!=48||rebuilding&&!glowReady){glow.width=glow.height=48;let c=glow.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'#ffa341');g.addColorStop(1,'#ff892900');rect(c,0,0,48,48,g);glowReady=true}
 ctx.globalAlpha=a*darkness;ctx.drawImage(glow,x-r,y-r,2*r,2*r);ctx.globalAlpha=1
}
  for(let b of objects){let a=screen(b),u=v.towns[b.town];if(b.state=='使用'&&(b.fire>tick||u.lit>randCell(b.id,seed)||b.type<5))halo(a.x,a.y-scale*9,max(4,(b.fire>tick?40:23)*scale),b.fire>tick?.55:.31)}
  if(!quality())for(let a of persons)halo(ox+a.x*scale,oy+(a.y-7)*scale,15*scale,persons.length>24?.083:.16);
  for(let b of objects){let a=screen(b),u=v.towns[b.town];if(b.state=='使用'&&u.grid&&u.lit>randCell(b.id,seed)&&!coarse){
    let ht=b.type>=5&&b.type<=7?23+16*(b.type-5):7;
    for(let i=4;i<=ht;i+=6)rect(ctx,a.x-(b.id%2?7:-4)*scale,a.y-(i+2)*scale,scale*2.5,scale*2,'#ffc3518f')
  }}
  ctx.globalCompositeOperation='source-over'
 }

 if(!coarse&&layer===0){
  let focus=v.towns[lastRegion];
  if(focus?.fate===0){
   rect(ctx,0,0,vw,vh,isNight()?'#25145b52':'#28145b38');
   ctx.globalCompositeOperation='lighter';
   for(let b of objects)if(b.town===focus.id&&b.state=='使用'&&b.id%3!==1){
    let p=screen(b),g=b.id%2?'#41d9ff':'#fa48bb';rect(ctx,p.x-8*scale,p.y-13*scale,16*scale,scale,g+'94');
    if(!quality()&&!fast()){rect(ctx,p.x-9*scale,p.y-16*scale,18*scale,7*scale,g+'22')}
   }ctx.globalCompositeOperation='source-over'
  }
 }
 if(layer==1||layer==5||layer>=9)mask5();
 if(layer==2){
  if(coarse)for(let r of v.routes)if(r.pact){let a=screen(v.towns[r.a]),b=screen(v.towns[r.b]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#ffef97';ctx.lineWidth=1.5;ctx.stroke()}
  let near=Object.fromEntries(persons.map(o=>[o.p.id,o]));
  rect(ctx,0,0,vw,vh,'#0a243936');
  for(let [i,j,val] of [...(v.contacts||[]),...v.issues.map(k=>[k.a,k.b,-100])]){
   if(!near[i]||!near[j]||selected&&![i,j].includes(selected.id))continue;
   ctx.beginPath();ctx.moveTo(ox+near[i].x*scale,oy+(near[i].y-8)*scale);ctx.lineTo(ox+near[j].x*scale,oy+(near[j].y-8)*scale);ctx.strokeStyle=val<0?'#ff6f56':'#ffe590a1';ctx.lineWidth=val<0?2:1;ctx.stroke()
  }
 }
 if(!fast()&&fx&&v.event&&tick-v.event.t<D&&tick>=v.event.t){
  let ev=v.event,city=v.towns[ev.town],a=screen(ev.x!=null?ev:city),cold=ev.kind=='洪水';
  if(!coarse&&['山火','街区火灾','洪水','地震'].includes(ev.kind)){
   for(let i=0;i<64;i++){
    let x=a.x+(randCell(i,seed)-.5)*scale*170,y=a.y+(randCell(i,seed+1)-.5)*scale*140;
    if(ev.cells?.length){let q=screen(pos(ev.cells[i%min(ev.cells.length,1+floor((tick-ev.t)*ev.cells.length/D))]));x=q.x+(i%5-2)*scale;y=q.y}let f=(t*9+i*5)%16;
    rect(ctx,x+scale*sin(i+t),y-f*scale,scale*(cold?9:2),scale*(cold?2:4),cold?'#7effffbb':ev.kind.includes('火')?'#ff852fb8':'#fff9df95')
   }
  }
  tag(ctx,a.x,a.y-34,ev.kind,'#fff',cold?'#235d85':'#954d2f')
 }
 atmosphere(t);overlays(t);if((layer>=3||coarse)&&!document.body.classList.contains('zen'))for(let u of v.towns){
  let a=screen(u);if(cityLabels.some(p=>abs(p.x-a.x)<94&&abs(p.y-a.y)<26))continue;
  tag(ctx,a.x,a.y,districtName(u),'#faefbd','#0b2438ed',true);cityLabels.push(a)
 }
 const fronts=v.routes.filter(r=>r.war!=null&&r.road?.length).map(r=>screen(pos(r.road[floor(r.road.length/2)])))
 let taken=[];let maxLabels=vw<650?2:scale>=3?6:4;
 if(layer>=3||layer==1||document.body.classList.contains('zen'))maxLabels=0;
 persons.sort((a,b)=>Number(b.p.id==selected?.id||b.p.id==hover?.id)-Number(a.p.id==selected?.id||a.p.id==hover?.id));
 for(let {x,y,p} of persons){
  let a=ox+x*scale,b=oy+y*scale,ly=b-(p.age<28?20:24)*scale-12,hot=p.id==selected?.id||p.id==hover?.id;
  let print=hot||!fronts.some(u=>abs(u.x-a)<60*scale&&abs(u.y-ly)<65*scale)&&labels&&a>23&&a<vw-23&&ly>(vw<760?107:80)&&ly<vh-72&&!(a<217&&ly<155)&&scale>=1.2&&taken.length<maxLabels&&!taken.some(o=>abs(o.a-a)<152&&abs(o.ly-ly)<67);
  hits.push({x:a,y:b,ly,p,print});if(!print)continue;taken.push({a,ly});
  tag(ctx,a,ly,p.name+(scale>=1.8&&(p.result||p.action)?' · '+(p.result||(p.walk?'去':'')+p.action.slice(0,6)):''),hot?'#14363a':'#fff',hot?'#a8f6cf':p.issue?'#913c37ee':'#112936dc');
  if(!document.body.classList.contains('zen')&&p.say&&fx&&speed<=5&&(hot||!taken.some(z=>z.said))&&a>123&&a<vw-123&&ly>130){
   tag(ctx,a,ly-30,p.say.slice(0,22)+(p.say.length>22?'…':''),'#1d3a3a','#fff8dedf');taken.at(-1).said=true
  }
 }
 for(const r of v.routes)if(r.war!=null||layer===17&&days(tick)-r.ended<24)markFront(r)
 drawMini();drawVoyages()
}
let insetKey='';function drawMini(){
 let key=[seed,ox,oy,scale,vw,vh,days(tick),v.towns.length].join();
 if(insetKey==key&&!rebuilding)return;insetKey=key;
 let w=mini.canvas.width,h=mini.canvas.height;mini.drawImage(atlas.canvas,0,0,w,h);
 mini.strokeStyle='#fffcd5';mini.lineWidth=1.6;
 for(let t of v.towns)rect(mini,t.x/W*w-2,t.y/H*h-2,4,4,'#ffec90');
 mini.strokeRect(-ox/scale/8/W*w,-oy/scale/8/H*h,vw/scale/8/W*w,vh/scale/8/H*h)
}

let localSeason=0,lastRegion=-1,currentEra=-1,storyStop=false,stopMark=-1;
const terrainInk=palette.map(hex=>Array.from({length:6},(_,j)=>{
 let base=parseInt(hex.slice(1),16);
 return '#'+[16,8,0].map(n=>clamp((base>>n&255)+j*7-15,0,255).toString(16).padStart(2,'0')).join('')
}));
const localRoof=t=>[16,17,19,20].includes(t.biome)?'#597282':t.rule==forms4[1]?'#805984':t.biome==13?'#448078':t.art>.63?'#d68a44':'#aa563c';
function localTheme(){
 let f=selected&&tracking?selected:worldPoint(vw/2,vh/2),place=tracking&&selected?v.towns[selected.town]:nearest(f,v.towns,p=>p.pop,58);
 let n=era(place),a=climateAt(geo,cell({x:clamp(f.x,0,W-1),y:clamp(f.y,0,H-1)}),seed,days(tick));
 if(fast()){a.season=1;a.sky='快进'}if(a.season!==localSeason){localSeason=a.season;if(!skipTo)$('date').textContent=localDate()}
 weather=a.sky;
 if(n!=currentEra||lastRegion!==(place?.id??-1)){currentEra=n;document.body.dataset.era=n;$('brand').title=ages4[n]+'　'+(place?.name||'荒野')}
 lastRegion=place?.id??-1;
 if($('climate').textContent!==weather)$('climate').textContent=weather;
}
function wonderArt(c,w,x,y,time){
 c.save();c.translate(round(x),round(y));
 let i=w.kind,stone=['#ffd787','#efd798','#cfd6ca','#e5a96a','#f4c7a0','#a3c9d9'][i%6],shade=['#a65b35','#955b39','#797677','#b36343','#905754','#466589'][i%6],ink='#3b3841',gold='#ffdc6b',roof=i>20?'#427996':'#1d7377';
 const R=(a,b,d,e,f)=>rect(c,a,b,d,e,f),tower=(a,h,b=6)=>{
  R(a-b,-h,b*2, h,ink);R(a-b+1,-h,b*2-2,h-1,stone);R(a+1,-h,b-2,h-1,shade);
  for(let j=-h+4;j<-3;j+=7)R(a-2,j,3,4,isNight()?gold:ink);
  R(a-b-2,-h-1,b*2+4,3,ink);R(a-b-1,-h-1,b*2+2,2,gold)
 },spire=(a,h,b=8)=>{
  tower(a,h,b-2);
  for(let k=0;k<b;k++){R(a-k,-h-b+k-1,k*2+1,2,roof);R(a-k,-h-b+k-1,2,1,'#82c6a8')}
  R(a,-h-b-5,1,6,gold)
 },dome=(a,h,r)=>{
  oval(c,a,-h,r,r,ink);oval(c,a,-h-1,r-1,r-1,roof);oval(c,a-2,-h-3,r*.48,r*.48,'#75bdb2');tower(a,h,r)
 };
 oval(c,3,0,29,7,'#18373966');
 R(-24,-4,48,7,ink);R(-23,-4,46,5,shade);R(-23,-5,46,4,stone);
 if(w.state=='遗址'){for(let j=-21;j<22;j+=4)R(j,-6-abs(j%9),5,abs(j%9)+3,j%3?shade:stone);c.restore();return}
 if(w.state!='落成'){c.beginPath();c.rect(-44,-6-60*w.work/w.goal,88,82);c.clip()}
 if([0,3,20].includes(i)){
  for(let k=0;k<12;k++){let b=24-k*2,y=-4-k*3;R(-b,y-3,2*b,4,i==20?'#657f42':shade);R(-b,y-3,b+5,3,i==20?'#b7ca61':stone);R(-b,y-3,b*2,1,'#fff0aa');R(-3,y-3,6,2,shade)}
  if(i==3)spire(0,39,6);else R(-2,-42,4,4,gold);
  R(-3,-11,6,7,ink)
 }else if(i==1){for(let n=0;n<12;n++){let x=round(19*cos(n*pi/6)),y=round(7*sin(n*pi/6));R(x-2,y-16,5,14,ink);R(x-2,y-16,3,13,stone);if(n%2==0)R(x-3,y-18,10,3,shade)}}
 else if([5,10,11,12,13,23,27].includes(i)){
  let h=38+(i%4)*6;spire(0,h,10);
  if(i==12)for(let k=0;k<5;k++)R(-14+k,-12-7*k,28-2*k,3,roof);
  if(i==5||i==27){R(-5,-h+2,10,6,gold);R(-2,-h-17,5,5,'#e6fbff')}
  if(i==13){tower(-14,28,4);tower(14,28,4);R(-15,-30,30,6,stone)}
  if(i==11||i==27)for(let j=0;j<4;j++)for(let k=0;k<20;k++)R(k*cos(time+j*pi/2),-h+k*sin(time+j*pi/2),2,3,'#fff8cb')
 }else if([6,25,28,29].includes(i)){
  tower(0,15,12);for(let a of [-1,1])spire(a*18,23,5);
  for(let k=0;k<80;k++){let u=k*pi/40;R(14*cos(u),-29+14*sin(u),2,2,i==29?'#96ffea':gold)}
  for(let k=0;k<9;k++)R(12*cos(k+time),-29+5*sin(time+k),2,2,stone);
  oval(c,0,-28,5,5,i>25?'#7ee2ff':gold)
 }else if([8,19,22,26].includes(i)){
  for(let j=-24;j<=24;j+=12)tower(j,15,3);
  R(-30,-18,60,4,shade);R(-30,-19,60,2,stone);
  if(i>8){for(let j of [-19,19])spire(j,31,5);for(let j=-20;j<21;j++)R(j,-23-j*j/38,1,2,gold)}
 }else if([4,7,9,17,18].includes(i)){
  for(let k=0;k<3;k++){let w=22-k*4;for(let j=-w;j<=w;j+=7){R(j,-15-k*9,3,10,shade);R(j,-15-k*9,2,10,stone)}
   R(-w-2,-16-k*9,2*w+5,3,i==4?'#578046':roof);R(-w,-16-k*9,2*w,1,gold);
   if(i==4||i==18)for(let j=-w;j<=w;j+=6)oval(c,j,-18-k*9,3,4,'#76ad4e')
  }if(i==17)dome(0,36,8)
 }else{
  dome(0,25+i%4*3,13);for(let a of [-1,1])spire(a*17,18+i%5*5,6);R(-3,-12,6,8,ink);
  if(i==15||i==2)spire(0,44,6)
 }
 c.restore();
 if(w.state!='落成'){rect(c,x-23,y+2,46,3,'#33201b');rect(c,x-22,y+2,44*w.work/w.goal,2,w.state=='停工'?'#ee7657':gold)}
}
function landmarks(c,inside,t){
 for(let w of v.wonders)if(inside(w.x*8,w.y*8))wonderArt(c,w,w.x*8,w.y*8,t);
 for(let l of v.sites){
  let x=l.x*8,y=l.y*8;if(!inside(x,y))continue;
  if(l.name=='陨坑'){if(!fast()&&fx&&tick-l.t<12)continue;oval(c,x,y,14,7,'#a67145');oval(c,x,y-1,12,6,'#523f40');oval(c,x-2,y-3,6,5,'#766064');rect(c,x-4,y-6,4,1,'#ffb364')}
  else{rect(c,x-4,y-11,8,12,'#645a4e');rect(c,x-3,y-12,5,11,'#b4b3a2');rect(c,x-2,y-10,3,4,l.name=='来访遗物'?'#76fff4':'#726950')}
 }
 for(let u of v.towns){
  let x=u.x*8,y=u.y*8;
  if(!inside(x,y)||!u.pop)continue;
  rect(c,x-1,y-23,2,24,'#654630');rect(c,x+1,y-22,9,7,u.color);rect(c,x+1,y-22,9,1,'#fff4c6');rect(c,x+3,y-20,4,2,localRoof(u));
  if(u.war)for(let j=0;j<4;j++)oval(c,x+13+j*2,y-12-(j*8+t*6)%29,j+2,j+3,'#503f3975');
  if(u.contact==2&&sin(t*1.7)>.2)rect(c,x+sin(t*.3)*41,y-63,2,2,'#ffe798');
  if(u.contact>=3&&sin(t*.1+u.id)>.15){
   let a=x+sin(t*.36)*30,b=y-61+sin(t)*4;oval(c,a,b-2,6,5,'#90fbda');oval(c,a,b,11,3,'#405064');rect(c,a-8,b,16,1,'#8bffef')
  }
  if(u.contact>=5){let a=x+70*cos(t*.21),b=y-60+22*sin(t*.21);rect(c,a-3,b,7,3,'#eef9ff');rect(c,a-10,b-2,6,5,'#5ebdec');rect(c,a+5,b-2,6,5,'#5ebdec')}
 }
 if(!fast()&&fx&&sin(.67*t)>.4)for(let j=0;j<3;j++){
  let x=geo.origin.x*8-138+sin(t*.24+j*.28)*64,y=geo.origin.y*8+74+cos(t*.19+j*.45)*27;
  if(geo.z[cell({x:x/8,y:y/8})]<4)continue;
  rect(c,x-3,y-4,8,4,'#894d29');rect(c,x+3,y-8,4,6,'#ce8c48');rect(c,x-3,y-1,1,4,'#4c3021');rect(c,x+3,y-1,1,4,'#4c3021')
 }
}
function hitWonder(q){return v.wonders.find(w=>{let a=screen(w);return abs(q.x-a.x)<max(7,scale*21)&&q.y>a.y-max(12,scale*40)&&q.y<a.y+scale*4})}
function districtName(u){
 let text=layer==4?u.sky:layer==5?u.nation:layer==6?u.belief||'':layer==7?v.routes.filter(r=>r.a==u.id||r.b==u.id).reduce((n,r)=>n+(r.flow||0),0)+' 货':layer==8?sum(u.lv)+sum(u.arts):metricLabel(u);
 return u.name+'  '+text+(u.war?' !':'')
}
function overlays(t){
 if(layer==4||layer==5||layer==6||layer==7||layer==8){
  rect(ctx,0,0,vw,vh,'#0a203452');
  if(layer==4&&!fast())climateLayer();
  for(let r of v.routes)if(layer>=5){
   let a=screen(v.towns[r.a]),b=screen(v.towns[r.b]);
   ctx.strokeStyle=r.war||r.suspend>tick?'#f6524a':layer==7?'#ffda70b3':r.pact?'#8df5de99':'#f0efcb55';
   ctx.lineWidth=r.war?3:1.5;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
  }
  if(layer>5)for(let u of v.towns){
   let a=screen(u),r=clamp((18+Math.log2(u.pop+1)*1.2)*scale*8,10,400),idx=layer==5?u.sovereign:layer==6?u.religion+1:layer==8?floor((sum(u.lv)+sum(u.arts))/70):era(u);
   if(layer==6&&u.hiddenFaith)continue;let col=colors4[idx%6];ctx.fillStyle=col+'32';ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(a.x,a.y,r,0,2*pi);ctx.fill();ctx.stroke()
  }
 }
 if(chartMode)for(let w of v.wonders)if(w.state=='落成'){let a=screen(w);rect(ctx,a.x-3,a.y-3,7,7,'#553131');rect(ctx,a.x-2,a.y-2,5,5,'#ffe582')}
 if(!fast()&&fx&&v.event?.kind=='陌生访客降落'&&tick-v.event.t<D){
  let u=screen(v.towns[v.event.town]),px=clamp(scale,1,3),f=clamp((tick-v.event.t)/8),x=u.x+(1-f)*px*83,y=u.y-px*(46+sin(t*2)*2+(1-f)*130);
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(px,px);
  for(let i=0;i<11;i++)rect(ctx,-5-i,2+i*4,10+i*2,4,i%2?'#92ffd435':'#72edd53f');
  oval(ctx,0,-5,10,9,'#233b53');oval(ctx,0,-5,8,7,'#70d8de');rect(ctx,-4,-10,6,3,'#c0fff1');
  oval(ctx,0,0,20,6,'#242944');oval(ctx,0,-2,18,4,'#5b6998');rect(ctx,-16,-3,32,1,'#9ce6e0');
  for(let i=0;i<5;i++)rect(ctx,-13+i*6,0,3,2,sin(t*3+i)>.23?'#ffcc7d':'#9cfff2');ctx.restore()
 }
 if(!fast()&&fx&&v.event?.kind=='天火陨落'&&tick-v.event.t<D){
  let a=screen(v.sites.find(l=>l.name=='陨坑'&&l.t==v.event.t)||v.towns[v.event.town]),f=clamp((tick-v.event.t+clamp((performance.now()-phase)*speed/1250))/12),side=a.x<vw*.5?-1:1;
  if(f==1)for(let j=0;j<18;j++){
    let h=max(0,tick-v.event.t-12)*2;rect(ctx,a.x+cos(j*2.4)*h,a.y+sin(j*2.4)*h*.6-h*.25,4,4,'#ffdfaa8f')
  }
  if(f<1)
  for(let k=0;k<20;k++)rect(ctx,a.x-side*((1-f)*min(155,vw*.28)+k*4),a.y-(1-f)*224-6*k,11-k*.5,11-k*.5,k<3?'#ffffc3':'#f57f4188')
 }
}

const fieldName=i=>i<12?domains[i]:schools[i-12];const techName=(d,l)=>d>=12?canon[d-12][l]:tech[d][l];
const layerNames=words('地貌 资源 关系 聚落 气候 政权 信仰 贸易 学术 群系 森林 人口 教育 文化 语言 能源 外交 战争 民意 世界线'),
layerHints=['','红果实　绿木材　蓝鱼群　白石料','金信任　红矛盾','黄配电　蓝供排水','白冰雪　黄干旱　青湿润　绿温和','领地　红线交战','地方信仰与传播范围','金商路　红封锁','各地实用知识与理论数'];
function legend(i){maskKey='';lastView='';tools5()}
function glyph(i){
 const pictures=[
 '....3..../...323.../..32221../.3222111./322211111/222111111/..11111../...111...',
 '...33..../..3443.../.344443../34444443./.344443../..3443.../...33....',
 '..22.33../..22.33../.211.133./.211.133./...111.../....1..../...33..../...33....',
 '....3..../...343.../..34443../.3444443./344444443/.2111112./.2113112./.2113112.',
 '....3..../.3..3..3./...333.../..33333../333333333/..33333../...333.../.3..3..3./....3....',
 '....3..../3..333..3/33.333.33/333333333/334333433/.3333333./.1111111./.3333333.',
 '....3..../...333.../..31313../.3113113./331333133/.3113113./..31313../...333.../....3....',
 '....1..../...11..../..33122../.3331222./333312222/....1..../111111111/.3333333./..22222..',
 '3333.3333/311131113/311131113/311131113/311131113/311131113/333313333/....3....',
 '...11..../..111..../11111.2.2/11111..2./11111.2.2/..111..../...11....',
 '...11.1../..111..1./11111.1.1/11111.1.1/11111.1.1/..111..1./...11.1..',
 '111...111/1.......1/1.......1/........./........./........./1.......1/1.......1/111...111',
 '...111.../.1.111.1./.1111111./111...111/111.3.111/111...111/.1111111./.1.111.1./...111...',
 '....1..../....1..../....1..../....1..../111111111/....1..../....1..../....1..../....1....',
 '........./........./........./........./111111111',
 '....1..../..11111../.11.1.11./.1.....1./111.3.111/.1.....1./.11.1.11./..11111../....1....',
 '...111.../.1122211./.1211121./122211221/111111111/121122211/.1211221./.1122211./...111...',
 '.11...11./.11...11./.11...11./.11...11./.11...11./.11...11./.11...11.',
 '..1....../..11...../..111..../..1111.../..11111../..1111.../..111..../..11...../..1......'
 ];
 let pal=['','currentColor','#77c69a','#f3bd59','#c47843'],d='';
 pictures[i].split('/').forEach((r,y)=>[...r].forEach((n,x)=>{if(n!='.')d+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+pal[n]+'"/>'}));
 return '<svg aria-hidden="true" class="glyph" viewBox="-1 -1 11 11" shape-rendering="crispEdges">'+d+'</svg>'
}
function personCulture(p,t){
 let values=p.values||[];
 return (p.opinion?box(p.opinion):'')+(p.religion>=0?item('个人信仰','查看教派','faith',p.religion):'')+line('思想倾向',muted(t?.language||'口传'))+chips(values.map((n,i)=>virtues[i]+' '+round(n*100)))
}
function personScience(p){
 return Object.entries(p.theories||{}).map(([i,n])=>item(schools[i],canon[i][n-1],'academy',i)).join('')+(p.mentor>=0?item('导师',pname(p.mentor),'person',p.mentor):'')
}
function cityInfo(t,data){
 let h=title('风土')+chips([bio[t.biome],t.temp+'℃',t.sky,t.language,t.policy,ages4[era(t)]])+line('虔诚',meterText(t.faith))+meter(t.faith*100)+line('开放',meterText(t.open))+meter(t.open*100)+line('不满',meterText(t.unrest))+meter(t.unrest*100,'#f39160');
 if(!t.hiddenFaith&&t.religion>=0)h+=item('主要信仰',data.religions[t.religion].name,'faith',t.religion);
 if(t.sovereign!=t.id)h+=item('首都',data.towns[t.sovereign].name,'town',t.sovereign);
 if(t.gravity)h+=item('引力定律','加快天文、机械、动力研究','academy',3);
 if(t.influence?.length)h+='<details><summary>制度倾向　'+t.policy+'</summary>'+forms4.map((n,i)=>line(n,muted(round(100*t.influence[i])+' 影响力'))+meter(80*t.influence[i])).join('')+muted('地方传统、现任政权与社会动荡也会影响结果。')+'</details>';
 if(t.comfort!=null)h+='<details><summary>衣着　舒适 '+t.comfort+'%</summary>'+line('需要添衣',t.shabby+' 人')+chips(Object.entries(t.prices||{}).map(([k,n])=>k+' '+n+' 钱'))+'</details>';
 h+=item('地方史书','查看沿革','townstory',t.id);
 if(t.war!=null)h+=item('交战中','查看战报','story',t.war);
 if(t.contact)h+=item('星海见闻','追溯','story',t.spaceStory);
 h+=chips(t.patterns);
 h+=data.wonders.filter(w=>w.town==t.id).map(w=>item(w.name,w.state,'wonder',w.id)).join('');
 h+='<details><summary>研究中的课题　'+t.projects.length+'</summary>'+t.projects.map(r=>box(line(techName(r.d,r.l),muted(words('观察 猜想 理论 验证 应用')[r.phase]))+meter(100*r.progress/r.goal)+muted(r.pause||r.why)+'<br>'+muted('主理人 '+(data.names[r.leader]||'待定')))).join('')+'</details>';
 return h
}
const meterText=v=>muted(round(100*v)+'%');
function historyMenu(){return '<div class="strip">'+btn(glyph(8)+'世界线','futures',0,'action future51')+btn('通史','annals')+btn('信仰','religions')+btn('奇观','wonders')+btn('星海','space')+btn('战与和','wars')+'</div>'}
function eventItem(e){return item('<span class="accent">'+e.tag+'</span>　'+e.txt,short(e.t),'story',e.id)}
function excerpt(a,n=90){return a.slice(-n).reverse().map(eventItem).join('')||muted('尚无记载')}
let currentMural;function heroScene(w){currentMural=w;
 let c=$('mural')?.getContext('2d');if(!c)return;
 rect(c,0,0,220,58,'#32607a');rect(c,0,17,220,30,'#598ba0');oval(c,161,19,10,10,'#ffe5a4');
 for(let i=0;i<220;i++){let h=round(18+7*sin(i*.075)+3*cos(i*.21));rect(c,i,58-h,1,h,'#36545c');rect(c,i,50+2*cos(i*.1),1,12,'#678451')}
 wonderArt(c,w,105,53,0)
}
function mapEvent(q){
 if(!v)return;let near=v.sites.find(z=>dist(z,q)<1.8);
 if(near)return near.name+'　'+short(near.t)
}

let skipTo=0,run=true,speed=1,busy=true,carry=0,lastTime=performance.now(),lastPaint=0,lastUI=0,worker,tab=0,relNames=[],kids=[],pid=-1,detail=null,toastTimer,db=null,slot,autoSave=true,lastSave=0,saveReq=null,modal='',closeId=0,fs=false,pendingLoad=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
line=(a,b)=>'<div class="spread"><span>'+a+'</span><span>'+b+'</span></div>',box=s=>'<div class="box">'+s+'</div>',muted=s=>'<small>'+s+'</small>',btn=(s,act,id='',cl='action')=>'<button class="'+cl+'" data-act="'+act+'" data-num="'+esc(id)+'">'+s+'</button>',
grid=rows=>'<div class="grid">'+rows.map(([n,v])=>'<div><b>'+v+'</b>'+n+'</div>').join('')+'</div>',
meter=(n,c='#91f3c9')=>'<div class="track"><i style="width:'+clamp(n,0,100)+'%;background:'+c+'"></i></div>',
item=(a,b,act,id)=>btn('<span>'+glyph(({person:2,supply:1,country:5,town:3,story:8,faith:6,building:3,domain:1,school5:8})[act]??7)+a+'</span>'+muted(b),act,id,'item'),title=(s)=>'<h3>'+glyph(/学|知识|教|历史|沿革/.test(s)?8:/国|制度|政/.test(s)?5:/物|仓|供应|产/.test(s)?1:/人|民|家|社会/.test(s)?2:3)+s+'</h3>',chips=items=>items.map(i=>'<span class="tag">'+i+'</span>').join(''),
stockList=obj=>chips(Object.entries(obj).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+floor(n))),
recipe=a=>a.map(([k,n])=>k+' ×'+n).join('、'),job=p=>p.job?.title||'思考中',pname=id=>relNames[id]||'远行者',randomSlot=()=>Date.now().toString(36)+'-'+randomSeed();
function toast(txt,ms=2900){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=txt;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function show(t,html,key='info'){
 $('toast').hidden=true;$('title').textContent=t;$('contents').innerHTML=html;$('shade').hidden=false;modal=key;$('tip').hidden=true;$('dialog').scrollTop=0
}
function dismiss(){modal='';$('shade').hidden=true}
function msg(kind,o={}){worker?.postMessage({kind,...o})}
function start(n,data=null,slotId=null){
 pavement=null;atlasImage=null;maskKey='';perspective=-1;resourceFilter=-1;stage(2,'铺展海面');++roll;started=true;broken=false;writing=false;stopPool();pendingTicks=replayTo=0;caught=null;hiddenStamp=null;skipTo=0;pendingUI();
 worker?.terminate();dismiss();closeProfile();busy=true;run=true;carry=0;pid=-1;selected=null;slot=slotId||randomSlot();lastSave=Date.now();seed=n;v=null;geo=null;tick=16;hover=null;$('tip').hidden=true;studio?.reset();
 let url='./sim.js'
 try{worker=new Worker(url)}catch(e){toast('浏览器无法启动模拟线程，请使用新版浏览器打开');return}
 worker.onerror=e=>{if(!v)recoverPrompt('无法加载这个世界，请选择其他存档');run=false;busy=false;console.error(e);toast('模拟运行中断　'+e.message,9000)};
 worker.onmessage=e=>{
  let r=e.data;
  if(r.type=='stage')return stage(r.p,r.label,r.a);
  if(r.type=='relations'&&v)v.contacts=r.contacts;if(r.type=='view'){
   let a=r.v;phase=performance.now();previous.clear();for(let p of v?.people||[])previous.set(p.id,p);
   if(r.geo){dimensions(a.legacy);geo=r.geo;island();$('toast').hidden=true;lastTime=phase}
   let init=!!r.geo,delta=!init&&a.stocks&&[...Object.keys(a.stocks),...Object.keys(a.cover)];
   v=mergeView(a,init);geo.warm=v.heat;tick=a.t;enqueueTrips(a.trips,init);busy=false;if(delta)redrawForest(delta);
   if(init){$('birth').hidden=true;restoreCamera();initPool();redrawForest();booting=false;if(atHome||!db)toast('此方式不支持本地保存　请在设置中导出',6500);else if(!replayTo||replayTo<=tick)save('auto')}
   forecast(a);if(caught)pendingUI();
   if(storyStop&&skipTo&&a.stopAt){run=false;skipTo=0;let arrived=storyStop==='future';storyStop=false;carry=0;toast(a.stopAt.txt);if(arrived&&a.stopAt.town>=0){let q=v.towns[a.stopAt.town];closeProfile();cx=(q.beacon||q).x;cy=(q.beacon||q).y-3;scale=2.3;setLayer(0);camera()}}
   if(a.names){relNames=a.names;kids=a.kids}
   if(pid>=0&&v.follow?.id===pid){detail=v.follow;selected=v.people.find(p=>p.id===pid)||detail}
   if(caught&&(v.t>=skipTo||!v.count||caught.stop)){catchDone(!!caught.stop)}else if(skipTo&&v.t>=skipTo){skipTo=0;run=false;carry=0;update();toast('已推演至'+date(tick)+'　暂停观察')}
   if(!v.count){skipTo=0;run=false;toast('最后一位居民已离去。可在设置中开启新世界。',6000)}
   if(!fast()&&playing&&!sleeping&&!modal&&!skipTo)for(let p of v.sounds)hear(p.k,p);
   if(sleeping)journal(true);else if(r.geo||!run||phase-lastUI>190)update()
  }
  if(r.type=='detail'&&r.p?.id===pid){detail=r.p;selected=v.people.find(p=>p.id===pid)||detail;relNames=r.names;kids=r.kids;inspect()}
  if(r.type=='read'&&r.token==readSeq&&modal=='read')report(r.page,r.id,r.data);
  if(r.type=='save')storeSave(r);
  if(r.type=='error'){$('birth').hidden=true;if(!v)recoverPrompt('载入失败，已保留旧存档。');console.error(r.stack);busy=false;run=false;toast('模拟已暂停　'+r.msg,10000)}
 };
 storyStop=false;attachPort();msg('start',{seed:n,data,lite:localRead('isle50:lite')??((navigator.deviceMemory||8)<=2)});setLayer(0);setSpeed(1)
}
function controls(node,names,fn){names.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML=s;b.onclick=()=>fn(i);$(node).appendChild(b)})}
function activeBtn(node,i){[...$(node).children].forEach((b,j)=>b.classList.toggle('active',i===j))}
const speeds=[1,5,20,100,500,1000];
function setSpeed(n){lastView='';if(caught){if(tick<replayTo||busy)return;catchDone(true)}storyStop=false;skipTo=0;if(n!==speed)carry=0;speed=n;run=true;activeBtn('speeds',speeds.indexOf(n));$('play').innerHTML=glyph(17);if(v)update()}
function pause(){lastView='';if(!v||!v.count)return;if(caught)return continueAway();skipTo=0;carry=0;run=!run;update()}
function setLayer(i){layer=i;if(v&&i==2)msg('relations');activeBtn('layers',i);legend(i)}
function update(){
 lastUI=performance.now();$('date').textContent=skipTo?'推演中　'+Math.ceil((skipTo-tick)/D)+' 日':localDate();$('hour').textContent=fast()?speed+'×':clock(tick);$('climate').textContent=weather;
 solar(isNight());$('play').innerHTML=glyph(run?17:18);
 [v.count,v.towns.filter(t=>t.pop).length,v.discovered].forEach((n,i)=>$('stat'+i).textContent=compact(n));
 let e=v.lastStory&&tick-v.lastStory.t<2*D?v.lastStory:v.log[0];$('notice').story=e?.id;$('notice').textContent=e?(e.tag+'  　  '+e.txt):'岛屿编年史';$('notice').hidden=!e;
 if(fast())$('notice').hidden=true;
 if(pid>=0&&detail&&(performance.now()-lastInspect>420||!run||rebuilding))inspect()
}
function selectPerson(id){
 dismiss();pid=+id;detail=null;selected=v.people.find(p=>p.id===pid)||null;tracking=true;tab=0;scale=max(scale,2.35);$('detail').hidden=false;$('detail').scrollTop=0;$('tip').hidden=true;
 $('bio').innerHTML='';$('info').innerHTML='';msg('focus',{id:pid})
}
function closeProfile(){pid=-1;tracking=false;detail=null;selected=null;$('detail').hidden=true;msg('focus',{id:-1})}
let lastInspect=0;function inspect(){lastInspect=performance.now();
 let p=detail;if(!p)return;activeBtn('tabs',tab);
 let town=v.towns[p.town],identity=days((p.dead||tick)-p.born)<28?'幼年':p.town<0?'探索者':(p.profession||roles[p.role]);
 $('bio').innerHTML='<div class="row"><canvas class="portrait" id="portrait" width="32" height="32"></canvas><div>'+line('<b style="font-size:19px">'+p.name+'</b>',muted(p.dead?'已故':'第 '+p.gen+' 代　'+days((p.dead||tick)-p.born)+' 日龄'))+muted((town?.name||'游居')+'　'+identity+'　'+p.food+' 份口粮')+'<br>'+chips(p.tr.map((n,i)=>n>.5?['好奇','利他','合群','谨慎','大胆'][i]:['务实','自持','内向','随性','沉稳'][i]).slice(0,4))+'</div></div><div class="row" style="margin:12px 0">'+['健康','饱腹','体力'].map((n,i)=>{let x=[p.hp,p.hunger,p.energy][i];return '<div style="flex:1">'+muted(n+' '+round(x))+meter(x,['#86edbc','#fed381','#78caff'][i])+'</div>'}).join('')+'</div>';
 person($('portrait').getContext('2d'),p,16,28,false,0);
 let h='';
 if(tab===0){if(selected?.inside>=0)h+=item('室内',plans[v.buildings[selected.inside].type].name,'building',selected.inside);if(p.degree)h+=line('教育',p.degree);if(p.dress){let d=p.dress;h+=line(chips([d.item,'舒适 '+d.comfort]),muted('耐久 '+d.bag[d.item]+'%'))+'<details><summary>衣橱　'+d.source+'</summary>'+chips(Object.entries(d.bag).filter(([k,n])=>n).map(([k,n])=>k+' '+n+'%'))+muted('劳动效率 '+round(60+d.comfort*.4)+'%')+'</details>'}
  h+=personCulture(p,town);
  if(!p.job&&!p.dead&&(!fast()&&night(tick)))h+=box('夜间休整　拂晓重新安排工作');let o=p.job||p.choices?.[0];if(o)h+=box(line('<b class="accent">'+o.title+'</b>',muted(clock(p.start)))+'<p>'+o.why+'</p>')+title(p.job?'决策评分':'最近一次决策')+p.choices.map(q=>line(q.title,muted(q.v+' 分'))+meter(q.v,'#6ac9ba')).join('');
  if(p.issue)h+=item(p.strike>tick?'正在停工':(v.issues.find(u=>u.id==p.issue)?.stage||'发生纠纷'),'查看原因','issues');
  if(town)h+=item(town.name,'观察聚落 ›','town',town.id);
  if(p.home>=0)h+=item('常住地',plans[v.buildings[p.home].type].name,'building',p.home);
  h+=muted('财产 '+p.money+'　声望 '+floor(p.rep)+'　'+(p.dead?'已离世':'综合需求、距离和性格做决定'))
 }
 if(tab===1){
  h+=title('最近的交谈');for(let u of p.dialog)h+=box(line(pname(u.via)+' → '+pname(u.to),muted(short(u.at)))+'<p>「'+u.text+'」</p>'+muted(u.kind+'　可信 '+round(u.trust*100)+'%　'+(u.checked||'')+'<br>来源 '+u.chain.map(pname).join(' → ')+'　'+short(u.when)) +item(u.target!=null?'消息地点':'交谈地点',pos(u.target??u.loc).x+'，'+pos(u.target??u.loc).y+' ›','goto',u.target??u.loc));
  if(!p.dialog.length)h+=muted('还没有交谈记录。');
  h+=title('亲历')+p.mem.map(([t,m])=>'<p>'+muted(short(t))+'　'+m+'</p>').join('')
 }
 if(tab===2){
  h+=item('家族谱系','追溯先辈 ›','family',p.id)+title('家人')+'<p>双亲　'+(p.parents.map(pname).join('、')||'初代居民')+'<br>子女　'+(kids.map(pname).join('、')||'暂无')+'</p>'+title('信任');
  for(let k of Object.keys(p.rel).sort((a,b)=>p.rel[b].v-p.rel[a].v).slice(0,45)){let r=p.rel[k];h+=item(pname(k)+'　<span class="'+(r.v<0?'red':'accent')+'">'+round(r.v)+'</span>',r.last,'person',k)}
 }
 if(tab===3){h+=personScience(p);
  h+=title('掌握的技艺');for(let i=0;i<12;i++)if(p.skills[i]){let at=p.tutors?.[i];
   h+=box(line(domains[i],muted(p.skills[i]+' 项'))+chips(tech[i].slice(0,p.skills[i]))+(at?'<p>'+muted(short(at[0])+'　'+(at[1]>=0?pname(at[1])+' ':'')+at[2]+'「'+tech[i][at[3]-1]+'」')+'</p>':muted(effects[i])))}
  h+=item('知识志','全岛发现 ›','knowledge')
 }
 $('info').innerHTML=h
}
const short=t=>(days(t)+1)+'日 '+clock(t);
function read(page,id=0){if(!v)return;modal='read';$('shade').hidden=false;msg('read',{page,id:+id,token:++readSeq})}

function pathsPanel51(data){
 let towns=data.towns.filter(u=>u.pop),seen=new Set(data.towns.flatMap(t=>t.chron.map(k=>k.id))),order=turns51.map((_,i)=>i),major=data.verdict;
 let here=i=>towns.filter(u=>u.fate===i),totals=order.map(i=>sum(here(i),u=>u.pop));
 order.sort((a,b)=>(b==1&&totals[b]?1:0)-(a==1&&totals[a]?1:0)||totals[b]-totals[a]||+seen.has(b)-+seen.has(a));
 let h=line('<b class="accent">'+(major==-2?'多极时代':turns51[major]?.name||'格局未定')+'</b>',btn(glyph(7)+' 查看地图','view',19));
 h+='<div class="ribbon51">'+order.filter(i=>totals[i]).map(i=>'<i style="width:'+totals[i]*100/data.count+'%;background:'+turns51[i].color+'"></i>').join('')+'</div>';
 h+=line(muted('已出现 '+seen.size+' / '+turns51.length+' 条路线'),muted('覆盖人口 '+pc(sum(totals)/max(1,data.count))));
 h+=item('推演至下个转折','最多 2400 天','futureStep');
 if(data.epochs.length)h+='<details><summary>世界格局　'+data.epochs.length+'</summary>'+data.epochs.slice().reverse().map(e=>item(e.txt,short(e.t),'story',e.id)).join('')+'</details>';
 if(!seen.size)h+=box('城市会选择两项研究重点。供电、通信与人口规模成熟后，技术和制度开始改变社会。'+item('前沿工程','查看研究','plab',-1));
 let recent=data.towns.flatMap(t=>t.chron.map(e=>({...e,t}))).sort((a,b)=>b.at-a.at);
 if(recent.length)h+='<details><summary>转折记录　'+recent.length+'</summary>'+recent.map(e=>item(e.t.name,turns51[e.id].name+'　'+short(e.at),'story',e.e)).join('')+'</details>';
 h+=order.map(i=>{
 let r=turns51[i],cities=here(i).sort((a,b)=>b.pop-a.pop),lead=cities[0];
 return '<section class="path51" style="--signal:'+r.color+'"><div class="intro51">'+stamp51(i)+'<div><strong>'+r.name+'</strong><small>'+(lead?cities.length+' 城　'+compact(totals[i])+' 人':seen.has(i)?'已成历史':'尚未出现')+'</small></div>'+(lead?btn('定位','seek51',lead.id):'')+'</div><details '+(i===1&&lead?'open':'')+'><summary>'+r.why+'</summary><p>'+r.effect+'</p>'+cities.map(u=>line(btn(u.name,'local51',u.id),btn('第 '+(u.since+1)+' 天','story',u.chron.at(-1).e))).join('')+'</details></section>'
 }).join('');
 return h+item('世界编年史','返回','history')
}
function localPanel51(u,data){
 let r=ending51(u),key=u.pilot,idea=['赛博朋克','合成劳工','共生治理','生态营造','深空移居','记忆工程','蓝水网络','异星语义','边疆自治'];
 let h=line(btn('世界线','futures'),btn('定位','seek51',u.id));
 if(r)h+='<div class="path51" style="--signal:'+r.color+'"><div class="intro51">'+stamp51(u.fate)+'<div><strong>'+r.name+'</strong><small>'+r.place+'　'+(days(tick)-u.since)+' 天</small></div></div><p>'+r.effect+'</p></div>';
 h+=title('地方选择')+line('研究重点',chips(u.ideals.map(k=>idea[k]))||muted('尚在积累'));
 if(key>=0)h+=line('评估中',turns51[key].name);
 h+=line('人机矛盾',pc(u.rupture))+meter(u.rupture*100,'#ff8567')+line('扩张意愿',pc(u.ambition))+meter(u.ambition*100);
 if(u.mother!=null)h+=line('移民来源',data.towns[u.mother].name+'　'+u.lastVoyage+' 格');
 if(u.chron.length)h+=title('历史转折')+[...u.chron].reverse().map(e=>item(turns51[e.id].name,short(e.at),'story',e.e)+(e.loss?muted('死亡 '+compact(e.loss)+' 人　迁出 '+compact(e.evac)+' 人'):'')).join('');
 h+=title('前沿工程')+projects51.map((z,j)=>item(z.name,z.list[u.nx[j]-1]||'尚未应用','plab',j)).join('');
 return h
}
function labPanel51(id,data){
 let z=projects51[id],amount=b=>b.list.filter(k=>data.tech[k]).length;
 if(!z)return line(btn('知识志','knowledge'),btn('世界线','futures'))+projects51.map((b,i)=>item(b.name,amount(b)+' / 8','plab',i)+meter(12.5*amount(b))).join('');
 let h=item('前沿工程','全部','plab',-1)+box(chips([branches[z.a].name,branches[z.b].name])+'<p>'+z.effect+'</p>')+muted('第 5 级起需要供电与通信，第 6 级起还需地方重点投入。');
 return h+z.list.map((k,i)=>{let q=data.tech[k];return (q?item(k,data.towns[q.town].name,'story',q.e):line(k,muted('尚未发现')))+line(muted(branches[z.a].name+' '+(3+i)+'　'+branches[z.b].name+' '+(2+i)),muted(data.towns.filter(u=>u.pop&&u.nx[id]>i).length+' 城已采用'))}).join('')
}


function report(page,id,data){
 let a=data.people,t=data.towns,b=data.buildings,L=a.filter(p=>!p.dead),who=p=>data.names?.[p]||a[p]?.name||'佚名',where=i=>t[i]?.name||'荒野',h='',name='';
 let stat=data.stats;
if(page=='futures'){name='文明世界线';h=pathsPanel51(data)}
 if(page=='local51'){let u=t[id];name=u.name;h=localPanel51(u,data)}
 if(page=='plab'){name=projects51[id]?.name||'前沿工程';h=labPanel51(id,data)}
 if(page=='country'){
 let n=data.states[id];if(!n)return dismiss();name=n.name;h=countryPanel(n,data)+title('拓殖与演变')+data.towns.filter(u=>u.country==id&&u.pop).map(u=>item(u.name,(ending51(u)?.name||'扩张意愿 '+pc(u.ambition)),'local51',u.id)).join('')
 }
 if(page=='school5'){
 let z=branches[id];name=z.name;h=item('知识志','返回','knowledge')+box(line('交叉研究',fieldName(z.a)+' / '+fieldName(z.b))+line('实际影响',z.effect))+z.list.map((k,j)=>{let a=data.tech[k];return a?item(k,where(a.town)+'　'+short(a.t),'story',a.e):line(k,muted('尚未验证'))}).join('')
 }
 if(page=='family'){
  name=who(id)+'的家族';let seen=new Set;
  function branch(i,k){let z=a[i];if(!z||k>4||seen.has(i))return '';seen.add(i);
   return item('　'.repeat(k)+z.name,'第 '+z.gen+' 代'+(z.dead?'　已故':''),'person',i)+z.parents.map(p=>branch(p,k+1)).join('')}
  h=title('先辈')+branch(id,0)+title('子女')+a.filter(p=>p.parents.includes(id)).map(p=>item(p.name,'追溯','family',p.id)).join('')
 }
 if(page=='academy'){
  name=schools[id];h=item('知识志','返回','knowledge')+canon[id].map(k=>{let r=data.tech[k];return r?item(k,where(r.town)+'　'+short(r.t),'story',r.e):line(k,muted('尚未验证'))}).join('')
 }
 if(['religions','wonders','annals','space','wars','townstory'].includes(page)){
  name=({religions:'教派谱系',wonders:'世界奇观',annals:'文明通史',space:'星海志',wars:'战争与和约',townstory:where(id)+'地方志'})[page];
  h=historyMenu()+item('世界编年史','返回','history');
  if(page=='wars'){
 h+=line('累计阵亡',compact(data.fallen));
 for(let r of v.routes)if(r.war!=null){
   let a=v.towns[r.a],b=v.towns[r.b];
   h+=box(line(a.name,b.name)+line(compact(a.army),compact(b.army))+meter(100*a.army/max(1,a.army+b.army))+line(r.phase+'　'+(days(tick)-r.started)+' 天',btn('定位','goto',r.road[floor(r.road.length/2)]))+item(r.phase+' · 查看战报',data.archive[r.war]?.cause||'查看记录','story',r.war))
 }
 }if(page=='religions')h+=data.religions.map(f=>item(f.name,faithStyles[f.branch]+'　'+where(f.town),'faith',f.id)).join('')||muted('信仰仍在萌发');
  else if(page=='wonders')h+=data.wonders.map(w=>item(w.name,where(w.town)+'　'+w.state,'wonder',w.id)).join('')||muted('尚无奇观倡议');
  else if(page=='annals'){
   let end=data.archive.length-id;
   h+='<div class="strip">'+['纪事','外交','学术','革命','独立','统一','国际组织'].map(k=>'<button class="action" data-tag="'+k+'">'+k+'</button>').join('')+'</div><input id="chronSearch" autocomplete="off" style="width:100%;margin:10px 0" placeholder="查找人物、聚落或事件" aria-label="通史检索"><div id="chronRows">'+muted('共 '+data.archive.length+' 条重要记录')+excerpt(data.archive.slice(max(0,end-60),end));
   if(end>60)h+=item('更早的历史','下一页','annals',id+60);
   h+='</div>';show(name,h);let base=$('chronRows').innerHTML;
   document.querySelectorAll('[data-tag]').forEach(b=>b.onclick=()=>{const input=$('chronSearch');input.value=b.dataset.tag;input.dispatchEvent(new Event('input'))})
   $('chronSearch').oninput=e=>{let k=e.target.value.trim(),rows=data.archive.filter(u=>[u.txt,u.cause,u.tag,where(u.town),who(u.p),date(u.t),String(days(u.t)),...(t[u.town]?.aliases||[]),data.states[t[u.town]?.country]?.name,...(data.states[t[u.town]?.country]?.past||[])].some(t=>t?.includes(k)));
    $('chronRows').innerHTML=k?muted('匹配 '+rows.length+' 条'+(rows.length>90?'　仅显示最近 90 条':''))+excerpt(rows):base};return
  }else h+=excerpt(data.archive.filter(e=>page=='space'?['天象','星海'].includes(e.tag):page=='wars'?['吞并','割地','政权更替','停战','调停','外交','统一','独立','革命','宗教战争','领土冲突'].includes(e.tag):e.town==id))
 }
 if(page=='faith'){
  let f=data.religions[id];if(!f)return dismiss();name=f.name;h=item('教派谱系','返回','religions')+chips([faithStyles[f.branch],f.rite,short(f.t)])+item('创立者',who(f.founder),'person',f.founder)+item('发源地',where(f.town),'town',f.town);
  if(f.parent>=0)h+=item('分自',data.religions[f.parent].name,'faith',f.parent);
  h+=title('影响')+box(['维护正统，倾向限制公开实验。','支持历法、数学、文字与哲学。','赈济饥饿居民，支援地方粮仓。','崇尚克制，质疑实验性学说。'][f.branch])+title('在世信徒　'+L.filter(p=>p.religion==id).length)+t.filter(o=>o.religion==id).map(o=>item(o.name,'虔诚 '+round(o.faith*100)+'%','town',o.id)).join('')+title('分支')+data.religions.filter(j=>j.parent==id).map(j=>item(j.name,faithStyles[j.branch],'faith',j.id)).join('')
 }
 if(page=='wonder'){
  let w=data.wonders[id];if(!w)return dismiss();name=w.name;
  h='<canvas width="220" height="58" class="mural" id="mural"></canvas>'+line(chips([w.state,w.material,benefits[w.d]]),btn('定位','goto',cell(w)))+meter(w.work*100/w.goal)+muted(w.work+' / '+w.goal+' 份工　'+(w.why||''))+item('所在地',where(w.town),'town',w.town)+item('倡议者',who(w.patron),'person',w.patron)+item('重大节点','追溯','story',w.story)+item('所有奇观','查看','wonders');show(name,h);heroScene(w);return
 }
 if(page=='story'){
  let e=data.archive[id];if(!e)return dismiss();name=e.tag+'　'+short(e.t);
  h=(e.chapter?chips([e.chapter,e.branch]):'')+box('<b>'+e.txt+'</b><p>'+e.cause+'</p>');if(e.p!=null)h+=item('人物',who(e.p),'person',e.p);
  if(e.battle)h+=battlePanel(e.battle,data)
  if(e.town>=0)h+=item('地点',where(e.town),'town',e.town)+line(btn('定位','goto',cell(t[e.town])),btn('地方志','townstory',e.town));
  if(e.prev!=null)h+=title('前序记录')+eventItem(data.archive[e.prev]);
  h+=title('后续')+excerpt(data.archive.filter(k=>k.prev==id),6)+historyMenu()
 }


 if(page=='residents'){
  name='居民名册';h=grid([['人口',compact(data.count)],['代表人物',L.length],['出生',compact(stat.birth+data.ledger.birth)],['世代',data.gen]]);
  h+='<input id="filter" style="width:100%" placeholder="搜索姓名、聚落或职业" aria-label="搜索居民"><div id="roster"></div>';
  show(name,h);let draw=()=>{$('roster').innerHTML=L.filter(p=>(p.name+where(p.town)+(p.profession||roles[p.role])).includes($('filter').value)).map(p=>item(p.name+'　'+muted(where(p.town)),(p.profession||roles[p.role])+'　'+job(p),'person',p.id)).join('')};$('filter').oninput=draw;draw();return
 }
 if(page=='cities'){
  name='聚落与往来';h=(data.origins?title('三处起源 · 点击定位')+'<div class="strip">'+t.slice(0,3).map(o=>btn(o.name,'goto',cell(o))).join('')+'</div>':'')+councilPanel(data)+title('国家 · '+data.states.filter(n=>!n.end).length)+data.states.filter(n=>!n.end).map(n=>item(n.name,n.form,'country',n.id)).join('')+title('聚落')+grid([['聚落',t.filter(o=>o.pop).length],['迁居',stat.move],['运货',stat.trade]])+t.map(o=>item(o.name+'　'+muted(o.rule),o.type+'　'+compact(o.pop)+' 人','town',o.id)).join('')+title('交通')+data.routes.map(r=>'<p>'+where(r.a)+' ↔ '+where(r.b)+'　'+muted(r.mode+'　运量 '+r.flow+'　载重 '+(r.maxLoad||0)+'　速度 '+(r.speed||1).toFixed(1)+ (r.mode==='铁路'?'　铁路里程 '+r.range:r.mode==='航空'?'　航空半径 '+r.flight:r.sea?'　船舶航程 '+(r.ship||0):'　桥跨 '+(r.bridge||0))+(r.pact?'　盟约':'')+(r.aid?'　援助 '+r.aid:''))+'</p>').join('')
 }
 if(page=='town'){
  let q=t[id];if(!q)return dismiss();let list=b.filter(o=>o.town==id&&o.state!='废墟');
  name=q.name+'　'+q.type;
  h=line(chips([q.culture,q.rule]),btn('定位','goto',cell(q)))+grid([['人口',compact(q.census)],['代表人物',q.pop],['建筑',list.length],...(q.grid||q.load?[['发电',q.grid],['用电',q.load||0],['污染',floor(q.poll)]]:[])]);
  if(q.repair>0)h+=line('战后重建',meter(100-q.repair*1.25))
  if(q.id!==q.sovereign)h+=line('地方认同',pc(q.identity))+line('自治倾向',pc(q.autonomy))
  if(q.city){
   let z=q.city
   h+=title('街坊与生计')+grid([['地价指数',round(z.land*100)],['房租负担',pc(z.rent)],['通勤距离',z.commute+' 格']])+chips(z.org)
   h+=line('迁居压力',pc(z.need))+meter(z.need*100)
   h+='<details><summary>代表居民的生计</summary>'+Object.entries(z.classes).map(([k,v])=>line(k,v+' 人')).join('')+'</details>'
   if(z.last!=null)h+=item('沿着地方纪事回看',z.thread?'发展中':'已记述','story',z.last)
  }
  if(q.city?.voices){
   const labels=words('共济 自决 重商 尚武 守成 平权 排外 享乐 护林 崇技'),z=q.city
   h+=title(z.council)+line(labels[z.party]+'派',who(z.speaker))+chips(z.focus.map(fieldName))
   h+=line('寻租程度',pc(z.corruption))+line('知识交流',z.blocked?'技术封锁':'开放')
   h+='<details><summary>十派影响力</summary>'+z.voices.map((k,i)=>line(labels[i],pc(k))+meter(k*100)).join('')+'</details>'
  }
  h+=title('社会风气')+grid([['好战',pc(q.hawk??0)],['贪婪',pc(q.greed??0)],['义仓',q.hoard||0]])+muted('战争与饥荒推高好战倾向，贫富差距助长贪婪。议事、教育和法庭可以缓解。')
  h+='<details><summary>地方制度 · '+(q.customs?.length||0)+'</summary>'+(q.customs||[]).map(i=>line(riteInfo[i][0],riteInfo[i][1])).join('')+'</details>'
  h+=item('地方世界线',ending51(q)?.name||'扩张意愿 '+pc(v.towns[id].ambition),'local51',id);if(q.records.length>1){let rows=q.records.slice(-45);h+='<div class="row" style="height:54px;gap:3px;align-items:end">'+rows.map(row=>'<i style="background:#85e4be;border-radius:2px;flex:1;height:'+max(2,50*row[1]/max(...rows.map(z=>z[1])))+'px"></i>').join('')+'</div>'+muted('人口变化　每年记录一次')}
  let landmark=list.filter(j=>j.state=='使用').sort((a,b)=>plans[b.type].l-plans[a.type].l)[0];
  h=item(data.states[q.country].name,'查看国家','country',q.country)+h;
 h+=title(q.urban?'城市生活':'聚落生活')+chips([q.profession||q.specialty,q.schooling||'家庭',q.activityEnd>days(tick)?q.activity:'日常'])+grid([['劳动人口',compact(q.workerCount||0)],['老年人口',compact(q.elders)],['服役',compact(q.militia)]])+line('受教育比例',pc(q.edu))+meter(q.edu*100)+(era(q)>=3?line('低收入入学机会',pc(q.poorEdu))+line('失业率',pc(q.jobless)):'')+line('无信仰',pc(q.none))+line('承载条件',q.bottleneck||'发展中')+line('承载估计',compact(q.capacity||0));
 if(q.bilingual)h+=line('通用语言',q.bilingual);if(q.district?.length)h+=chips(q.district.map(x=>x.type+(x.ward&&x.condition<.3?'·荒废':'')));
 h+='<details><summary>自然生态</summary>'+grid(['林地','食草动物','捕食者','鱼群'].map((x,j)=>[x,round(q.species[j])]))+line('积雪 / 蓄水',pc(q.snowpack||0)+' / '+pc(q.aquifer??.5))+line('水情',q.waterCrisis||'平稳')+line('季风增湿',round((q.monsoon||0)*100)+'%')+line('山地雨影',pc(q.shadow||0))+line('寒期降温',(q.glacial||0).toFixed(1)+' ℃')+line('全球增温',data.heat.toFixed(2)+' ℃')+'</details>';
 h+='<details><summary>地方应用</summary>'+branches.map((z,i)=>line(z.name,muted(z.list[q.craft[i]-1]||'探索中'))).join('')+'</details>';
 if(q.war!=null)h+=item('动员与交战','查看战报','story',q.war)
  if(q.sovereign!==q.id)h+=line('地方自治诉求',pc(q.autonomy||0))+meter(100*(q.autonomy||0))
  h+=cityInfo(q,data)+item('协调者',who(q.leader),'person',q.leader)+chips(q.groups);
  h+=line('擅长',muted((q.expertise||[]).map(d=>domains[d]).join('、')));
  if(landmark)h+=item('地标',plans[landmark.type].name,'building',landmark.id);
  if(q.contacts?.length)h+=item('结盟',q.contacts.map(where).join('、'),'cities');
  let transit=data.cargo.filter(c=>c.to==id);
  if(transit.length)h+=title('在途补给')+transit.map(c=>line(where(c.from)+' 送来 '+c.k+' ×'+c.n,muted(short(c.due)+' 抵达'))).join('');
  if(Object.keys(q.sales||{}).length)h+=title('今日零售')+stockList(q.sales);
  h+=title('日常需求')+muted((q.need.length?'短缺 '+q.need.join('、'):'供需稳定')+'　'+(q.pipes?'供排水已通':'分散取水'))+title('当日产出')+stockList(q.production)+title('公共库存')+stockList(q.stock)+title('本地技艺');
  h+=domains.map((n,i)=>line(n,muted(tech[i][q.lv[i]-1]||'摸索中'))+meter(q.lv[i]/16*100)).join('');
  if(q.timeline?.length)h+='<details><summary>地方志　'+q.timeline.length+' 条</summary>'+q.timeline.map(e=>e.id!=null?eventItem(e):'<p>'+muted(short(e.t))+'　'+e.txt+'</p>').join('')+'</details>';
  h+=title('建筑')+list.slice().sort((a,b)=>a.type-b.type).map(o=>item(plans[o.type].name,o.state,'building',o.id)).join('')+title('居民')+L.filter(p=>p.town==id).map(p=>item(p.name,(p.profession||roles[p.role]),'person',p.id)).join('')
 }
 if(page=='building'){
  let o=b[0];if(!o)return dismiss();let d=plans[o.to??o.type];
  name=d.name+'　'+o.state;h=line(chips([d.form=='家'?'住宅':domains[d.d],tech[d.d][d.l-1]||'基础建造']),btn('定位','goto',cell(o)))+item('所属聚落',where(o.town),'town',o.town);
  h+=box('<b>'+o.reason+'</b>'+ (o.left>0?meter((1-o.left/o.total)*100)+muted('还需 '+o.left+' 份工'):meter(o.dur)+muted('维护状态 '+round(o.dur)+'%'))+'<p>建材　'+recipe(o.cost)+'</p>');
  if(d.form!='家')h+=title('生产')+'<p>'+(recipe(d.input)||'利用当地条件')+' → '+recipe(d.output)+'</p>'+muted(o.on?'运行中':o.why||o.state);
  h+=title('建筑内')+(L.filter(p=>p.inside===id).map(p=>item(p.name,p.profession,'person',p.id)).join('')||muted('暂无代表人物'));h+=title('沿革')+o.notes.slice().reverse().map(([n,txt])=>'<p>'+short(n)+'　'+txt+'</p>').join('')+title('住户与工人')+L.filter(p=>p.work==id||p.home==id).map(p=>item(p.name,(p.profession||roles[p.role]),'person',p.id)).join('')+title('建设者')+Object.keys(o.helpers).map(i=>item(who(i),'查看','person',i)).join('')
 }
 if(page=='supply'){
  name='物资与用途';let keys=Object.keys(data.goods),goodsName=keys[id],producers=plans.filter(d=>d.output.some(([k])=>k==goodsName)),consumers=plans.filter(d=>d.input.some(([k])=>k==goodsName));
  h=line('<b class="accent">'+goodsName+'</b>',btn('知识志','knowledge'))+title('本地库存');
  h+=t.filter(x=>x.stock[goodsName]>0).map(x=>item(x.name,x.stock[goodsName]+' 份','town',x.id)).join('')||muted('尚无结余');
  let display=d=>{let match=b.find(x=>x.type==d.id&&x.state=='使用');return item(d.name,recipe(d.input||[])+' → '+recipe(d.output),match?'building':'domain',match?.id??d.d)};
  h+=title('供应')+(producers.map(display).join('')||muted('采集或回收'));
  h+=title('使用')+(consumers.map(display).join('')||muted(foodSet.includes(goodsName)?'分食、聚餐或养育后代':'聚落服务、储备或交换'));
 }
 if(page=='knowledge'){
  name='文明知识志';h=grid([['累计发现',Object.keys(data.tech).length],['建筑类型',new Set(b.map(z=>z.type)).size],['物资',Object.keys(data.goods).length]])+item('前沿工程',sum(projects51,z=>z.list.filter(k=>data.tech[k]).length)+' / 128','plab',-1);
  for(let i=0;i<12;i++){
   let n=tech[i].filter(j=>data.tech[j]).length;
   h+=item(domains[i]+'　'+muted(effects[i]),n+' / 16','domain',i)+meter(n*6.25)
  }
  h+=title('交叉学科')+branches.map((z,i)=>item(z.name,z.list.filter(k=>data.tech[k]).length+' / '+z.list.length,'school5',i)).join('');h+=title('学术与思想')+schools.map((n,i)=>item(n,canon[i].filter(k=>data.tech[k]).length+' / 16','academy',i)).join('');h+=title('已识别物资')+Object.keys(data.goods).map((n,i)=>btn(n,'supply',i,'tag')).join('');
 }
 if(page=='domain'){
  name=domains[id]+'　'+effects[id];h=item('知识志','返回','knowledge');
  tech[id].forEach((k,j)=>{let u=data.tech[k];let unlock=plans.filter(d=>d.l==j+1&&d.d==id);
   h+=box(line('<b class="'+(u?'accent':'muted')+'">'+k+'</b>',muted(u?'第 '+(days(u.t)+1)+' 天':'尚未发现'))+(u?item(who(u.p),where(u.town),'person',u.p):'')+chips(unlock.map(b=>b.name))+muted(unlock.length?'可建设':'改善'+effects[id]))
  })
 }
 if(['issues','recent','history'].includes(page)){
  name='世界编年史';h='<div class="nav">'+['recent','history','issues'].map((id,i)=>btn(['近况','里程碑','纠纷'][i],id,0,id===page?'active':'')).join('')+'</div>';
  h+=historyMenu();if(page=='issues'){
   h+=grid([['争议',stat.disputes],['解决',stat.resolve],['停工',L.filter(p=>p.strike>tick).length]])+data.issues.slice().reverse().map(u=>box(line(who(u.a)+' 与 '+who(u.b),'<span class="'+(u.end?'accent':'red')+'">'+u.stage+'</span>')+muted(short(u.when)+'　'+where(u.town)) +'<p>起因　'+u.reason+'　支持者 '+u.support.length+' 人</p>'+btn('查看当事人','person',u.a))).join('');
   if(!data.issues.length)h+=muted('近期没有纠纷。')
  }else{
   h+=grid([['交谈',stat.talk],['迁居',stat.move],['改建',stat.upgrade]])+(page=='recent'?data.log:data.archive.slice(-60).reverse()).map(e=>item('<span class="accent">'+e.tag+'</span>　'+e.txt,short(e.t),e.id!=null?'story':e.p!=null?'person':e.town>=0&&e.town!=null?'town':'none',e.id??e.p??e.town)).join('')
  }
 }
 show(name,h)
}

async function fingerprint(data){
 let b=new Uint8Array(data),h=2166136261;
 for(let i=0;i<b.length;i++)h=Math.imul(h^b[i],16777619);
 return (h>>>0).toString(36)
}
async function pack(req){
 let bytes=new TextEncoder().encode(req.data);
 delete req.data;
 req.zip=typeof CompressionStream!='undefined';
 req.bytes=req.zip?await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer():bytes.buffer;
 req.check=await fingerprint(req.bytes);
 return req
}
async function unpack(r){
 if(r.data)return r.data;
 if(!r.bytes||await fingerprint(r.bytes)!=r.check)throw Error('校验失败');
 let stream=new Blob([r.bytes]).stream();return new Response(r.zip?stream.pipeThrough(new DecompressionStream('gzip')):stream).text()
}
function encoderThread(){
 let chain=Promise.resolve();
 function handle({data:r}){
  if(r.port){r.port.onmessage=handle;return}
  chain=chain.then(async()=>{if(r.type=='open'){let text=await unpack(r);postMessage({type:'loaded',ticket:r.ticket,text})}
   else{await pack(r);postMessage(r,[r.bytes])}}).catch(()=>postMessage({type:'fail',mode:r.mode,ticket:r.ticket,slot:r.slot}))
 }
 onmessage=handle
}
const launchedAt=Date.now();let codec=null,opened=new Map(),openSeq=0,writing=false,started=false,booting=true,firstLaunch=0,returnView=null,atHome=false,hiddenStamp=null,roll=0,pendingTicks=0,replayTo=0,caught=null,broken=false,noticeAt=0,readSeq=0,loadingFile=false;
const headKey='isle50:last',journalKey=k=>'isle50:journal:'+k;
function localRead(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function localWrite(k,a){try{localStorage.setItem(k,JSON.stringify(a));return true}catch{return false}}
function activeSlot(){try{return sessionStorage.getItem('isle50:slot')||localRead(headKey)?.slot||sessionStorage.getItem('isle-active5')}catch{return localRead(headKey)?.slot}}
function trackSlot(k){localWrite(headKey,{slot:k});try{sessionStorage.setItem('isle50:slot',k)}catch{}}
function cameraData(){
 return {x:cx,y:cy,scale,layer,speed,run:caught?caught.resume:run&&!modal,pid,tab,tracking,playing,volumes:[...volumes],mode:perfMode,fx,labels}
}
function journal(isAway=false){
 if(!v||!autoSave||!db||broken)return;
 let at=Date.now(),x={slot,seed,t:tick,at,away:isAway?hiddenStamp?.at||at:0,camera:cameraData(),replay:max(replayTo,tick),owed:pendingTicks+(caught?max(0,skipTo-max(tick,replayTo)):0)};
 if(isAway&&hiddenStamp){x.camera.run=caught?caught.resume:hiddenStamp.running;if(!hiddenStamp.running)x.away=0}
 localWrite(journalKey(slot),x);noticeAt=at
}
function codecInit(){
 try{
 let u=URL.createObjectURL(new Blob([[fingerprint,pack,unpack,encoderThread].map(f=>f.toString()).join('\n')+'\nencoderThread()']));
 codec=new Worker(u);URL.revokeObjectURL(u);
 codec.onmessage=({data:r})=>{
  if(r.ticket){opened.get(r.ticket)?.(r.text);opened.delete(r.ticket)}
  else if(r.type=='fail')writeError();else commitRecord(r)
 };codec.onerror=()=>{for(let fn of opened.values())fn(null);opened.clear();codec.terminate();codec=null;writeError()}
 }catch{codec=null}
}
function attachPort(){
 if(!codec)return;
 let pipe=new MessageChannel();codec.postMessage({port:pipe.port1},[pipe.port1]);worker.postMessage({kind:'port',port:pipe.port2},[pipe.port2])
}
function writeError(){writing=false;lastSave=Date.now();toast('未能保存　上次记录仍保留，请导出备份',6000)}
function storage(){
 codecInit();
 let req;function noStorage(){if(started)return;autoSave=false;atHome=true;if(activeSlot())return recoverPrompt('原世界的存储暂时无法访问，请重试。');start(randomSeed())}
 try{req=indexedDB.open('IsleChronicles5',1)}catch{return noStorage()}
 req.onupgradeneeded=()=>req.result.createObjectStore('worlds',{keyPath:'slot'});
 req.onerror=noStorage;req.onblocked=()=>recoverPrompt('本机存档暂时无法打开，请关闭其他标签页再重试。');
 req.onsuccess=async()=>{
  db=req.result;if(started)return;
  let id=activeSlot();if(id){await loadSlot(id,true);return}
  let rows=await savedRows();
  if(rows.length){let last=rows.find(r=>r.mode=='auto')||rows[0];await loadSlot(last.slot,true)}
  else start(randomSeed())
 }
}
function savedRows(){
 return new Promise(resolve=>{
 let rows=[],cursor=db.transaction('worlds').objectStore('worlds').openCursor();
 cursor.onerror=()=>{recoverPrompt('无法读取存档目录')};
 cursor.onsuccess=()=>{let p=cursor.result;if(!p)return resolve(rows.sort((a,b)=>b.at-a.at));
 if(!p.key.includes('~')){let {at,t,slot,seed,mode}=p.value;rows.push({at,t,slot,seed,mode})}p.continue()}
 })
}
async function saves(){
 if(!$('saves')||modal!='settings')return;
 if(!db){$('saves').textContent='此打开方式不支持本地存储，请使用导出。';return}
 let rows=await savedRows();if($('saves')&&modal=='settings')$('saves').innerHTML=rows.map(r=>item('群岛 '+r.seed+'　'+days(r.t)+' 天',r.slot==slot?'恢复快照':'载入','load',r.slot)).join('')||muted('每 10 秒记进度，定期保存完整快照。')
}
function save(mode){
 if(!v)return;
 if(mode=='auto'){if(writing||broken||!db||!autoSave)return;writing=true;journal(sleeping)}
 msg('save',{mode,slot:mode=='copy'?randomSlot():slot,camera:cameraData(),at:Date.now()});lastSave=Date.now()
}
function storeSave(r){
 if(r.mode=='export'){
  let url=URL.createObjectURL(new Blob([r.data],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='浮屿纪-'+r.seed+'-'+days(r.t)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);return
 }
 if(codec)codec.postMessage(r);else pack(r).then(commitRecord).catch(writeError)
}
function commitRecord(r){
 if(!db)return writeError();
 let tx=db.transaction('worlds','readwrite'),box=tx.objectStore('worlds'),id=r.slot;
 let one=box.get(id),two=box.get(id+'~1'),ok=false;
 two.onsuccess=()=>{
  let a=one.result,b=two.result;if(a&&a.at>r.at)return;
  if(b)box.put({...b,slot:id+'~2'});if(a)box.put({...a,slot:id+'~1'});
  box.put(r);ok=true
 };
 tx.oncomplete=()=>{
  if(r.mode=='auto'&&id==slot){writing=false;if(ok&&autoSave){trackSlot(id);journal(sleeping)}}
  if(r.mode=='copy')toast('独立副本已保存');saves()
 };tx.onabort=writeError
}
function fetchRecord(id){
 return new Promise(resolve=>{let q=db.transaction('worlds').objectStore('worlds').get(id);q.onsuccess=()=>resolve(q.result);q.onerror=()=>resolve(null)})
}
function decodeRecord(r){
 if(!codec||r.data)return unpack(r);
 return new Promise(res=>{let ticket=++openSeq;opened.set(ticket,res);codec.postMessage({...r,ticket,type:'open'},[r.bytes])})
}
function recoverPrompt(reason){$('birth').hidden=true;
 broken=true;run=false;busy=false;
 show('存档恢复',box(reason)+muted('旧记录已保留。可重试、选择其他存档或新建独立世界。')+'<div class="strip">'+btn('重试','retry')+btn('选择存档','manage')+btn('新世界','diceStart')+'</div>','recover')
}
async function loadSlot(id,resuming){
 if(!db)return recoverPrompt('本地存储不可用');
 let n=++roll;
 for(let suffix of ['','~1','~2'])try{
  let r=await fetchRecord(id+suffix);if(!r)continue;
  let text=await decodeRecord(r);if(n!=roll)return;if(!text)continue;
  let data=validateSave(text);if(!data)continue;
  let a=resuming&&localRead(journalKey(id));
  if(!a||a.seed!=r.seed||a.t<r.t||a.at<r.at||!Number.isSafeInteger(a.t))a={camera:r.camera,t:r.t,at:r.at};
  returnView={...a,fallback:!!suffix};
  start(data.seed,data,suffix||r.mode!='auto'||data.revision!=50?null:id);return
 }catch{}
 if(n==roll)recoverPrompt('未找到可校验的快照，未覆盖原存档。')
}
function restoreCamera(){
 let a=returnView;returnView=null;
 let q=a?.camera;
 if(q){
  cx=q.x;cy=q.y;scale=q.scale;camera();setLayer(q.layer);setSpeed(q.speed);run=q.run;
  if(q.pid>=0&&v.people.some(p=>p.id==q.pid)){selectPerson(q.pid);tab=q.tab;tracking=q.tracking;scale=q.scale}
  defaults.forEach((d,i)=>{
   volumes[i]=Number.isFinite(q.volumes?.[i])?clamp(q.volumes[i]):d
   if(i===defaults.length-1)studio?.refresh()
  })
  if(q.mode!=null)perfMode=q.mode;fx=q.fx??true;labels=q.labels??true;
  if(q.playing&&!playing)$('sound').click()
 }
 if(a){
  toast(a.fallback?'最近快照损坏　已从备份恢复':'已恢复上次世界');
  replayTo=max(tick,a.t,a.replay||0);
  addOffline(a.away||0,q?.run,q?.speed||1,a.owed||0,launchedAt)
 }
}
function addOffline(at,wasRunning,pace,owed=0,until=Date.now()){
 let delta=at&&wasRunning?Math.floor(max(0,until-at)*pace*.0008):0;
 let due=delta+owed,now=min(240*D,due);
 pendingTicks+=due-now;
 if((now||replayTo>tick)&&v.count){
  caught={before:v.count,from:max(replayTo,tick),resume:!!wasRunning,day:days(tick)};
  storyStop=false;skipTo=max(tick,replayTo)+now;carry=0;run=true;update()
 }
 pendingUI()
}
function pendingUI(){
 let el=$('debt');el.hidden=!(pendingTicks>0)&&!caught;
 el.textContent=caught?'Ⅱ　补算 '+Math.ceil(max(0,skipTo-tick)/D)+' 天':'▶　续算 '+Math.ceil(pendingTicks/D)+' 天'
}
function catchDone(interrupted=false){
 let o=caught;if(!o)return;
 if(interrupted&&busy){o.stop=true;return}if(interrupted)pendingTicks+=max(0,skipTo-max(tick,replayTo));
 caught=null;skipTo=0;carry=0;replayTo=0;run=!interrupted&&o.resume&&!!v.count;
 let n=v.count-o.before,e=v.lastStory;
 toast((interrupted?'已中止':'已补算 '+max(0,days(tick-o.from))+' 天')+'　人口 '+(n>=0?'+':'')+n+(e&&days(e.t)>=o.day?'　'+e.txt:''),5000);
 pendingUI();update();journal()
}
function continueAway(){
 if(caught){if(tick<replayTo)return toast('正在恢复已保存进度');catchDone(true);return}
 if(!pendingTicks||busy)return;
 let n=pendingTicks;pendingTicks=0;addOffline(0,run,speed,n)
}


function validateSave(text){
 try{
  let data=JSON.parse(text);
  if(!Array.isArray(data.states)||!data.ledger||![5].includes(data.version)||data.version==5&&(!Array.isArray(data.archive)||!Array.isArray(data.wonders)||!Array.isArray(data.religions))||!Number.isInteger(data.seed)||!Number.isInteger(data.t)||!data.people?.length||!Array.isArray(data.towns)||!Array.isArray(data.buildings)||!Array.isArray(data.issues)||!Array.isArray(data.cargo)||!Array.isArray(data.moves)||!data.goods||!data.stocks||!data.wear||data.seed<1||data.seed>99999998||data.t<16||data.towns.some((t,i)=>t.id!==i||!t.stock||t.lv?.length!==12||!t.services||!t.mines)||data.routes.some(r=>!data.towns[r.a]||!data.towns[r.b]||!Array.isArray(r.road))||!data.stats||!data.routes||!data.history||!data.tech||/[<>&]/.test(text)||/\\u00(?:3c|3e|26)/i.test(text)||data.people.some((p,i)=>p.id!==i||p.tr?.length!==5||p.skills?.length!==12||!Array.isArray(p.mem)||!Array.isArray(p.belief)||!Array.isArray(p.path)||!Array.isArray(p.parents)||!Array.isArray(p.dialog)||!p.rel||!p.exp||p.town>=data.towns.length||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.x>=(data.legacy?1536:3072)||p.y<0||p.y>=(data.legacy?1008:2016))||data.buildings.some((b,i)=>b.id!==i||!plans[b.type]||!data.towns[b.town]))throw Error();
  return data
 }catch{return null}
}
function restore(text,id){
 let data=validateSave(text);if(!data)return toast('无法载入，请选择浮屿纪 5.x / 6.x 存档。');
 start(data.seed,data,null)
}
let resourceFilter=-1,perspective=-1,favourites=localRead('isle50:pins')||[1,3,5],sleepMode=!!localRead('isle50:lullaby');
const compact=n=>n>=1e8?+(n/1e8).toFixed(2)+'亿':n>=10000?+(n/1e4).toFixed(1)+'万':n,pc=n=>round((n||0)*100)+'%';
function stage(p,label,a){if(p==2)$('globe5').hidden=false;
 $('birth').hidden=false;$('stageName').textContent=label;$('percent').textContent=p+'%';$('advance').style.width=p+'%';
 let c=$('globe5').getContext('2d');c.fillStyle='#143947';c.fillRect(0,0,192,126);
 if(a)for(let i=0;i<a.length;i++){let y=floor(i/192);rect(c,i%192,y,1,1,a[i]?palette[a[i]]:randCell(i,seed)>.97?'#276876':'#195065')}
}
function mapMenu(){
 let content='',sets=['自然','城市','国界','社会','经济','国际'];
 [[0,4,9,10],[3,11,12],[5,13,14],[2,6,8],[1,7,15],[16,17,18,19]].forEach((row,j)=>{
 content+=title(sets[j])+'<div class="strip">'+row.map(i=>btn(glyph(i%9)+layerNames[i],'view',i,i==layer?'action primary':'action')).join('')+'</div>'
 });
 show('观察图层',line('当前　'+layerNames[layer],btn(favourites.includes(layer)?'移出常用':'收藏图层','pin',layer))+content,'maps')
}
function tools5(){
 let indexes=[0,...favourites.filter(i=>i>0).slice(-5)];
 $('layers').innerHTML=indexes.map(i=>'<button data-act="view" data-num="'+i+'" class="'+(i==layer?'active':'')+'" aria-label="'+layerNames[i]+'" title="'+layerNames[i]+'">'+glyph(i%9)+'</button>').join('')+'<button data-act="maps" title="全部图层" aria-label="全部图层"><svg class="glyph" viewBox="0 0 16 16" fill="currentColor"><path d="M1 4L8 1L15 4L8 7ZM1 7L8 10L15 7V9L8 12L1 9ZM1 11L8 14L15 11V13L8 16L1 13Z"/></svg></button>';
 $('legend').hidden=layer!=1;
 if(layer==1)$('legend').innerHTML=btn(glyph(1)+(resourceFilter<0?'优势资源':raw[resourceFilter]),'filterOre')+btn(perspective<0?'自然':'已知','filterOre')
}
function orePanel(){
 show('资源视角',title('认知范围')+'<div class="strip">'+btn('自然储量','pov',-1,perspective<0?'action primary':'action')+[...new Map(v.towns.map(t=>[t.country,t])).values()].filter(t=>t.pop).map(u=>btn(u.nation,'pov',u.country,perspective==u.country?'action primary':'action')).join('')+'</div>'+title('筛选')+'<div class="strip">'+['优势资源',...raw].map((n,i)=>btn(n,'ore',i-1,i-1==resourceFilter?'action primary':'action')).join('')+'</div>')
}
function owner(q){
 if(!v||!geo||geo.z[cell(q)]<3)return;
 let near,score=0;
 for(let t of v.towns)if(t.pop){
 let d=dist(q,t);if(d>t.radius*1.1)continue;
 let cost=1+abs(geo.e[cell(q)]-geo.e[cell(t)])*.009+(geo.z[cell(q)]==7?.6:0);
 let weight=t.radius-d*cost+(v.cover[cell(q)]?4:0);if(weight>score){near=t;score=weight}
 }return near
}
const pigments=words('#d67389 #57c8d9 #3f996f #bbaca2 #d78458 #d48571 #dfa35b #6c6485 #8b699c #cee8ea #90afb7 #fff3dd #e6d579 #cca56a #b2cc74 #c1a7ea');
function oreAt(q){
 let x=round(q.x),y=round(q.y);if(y<0||y>=H)return;
 let i=(x+W)%W+y*W;if(!geo.z[i])return;
 let base=geo.ore[i]||3,d=geo.grove[i],k=geo.z[i]<=2?1:d>145?2:geo.z[i]==6?3:geo.rain[i]>135&&d<55?0:base;
 if(resourceFilter>=0){if(resourceFilter==base||resourceFilter==k)k=resourceFilter;else return}
 let own=owner(q),eye=perspective<0?own:v.towns.find(u=>u.country==perspective&&u.pop);
 let known=!!eye&&(perspective<0||own&&own.country==perspective||dist(q,eye)<eye.radius*2)&&(k<4||eye.known>=min(14,k-3));
 if(perspective>=0&&!known)return;
 let g=clamp(.57+noise(x,y,24,seed+k)*.8),remaining=k>=4?own?.mines?.[raw[k]]:undefined;
 if(k==2&&!mapForest(i))g=0;
 if(remaining===0)g=0;
 return {k,g,remaining,known,own}
}
function oreTip(q){
 let o=oreAt(worldPoint(q.x,q.y));if(!o)return perspective>=0?'未勘明或无该资源':'暂无优势资源';
 return raw[o.k]+'　丰度 '+pc(o.g)+'　'+(o.remaining!=null?'辖区余量 '+compact(o.remaining):o.k==2?'林地':'区域估计')+'　'+(o.known?'已认识':'未勘明')+'　'+(o.g>.7?'易开发':'成本较高')
}
let maskKey='',maskCanvas;
function mask5(){
 let key=[layer,seed,ox,oy,scale,vw,vh,resourceFilter,perspective,floor(days(tick)/(fast()?36:6))].join('/');
 if(maskKey!==key){
 let w=min(370,Math.ceil(vw/5)),h=min(240,Math.ceil(vh/5)),c=canvas(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let q=worldPoint(i*vw/w,j*vh/h),idx=cell(q);if(q.y<0||q.y>=H||!geo.z[idx])continue;
 let col='',a=.49;
 if(layer==1){let o=oreAt(q);if(!o||!o.g)continue;col=pigments[o.k];a=.32+o.g*.48}
 else if(layer==9){col=palette[geo.z[idx]]}
 else if(layer==10){col=geo.grove[idx]>110?'#31805e':'#ecbc73'}
 else{let u=owner(q);if(!u)continue;col=layer==19?(ending51(u)?.color||'#475465'):layer==5?u.flag:layer==13?colors4[u.dial]:layer==14?colors4[u.lang.charCodeAt(0)%6]:layer==17&&u.war!=null?'#ed5854':u.color;
 if(layer==11||layer==12||layer==15){col=['#538189','#68b383','#e8cf6e','#df8549','#b0453f'][clamp(floor((layer==11?Math.log10(u.pop)/7:layer==12?u.edu:min(1,u.grid/40))*5),0,4)]}
 }
 c.globalAlpha=a;rect(c,i,j,1,1,col)
 }
 maskCanvas=c.canvas;maskKey=key
 }
 ctx.drawImage(maskCanvas,0,0,vw,vh)
}
function metricLabel(u){
 return layer==19?(ending51(u)?.name||'演化中'):layer==12?pc(u.edu):layer==13?u.culture:layer==14?u.lang:layer==15?round(u.grid)+' 电':layer==16?u.nation:layer==17?(u.war!=null?'交战':'和平'):layer==18?pc(u.sentiment):compact(u.pop)
}
function atmosphere(t){
 if(!fast()&&fx&&scale>.16){
 for(let x=0;x<vw;x+=152)for(let y=0;y<vh;y+=152){
 let p=worldPoint(x+76,y+76);if(p.y<0||p.y>=H)continue;
 let a=climateAt(geo,cell(p),seed,days(tick)),rain=a.sky=='阵雨';
 if(!rain&&a.sky!='落雪')continue;
 for(let i=0;i<(quality()?5:12);i++)rect(ctx,x+((i*127+y*23-t*27)%152+152)%152,y+(i*43+x*12+t*(rain?226:34))%152,2,rain?8:3,rain?'#d9f7ff8b':'#fffde8d7')
 }}
 for(let r of v.routes){
 if(r.war!=null||layer==17&&r.phase){

 if(r.war!=null&&r.road?.length){
  ctx.save();ctx.strokeStyle='#ffd6a3';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath()
  let last
  for(const i of r.road){
   const q=screen(pos(i))
   if(!last||abs(q.x-last.x)>W*scale*4)ctx.moveTo(q.x,q.y)
   else ctx.lineTo(q.x,q.y)
   last=q
  }
  ctx.stroke();ctx.restore()
 }

 }
 if(r.mode=='航空'&&r.war==null&&r.last&&r.last+14*D>tick&&!fast()){
 let a=screen(v.towns[r.a]),b=screen(v.towns[r.b]),f=1-abs(1-(t/14+r.a*.37)%2);
 ctx.save();ctx.translate(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));rect(ctx,-9,-2,18,4,'#fffada');rect(ctx,0,-9,3,18,'#fffada');rect(ctx,-7,-5,3,10,'#dddcca');ctx.restore()
 }
 }
}

function marker51(c,x,y,id,time){
 let hue=turns51[id].color,deep='#171d38',edge='#535276',aqua='#5de8f9',paper='#f7f3ce',pulse=round(sin(time*2)*2);
 const R=(a,b,w,h,f)=>rect(c,x+a,y+b,w,h,f),O=(a,b,w,h,f)=>oval(c,x+a,y+b,w,h,f);
 O(1,0,26,6,'#17243860');R(-19,-5,38,6,deep);R(-18,-5,36,2,hue);
 if(id==0){
 for(let [a,h] of [[-17,36],[6,44],[-7,57]]){
 R(a,-h,13,h-6,deep);R(a+2,-h+2,7,h-9,'#393457');R(a,-h,13,2,a>0?hue:aqua);
 for(let j=6;j<h-8;j+=6)R(a+2,-h+j,7,2,(j/6+floor(time))%4?hue:aqua)
 }
 R(1,-68,1,12,aqua);R(0,-69,3,3,paper);R(-15,-31,20,11,'#82298a');R(-13,-30,16,9,hue);
 for(let j=0;j<3;j++)R(-11+5*j,-28,2,5,paper)
 }else if(id===1||id===8||id===9){
 for(let j of [-13,6]){R(j,-24,8,19,deep);R(j+2,-19,4,9,edge);R(j,-9,8,2,hue)}
 R(-18,-33,36,15,deep);R(-16,-33,32,7,edge);R(-10,-45,20,14,deep);R(-8,-45,16,5,edge);
 R(-7,-38,14,3,id===9?'#606071':hue);R(-3,-27,6,6,hue);R(-1,-25,2,2,paper);
 for(let j of [-23,16]){R(j,-30,8,17,deep);R(j+1,-28,6,4,hue);R(j+2,-20,4,3,edge)}
 if(id===1)for(let j=0;j<8;j++){let a=j*23%44-22,h=(time*17+j*13)%26;R(a,-32-floor(h),2,3,j%2?hue:paper)}
 }else if(id===3||id===6){
 for(let j=0;j<3;j++){let a=[-11,12,0][j],h=j==2?-30:-16;
 R(a-6,h,13,-h-6,deep);O(a,h,12,10,edge);O(a,h-1,11,9,hue);R(a-4,h-7,5,2,paper);R(a-12,h+4,25,3,deep)}
 R(-19,-9,40,2,hue);R(-2,-24,4,18,edge)
 }else if(id===4||id===10){
 R(-6,-48,13,43,deep);R(-4,-45,7,38,edge);R(2,-52,2,46,hue);R(-1,-61,1,17,paper);
 for(let j=0;j<3;j++){let k=-40+j*13;O(0,k,17,6,deep);O(0,k-3,16,5,hue);O(0,k-4,8,3,edge);R(-10,k,6,1,paper)}
 R(-2,-57+pulse,4,3,hue)
 }else{
 for(let j of [-12,0,12]){R(j-4,-23,9,17,deep);R(j-2,-21,4,11,edge)}
 for(let j=0;j<3;j++){R(-18+j*3,-9-j*4,36-j*6,3,hue)}
 for(let j=0;j<13;j++){let h=12-abs(j-6)*2;R(-h-2,-48+j*2+pulse,h*2+5,2,deep);R(-h,-48+j*2+pulse,h+1,2,hue);R(0,-48+j*2+pulse,h+1,2,edge)}
 R(-2,-37+pulse,4,4,paper);R(-18,-34,36,1,hue)
 }
}
let pict51={};
function stamp51(i){
 if(!pict51[i]){let c=canvas(58,74);marker51(c,29,71,i,1);pict51[i]=c.canvas.toDataURL()}
 return '<img alt="" class="tower51" src="'+pict51[i]+'">'
}
function paint51(c,u,t){
 if(!u.beacon||u.fate<0||!u.pop)return;
 marker51(c,u.beacon.x*8,u.beacon.y*8,u.fate,fast()||!fx?0:t);
 if(u.fate===1||u.fate===8)for(let j=0;j<4;j++){
 let x=round(u.x*8+sin(j*1.7)*65),y=round(u.y*8+cos(j*1.7)*47+(fast()?0:sin(t*2+j)*3));
 rect(c,x-5,y-10,10,11,'#262742');rect(c,x-6,y-15,12,7,'#46445d');rect(c,x-4,y-13,8,2,'#ff875e');rect(c,x-2,y-3,4,5,'#77788d')
 }
}
function neon51(c,b,time){
 let id=v.towns[b.town].fate;
 if(id!==0&&id!==1&&id!==8||b.state!='使用')return;
 if(b.type<5||b.type>7){
  if(id===0&&b.id%3!==1){
   let x=b.x*8,y=b.y*8,g=b.id%2?'#83faff':'#ff88de';
   rect(c,x-8,y-12,17,10,'#131731c4');rect(c,x-9,y-13,19,2,'#28203f');rect(c,x-8,y-13,16,1,g);
   for(let k=-6;k<7;k+=4)rect(c,x+k,y-10,2,4,k==2?'#cb44ff':g);
   if(b.id%4===0){rect(c,x+7,y-19,5,14,'#381c4b');for(let j=0;j<3;j++)rect(c,x+8,y-18+4*j,3,2,g)}
  }return
 }
 let x=b.x*8,y=b.y*8,h=20+(b.type-5)*14,ink=id===0?(b.id%2?'#61f5ff':'#ff73de'):'#ff8058';
 rect(c,x-9,y-h,18,2,ink);rect(c,x+7,y-h,2,h-6,ink+'bd');
 for(let j=5;j<h-4;j+=6)rect(c,x-6,y-j,8,1,ink);
 if(id===0&&b.id%3){rect(c,x-12,y-h+3,6,14,'#333257');for(let j=0;j<3;j++)rect(c,x-11,y-h+4+4*j,4,2,j===(fast()?0:floor(time*1.5)%3)?'#fffadd':ink)}
}


function scenes(c,visible,t){
 for(let u of v.towns){
 if(!visible(u.x*8,u.y*8,380))continue;
 if(fx&&!fast()&&!quality()&&u.animals?.[1]>3){
 for(let j=0;j<3;j++){
 let x=round(u.x*8+136+8*j+sin(t*.38)*10),y=round(u.y*8+52+cos(t*.5+j)*5);
 if(geo.z[cell({x:x/8,y:y/8})]<3)continue;
 oval(c,x,y,4,1,'#22352b66');rect(c,x-3,y-5,6,4,'#d59860');rect(c,x+2,y-7,3,3,'#754d3d');rect(c,x-2,y-2,1,3,'#684938')
 }}
 for(let b of u.district||[]){
 if(b.ward){drawWard(c,b,u,t);continue}
 let x=b.x*8,y=b.y*8,i=words('机场 体育场 中央车站 高架桥 地铁站 展览馆 金融塔 大剧院 未来社区 商业街 学院 公园 仓库 码头 航天中心').indexOf(b.type);
 let light=isNight()?'#ffc875':'#d5e8e1';
 if(i==0){
 rect(c,x-32,y-10,68,14,'#626574');for(let j=-28;j<32;j+=8)rect(c,x+j,y-4,4,1,'#fffbd3');
 rect(c,x-9,y-24,18,10,light);rect(c,x-12,y-26,23,4,'#85aabd');rect(c,x+12,y-31,4,21,'#e6dbc2');rect(c,x+10,y-32,8,4,'#517583')
 }else if(i==1||i==11){
 oval(c,x,y-6,20,13,'#4c5257');oval(c,x,y-8,19,12,i==1?light:'#628f60');oval(c,x,y-8,13,7,'#70a866');rect(c,x-10,y-8,20,1,light)
 }else{
 let h=i==6?58:i==14?40:10+2*(i%6);
 rect(c,x-13,y-h,26,h,'#42566a');rect(c,x-12,y-h,17,h,light);
 for(let r=4;r<h;r+=5)for(let j=-10;j<11;j+=5)rect(c,x+j,y-r,3,3,isNight()?'#f6b266':'#6595ad');
 rect(c,x-14,y-h,28,4,u.flag);rect(c,x,y-h-8,1,8,'#343d40');rect(c,x+1,y-h-8,6,4,u.flag)
 }
 }
 paint51(c,u,t);
 }
}
function drawWard(c,b,u,t){
 const x=b.x*8,y=b.y*8,ruin=b.condition<.3
 const j=words('住宅区 商业区 工坊区 学术区 行政区 棚户区 工业区').indexOf(b.type)
 const color=ruin?'#686157':['#bb6749','#f1b85a','#815e51','#4d8b88','#657a99','#947356','#616973'][j]
 rect(c,x-23,y-13,47,28,'#755e4b88')
 rect(c,x-23,y-1,47,4,'#d9ba8d')
 for(let a=0;a<6;a++){
  let dx=x-20+(a%3)*14,dy=y+(a<3?-2:13),h=ruin?3+a%4:6+j%5*2+a%3
  rect(c,dx,dy-h,11,h,'#574e48');rect(c,dx,dy-h,8,h,ruin?'#857365':'#deb684')
  rect(c,dx-1,dy-h-3,13,4,color)
  if(!ruin)rect(c,dx+3,dy-5,3,3,isNight()?'#ffdc85':'#495463')
  if(j===1&&!ruin)for(let k=0;k<4;k++)rect(c,dx+3*k,dy-7,3,3,k%2?'#fbf1cc':color)
 }
 if(!ruin&&fx&&!fast())for(let a=0;a<(j===1?7:3);a++){
  let dx=x-22+(t*5+13*a)%44
  rect(c,dx,y-2,2,4,a%2?u.flag:'#5b3942');rect(c,dx,y-4,2,2,'#ffdaa0')
  if(j===1&&a===1)rect(c,dx+2,y-1,5,3,'#975d31')
 }
}
function countryPanel(n,data){
 let cities=data.towns.filter(t=>t.country==n.id&&t.pop),total=sum(cities,t=>t.pop);
 let h='<div class="banner" style="border-color:'+n.flag+'">'+glyph(5)+chips([n.form,n.economy||'共享',n.end?'历史政权':'存续'])+'</div>'+councilPanel(data,n.id);
 h+=grid([['总人口',compact(total)],['城市',cities.length],['民意',pc(n.approval)]])+line('首都',data.towns[n.cap]?.name||'无')+line('核心价值',virtues[n.values.indexOf(max(...n.values))])+meter(n.approval*100);
 if(n.past.length)h+='<details><summary>历史国号　'+n.past.length+'</summary>'+chips([...new Set(n.past)])+'</details>';
 h+='<details open><summary>经济与财政</summary>'+grid([['产出',compact(round(n.output||0))],['国库',round(n.vault)],['税率',pc(n.tax)],['债务',round(n.debt+(n.bonds||0))],['通胀',pc(n.inflation)],['资本指数',round(n.index||100)]])+line(n.currency,'汇率 '+n.rate.toFixed(2))+line('收入差距',pc(n.inequality))+'</details>';
 h+='<details><summary>价值观</summary>'+n.values.map((a,j)=>line(virtues[j],pc(a))+meter(a*100)).join('')+'</details>';
 h+=title('疆域与协定')+grid([['信誉',pc(n.reputation??.5)],['合法性',pc(n.legitimacy??n.approval)],['行政负担',pc(n.burden)]])
 if(n.leagues?.length)h+=line('共同防御',chips(n.leagues.filter(id=>!data.states[id]?.end).map(id=>data.states[id].name)))
 if(n.community)h+=chips(['多国共同体'])
 h+=(n.partners||[]).filter(p=>!data.states[p.id]?.end).map(p=>item(data.states[p.id].name+' · '+p.kind,'互信 '+pc(p.trust)+'　积怨 '+pc(p.grudge),'country',p.id)).join('')
 h+=title('外交与舆论')+line('新闻自由度',pc(n.press))+chips(n.allies.map(i=>data.states[i]?.name).filter(Boolean));
 h+=n.news.slice(0,6).map(d=>item(d.headline+'　'+data.states[d.by].name,d.official+'　关注 '+d.public+'%','story',d.event)).join('')||muted('尚无国外报道');
 h+=title('所属城市')+cities.map(t=>item(t.name,compact(t.pop)+' 人','town',t.id)).join('');
 return h
}
function sheet5(id){
 let sheet=$(id),handle=sheet.querySelector('.head'),start;
 handle.onpointerdown=e=>{if(innerWidth>760||e.target.closest('button'))return;start=e.clientY;handle.setPointerCapture(e.pointerId)};
 handle.onpointerup=e=>{if(start==null)return;
 let delta=e.clientY-start,j=+(sheet.dataset.snap||1);start=null;
 j+=delta>38?-1:delta< -38?1:j==2?-2:1;
 if(j<0)return id=='dialog'?dismiss():closeProfile();sheet.dataset.snap=min(2,j);sheet.scrollTop=0
 };
 handle.onpointercancel=()=>start=null
}
sheet5('dialog');sheet5('detail');

function settings(){
 show('世界与存档','<div class="spread">'+muted('浮屿纪 6.5　'+W*8+' × '+H*8+'')+btn('声景','mix')+'</div>'+title('性能')+'<div class="strip" id="power">'+modeNames.map((m,i)=>btn(m,'power',i,'action '+(i==perfMode?'chosen':''))).join('')+'</div><details><summary>性能数据</summary><div id="perfRead">采样中…</div>'+btn('切换悬浮统计','stats')+'</details>'+title('显示')+
 [['labels','居民姓名'],['fx','天气、飞鸟与对话气泡'],['autoSave','自动保存与离线补算']].map(([k,n],i)=>'<label class="item">'+n+'<input id="'+k+'" type="checkbox" '+([labels,fx,autoSave][i]?'checked':'')+'></label>').join('')+
 title('新世界')+'<label class="item">轻量地图　12,288 × 8,064<input type="checkbox" id="lite" '+((localRead('isle50:lite')??((navigator.deviceMemory||8)<=2))?'checked':'')+'></label>'+'<div class="row"><input type="number" min="1" id="seed" aria-label="世界种子" value="'+seed+'">'+btn('随机','dice')+btn('开启世界','new',0,'action primary')+'</div><p>保留原种子可以重演开局。开启新世界前，请保存想保留的进度。</p>'+
 title('存档')+'<div class="row">'+btn('保存副本','copy')+btn('导出','export')+btn('导入','import')+'</div><div id="saves"></div>'+title('观察方式')+'<p>拖动平移，滚轮或双指缩放。点击居民看决策与对话，点击建筑看生产与沿革。点左上角的数字查看居民、聚落和知识。点击日期快速推演，点缩略图跳转，空格暂停，H 隐藏界面。</p>','settings');
 $('lite').onchange=e=>localWrite('isle50:lite',e.target.checked);$('labels').onchange=e=>labels=e.target.checked;$('fx').onchange=e=>fx=e.target.checked;$('autoSave').onchange=e=>autoSave=e.target.checked;saves()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(!b)return;let k=b.dataset.act,n=b.dataset.num;
 switch(k){
  case 'pin': favourites=favourites.includes(+n)?favourites.filter(i=>i!=n):[...favourites,+n].slice(-5);localWrite('isle50:pins',favourites);tools5();mapMenu();break;
 case 'maps':mapMenu();break;
 case 'view':dismiss();setLayer(+n);break;
 case 'filterOre':orePanel();break;
 case 'pov':perspective=+n;orePanel();break;
 case 'ore':resourceFilter=+n;dismiss();setLayer(1);break;
 case 'power':setPower(+n);break;
  case 'stats':$('perf').hidden=!$('perf').hidden;break;
  case 'manage':settings();break;
  case 'retry':location.reload();break;
  case 'diceStart':start(randomSeed());break;
  case 'none':break;case 'speed':dismiss();setSpeed(+n);break;
  case 'futureStep':if(caught||!v?.count)break;dismiss();storyStop='future';skipTo=tick+D*2400;carry=0;run=true;update();break;
  case 'skip':if(caught)break;storyStop=+n===6000;stopMark=v.lastStory?.id??-1;dismiss();if(v&&v.count){skipTo=tick+(+n)*D;carry=0;run=true;update()}break;
  case 'person':if(+n>=0)selectPerson(+n);break;
  case 'seek51':{let q=v.towns[+n];if(!q)break;dismiss();closeProfile();tracking=false;setLayer(0);cx=(q.beacon||q).x;cy=(q.beacon||q).y-3;scale=vw<600?2.2:2.7;camera();toast(q.name+'　'+(ending51(q)?.name||'演化中'));break}
  case 'goto':dismiss();closeProfile();tracking=false;cx=pos(+n).x;cy=pos(+n).y;scale=2.1;camera();break;
  case 'mix':mixer();break;
  case 'dice':$('seed').value=randomSeed();break;
  case 'new':start(clamp(floor(+$('seed').value||randomSeed()),1,99999998));break;
  case 'copy':case 'export':save(k);break;
  case 'import':$('import').click();break;
  case 'load':loadSlot(n,false);break
  default:read(k,n)
 }
});
$('import').onchange=async e=>{let f=e.target.files[0];try{
 if(f){
  let signature=new Uint8Array(await f.slice(0,2).arrayBuffer());
  if(signature[0]==31&&signature[1]==139){
   let stream=f.stream().pipeThrough(new DecompressionStream('gzip'));
   restore(await new Response(stream).text())
  }else restore(await f.text())
 }
}catch{toast('无法读取文件，请先解压为 JSON 再导入。')}e.target.value=''};
$('history').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21"/></svg>';
$('history').onclick=()=>read('history');$('notice').onclick=()=>{let id=$('notice').story;if(id!=null)read('story',id);else read('recent')};$('close').onclick=closeProfile;$('settings').onclick=settings;
$('shade').onclick=e=>{if(e.target===$('shade'))dismiss()};$('dismiss').onclick=dismiss;
$('zen').onclick=$('torch').onclick=()=>{document.body.classList.toggle('zen');if(document.body.classList.contains('zen')){closeProfile();toast('按 H 或点击右下角可恢复界面')}};
for(let [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>{let l=v.people;if(l.length)selectPerson(l[(l.findIndex(p=>p.id==pid)+d+l.length)%l.length].id)};
$('date').onclick=()=>{if(v)show('时间流速',line(localDate(),muted('已历 '+days(tick)+' 天'))+'<div class="strip">'+speeds.map(n=>btn(n+'×','speed',n)).join('')+'</div>'+muted('500× 以上保持日间画面，暂停后恢复实际光照与季节。')+title('快速推演')+item('下一个历史事件','自动暂停','skip',6000)+[3,12,120,600,1200,2400].map((n,j)=>item(['一季','一年','十年','五十年','一百年','两百年'][j],n+' 天 ›','skip',n)).join(''))};

$('play').onclick=pause;$('plus').onclick=()=>zoomBy(1.27);$('minus').onclick=()=>zoomBy(.79);
$('reset').onclick=()=>{watchedTrip=null;closeProfile();homeView()};$('all').onclick=()=>{watchedTrip=null;closeProfile();scale=min(vw/W,vh/H)/8;cx=W/2;cy=H/2;camera()};
controls('speeds',speeds.map(n=>n+'×'),i=>setSpeed(speeds[i]));
tools5();
let hold=0;document.addEventListener('pointerdown',e=>{let b=e.target.closest('button[title]');if(b&&e.pointerType=='touch'){clearTimeout(hold);hold=setTimeout(()=>toast(b.title,1450),450)}});
for(let event of ['pointerup','pointercancel','pointermove'])document.addEventListener(event,()=>clearTimeout(hold));
$('history').innerHTML=glyph(8);
['sound','zen','settings','plus','minus','reset','all'].forEach((k,i)=>$(k).innerHTML=glyph([9,11,12,13,14,15,16][i]));

controls('tabs',['决策','记忆','关系','知识'],i=>{tab=i;$('detail').scrollTop=0;inspect()});
['居民','聚落','知识'].forEach((title,j)=>{
 let b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.innerHTML='<canvas width="16" height="16"></canvas><span id="stat'+j+'"></span>';stamp(b.firstChild.getContext('2d'),1,2,...pix[[0,5,4][j]]);b.onclick=()=>read(['residents','cities','knowledge'][j]);$('stats').appendChild(b)
});
function hit(q){
 return hits.find(o=>(o.print&&abs(o.x-q.x)<23&&abs(o.ly-q.y)<13)||abs(o.x-q.x)<max(10,scale*7)&&q.y>o.y-22*scale&&q.y<o.y+5)?.p
}
function building(q){
 if(chartMode)return;
 let a=worldPoint(q.x,q.y);
 return nearest(a,objects,b=>abs(a.x-b.x)<1.9&&a.y-b.y<.6&&a.y-b.y>-(b.type>=5&&b.type<8?4+(b.type-5)*2.2:plans[b.type].form=='楼'?4.5:2.8))
}
function townAt(q){return v?.towns.find(t=>{let a=screen(t);return abs(a.x-q.x)<45&&abs(a.y-q.y)<16})}
const touches=new Map,point=e=>({x:e.clientX,y:e.clientY});
let drag=null;
world.onpointerdown=e=>{if(!v||sleeping)return;watchedTrip=null;world.setPointerCapture(e.pointerId);touches.set(e.pointerId,point(e));drag={...point(e),moved:touches.size>1};$('tip').hidden=true};
world.onpointermove=e=>{
 if(!geo)return;let q=point(e);
 if(drag&&touches.has(e.pointerId)){
  let old=touches.get(e.pointerId);touches.set(e.pointerId,q);
  if(touches.size==2){let a=[...touches.values()].find(v=>v!=q);zoomBy(dist(a,q)/max(1,dist(a,old)),(q.x+a.x)/2,(q.y+a.y)/2);drag.moved=true}
  else if(dist(q,drag)>4||drag.moved){tracking=false;cx=(W+cx-(q.x-old.x)/scale/8)%W;cy=clamp(cy-(q.y-old.y)/scale/8,0,H);camera();drag.moved=true}return
 }
 hover=hit(q);
 let b=building(q),t=townAt(q),i=cell(worldPoint(q.x,q.y)),res=layer==1&&geo.z[i]?natural(geo,i,seed):'';
 let txt=layer==1?oreTip(q):t&&(layer>=3||chartMode)?t.name+'　'+compact(t.pop)+' 人':hover?hover.name+'　'+(hover.age<28?'幼年':hover.town<0?'探索者':hover.profession||roles[hover.role]):b?plans[b.type].name+'　'+b.state:layer==4?whereClimate(worldPoint(q.x,q.y)):res;
 let front=frontAt(q);if(front)txt=front.phase+" · 查看战报";world.style.cursor=txt?'pointer':'grab';$('tip').hidden=!txt;if(txt){$('tip').textContent=txt;$('tip').style.left=min(vw-260,q.x+13)+'px';$('tip').style.top=max(6,q.y-43)+'px'}
};
world.onpointerup=e=>{
 let q=point(e);touches.delete(e.pointerId);
 if(drag&&!drag.moved&&v&&!document.body.classList.contains('zen')){
  const front=frontAt(q);if(front){read("story",front.id);drag=null;return}
  if(layer==1){toast(oreTip(q),4500);drag=null;return}let t=townAt(q),p=hit(q),b=building(q),w=hitWonder(q);if(w&&!p&&!chartMode){read('wonder',w.id);drag=null;return}
  let beacon=!chartMode&&v.towns.find(u=>u.beacon&&u.pop&&abs(q.x-screen(u.beacon).x)<scale*22&&q.y<=screen(u.beacon).y+3&&q.y>=screen(u.beacon).y-54*scale);
  if(beacon&&!p){read('local51',beacon.id);drag=null;return}
  let spot=!chartMode&&v.sites.find(z=>dist(z,worldPoint(q.x,q.y))<1.7);
  if(spot&&!p){toast(spot.name+'　'+short(spot.t));drag=null;return}
  if(layer==19){let u=t||owner(worldPoint(q.x,q.y));if(u)read('local51',u.id);else read('futures')}else if(layer==5){let u=t||owner(worldPoint(q.x,q.y));if(u)read('country',u.country)}else if(t&&(layer>=3||chartMode))read('town',t.id);
  else if(p)selectPerson(p.id);else if(!chartMode&&b)read('building',b.id);
  else if(pid>=0)closeProfile();else if(chartMode){let a=worldPoint(q.x,q.y);cx=a.x;cy=a.y;scale=1.62}
  else if(layer==4)toast(whereClimate(worldPoint(q.x,q.y)));else if(layer==1){let i=cell(worldPoint(q.x,q.y));toast((bio[geo.z[i]]||'海面')+'　'+(natural(geo,i,seed)||raw[geo.ore[i]]||'深水'))}
 }
 if(!touches.size)drag=null
};
world.onpointercancel=e=>{touches.delete(e.pointerId);if(!touches.size)drag=null};
world.onpointerleave=()=>{hover=null;$('tip').hidden=true};
function scrollZoom(e){e.preventDefault();if(v&&!sleeping)zoomBy(Math.exp(-clamp(e.deltaY,-180,180)*.0018),e.clientX,e.clientY)}
world.addEventListener('wheel',scrollZoom,{passive:false});
function jump(e){let a=$('mini').getBoundingClientRect();cx=clamp((e.clientX-a.left)/a.width)*W;cy=clamp((e.clientY-a.top)/a.height)*H;tracking=false;scale=max(.8,scale);camera()}
$('mini').onpointerdown=e=>{$('mini').setPointerCapture(e.pointerId);jump(e)};$('mini').onpointermove=e=>{if(e.buttons)jump(e)};
addEventListener('keydown',e=>{
 if(e.key=='Escape'){if(modal)dismiss();else if(document.body.classList.contains('zen'))$('zen').click();else closeProfile()}
 if(modal||e.target.tagName=='INPUT')return;
 if(e.code=='KeyP')$('perf').hidden=!$('perf').hidden;if(e.code=='KeyH')$('zen').click();
 if(e.code=='Space'){e.preventDefault();if(!e.repeat)pause()}
 if(e.key=='+'||e.key=='=')zoomBy(1.2);if(e.key=='-')zoomBy(.8)
});

function localDate(){if(fast())return "第 "+(days(tick)+1)+" 天";return date(tick).replace(seasonNames[seas(tick)],seasonNames[localSeason])}
function whereClimate(a){
 let i=cell(a);if(a.x<0||a.y<0||a.x>W-1||a.y>H-1)return '外洋';
 let cl=climateAt(geo,i,seed,days(tick));return bio[geo.z[i]]+'　'+cl.temp+'℃　'+cl.sky+'　湿度 '+round(cl.wet*100)+'%　'+(cl.shadow>.1?'背风雨影':cl.monsoon>.08?'湿季风':cl.glacial>2?'寒期':'')
}
const bootSeed=randomSeed();

let lastView='',sleeping=document.hidden,restoreToken=0,frameId=0,rebuilding=false,wasHidden=false;
function heartbeat(){
 if(!frameId&&!sleeping)frameId=requestAnimationFrame(loop)
}
function loop(now){
 frameId=0;if(sleeping||document.hidden)return;
 if(v&&now-lastTime>10000&&navigator.maxTouchPoints){wake();return}
 let dt=clamp((now-lastTime)/1000,0,.2);lastTime=now;
 if(v){
  if(run&&!modal){
   anim+=dt;carry=min(144,carry+dt*speed*.8);
   if(!busy&&(skipTo>tick||carry>=(fast()?speed*.071:1))){
    let n=skipTo?min(skipTo-tick,D*(v.count<120?12:v.count<500?4:2)):floor(carry);
    if(n>0){
     if(!skipTo)carry-=n;busy=true;lastReq=performance.now();
     msg('advance',{n,stop:skipTo?storyStop:false,layer,pool:pool.length&&!skipTo&&speed<=100,watch:{quick:fast(),x:cx,y:cy,range:Math.hypot(vw,vh)/scale/13}})
    }
   }
  }
  if(autoSave&&db){
   if(Date.now()-noticeAt>=10000)journal();
   if(Date.now()-lastSave>100000&&!busy&&tick>=replayTo)save('auto')
  }
  let period=fast()?125:1000/goalFPS(),span=now-lastPaint;
  if(span>=period-1){
   let key=[fast(),tick,seed,layer,scale,fx,labels,pid,hover?.id,selected?.id,vw,vh,cx,cy,document.body.className].join();
   if(key!==lastView||run&&!modal||now-phase<1300/speed||viewDirty){
    lastView=key;let begin=performance.now();render(anim);let cost=performance.now()-begin;
    if(cost>45)loss++;drawCost=drawCost*.85+cost*.15;framesDone++
   }
   lastPaint=now;if(playing)studio.update()
  }
  adjust(now)
 }
 heartbeat()
}


function park(){
 if(sleeping)return;
 sleeping=true;wasHidden=true;++restoreToken;cancelAnimationFrame(frameId);frameId=0;
 touches.clear();drag=null;hover=null;$('tip').hidden=true;carry=0;
 if(!hiddenStamp&&v)hiddenStamp={at:Date.now(),running:run&&!modal&&!caught&&!skipTo,pace:speed};
 soundAway(true);journal(true);if(tick>=replayTo&&Date.now()-lastSave>15000)save('auto');stopPool();actorCache.clear();for(let q of parcels.values())q.img.close?.();parcels.clear()
}
function resetCanvases(){
 if(rebuilding||document.hidden||!innerWidth||!innerHeight||ctx.isContextLost?.())return false;
 rebuilding=true;glow.width=0;glowReady=false;
 try{
  replaceLost();resize();lastView='';lastTime=performance.now();lastPaint=0;phase=0;
  for(let el of document.querySelectorAll('canvas:not(#world)')){
   let [w,h]=el===mini.canvas?[256,168]:el.id=='globe5'?[192,126]:el.id=='mural'?[220,58]:['portrait','logo'].includes(el.id)?[32,32]:[16,16];el.width=w;el.height=h
  }
  if($('mural')&&currentMural)heroScene(currentMural);logo();document.querySelectorAll('#stats canvas').forEach((el,i)=>stamp(el.getContext('2d'),1,2,...pix[[0,5,4][i]]));
  if(geo&&v){
   let old=$('detail').scrollTop;maskKey='';insetKey='';island(false);redrawForest();initPool();update();render(anim);$('detail').scrollTop=old
  }
  return true
 }finally{rebuilding=false}
}
function wake(){
 if(document.hidden)return;
 if(hiddenStamp)hiddenStamp.end??=Date.now();const id=++restoreToken;
 sleeping=true;cancelAnimationFrame(frameId);frameId=0;
 touches.clear();drag=null;hover=null;
 let attempts=0;
 function rebuild(){
  if(id!==restoreToken||document.hidden)return;
  if(attempts===15||attempts>15&&attempts%40===0)replaceLost();
  if(!innerWidth||!innerHeight||ctx.isContextLost?.()||mini.isContextLost?.()){
   setTimeout(rebuild,++attempts<100?80:800);
   return
  }
  sleeping=false;
  if(!resetCanvases()){sleeping=true;setTimeout(rebuild,100);return}
  soundAway(false);if(hiddenStamp&&v){let h=hiddenStamp;hiddenStamp=null;if(autoSave&&h.running&&!caught)addOffline(h.at,true,h.pace,0,h.end);journal()}
  wasHidden=false;lastTime=performance.now();heartbeat()
 }
 requestAnimationFrame(()=>requestAnimationFrame(rebuild))
}
document.addEventListener('visibilitychange',()=>document.hidden?park():wake());
addEventListener('pagehide',park);
addEventListener('pageshow',e=>{if(e.persisted||wasHidden)wake()});
document.addEventListener('freeze',park);document.addEventListener('resume',wake);
addEventListener('focus',()=>{if(!document.hidden&&wasHidden)wake()});
function watchCanvas(el){
 el.addEventListener('contextlost',()=>{
  if(!el.isConnected)return;
  if(el===world||el===mini.canvas){wasHidden=true;park();if(!document.hidden)wake()}
 });
 el.addEventListener('contextrestored',()=>{if(el.isConnected)wake()})
}
function replaceLost(){
 for(let old of document.querySelectorAll('canvas')){
  if(!old.getContext('2d')?.isContextLost?.())continue;
  let el=old.cloneNode(false),c=el.getContext('2d',{willReadFrequently:true});
  if(!c||c.isContextLost?.())continue;
  for(let k of ['onpointerdown','onpointerup','onpointermove','onpointerleave','onpointercancel'])el[k]=old[k];
  if(old===world){world=el;ctx=c;el.addEventListener('wheel',scrollZoom,{passive:false})}
  if(old===mini.canvas)mini=c;
  old.replaceWith(el);watchCanvas(el);old.width=1
 }
}
for(let el of document.querySelectorAll('canvas'))watchCanvas(el);
addEventListener('pointerdown',()=>{if(playing&&studio&&!sleeping&&studio.a.state!='running')studio.a.resume().catch(()=>{})},{passive:true});
function fit(){if(!sleeping&&innerWidth>0&&innerHeight>0){resize();lastView='';if(v)camera()}}
addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);
addEventListener('orientationchange',()=>{setTimeout(fit,200)});
function uniform(c,x,y,color,side,t){
 const step=sin(t*7)
 oval(c,x,y+4,5,2,'#392e3477')
 for(let k of [-1,1])rect(c,x+k*(2+step)-1,y+1,2,3,'#352f35')
 rect(c,x-4,y-6,8,8,'#332e39');rect(c,x-3,y-5,6,6,color)
 rect(c,x-3,y-2,6,1,'#754531');rect(c,x-1,y-2,2,1,'#ffe78c')
 rect(c,x-3,y-9,6,4,'#f6c493');rect(c,x-side*2,y-8,1,2,'#362438')
 rect(c,x-3,y-11,6,3,'#3a4550');rect(c,x-4,y-10,8,2,color)
 rect(c,x-2,y-11,3,1,'#ffedb8')
}
function frontAt(q){return frontHits.find(p=>abs(q.x-p.x)<36&&abs(q.y-p.y)<16)}