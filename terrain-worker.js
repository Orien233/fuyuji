importScripts('./common.js')
const C=192,ids=(s,n)=>Array.from({length:n},(_,i)=>s+i),sprites=Array(4).fill(ids('T',8)),peaks=ids('P',5),rocks=ids('R',5),fruit=ids('B',2);
let geo,seed;
function canvas(w,h){return new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true})}
onmessage=({data:q})=>{
 if(q.init){dimensions(q.legacy);seed=q.seed;geo=q.map;return}
 if(q.ways){postMessage({paths:q.ways.map(([i,j])=>[i*N+j,path(geo,i,j,false,9000)||[]])});return}
 if(q.weather){geo.warm=q.warm;postMessage({grid:true,key:q.key,dots:weatherDots(q)});return}
 if(q.cells){
  geo.warm=0;let memo={};
  for(let d=q.from+1;d<=q.from+28;d++){
   let row=memo[d]={};for(let i of q.cells){
    let c=climateAt(geo,i,seed,d);row[i]=[c,(1-abs(20-c.temp)*.023)*(.5+c.wet)]
   }
  }
  postMessage({memo});return
 }
 let o=makeTile(q.tx,q.ty,q.k,q.key),img=o.img.transferToImageBitmap();
 postMessage({...o,...q,img},[img])
}

function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(c,x,y,w,h,col){for(let j=-floor(h);j<=h;j++){let r=round(w*Math.sqrt(1-(j/(h+.25))**2));rect(c,x-r,y+j,2*r+1,1,col)}}
const coastColors=words('#135a92 #156ca1 #1679aa #1d8cb5 #209cbf #28afca #2cbccd #40d2d1 #7de4d4 #ecffdf');
const grasses=[
 words('#76b451 #82bf53 #90ca58 #9cd462 #acda68 #bae074'),
 words('#6da947 #81b94d #8cc553 #96c955 #a6cf59 #b3d463'),
 words('#afaa43 #bcb14a #cbb453 #dabd57 #e1c560 #e6cf6f'),
 words('#accacc #c1d9df #cde3e8 #daedf1 #e2f3f8 #eeffff')];
const terrainInk=palette.map(hex=>Array.from({length:6},(_,j)=>{
 let base=parseInt(hex.slice(1),16);
 return '#'+[16,8,0].map(n=>clamp((base>>n&255)+j*7-15,0,255).toString(16).padStart(2,'0')).join('')
}));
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
function weatherDots(q){
 let a=[];for(let y=0;y<q.vh;y+=q.step)for(let x=0;x<q.vw;x+=q.step){
 let u=round((x-q.ox)/q.scale/8),w=round((y-q.oy)/q.scale/8),i=u+w*W;
 if(u<0||u>=W||w<0||w>=H||geo.z[i]<3)continue;
 let z=climateAt(geo,i,seed,q.day);a.push(x,y,z.temp<=0?0:z.wet<.27?1:z.wet>.6?2:3)
 }return a
}

