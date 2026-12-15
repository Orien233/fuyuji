// Local coordinates are relative to the feet, facing right. Pose changes do not create outfit variants.
const dyes=words('#c0543c #287398 #437759 #a76b29 #6e558a #b34853 #236a72 #46598d #94703a'),threads=words('#ffe8b5 #fff8de #71e1d3 #ffcf5a #b6b9ec #a6e48d');
function outfit(p){
 let t=v?.towns[p.town],d=p.dress,j=p.item||d?.item||'草衣',r=p.role,style=p.style,born=p.age??days((p.dead||tick)-p.born),child=born<28;
 let kind=p.k||p.job?.k,rite=kind=='faith',boat=t?.biome==14||t?.type=='河港',cold=t?.temp<=8,rain=t?.sky=='阵雨',sun=t?.temp>29,modern=t&&(t.grid||t.lv[9]>=8);
 let trim=p.trim??d?.trim??(p.id%9),worn=p.worn??(d?.bag[j]<19),wealth=(p.rich??p.money>8)||p.dyed||d?.dyed;
 let clan=t?.custom??(p.id%6),tone=t?.color||coats[style],faith=p.faith??p.religion;
 let base=rite?dyes[((faith||0)+9)%9]:j=='草衣'?['#b4874a','#9f6a3d','#a38948','#896440'][trim%4]:j=='皮袄'?'#774738':j=='保暖衣'?'#404968':j=='雨披'?'#689657':j=='防护服'?'#b06637':modern?['#486383','#57764f','#84536c','#317b87'][clan%4]:dyes[(trim+clan)%9];
 let coat=modern&&r==6?'#f4f4dc':base,edge=wealth?'#ffcd55':threads[clan],hood=cold&&['保暖衣','皮袄'].includes(j),cape=rain&&j=='雨披',nightHome=!kind&&isNight();
 const look=p.look||{}
 const skin=look.skin||['#ffc499','#f7b584','#d99464'][style%3]
 const cap=look.hat??(p.army?'army':p.profession==='巡警'?'police':nightHome?'none':rite?'rite':hood||cape?'hood':child?'child':
  r===0||r===5||sun&&!modern?'straw':[1,2,3,9].includes(r)?'helmet':r===6?'medic':r===7||r===11?'scholar':modern||boat?'visor':'band')
 return {skin,haircut:look.haircut??style%4,hairColor:look.hairColor||hair[style],cap,coat:look.coat||coat,edge,clan,tone,r,child,hood,cape,modern,rite,worn,wealth,sun,boat,nightHome,j}
}
function residentLayer(c,kind,traits,draw,dy=0){
 const key=kind+':'+traits.join('|')
 let img=actorCache.get(key)
 if(!img){
  if(actorCache.size>=(mobileCPU()?320:750))actorCache.delete(actorCache.keys().next().value)
  const g=canvas(26,32)
  g.translate(13,28);draw(g);img=g.canvas
  actorCache.set(key,img)
 }
 c.drawImage(img,-13,-28+dy)
}
function faceLayer(c,o,emotion){
 const pal=['#302437',o.skin,'#ec906b']
 stamp(c,-6,-20,'...000000.../..01111110../.0111111110./.0111111110./.0111111110./.0111111110./011111111110/021111111120/.0111111110./..02211110../...000000...',pal)
 const closed=emotion==='sleep'||emotion==='blink'
 for(const x of [-2,2])rect(c,x,-14,closed?2:1,closed?1:2,pal[0])
 rect(c,1,-12,2,emotion==='talk'?2:1,emotion==='talk'?'#9b5243':pal[2])
}
function hairLayer(c,o){
 const i=o.haircut,b=0,pal=['#302437',o.hairColor]
 let h=['....1111..../..11111111../.1111111111./.1111.11111./.11....11.1./.1........1.','..11..11..../.1111111111./111111111111/111111111111/11111..11111/11........11/11........11/11........11/11........11/11........11','.....11..1../..111111111./.11111111111/11111111111./.111111...1./.11.......1.','...111111.../..11111111../.1111111111./111111111111/1111..111111/111.......11/11........11/11........11'][i%4];
 let rows=h.split('/');for(let j=0;j<rows.length;j++)for(let k=0;k<12;k++)if(rows[j][k]=='1')rect(c,k-7,j-21-b,3,3,pal[0]);
 stamp(c,-6,-20-b,h,pal);
 c.clearRect(-3,-15,7,5) // keep expressions visible behind long fringes
 rect(c,-3,-18,3,1,'#fff0ba45')
 if(i===3){oval(c,-4,-20,3,3,pal[0]);oval(c,-4,-20,2,2,pal[1])}
}
const hatTraits={
 army:['tone'],police:[],rite:['coat','edge'],hood:['coat','edge','hood'],
 child:['tone','edge'],straw:['r','tone'],helmet:['modern','r','tone'],medic:[],
 scholar:['modern','edge'],visor:['coat','edge','tone'],band:['tone','edge']
}
function head(c,o,expression,dy,hat=true){
 residentLayer(c,'face',[o.skin,expression],g=>faceLayer(g,o,expression),dy)
 residentLayer(c,'hair',[o.haircut,o.hairColor],g=>hairLayer(g,o),dy)
 if(hat&&o.cap!=='none'){
  const keys=hatTraits[o.cap]||hatTraits.band
  residentLayer(c,'hat',[o.cap,...keys.map(k=>o[k])],g=>hatLayer(g,o),dy)
 }
}
function clothesLayer(c,o,pack){
 const b=0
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
  R(-5,-10,2,8,edge);R(3,-10,2,8,edge);R(-1,-8,2,2,paper);return
 }
 if(!child){
  if(r==1||r==9){R(-3,-8,7,5,r==1?'#854337':'#594440');R(-2,-7,5,1,bronze);R(0,-6,1,1,edge)}
  if(r==2||r==3||r==9){R(-5,-9,2,6,modern?'#ffc43d':bronze);R(3,-9,2,6,modern?'#ffc43d':bronze)}
  if(pack){R(-8,-11,4,9,ink);R(-7,-10,3,7,bronze);R(-8,-8,4,1,paper);R(-4,-9,2,5,dark)}
  if(r==5){R(-4,-10,8,2,'#49b2ce');R(1,-9,2,5,paper)}
  if(r==6){R(-4,-10,8,6,paper);R(-2,-8,5,1,'#d4433b');R(0,-10,1,5,'#d4433b')}
  if(r==7||r==10){R(3,-9,4,6,dark);R(4,-9,3,5,r==10?'#f4c55b':paper);R(4,-7,3,1,bronze)}
  if(r==11){R(-5,-10,10,2,'#8b3651');R(-1,-9,2,2,'#f6c350')}
 }
}
function hatLayer(c,o){
 const b=0
 let {coat,edge,clan,tone,r,child,hood,cape,modern,rite,worn,wealth,sun,boat,nightHome,j}=o;
 let ink='#322637',paper='#fff2c7',bronze='#d49245',dark='#563b38';
 const R=(x,y,w,h,k)=>rect(c,x,y-b,w,h,k);
 if(o.cap==='army'||o.cap==='police'){
  R(-6,-21,12,4,o.cap==='army'?tone:'#385188');R(-7,-18,14,2,'#25313c');R(-1,-20,2,2,'#ffe68a')
 }else if(o.cap==='rite'){
  R(-7,-23,14,4,ink);R(-6,-23,12,3,coat);R(-5,-21,10,1,edge);R(-2,-25,4,4,edge);R(-1,-24,2,2,coat);
 }else if(o.cap==='hood'){
  R(-8,-20,3,9,coat);R(5,-20,3,9,coat);R(-6,-23,12,4,coat);R(-6,-20,12,2,hood?paper:edge);R(-5,-23,8,1,'#ffffff70')
 }else if(o.cap==='child'){R(-5,-20,10,2,tone);R(3,-22,3,3,edge)}
 else if(o.cap==='straw'){
  R(-10,-20,20,2,ink);R(-9,-21,18,2,'#df9e48');R(-6,-23,12,3,'#edb85a');R(-3,-25,6,3,'#ffe58c');R(-6,-21,12,1,r==5?'#3c8997':tone)
 }else if(o.cap==='helmet'){
  let k=modern?'#ffbb39':r==2?'#776456':tone;R(-7,-22,14,4,ink);R(-5,-24,10,5,k);R(-6,-21,13,3,k);R(-4,-23,5,1,'#fff2ab');R(-7,-19,15,1,dark);
  if(r==2){R(-2,-23,5,5,dark);R(-1,-22,3,3,'#fff79c')}
 }else if(o.cap==='medic'){R(-5,-23,10,4,paper);R(-1,-24,1,5,'#e44b42');R(-3,-22,5,1,'#e44b42')}
 else if(o.cap==='scholar'){R(-7,-23,14,3,ink);R(-5,-21,10,3,modern?'#325173':'#532f48');R(-1,-20,2,2,edge);R(6,-22,1,5,edge)}
 else if(o.cap==='visor'){R(-6,-22,12,4,coat);R(-6,-20,15,2,edge);R(-1,-22,3,2,tone)}
 else{R(-6,-19,12,2,tone);R(-7,-20,3,3,edge)}
}
function legsLayer(c,o,stride){
 for(const i of [-1,1]){
  const x=i*(2+stride)
  rect(c,x-1,-5,3,4,'#45333c')
  rect(c,x-1,-2+(i*stride>0?-1:0),4,2,'#302437')
 }
}
function reach(c,o,x,y,side=1){
 const shoulder=3*side
 for(let i=0;i<4;i++){
  const f=i/4
  rect(c,shoulder+(x-shoulder)*f,-9+(y+9)*f,3,3,i<3?o.coat:o.skin)
 }
 rect(c,x,y,3,3,o.skin)
}
function poseFrame(p,t,walk){
 const beat=sin(t*5+p.id),stride=walk?round(sin(t*9+p.id)):0
 return {beat,stride,lift:walk?abs(stride):+(sin(t*2+p.style)>.84),
  expression:p.pose==='mat'?'sleep':sin(t*1.9+p.id)>.992?'blink':p.k==='chat'&&beat>.2?'talk':'idle'}
}
function person(c,p,x,y,walk,t,o=outfit(p),frame=poseFrame(p,t,walk)){
 c.save();c.translate(round(x),round(y));c.scale(p.face||1,1)
 const {stride,lift,expression}=frame,pack=o.r===4||o.r===8||p.k==='explore'
 legsLayer(c,o,stride)
 reach(c,o,-5+stride,-6-lift,-1)
 residentLayer(c,'coat',[o.coat,o.edge,o.tone,o.r,o.clan,o.child,o.rite,o.modern,o.worn,o.wealth,o.hood,o.cape,o.nightHome,pack],g=>clothesLayer(g,o,pack),-lift)
 head(c,o,expression,-lift)
 if(!frame.working)reach(c,o,3-stride,-6-lift)
 c.restore()
}
function actor(c,p,t){
 const o=outfit(p),frame=poseFrame(p,t,p.walk)
 if(p.pose==='mat'){strawBed(c,p,t,o);return}
 frame.working=p.pose==='guard'||p.pose==='shift'||(scale>=1.1&&!p.army&&p.age>=28&&['木材','石料','build','浆果','share','chat','rally'].includes(p.k))
 person(c,p,0,0,p.walk,t,o,frame)
 gestures(c,p,t,o,frame)
}
function strawBed(c,p,t,o){
 const rise=sin(t*1.65+p.id)>.3?1:0
 c.scale(p.id%2?1:-1,1)
 rect(c,-13,-7,26,10,'#cf9b51')
 for(let y=-6;y<=1;y+=2){rect(c,-14,y,2,1,'#ddbe76');rect(c,12,y,3,1,'#ead097')}
 for(let x=-12;x<13;x+=3)rect(c,x,-7,1,9,'#efd38b')
 for(let y of [-6,0])rect(c,-13,y,26,1,'#966534')
 rect(c,-12,-8,9,8,'#f6e3ad')
 c.save();c.translate(-7,-6);c.rotate(-pi/2);c.scale(.83,.83);c.translate(0,15)
 head(c,o,'sleep',0,false);c.restore()
 rect(c,-2,-7-rise,11,7+rise,o.coat);rect(c,9,-5,2,3,o.skin)
 rect(c,7,-1,4,2,'#efb785');rect(c,-8,-3,2,1,'#d87e69')
 rect(c,0,-7-rise,2,7+rise,'#ffe3b4');rect(c,3,-6-rise,4,1,'#fff2d768');rect(c,4,-5-rise,2,2,'#fff2d768')
 rect(c,-3,-5-rise,4,2,o.skin)
}
function nightWatch(c,p,t,o){
 const glow=sin(4*t+p.id)
 c.save();c.scale(p.face||1,1)
 for(let i=3;i>0;i--)oval(c,8,-7,i*6,i*5,'#ffbd4217')
 reach(c,o,6,-10);rect(c,8,-18,1,19,'#6d4730')
 rect(c,6,-17,5,3,'#9e5e2b')
 oval(c,8,-19,2,3+glow,'#ff9935');rect(c,7,-20,2,4,'#fff5af')
 if(fx)rect(c,9+glow,-20-t*5%6,1,1,'#ffda72')
 c.restore()
}
function station(c,p,t,o){
 const cue=soundCues[p.sound]
 if(!cue)return
 const f=sin(t*4.1+p.id),a=round(f*3),b=round((1+f)*3),phase=(t*.65+p.id*.27)%1
 const wood='#885537',rim='#ebbb79',iron='#b5c8ce',dark='#344350',light='#b8ffd9'
 c.save();c.scale(p.face||1,1)
 const table=()=>{rect(c,6,-6,14,2,wood);rect(c,7,-4,2,4,wood);rect(c,17,-4,2,4,wood)}
 function hand(x,y){if(o.guestHand)o.guestHand(x,y);else reach(c,o,x,y)}
 function lever(){
  hand(5,-10+b)
  c.save();c.translate(7,-10+b);c.rotate(.35+.9*f)
  rect(c,0,-10,2,14,wood);rect(c,-3,-11,9,3,iron);rect(c,4,-9,2,2,dark)
  c.restore()
 }
 switch(cue.bus){
 case 24: case 25:
  if(p.sound==='锯木坊'){
   table();rect(c,7,-9,10,3,rim);rect(c,7+a,-11,12,2,iron)
   for(let i=0;i<5;i++)rect(c,8+a+i*2,-9,1,1,dark)
   hand(5+a,-11)
  }else{
   oval(c,14,-2,6,3,cue.bus===25?wood:'#59646d')
   rect(c,12,-5,5,2,cue.bus===25?rim:p.sound==='铜矿井'?'#eb9762':iron)
   lever()
  }
  if(f>.45&&fx)for(let i=0;i<3;i++)rect(c,12+i*4,-5-f*(3+i),2,1,rim)
  break
 case 26:
  rect(c,8,-2,11,3,wood)
  for(let i=0;i<3;i++){
   rect(c,10+i*3,-6-i,1,5+i,'#617838');rect(c,9+i*3,-6-i,3,2,'#ebd468')
  }
  hand(6+b,-10+b);rect(c,8+b,-9+b,4,2,'#adcf61');break
 case 27:
  rect(c,8,-5-b,1,5+b,wood);rect(c,6,-3-b,6,5,wood);rect(c,6,-3-b,6,1,'#72d0de')
  hand(5,-7-b);oval(c,14,0,4+a,1,'#b0f0ee')
  if(f>0)rect(c,12,-3+a,1,2,'#67cbe7')
  break
 case 28:
  table()
  if(p.sound==='陶坊'){
   oval(c,12,-7,6,1,iron);oval(c,12,-10,4,3,'#be6c40');oval(c,12,-13,3,1,'#ffca84')
   rect(c,12+a,-11,1,3,'#ffd598');hand(6,-11+a)
  }else{
   oval(c,14,-8,5,2,'#ff792d');rect(c,12,-9,4,2,'#ffe789');lever()
   if(fx)rect(c,14+a,-10-8*phase,1,2,'#ffcd6f')
  }
  break
 case 29:
  table();oval(c,13,-10,5,5,dark)
  for(let i=0;i<4;i++)rect(c,12+cos(t*2+i*pi/2)*3,-11+sin(t*2+i*pi/2)*3,2,2,iron)
  hand(5,-10+a);rect(c,7,-9+a,5,1,rim);break
 case 30:
  table();rect(c,8,-13,11,7,'#856245')
  for(let i=0;i<5;i++)rect(c,9+i*2,-13,1,7,i%2?'#ffdfae':'#db8068')
  rect(c,9+a,-10,8,2,iron);hand(5+a,-10);break
 case 31:
  table();rect(c,7,-10,11,4,'#fff2ce');rect(c,9,-9,3+b,1,dark)
  for(let i=0;i<5;i++)rect(c,10+b-i,-9-i,1,2,wood)
  hand(4+b,-12);break
 case 32:
  table();rect(c,7+b,-12,6,6,wood);rect(c,9+b,-12,2,6,rim);hand(5+b,-11);break
 case 33:
  table();oval(c,12,-7,5,2,'#dcc399');rect(c,10,-14+b,2,6,wood);hand(6,-14+b)
  if(['诊所','医院','急救中心','医舍'].includes(p.sound)){
   rect(c,16,-13,6,6,'#f3ede2');rect(c,18,-12,2,4,'#ce6053');rect(c,17,-11,4,2,'#ce6053')
  }
  break
 case 34:
  table();rect(c,10,-16,11,9,dark);rect(c,11,-15,9,6,'#375f65')
  for(let i=0;i<3;i++)rect(c,12,-14+i*2,2+floor((i+phase)*6)%6,1,light)
  rect(c,5,-7,9,2,iron);hand(4+b,-9+round(f));break
 }
 c.restore()
}
function gestures(c,p,t,o,frame){
 if(p.pose==='guard'){nightWatch(c,p,t,o);return}
 if(p.pose==='shift'){station(c,p,t,o);return}
 if(!p.k||p.army||p.age<28||scale<1.1)return
 c.save();c.scale(p.face||1,1)
 let wave=frame.beat,swing=p.walk?0:wave,up=round(4*swing)
 const wood='#80512f',metal='#ccdee2'
 if(p.walk){
  rect(c,-8,-11,5,7,wood);rect(c,-8,-10,5,2,'#e1b56e')
  if(fx)rect(c,-7-wave*4,-1,4,1,'#f1dfb4ad')
 }
 if(['木材','石料','build'].includes(p.k)){
  reach(c,o,5,-10+up)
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
  reach(c,o,6,-9+up);rect(c,6,-10+up,3,3,'#ef6849')
  rect(c,6,-4,7,4,'#e4a250');rect(c,5,-5,9,2,'#ffe3a6')
 }else if(p.k==='study'||p.k==='learn'){
  rect(c,4,-12,9,6,'#fff1c7');rect(c,8+wave,-12,1,6,wood)
 }else if(p.k==='chat'||p.k==='rally'){
  reach(c,o,5,-12+up)
  if(!p.walk)for(let i=0;i<3;i++)rect(c,6+i*3,-19+sin(t*4+i),2,2,'#fff7bf')
 }else if(p.k==='explore')rect(c,6,-16,1,17,wood)
 c.restore()
}
