// Static example sheets are generated once and can be copied as ordinary FJ codes.
const examples72=(()=>{
 const make=(name,i,item=false)=>{
  const colors=['302C41','FFD2A1','CB805F','FFF4D6','F3B94E','324963','84CFDB','72442E','B97448',
   ...[['E1EBF3','8397B9','3679AC','64BADA'],['683335','BD5540','337269','65B28D'],['382D51','806495','984570','E5807D']][i%3]]
  const layers=(item?FJ72.prop:FJ72.body).map(([,w,h])=>Array.from({length:h},()=>Array(w).fill(0)))
  function box(j,x,y,w,h,k){
   for(const row of layers[j].slice(y,y+h))row.fill(k,x,x+w)
  }
  function tile(j,x,y,w,h,k){box(j,x,y,w,h,1);box(j,x+1,y+1,w-2,h-2,k)}
  function art(j,x,y,rows){rows.forEach((r,b)=>[...r].forEach((k,a)=>{if(k!=='.')layers[j][b+y][a+x]=parseInt(k,16)}))}
  let grip=null
  if(!item){
   tile(0,4,3,16,16,11)
   if(i===0){tile(0,3,8,18,14,11);box(0,5,11,2,9,10)}
   if(i===1){tile(0,1,13,7,10,9);box(0,1,15,6,1,5)}
   tile(1,1,2,14,13,2);box(1,3,14,10,1,3)
   box(1,0,9,16,3,2);box(1,0,11,2,1,3);box(1,14,11,2,1,3)
   art(2,0,0,['..11....11..','..11....11..','33........33','.....33.....'])
   if(i===0)art(2,0,0,['6.11.66.11.6','6.11.66.11.6','.6666..6666.'])
   tile(3,2,2,16,6,10);box(3,4,1,12,2,10)
   box(3,3,6,4,4,10);box(3,12,6,5,3,10);box(3,2,6,2,7,11);box(3,16,7,2,6,11)
   box(3,5,4,7,1,4)
   if(i===1){tile(3,3,0,14,6,9);tile(3,0,4,20,4,5);box(3,4,3,12,1,12)}
   if(i===2){tile(3,3,0,14,6,12);box(3,1,5,18,2,13);art(3,13,1,['.4.','454','.4.'])}
   tile(4,1,0,10,11,12);box(4,2,1,4,9,13);box(4,1,7,10,2,8);box(4,5,7,2,2,5)
   tile(5,0,0,6,9,12);box(5,1,1,4,4,13);box(5,1,6,4,3,2)
   tile(7,0,0,6,8,6);box(7,1,4,4,3,8);box(7,1,5,3,1,9)
   art(9,1,0,['.4444....4444.','..4444..4444..','....445544....','......55......'])
   if(i===1)box(9,10,3,2,7,8)
   if(i===2)box(9,2,0,11,2,5)
  }else{
   const icons=[
    ['.1111111111.','19CCC16CCC61','19CCC16CCC61','195551655561','19CCC16CCC61','19CCC16CCC61','144441444441','.1111111111.'],
    ['....111....','...15551...','..15...51..','.111111111.','18888888881','.154444451.','.154554451.','.155555551.','.111111111.','..1888881..','...11111...'],
    ['..4...D....','..54.D5D.4.','.454..D.454','..4.55C..4.','..C.45C.C..','...C.C.C...','....CCC....','.....C.....','....555....','.....C.....','.....C.....'],
    ['...11111...','..1544451..','..15...51..','..151..11..','..151......','..151......','..181......','..181......','..181......','..181......','..181......','..181......','..181......','..181......','..111......'],
    ['.....1.....','...11D11...','..1DDDDD1..','.1D44D44D1.','1DDDDDDDDD1','11111111111','.....8.....','.....8.....','.....8.....','.....8.....','.....8.....','.....8.....','..5..5.....','...55......'],
    ['.......111.','......15551','.....155571','....155571.','...188551..','..188881...','.155581....','155551.....','15551......','.111.......']
   ]
   art(0,2,0,icons[i])
   grip=[[3,6],[7,1],[7,8],[5,10],[7,10],[4,7]][i].concat(0,0)
  }
  const modes=item?[1]:[1,1,1,1,1,1,2,1,2,1]
  return {name,code:FJ72.encode({type:item?2:1,colors,layers,modes,grip})}
 }
 return [...['白露','山禾','星河'].map((n,i)=>make(n,i)),...['旅行笔记','铜灯','野花','藤杖','纸伞','望远镜'].map((n,i)=>make(n,i,true))]
})()
const cache72=new Map()
function sheet72(code){
 if(cache72.has(code))return cache72.get(code)
 const o=FJ72.read(code)
 o.images=o.layers.map(g=>{
  const a=document.createElement('canvas');a.width=g[0].length;a.height=g.length
  const c=a.getContext('2d')
  g.forEach((r,y)=>r.forEach((v,x)=>{if(v){c.fillStyle='#'+o.colors[v-1];c.fillRect(x,y,1,1)}}))
  return a
 })
 if(cache72.size>=48)cache72.delete(cache72.keys().next().value)
 cache72.set(code,o);return o
}
function thumbnail72(code){
 const p=document.createElement('canvas');p.width=p.height=32
 const c=p.getContext('2d');c.translate(16,32)
 paint72(c,code,null,'idle',0);return p
}
function paint72(c,code,item,pose,t,face=1,sound=''){
 const o=sheet72(code),g=o.images
 c.save();c.imageSmoothingEnabled=false;c.scale(face,1)
 if(o.type===2){c.scale(1.7,1.7);c.drawImage(g[0],-8,-17);c.restore();return}
 const work=pose==='work',bed=pose==='sleep',sit=pose==='sit',chat=pose==='chat'
 if(bed){c.fillStyle='#c7a96d';c.fillRect(-17,-3,34,3);c.translate(-15,-12);c.rotate(Math.PI/2)}
 const f=poseFrame({id:0,style:0,pose:bed?'mat':'',k:chat?'chat':''},t,pose==='walk')
 const d=f.stride*2,h=f.lift
 c.translate(0,(sit?4:0)-h)
 const draw=(i,x,y)=>c.drawImage(g[i],x,y)
 function prop(x,y){
  const a=sheet72(item),[px,py,dir]=a.grip
  c.save();c.translate(x,y);if(dir)c.scale(-1,1);c.drawImage(a.images[0],-px,-py);c.restore()
 }
 const where=item&&!bed?sheet72(item).grip[3]:-1
 draw(0,-12,-31)
 if(where===2)prop(-6,-13)
 draw(7,-6-d,sit?-12:-8);draw(8,d,sit?-12:-8)
 draw(5,-10+d,-18)
 draw(4,-6,-18);draw(9,-8,-18)
 draw(1,-8,-32)
 if(f.expression==='blink'||bed){c.save();c.translate(0,-22);c.scale(1,.24);draw(2,-6,0);c.restore()}else draw(2,-6,-24)
 draw(3,-10,-32)
 if(chat&&f.expression==='talk'){c.fillStyle='#8d4140';c.fillRect(-1,-20,3,2)}
 if(work&&soundCues[sound]?.bus>=24&&soundCues[sound].bus<=34){
  station(c,{face:1,sound,id:0},t,{guestHand(x,y){
   c.save();c.translate(7,-17);c.rotate(-Math.atan2(x-7,y+17));draw(6,-3,0);c.restore()
  }})
  c.restore();return
 }
 c.save();c.translate(7,-17);c.rotate(work?.8+Math.sin(t*6)*.65:chat?.8+.33*Math.sin(t*4):d*.17)
 draw(6,-3,0)
 if(where===0&&!work)prop(0,7)
 if(work){c.fillStyle='#946444';c.fillRect(-1,2,2,12);c.fillStyle='#b68c57';c.fillRect(-4,11,8,4)}
 c.restore()
 if(where===1)prop(-7+d,-10)
 c.restore()
}
