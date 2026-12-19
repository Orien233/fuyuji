
const min=Math.min,max=Math.max,floor=Math.floor,round=Math.round,abs=Math.abs,sin=Math.sin,cos=Math.cos,pi=Math.PI,clamp=(x,l=0,h=1)=>max(l,min(x,h)),dist=(a,b)=>Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2),pick=(a,r=rand)=>a[floor(r()*a.length)],rng=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
const names='阿岚 小满 洛川 青禾 弥夏 岩松 星野 南枝 朔风 云苓 迟墨 林鹿'.split(' '),surname='向白知余江谷时清初木石晚风宁灵望夏冬竹苏叶月远云泉鹿北',given='安阳和秋海兰岚桐竹光澜萤川月芒野雨青星荷苔一雪白山风梨',
coats=['#ed6950','#ffc448','#3b9af6','#63c15c','#ee8eb1','#cf8147','#aa81ec','#ff9843','#4dbfba','#f5d96d','#6885de','#ee6f90'],hair=['#493029','#a15326','#353042','#472e25','#813e27','#3f3232','#5a3c52','#93492a','#432f24','#513831','#2b2a39','#654028'];
let W=1536,H=1008,N=W*H,dirs=[1,-1,W,-W];
function dimensions(legacy){W=legacy?1536:3072;H=legacy?1008:2016;N=W*H;dirs=[1,-1,W,-W]}
// Workers, report buttons and map labels use the same position along the route.
function frontCell(r,time,side=-1){
 const end=r.road.length-1,at=r.front??floor(r.road.length/2)
 if(side<0||r.phase==='交战')return r.road[at]
 const f=clamp((time/D-r.started-.25)/(r.march||2))
 return r.road[round(side?end+(at-end)*f:at*f)]
}
const D=48,seasonNames=['春','夏','秋','冬'],seas=t=>floor(t/(3*D))%4,days=t=>floor(t/D),hh=t=>t%D/2,night=t=>hh(t)<5.5||hh(t)>=19.5,
pad=n=>String(n).padStart(2,'0'),clock=t=>pad(floor(hh(t)))+':'+(t%2?'30':'00'),date=t=>'第 '+(1+floor(t/(12*D)))+' 年 · '+seasonNames[seas(t)]+' '+(1+days(t)%3)+' 日',
stampTime=t=>'第'+(days(t)+1)+'天 '+clock(t),pos=i=>({x:i%W,y:floor(i/W)}),cell=p=>round(p.x)+round(p.y)*W,
nearest=(a,list,f=()=>true,r=Infinity)=>{let win;for(let v of list){let d=dist(a,v);if(d<r&&f(v)){win=v;r=d}}return win},
sum=(a,f=x=>x)=>a.reduce((n,v)=>n+f(v),0),words=s=>s.split(' ');
const domains=words('农艺 营造 材料 动力 交通 水务 医疗 文教 商贸 机械 通信 城政'),roles=words('农户 建筑师 矿工 电工 旅人 渔民 医师 教师 商人 工匠 信使 协调者'),
tech=[
'辨果 播种 驯养 整地 轮作 选种 堆肥 梯田 田间灌溉 农机 冷藏 温室 精准育种 无土栽培 环控农场 生态农业',
'搭建 木架 砌石 砖瓦 榫接 筒拱 多层结构 防火 水泥 钢筋混凝土 预制构件 电梯 高层框架 建筑抗震 智能楼宇 低碳社区',
'采石 陶土 窑烧 探矿 铜冶炼 炼铁 铸造 玻璃 焦化 炼钢 石油勘探 高分子 铝冶炼 硅提纯 复合材料 再生材料',
'取火 炭化 风帆 风能 水力 采煤 热机 锅炉 电磁感应 发电 配电 内燃机 水电站 光伏 储能 智能电网',
'识路 木筏 车轮 铺路 架桥 帆船 远洋导航 运河 铁轨 机车 城市电车 汽车 航空 高速铁路 智能调度 自动驾驶',
'寻水 织网 凿井 观潮 引渠 海盐 水闸 堤防 水泵 管道 排水 净水 水质分析 污水回用 海水淡化 流域治理',
'草药 包扎 煮沸 营养 照料 卫生 防疫 公共浴室 护理 消毒 临床医学 影像诊断 急救 网络问诊 精密医疗 社区保健',
'口述 符号 计数 文字 造纸 度量衡 印刷 算术 几何 制图 科学方法 高等教育 工程学 联合研究 计算模拟 开放科学',
'交换 储藏 晾晒 记账 集市 货币 仓单 信贷 保险 股份 冷链 连锁零售 集装箱 电子支付 自动分拣 全球物流',
'磨制 编织 木工 纺纱 齿轮 滑轮 金属工具 机床 蒸汽机 流水线 电动机 精密仪器 自动控制 数控机床 机器人 柔性制造',
'信标 邮驿 书信 刻版 报刊 光学信号 编码 电报 电话 广播 电子管 晶体管 半导体 计算机 光纤 互联网',
'协商 互助 公约 调解 税制 地籍 公共预算 行会 城市规划 公共住房 社会保障 环境监管 公共交通 区域合作 数字政务 循环城市'
].map(words),effects=['耕作产出','施工速度','开采效率','能源供给','运输效率','渔获与供水','健康恢复','知识传播','交易运量','加工效率','消息覆盖','调解效率'];
const raw=words('浆果 鲜鱼 木材 石料 黏土 铁矿 铜矿 原煤 石油 石英 铝土 盐 岩磷 砂砾 天然气 锂矿'),
foodSet=words('口粮 浆果 鲜鱼 麦谷 蔬菜 果实 牛奶 面粉 面包 肉类 鱼干 罐头 稻米 豆类 奶酪 海藻 茶叶'),
bio=words('外海 浅海 河湖 沙滩 草甸 森林 丘陵 雪岭 湿地 旱原 荒漠 针叶林 冻原 雨林 红树林 草原 高原 火山岩原 绿洲 峡湾 冰川 盐沼 竹林 荒漠峡谷 云雾林'),
palette=words('#196d9d #35bfc4 #38bfcd #f6ce87 #9ed565 #509b48 #8caa63 #92a0ae #66b69b #cbcb70 #edc381 #2c795b #cce0df #31865d #378773 #b3bc57 #a59e73 #827074 #8cca6d #749d99 #dcedfc #bbcca4 #66ad61 #c27f4c #497e64');
const kinds=['木棚','木屋','石基宅','瓦房','联排宅','公寓楼','高层住宅','生态塔楼'];
const plans=[],byName={};
function register(name,form,d,l,input,output,tag=''){
 let recipe=s=>s=='-'?[]:s.split('+').map(x=>[x.replace(/\d+$/,''),+(x.match(/\d+$/)?.[0]||1)]);
 let def={id:plans.length,name,form,d,l,input:recipe(input),output:recipe(output),tag};plans.push(def);byName[name]=def
}
kinds.forEach((n,i)=>register(n,'家',1,[0,2,3,4,7,10,13,16][i],'-','-',String([2,3,4,5,7,10,16,24][i])));
for(let row of `
麦田 田 0 2 - 麦谷6
菜圃 田 0 2 - 蔬菜5
牧场 牧 0 3 - 牛奶3+皮革
果园 林 0 4 - 果实6
稻田 田 0 5 水 稻米9
豆田 田 0 5 - 豆类5
棉田 田 0 6 - 棉花4
茶园 林 0 7 - 茶叶3
养殖场 牧 0 8 麦谷 肉类4+羊毛
堆肥场 仓 0 7 秸秆 肥料5
农机站 厂 0 10 零件 农具4
玻璃温室 温 0 12 电力+水 蔬菜14
垂直农场 楼 0 15 电力2+水 稻米20
伐木营 林 1 1 - 木材6 采
锯木坊 坊 1 2 木材 木板3
砖窑 窑 1 4 黏土 砖6
石匠铺 坊 1 3 石料 石砖4
水泥厂 厂 1 9 石料+砂砾 水泥6
预制厂 厂 1 11 钢材+水泥 构件6
建材回收站 仓 1 14 废料 石料3+木材2
采石场 矿 2 1 - 石料6+砂砾2 采
泥塘 矿 2 2 - 黏土4 采
陶坊 窑 2 3 黏土 陶器3
铁矿井 矿 2 4 - 铁矿6 采
铜矿井 矿 2 4 - 铜矿4 采
铜炉 窑 2 5 铜矿 铜4
冶铁炉 窑 2 6 铁矿+木炭 生铁5
石英砂场 矿 2 7 - 石英4 采
玻璃厂 厂 2 8 石英 玻璃4
焦化厂 厂 2 9 原煤 焦炭4
炼钢厂 厂 2 10 生铁+焦炭 钢材5
油井 井 2 11 - 石油4 采
炼油厂 厂 2 11 石油 燃油4+塑料2
铝矿场 矿 2 12 - 铝土3 采
电解铝厂 厂 2 13 铝土+电力 铝4
硅晶厂 厂 2 14 石英+电力 硅片5
材料实验室 楼 2 15 铝+塑料 复材4
炭窑 窑 3 2 木材 木炭6
风磨坊 风 3 4 麦谷 面粉6
水车坊 轮 3 5 麦谷 面粉8 岸
煤井 矿 3 6 - 原煤6 采
燃气井 井 3 8 - 天然气4 采
火电站 电 3 10 原煤 电力15
变电站 塔 3 11 铜 导线6 网
燃气电站 电 3 12 天然气 电力18
水电站 轮 3 13 - 电力24 岸
光伏阵列 光 3 14 - 电力15
风电场 风 3 14 - 电力18
锂矿井 矿 3 14 - 锂矿3 采
储能厂 厂 3 15 锂矿+铜 电池6
配电中心 塔 3 16 电池 电力10 网
船坞 舟 4 2 木材2 船板3 岸
车马行 驿 4 3 木板 车轮3
驿舍 驿 4 4 - 里程2 路
桥梁工坊 坊 4 5 木板 桥材4 路
商港 港 4 6 船板 船舶2 岸
灯塔 塔 4 7 - 航标 岸
船闸 港 4 8 - 运力3 岸
火车站 站 4 10 生铁 铁轨6 路
电车站 站 4 11 电力 运力6 路
汽车厂 厂 4 12 钢材+零件 汽车2 路
机场 空 4 13 燃油 运力12 路
高铁站 站 4 14 电力 运力14 路
交通中心 楼 4 15 电力+芯片 运力18 路
渔棚 舟 5 2 - 鲜鱼6 岸
水井 井 5 3 - 水9
海带场 舟 5 4 - 海藻5 岸
灌渠 渠 5 5 - 水14 岸
盐田 田 5 6 - 盐4 岸
鱼塘 渠 5 7 水 鲜鱼8
泵房 井 5 9 零件 水20
水塔 塔 5 10 - 水28 水
排水站 渠 5 11 - 排水6 净
净水厂 厂 5 12 水 净水8 净
污水处理厂 厂 5 14 电力 再生水12 净
淡化厂 厂 5 15 电力 水40 岸
药圃 田 6 1 - 草药4
医舍 医 6 2 草药 药物4 医
浴堂 浴 6 8 水 卫生4 医
诊所 医 6 9 药物 护理6 医
医院 医 6 11 药物+水 医疗12 医
急救中心 医 6 13 电力 急救8 医
制药厂 厂 6 15 草药+电力 药物12 医
篆刻屋 书 7 2 木材 刻板3 学
学堂 书 7 4 - 识字3 学
纸坊 坊 7 5 木材 纸张6
印书馆 书 7 7 纸张 书籍4 学
图书馆 书 7 9 书籍 文献6 学
测绘馆 塔 7 10 纸张 地图4 学
大学 校 7 12 书籍 研究8 学
研究院 校 7 14 电力 仪器4 学
粮仓 仓 8 2 - 库容20 仓
晒鱼场 田 8 3 鲜鱼 鱼干3
面包坊 坊 8 3 面粉 面包4
市集 市 8 5 - 交易3 市
钱庄 殿 8 6 铜 货币8 市
货栈 仓 8 7 - 库容40 仓
乳品坊 坊 8 7 牛奶 奶酪3
银行 楼 8 9 - 信用6 市
罐头厂 厂 8 10 肉类 罐头5
冷库 仓 8 11 电力 库容80 仓
百货楼 楼 8 12 - 零售8 市
集装箱码头 港 8 13 钢材 集装箱4 岸
物流中心 仓 8 15 电力 物流12 市
编织屋 坊 9 2 - 绳索3
纺织坊 坊 9 4 棉花 布匹4
工具坊 坊 9 5 石料 工具5
五金铺 坊 9 7 生铁 零件6
机床厂 厂 9 8 零件 机械4
机车厂 厂 9 9 机械+生铁 机车2
电机厂 厂 9 11 电力+铜 电机5
精密工厂 厂 9 12 电机 仪表3
自动化厂 厂 9 14 芯片+钢材 机器人2
信标台 塔 10 1 - 信号2 信
邮局 驿 10 2 - 信件3 信
报社 书 10 5 纸张 报纸6 信
电报局 塔 10 8 铜 电报6 信
广播站 塔 10 10 电力 广播10 信
芯片厂 厂 10 13 硅片+电力 芯片6
计算中心 楼 10 14 芯片+电力 算力8 学
通信塔 塔 10 15 电力 带宽16 信
数据中心 楼 10 16 电力2+芯片 数据20 信
长屋 殿 11 1 - 协作2 政
议事厅 殿 11 3 - 调解3 政
公所 殿 11 5 - 治理5 政
工会 会 11 8 - 协商7 政
市政厅 殿 11 9 - 治理10 政
公园 林 11 11 - 绿地4 净
环保站 校 11 12 电力 治污8 净
再生中心 厂 11 16 电力+废料 构件4 净
麻田 田 0 1 - 麻纤维5
草木染坊 坊 9 3 麻纤维 染料3
皮革工坊 坊 9 2 皮革 防护服3
缫麻坊 坊 9 2 麻纤维 布匹3
羊毛作坊 坊 9 4 羊毛 毛布4
裁缝铺 坊 9 3 布匹 成衣5
冬衣铺 坊 9 5 毛布 保暖衣4
蓑衣坊 坊 9 2 麻纤维 雨披3
制衣厂 厂 9 10 布匹2+染料+电力 成衣14
`.trim().split('\n')){let [n,f,d,l,i,o,t]=words(row);register(n,f,+d,+l,i,o,t)}
const goods=[...new Set([...raw,...plans.flatMap(b=>b.output.map(v=>v[0])),'废料','秸秆'])];
const biocol=i=>palette[i]||palette[0];
function noise(x,y,s,seed){
 let ix=floor(x/s),iy=floor(y/s),u=x/s-ix,v=y/s-iy;
 function h(a,b){let n=Math.imul(a,374761393)+Math.imul(b,668265263)+seed;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296-.5}
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (h(ix,iy)*(1-u)+h(ix+1,iy)*u)*(1-v)+(h(ix,iy+1)*(1-u)+h(ix+1,iy+1)*u)*v
}

function wideTerrain(seed,progress=()=>{},revision=52){
 const dice=rng(seed^31920),w=W/4,h=H/4,n=w*h,ht=new Float32Array(n),wet=new Float32Array(n),plate=new Uint8Array(n),flow=new Float32Array(n),drain=new Int32Array(n).fill(-1),water=new Uint8Array(n),steps=[1,-1,w,-w];
 const plates=Array.from({length:42},(_,j)=>[dice()*w,dice()*h,dice()*2-1,j%2?27:-38]);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
 let a=x+25*noise(x,y,28,seed),b=y+29*noise(x,y,33,seed+1),d=1e8,k=d,j=0,o=0;
 for(let r=0;r<plates.length;r++){
 let u=plates[r],v=abs(a-u[0]);v=min(v,w-v);let q=v*v+(b-u[1])**2;
 if(q<d){o=j;k=d;j=r;d=q}else if(q<k){k=q;o=r}}
 let t=clamp((Math.sqrt(k)-Math.sqrt(d))/36);plate[i]=j;
 ht[i]=((1+t)*plates[j][3]+(1-t)*plates[o][3])*.5+noise(x,y,53,seed+41)*82+noise(x,y,10,seed+62)*25+noise(x,y,3,seed)*9;
 }
 const fall=(x,y)=>clamp(min(x,w-1-x)/26)*clamp(min(y,h-1-y)/26);
 for(let i=0;i<n;i++)ht[i]=(ht[i]+34)*fall(i%w,floor(i/w))-34;
 progress(14,'板块与海盆',ht,w);
 for(let i=w+1;i<n-w-1;i++){
 let ridge=0;
 for(let d of steps)if(plate[i]!=plate[i+d])ridge=max(ridge,abs(plates[plate[i]][2]-plates[plate[i+d]][2]));
 if(ridge&&ht[i]>-12)ht[i]+=ridge*19;
 }
 for(let r=0;r<3;r++)for(let i=w+1;i<n-w-1;i++)ht[i]=.56*ht[i]+.11*(ht[i-1]+ht[i+1]+ht[i-w]+ht[i+w]);
 progress(27,'山脉与侵蚀',ht,w);
 let bins=Array.from({length:160},()=>[]),seen=new Uint8Array(n),order=[];
 for(let y=1;y<h-1;y++){
 let humid=.85,east=abs(y/h-.5)<.22;
 for(let j=0;j<w;j++){
 let x=east?j:w-1-j,i=y*w+x,H0=ht[i];
 if(H0<=0){humid=.94;continue}
 let climb=H0-ht[i+(east?-1:1)];
 humid=clamp(humid*.983-max(0,climb)*.008+.007+.007*sin(y*.12),.09,1);
 wet[i]=clamp(humid*.78+noise(x,y,27,seed+8)*.76+.1+climb*.018);
 flow[i]=wet[i]+.06;
 if(steps.some(d=>ht[i+d]<=0)){seen[i]=1;bins[0].push(i)}
 }}
 // FIFO on filled flats. Each cell drains to an earlier settled cell.
 const modern=revision>=52
 const slopes=modern?[...steps,w+1,w-1,1-w,-1-w]:steps
 for(let l=0;l<160;l++)for(let head=0;modern?head<bins[l].length:bins[l].length;){
 let i=modern?bins[l][head++]:bins[l].pop();order.push(i);
 let start=modern?floor(randCell(i,seed)*8):0;for(let j=0;j<slopes.length;j++){let d=slopes[(j+start)%slopes.length];let a=i+d;if(seen[a]||!(ht[a]>0))continue;
 seen[a]=1;drain[a]=i;let level=max(l,min(159,round(ht[a]*1.6)));
 if(!modern&&level-ht[a]*1.6>9)water[a]=2;bins[level].push(a)}
 }
 for(let j=order.length-1;j>=0;j--){let i=order[j];if(drain[i]>=0)flow[drain[i]]+=flow[i];if(flow[i]>(modern?60:26))water[i]=1}
 progress(43,'汇水与湖泊',ht,w,water);
 const z=new Uint8Array(N),e=new Int8Array(N),rain=new Uint8Array(N),ore=new Uint8Array(N),zone=new Uint16Array(N),ford=new Uint8Array(N),grove=new Uint8Array(N);
 for(let y=0,i=0;y<H;y++){
 let v=(y%4)/4,lat=abs(y/H-.5)*2;
 for(let x=0;x<W;x++,i++){
 let a=(x>>2)+(y>>2)*w,u=(x%4)/4;
 let t=(ht[a]*(1-u)+ht[a+1]*u)*(1-v)+(ht[a+w]*(1-u)+ht[a+w+1]*u)*v;
 if(t< -5||!isFinite(t)){e[i]=max(-125,floor(t)||-35);continue}
 let j=noise(x,y,7,seed+4),g=noise(x,y,19,seed+93),r=randCell(i,seed+2);
 t+=j*5+g*6;e[i]=round(t);
 if(t<0){z[i]=1;continue}
 let b=((1-u)*wet[a]+u*wet[a+1])*(1-v)+((1-u)*wet[a+w]+u*wet[a+w+1])*v+g*.23+j*.12,cold=lat+g*.15+max(0,t-28)*.006;
 rain[i]=clamp(round(b*207),8,246);
 ore[i]=4+floor(clamp(.5+noise(x,y,29,seed+12)+j*.26,0,.999)*12);
 z[i]=t<1?3:t>54&&g>.02?7:t>43?g>.23?17:6:cold>.96?20:cold>.8?t<7?19:12:cold>.68?11:b<.16?t>27?23:10:b<.29?9:t>37?16:b>.7?cold<.34?13:t<7?14:8:cold<.31?b>.52?22:15:g>.31?18:t<5?21:b>.61?24:g>.13?5:4;
 if(z[i]>3&&z[i]!=7)grove[i]=clamp(round((b*.52+.04+noise(x,y,9,seed+7)*.64+j*.25-(cold>.87?.27:0))*300),0,222)
 }
 if(y==H/2)progress(59,'风带与群系',ht,w,water,z)
 }
 let sites=[];
 for(let i of order)if(water[i]){
 let x=(i%w)*4,y=floor(i/w)*4,x2=drain[i]<0?x:(drain[i]%w)*4,y2=drain[i]<0?y:floor(drain[i]/w)*4;
 if(drain[i]<0)for(let d of steps)if(ht[i+d]<=0){x2=(i+d)%w*4;y2=floor((i+d)/w)*4;break}
 let width=modern?clamp(.6+Math.log2(flow[i]/60)*.19,.6,1.65):water[i]==2?2.25:flow[i]>470?1.87:flow[i]>140?1.39:flow[i]>58?1.02:.63;
 for(let k=0;k<=10;k++){
  let u=x+(x2-x)*k/10,v=y+(y2-y)*k/10;
  let X=u+noise(u,v,18,seed+17)*(modern?3:10)+noise(u,v,7,seed+34)*(modern?1.25:3.4),Y=v+noise(u,v,15,seed+37)*(modern?3:9)+noise(u,v,5,seed+8)*(modern?1:2);
  for(let a=floor(X-width);a<=X+width+1;a++)for(let b=floor(Y-width);b<=Y+width+1;b++){
   let o=a+b*W;
   if((a-X)**2+(b-Y)**2>width*width+.24||z[o]<2)continue;
   z[o]=2;grove[o]=0;ford[o]=i%11==0&&width<1.6?1:0
  }
 }

 if(y>H*.24&&y<H*.76&&wet[i]>.35&&wet[i]<.8&&ht[i]<35)sites.push(x+y*W)
 }
 progress(76,'流域与森林',ht,w,water,z);
 const land=[],queue=new Int32Array(N);let count=0;
 for(let i=0;i<N;i++)if(!zone[i]&&(z[i]>=3&&z[i]!=7||ford[i])){
 let end=1,f=0;queue[0]=i;zone[i]=++count;
 while(f<end){let a=queue[f++];for(let d of dirs){let b=a+d;if(!zone[b]&&(z[b]>=3&&z[b]!=7||ford[b])){zone[b]=count;queue[end++]=b}}}
 if(end>480){let coast=[];for(let u=0;u<end;u++){let j=queue[u];if(z[j]>=4&&steps.some((_,k)=>z[j+dirs[k]]<=3))coast.push(j)}land.push(coast)}
 }
 progress(91,'寻找定居点',ht,w,water,z);
 let clear,origin,best=-1e9;
 for(let k=0;k<200;k++){
 let i=pick(sites,dice)||floor(N*dice()),o=i+8;if(!zone[o]||z[o]<4)continue;
 let list=[],fruit=0,wood=0,fish=0;
 for(let x=-18;x<19;x++)for(let y=-15;y<=15;y++){
 let a=o+x+y*W;if(zone[a]!=zone[o]||z[a]<4)continue;
 let r=randCell(a,seed);if(r<grove[a]/255)wood++;else if(r>.858&&r<.957)fruit++;if(z[a+1]==2)fish++;
 if(abs(x)<12&&abs(y)<9)list.push(a)}
 let score=min(300,list.length)+min(75,fruit)*2+min(190,wood)*.5+min(fish,22)+dice()*64;
 if(list.length>=90&&score>best){best=score;clear=list;origin=pos(o)}
 }
 if(!clear)throw Error('没有合适的出生地，请重试');
 let spawns=[];
 for(let j=0;j<12;j++){let i=clear.splice(floor(dice()*clear.length),1)[0];spawns.push(pos(i));grove[i]=0}
 let camps=[spawns]
 if(modern){
  // Score sizable, well supplied valleys by separation and landmass.
  while(camps.length<3){
   let winner,rank=-Infinity
   const valleys=[]
   for(let k=0;k<1200;k++){
    const o=(pick(sites,dice)??floor(N*dice()))+8, q=pos(o)
    if(!zone[o]||z[o]<4||z[o]===17||rain[o]<55)continue
    const gap=min(...camps.map(c=>dist(q,c[0])))
    if(gap<W*.12)continue
    let cells=[],trees=0
    for(let y=-9;y<=9;y++)for(let x=-12;x<=12;x++){
     let i=o+x+y*W
     if(zone[i]===zone[o]&&z[i]>=4){cells.push(i);trees+=grove[i]}
    }
    if(cells.length<150)continue
    const score=gap/W+min(trees/110000,.21)+cells.length/2500+
      (camps.every(c=>zone[cell(c[0])]!==zone[o])?.16:0)
    if(revision>=53)valleys.push({cells,q,gap,land:zone[o],quality:score-gap/W})
    if(score>rank){winner=cells;rank=score}
   }
   if(valleys.length){
    const near=camps.length===1
    const target=Math.max(W*.14,Math.max(...valleys.map(v=>v.gap))*(near?.43:.86))
    const fit=v=>v.quality-Math.abs(v.gap-target)*4/W+
     (near&&v.land===zone[cell(camps[0][0])]?.29:0)
    winner=valleys.reduce((a,b)=>fit(a)>=fit(b)?a:b).cells
   }
   if(!winner)throw Error('未找到三处河谷')
   const camp=[]
   while(camp.length<12){
    const i=winner.splice(floor(dice()*winner.length),1)[0]
    grove[i]=0;camp.push(pos(i))
   }
   camps.push(camp)
  }
 }
 return {z,e,ore,rain,ford,zone,grove,origin,spawns,camps,islands:land}
}

function randCell(i,seed){
 let v=Math.imul(i^seed,0x45d9f3b);v=Math.imul(v^v>>>16,0x45d9f3b);return ((v^v>>>16)>>>0)/4294967296
}
function natural(m,i,seed){
 let r=randCell(i,seed),b=m.z[i];
 if(b<3||b==7)return '';
 if(m.grove[i]>0&&r<m.grove[i]/255)return '木材';
 if(dirs.some(k=>m.z[i+k]<3)&&r>.47)return '鲜鱼';
 if(b==6||r>.957)return '石料';
 if(b>=4&&b!=10&&r>.858)return '浆果';
 return ''
}
let qbuf,prevBuf,version,vs=0;
function path(map,start,end,sea=false,limit=30000){
 if(start===end)return [];
 if(!sea&&(!map.zone[end]||map.zone[end]!=map.zone[start]))return null;
 // 局部先试单调短路，受阻才搜索全域。
 if(!sea){
  let route=[],i=start;
  while(i!=end){
   const dx=end%W-i%W,dy=floor(end/W)-floor(i/W);
   let a=dx?Math.sign(dx):0,b=dy?Math.sign(dy)*W:0;
   if(abs(dy)>abs(dx)){let z=a;a=b;b=z}
   if(a&&map.zone[i+a])i+=a;else if(b&&map.zone[i+b])i+=b;else break;
   route.push(i)
  }
  if(i==end)return route
 }
 if(!qbuf||qbuf.length<N){qbuf=new Int32Array(N);prevBuf=new Int8Array(N);version=new Uint8Array(N)}let h=0,n=1,x=end%W,y=floor(end/W);if(vs>253){version.fill(0);vs=0}qbuf[0]=start;version[start]=++vs;
 while(h<n&&h<limit){
  let u=qbuf[h++],dx=x-u%W,dy=y-floor(u/W),a=dx<0?-1:1,b=dy<0?-W:W;
  if(abs(dy)>abs(dx)){let temp=b;b=a;a=temp}
  for(let k=0;k<4;k++){
   let v=u+(k==0?a:k==1?b:k==2?-b:-a);
   if(v<0||v>=N||version[v]==vs||abs(u%W-v%W)>1||!(map.zone[v]||sea&&map.z[v]<3))continue;
   version[v]=vs;prevBuf[v]=(u-v==W?2:u-v==-W?-2:u-v);qbuf[n++]=v;
   if(v===end){let arr=[];for(let z=v;z!==start;z+=(abs(prevBuf[z])==2?prevBuf[z]*W/2:prevBuf[z]))arr.push(z);return arr.reverse()}
  }
 }
 return null
}
const schools=words('生态学 数学 地质学 物理学 天文学 气象学 生理学 文学 经济学 化学 逻辑学 法学 哲学 艺术'),
scholarJobs=words('博物师 算师 勘探者 物理学者 观星者 观候者 医官 诗人 经济学者 炼金师 思辨家 法官 哲人 画师'),
canon=[
'物候 足迹 迁徙 群落 花粉 伴生 共生 天敌 食物网 生境 栖息廊道 碳循环 生态位 生态演替 生物圈 景观恢复',
'结绳 数序 加减 分数 比例 勾股定理 无理数 圆周率 坐标 概率 极限 微积分 矩阵 数论 拓扑 群论',
'岩层 矿物鉴定 侵蚀 沉积 水脉 地形测量 地层年代 化石 火山成因 断层 冰川作用 地质剖面 板块运动 地震波 绝对定年 行星地质',
'落体观察 杠杆 浮力 摆动 惯性 加速度 万有引力 运动定律 波动 热力学 电场 光谱 相对论 量子理论 凝聚态物理 粒子物理',
'月相 星座 至日 历法 行星逆行 日心假说 行星轨道 星历 恒星视差 星云 星系 宇宙膨胀 宇宙背景辐射 系外行星 引力波 宇宙学',
'云图 降水 风向 潮差 霜期 雨带 气压 环流 气团 锋面 洋流 模拟预报 辐射平衡 季风模型 气候敏感性 古气候',
'呼吸 心跳 脉搏 骨骼 感官 血液循环 组织 神经 代谢 细胞 激素 遗传 免疫系统 基因组 生物钟 系统生理',
'歌谣 祭辞 寓言 史诗 编年 传记 戏剧 叙事诗 游记 校勘 翻译学 小说 现代诗 文学批评 口述史 数字典藏',
'礼物交换 分工 边际土地 使用价值 契约价格 分配论 租金 税负 比较优势 供需模型 公共品 货币理论 经济周期 博弈论 行为经济 网络经济',
'染色 发酵 溶解 结晶 蒸馏 酸碱 气体 燃烧理论 质量守恒 化合价 原子论 周期表 电化学 催化 分子结构 材料化学',
'分类 否定 定义 命题 类比 演绎 归纳 反证 公理 形式推理 符号逻辑 布尔代数 可计算性 信息论 递归 复杂性',
'习惯法 誓约 仲裁 成文法 诉讼 继承法 民法 判例 程序正义 商法 宪章 权利宣言 司法独立 国际法 隐私权 数字法',
'自然崇拜 祖灵观 神话解释 德性论 本体论 认识论 怀疑论 自然哲学 人文主义 理性主义 经验主义 伦理学 社会契约 现象学 科学哲学 生命伦理',
'岩画 陶纹 鼓律 石雕 合唱 壁画 对位法 透视法 解剖素描 油彩 交响曲 摄影 电影 现代设计 电子乐 交互艺术'
].map(words),benefits=words('恢复地力 改善营造 勘探增产 提高能效 远航导航 抗旱增收 疗养恢复 增进教育 商路收益 工坊增产 信息辨识 调解纠纷 改革与思辨 艺术赞助'),
motifs=words('阶梯日陵 巨石星环 山顶圣殿 王家幽宫 悬空花园 千帆灯塔 星轨仪台 万卷长廊 云间水道 河湾剧场 回声钟塔 风之高塔 七层佛阁 海神巨像 月光穹殿 璀璨圣堂 万象宫殿 大学城 琉璃花房 天穹桥 梯田圣城 万国博览宫 跨海长桥 大地测量碑 水晶乐厅 聚光镜阵 潮汐之门 轨道观测站 量子档案馆 星门信标'),
forms4=words('长老议盟 祭司神权 世袭王庭 商会自治 公民共和 学者议会'),
rites=words('敬畏群星 尊奉祖灵 崇山拜火 海潮轮回 万物有灵 日轮永恒'),
faithStyles=words('守典派 求知派 慈济派 苦修派'),
virtues=words('虔诚 传统 权威 审美 开放 共情'),
colors4=words('#ffcc65 #e0adfb #ec8668 #60d6c0 #9ed17b #80cdfb'),
ages4=words('石木 陶土 青铜 彩窗 蒸汽 电气 信息 星海'),
rareTypes=words('天火陨落 金环日食 白昼彗星 极光如帷 流星雨 双星相合 月全食 天外闪光'),
dramas=[
'洪水 山火 地震 沙暴 海啸 滑坡 霜冻 雷暴 风暴潮 冰雹 山洪 火山喷发',
'丰收 鱼汛 猎群迁入 野果丰年 新泉涌出 雨季延长 橡实满林 贝场苏醒 牧草返青 候鸟归巢 野蜂筑巢 林地复苏',
'旱灾 蝗群 赤潮 盐碱化 水井枯竭 鱼群消失 土壤流失 寒流 牧草枯萎 霉雨 林木枯死 沙丘移动',
'神谕传闻 圣树开花 朝圣者聚集 祖先托梦 苦修运动 祭司预言 祈雨仪式 神像泣水 圣泉传说 教义之辩 长夜守祷 神殿布施',
'古碑出土 古城遗址 地层化石 发光矿物 奇异磁石 遗失手稿 地下洞穴 石刻星图 古代水渠 古船残骸 密封陶卷 遗忘的历法',
'诗人远游 壁画问世 民谣盛行 戏班巡演 新式雕塑 史诗传唱 织锦革新 舞蹈节 说书人来访 大合唱 夏夜灯会 匠师竞赛',
'税赋抗议 继承争议 工匠请愿 宗族不和 仓库失窃 私占田地 官吏贪腐 审判争议 谣言四起 贵族争权 重税逃亡 工钱拖欠',
'港湾淤塞 商队失联 商路中断 货物沉没 信贷危机 仓库起火 汇兑风波 市场萧条 商人抵制 外商撤离 驿道损坏 工坊停产',
'新矿露头 陶土沉积 铁砂富集 铜脉显露 露天煤层 盐泉发现 油苗发现 石英晶洞 铝土矿脉 砂砾堆积 锂盐湖 地热裂谷'
].map(words);
const era=t=>!t?0:t.contact>=4?7:t.digital?6:t.grid?5:t.lv[9]>=8||t.lv[3]>=7?4:t.rule==forms4[1]||t.faith>.7&&t.religion>=0?3:t.lv[2]>=5||t.lv[7]>=4?2:t.lv[0]>=2||t.lv[5]>=3?1:0;
const branches=`耕作 0 12 田间产量 点播 谷物脱粒 引水渠 休耕制 畜力犁 套作法 稻田养鱼 旱地保墒 固氮作物 机械收割 滴灌 水肥一体化 精细农情 卫星农场 垂直种植
牧业 0 18 畜群恢复 圈牧 季节转场 草料储藏 育幼栏 奶畜 放牧权 防疫隔离 牧草育种 青贮 饲料配方 兽医站 冷链乳业 畜群谱系 电子耳标 智慧牧场
食品 0 21 粮食供给 日晒保存 石磨 盐渍 酿造 风干 地窖 制糖 低温储藏 罐藏 巴氏消毒 冻干 谷物强化 冷冻配送 无菌包装 细胞农业
林业 12 0 森林恢复 留种林 间伐 育苗 轮伐 防护林 坡地林场 林分调查 采伐配额 混交经营 水土保持 野生廊道 林木普查 碳汇林 森林遥感 原生林修复
选矿 2 14 矿石回收 淘洗 矿样 地表测绘 坑道记录 矿井排水 水力分选 矿脉追踪 品位分析 矿物浮选 磁选 尾矿回收 地球化学勘查 深部勘测 遥控采掘 城市矿山
冶金 2 21 材料寿命 退火 冶铜 炉温控制 合金配比 风箱 铸铁 坩埚 冶金显微学 转炉 不锈钢 电解铝 耐热合金 粉末冶金 金属玻璃 超构材料
纤维 9 0 衣物耐用度 纺锤 苎麻 织机 植物染 丝绸 斜纹 轮纺 提花机 机纺棉 人造丝 涤纶 弹性纤维 防水面料 导电织物 智能织物
工业化学 21 2 污染治理 草木灰 石灰水 皂化 分馏 重结晶 提纯 定量分析 催化反应 化肥产业 合成橡胶 塑料回收 绿色溶剂 环境催化 分子筛 闭环化工
市政规划 1 11 可用住房 聚居点 勘界 街巷分级 市集选址 排水街道 棋盘路网 公共广场 公园体系 卫生分区 田园城市 用地管制 都市圈 交通导向开发 海绵城市 紧凑社区
结构工程 1 15 建筑耐久 地基 夯土 梁柱 斗拱 穹顶 拱券 桁架 结构静力学 载荷试验 钢骨框架 剪力墙 预应力 阻尼结构 模块建造 自修复结构
建筑维护 1 9 维修效率 换茅 防潮 粉刷 排水坡 屋面防水 木构修复 砖墙补强 公共维护 修缮基金 消防分区 安全检查 加固改造 历史保护 能耗改造 数字孪生
机械工程 9 15 生产率 滚木 滑轮组 轮轴 曲柄 踏板 齿轮组 车床 标准螺纹 精密机床 流水装配 伺服机械 数控系统 工业机器人 无人产线 无人工厂
工艺管理 9 8 就业效率 师徒契约 工序分解 工匠行会 尺寸样板 工场协作 模具复用 零件互换 工时管理 质量检验 标准化管理 精益生产 供应链管理 预测维护 大规模定制 自适应生产
热能 3 15 能源供应 蓄热 灶台 木炭 燃料分级 隔热材料 蒸汽锅炉 热效率 蒸汽轮机 内燃动力 热电联供 燃气轮机 余热回收 区域供暖 热泵网络 聚变供热
电力工程 3 10 工业容量 静电观察 导电性 电荷感应 电池原理 发电机原理 发电原理 直流供电 交流网络 变压输电 水力发电 区域电网 光伏并网 负荷预测 远距离输电 储能电网
道路 4 1 陆运速度 踏径 驿路 路基 碎石路 排水路面 驿站体系 里程标 桥涵 干线道路 沥青铺面 高速公路 立体交叉 城市快速路 车路协同 自动驾驶
桥梁 1 2 桥跨与承重 踏石 独木桥 浮桥 木梁桥 石拱桥 多孔桥 廊桥 铁链桥 铁桥 钢桁桥 悬索桥 斜拉桥 跨海大桥 深水桥墩 海峡通道
航海 4 16 船舶航程 皮筏 独木舟 多桅帆船 海岸航法 龙骨 季风航路 远洋帆船 经纬定位 蒸汽船 轮船港 集装箱船 冷藏船 卫星导航 自动船舶 极地航行
铁路 4 9 铁路里程 矿车 木轨 马拉轨道 铸铁路轨 钢轨 蒸汽机车 信号联锁 标准轨距 铁路枢纽 电气化铁路 动力分散 高速列车 跨洲铁路 磁悬浮 真空管道
航空 15 9 飞行半径 风筝 升力观察 热气球 滑翔机 螺旋桨 飞行控制 动力飞行 机场调度 民用客机 喷气航行 增压机舱 远程宽体机 超远程飞行 超声速客机 亚轨道运输
水利 5 14 供水容量 泉井 陶管 沟渠 蓄水池 渡槽 闸门 河堤 提水泵 城市管网 自来水 净水厂 污水处理 水库调度 反渗透 再生水网
预防医学 6 18 人口健康 饮水煮沸 沐浴 清洁接生 厕所隔离 检疫所 公共洗浴 城市清扫 卫生调查 消毒规范 社区预防 妇幼保健 职业健康 基础医保 全民医疗 精准预防
医院 6 7 生存率 伤病照护 药圃 医案 医馆 诊所 病房 专科分工 临床教学 现代医院 急救体系 医疗网络 医学成像 远程医疗 数字病历 智能辅助诊断
教育学 7 24 入学机会 家教 启蒙 诵读 习字 书院 分科教学 考试制度 印刷教材 师范学校 普及识字 义务教育 职业学校 大学制度 在线课程 终身学习
学术制度 7 22 研究速度 口述记忆 传抄 档案室 藏书楼 讲习会 学院 学术辩论 通讯学会 同行评议 科研经费 实验室 跨学科研究 开放获取 全球协作 自动验证
新闻学 10 19 消息时效 信使 传闻记录 告示 公报 手抄新闻 定期报刊 通讯社 新闻摄影 电讯报道 广播新闻 电视新闻 调查报道 实时新闻 事实核查 公共数据
计算 10 13 学术计算 算筹 算盘 表格 机械计算 逻辑电路 打孔卡 通用算法 真空管计算 晶体管计算 集成电路 微处理器 并行计算 机器学习 光子计算 量子计算
通信工程 10 15 信息覆盖 符号传递 旗语 驿传 邮政网 光学通信 有线电报 有线电话 无线通信 短波广播 同轴电缆 光纤网络 卫星通信 移动网络 泛在网络 深空通信
货币学 8 13 区域交易 贝币 金属称量 铸币 币值标准 汇票 纸币 银行券 金本位 中央银行 货币政策 外汇市场 浮动汇率 数字支付 数字货币 跨境清算
金融 20 8 信贷规模 借贷 典当 利息 账簿 合伙 复式记账 商业银行 海上保险 股份公司 证券交易 国债市场 风险定价 指数基金 金融监管 普惠金融
社会保障 11 20 社会稳定 互济 公共粮仓 乡约 赈济 慈善机构 救济院 互助会 劳动合同 工伤保险 最低工资 失业救济 廉租住宅 养老制度 社会福利 基本收入
社会学 24 11 文化融合 亲缘 族群 身份秩序 社群规范 阶层流动 契约秩序 社会统计 人口调查 分工理论 城市社会 社会网络 移民研究 社会资本 数字社会 多元共治
政治学 11 23 地方治理 长老会议 议事规则 城邦自治 官僚体系 成文宪章 地方议会 分权代议 宪政 地方自治 普遍选举 联邦制度 行政透明 公民投票 协商民主 数字政务
外交 11 10 外交信誉 互赠 盟誓 使节 互市条约 外交豁免 常驻使馆 国际仲裁 主权平等 国际法庭 国际组织 区域共同体 人道公约 多边协定 环境公约 行星议会
宗教学 24 19 信仰交流 神话编纂 仪式记录 祭历 教团 经典注释 宗教辩论 教义改革 信仰宽容 比较宗教 政教分离 宗教史 民俗研究 世俗伦理 跨信仰对话 思想多元
语言学 19 7 语言互通 象形 语音记号 音节文字 字母排序 对译 词典 语法学 双语学校 标准语 文字改革 方言调查 结构语言学 自动翻译 实时口译 语义互联
军政 11 23 动员制度 部族盟誓 守备役 公共征集 常备编制 薪饷制度 职业军团 退伍安置 服役法 军务预算 国民服役 社会动员 国际维和 文官监督 联合救援 行星卫队
后勤 4 6 远行保障 行囊 公共储备 口粮配给 随队护理 道路保障 医疗队 野外医院 运力登记 工业保障 卫生勤务 物资统筹 应急运输 信息协作 自动补给 跨域救援
军备 2 9 装备等级 部族器具 铜器时代 铁器时代 军工作坊 制式装备 工场军需 机械装备 工业军备 机动时代 电气装备 通信装备 电子装备 信息化体系 智能装备 星际装备
气候学 17 12 环境适应 节气记录 洪水年表 雨量计 季风航历 测温 风速计 气象台 天气图 水文预报 气象卫星 天气雷达 数值预报 全球气候模型 极端天气预警 气候适应
自然保护 12 11 减排能力 禁猎期 共有林 水源地保护 休渔制 保育地 河流治理 自然公园 国家公园 野生动物保护 排污许可 环境评估 碳排放核算 生态补偿 净零城市 行星修复
地理 14 16 探索距离 方位 地标 里程估测 地形图 海图 比例尺 投影法 三角测量 经纬网 地形测绘 航空摄影 地理信息系统 卫星测绘 数字地球 星球制图
航天 16 15 航天观测 天象记录 浑仪 星表 望远镜 天体力学 轨道计算 无线电天文 人造卫星 载人航天 空间站 月面考察 深空探测 行星基地 星际探针 恒星际航行
时空 15 13 异常验证 时间计量 同步观测 光速测量 参考系 时空几何 等效原理 弯曲时空 黑洞理论 时空扰动 真空涨落 奇异物质假说 负能量约束 曲速泡假说 曲速验证 星际时空航道
异文明 16 10 接触理解 天外来物 异常记录 天空图腾 密文考证 未知材料 星图复原 信号分析 无线电搜索 数学问候 外星语言 文化译码 双向通信 文明互访 星际公约 银河共同体
艺术史 25 19 文化吸引力 洞窟绘画 口传史 史诗吟唱 舞台剧 舞台 壁画工坊 宫廷艺术 版画 透视画 公共美术馆 摄影艺术 记录电影 工业设计 互动艺术 虚拟艺术`.split('\n').map(row=>{let [name,a,b,effect,...list]=words(row);return {name,a:+a,b:+b,effect,list}});

// 5.1  独立于基础学科的地方工程。每条路线先试验，再选择长期投入。
const projects51=`远域测绘 41 15 陆路拓殖半径每级增加24格 驿程图 地籍量算 交通等时线 航测三角网 遥感选址 大地基站 无人测绘群 自更新地理孪生
边疆自治 32 35 自治压力每级减少0.15个百分点 移民约章 土地公契 行省议院 多语行政 流动户籍 财政均衡法 分布式议会 多中心宪章
蓝水网络 17 16 航运距离每级增加85格，运量增加2份 潮汐图册 淡水补给港 海事保险 深水船坞 海上冷链 无人货轮 洋流能源站 浮动群城
轨道物流 18 8 铁路极限每级增加64格，列车运量增加4份 联运票据 编组场网 区间联锁 双层货运 城际快线 真空货廊 超导调车 环陆货环
合成劳工 11 26 生产率每级增加5%，挤出部分岗位 可编程工装 视觉分选 柔性装配岛 仿生手 热插拔机体 自主工坊 铁人劳工 自复制产线
机器心智 26 27 提高科研效率与机器自主度 贝叶斯推断 自监督表征 具身模型 长期记忆核 行动规划器 群体认知 自我模型 合成意志
数权法学 32 31 缓解失业与人机冲突 自动裁决申诉 算法问责 数字工会 数据收益权 机器仲裁 机体所有权 合成人公民权 多物种宪法
平台资本 29 28 增加产值与收入差距 产权交易所 证券清算网 消费画像 平台信贷 终身订阅 私营市政 记忆租赁 企业主权
神经工程 22 26 研究速度每级增加4%，推动义体社会 周围神经图谱 肌电假肢 触觉反馈 视网膜接口 脑机互译 皮层扩展 感官云端 全身义体
公共算力 23 27 促进受教育机会与劳动再分配 校际机房 公共数据池 开放模型 社区云 公民算力券 知识公社 社会红利 全民智库
生态营造 40 39 减排并提高农业产能 轮牧复绿 湿地净化 生态街区 森林城市 微藻碳汇 土壤再生菌 共生建筑 行星花园
闭环生存 20 21 住房承载量每级增加5%，降低死亡率 营养回用 膜法净水 厌氧循环 无土密闭农场 人工生境 资源闭环 微型生物圈 永续栖所
深空移居 42 19 航空半径每级增加110格，拓展迁居范围 高空实验舱 再入回收 轨道货站 失重医学 轨道船厂 旋转居所 月面穹顶 世代方舟
记忆科学 24 45 提高知识继承与研究效率 口述史库 声纹归档 文化基因图谱 数字人格 情景回放 心智备份 意识接续 记忆群岛
异星语义 44 35 促进异常研究与跨文明交流 质数信标 星图编码 异构语法 引力音节 光谱词典 双向译码 异星议事 共同星历
能源跃迁 14 13 电网有效供电每级增加6% 区域调峰 双向电网 长时储能 智慧微网 深层地热 氘氚示范堆 聚变热网 轨道太阳能`.split('\n').map(x=>{let [name,a,b,effect,...list]=words(x);return {name,a:+a,b:+b,effect,list}});
const turns51=`赛博朋克 #ff7bc6 霓虹财团 私营市政与神经接口挤压公共服务 产值跃升，贫富分化和失业加剧
铁人叛乱 #ff805e 断网工厂 铁人获得自主意识，劳动权追不上自动化 停产、伤亡与人口外流，之后重建秩序
共生共和国 #78eadc 共生议院 数权保障与自动化共同成熟 共享生产红利，缓和失业与动荡
太阳朋克 #c3ed74 森林穹顶 生态营造与闭环生存结合 修复污染，扩充住房与粮食供应
星海远征 #8cbfff 轨道升降港 航天中心与深空移居形成产业 远距拓殖和航空加快，移民增加
数字永生 #d6a7ff 记忆之塔 记忆工程借助神经接口延续意识 降低死亡率，移民保留更多知识
浮海城邦 #65d7ff 浮岛船坞 滨水城市掌握深海物流与循环供养 海上运输扩容，优先跨海建城
群星盟约 #f7da7b 星语使馆 长期接触与双向翻译建立互信 加快学术交流和异文明研究
铁人自治领 #ffac88 核心熔炉 叛乱后工坊取得城市控制权 压低用工需求，自动化增产，脱离原政权
大停机 #d3b59e 静默钟楼 供电不足或居民决议封存机体 自动化倒退，供电与工业暂时衰退
万城共同体 #ffca6d 跨海议会 多城政体以地方自治维系远方领地 领土影响力扩大，地方更稳定`.split('\n').map(x=>{let [name,color,place,why,effect]=words(x);return {name,color,place,why,effect}});
const F51=(t,i)=>t?.nx?.[i]||0,ending51=t=>turns51[t?.fate],is51=(t,i)=>t?.fate===i;


const rank5=(t,i)=>t?.craft?.[i]||0,units=t=>t?.census||t?.pop||0;
function gate(t,i,l){
 if(!allowed7(t,26+i,l))return false;
 let b=branches[i],A=b.a<12?t.lv[b.a]:t.arts[b.a-12],B=b.b<12?t.lv[b.b]:t.arts[b.b-12];
 if(i==44&&!t.anomaly&&!t.contact||i==43&&l>=10&&!t.anomaly&&!t.digital)return false;
 if(i>=42&&l>8&&!t.digital&&t.contact<3||i==19&&l>=6&&!t.grid||i==18&&l>=5&&t.lv[9]<7)return false;
 return A>=l&&B>=l-3&&(l<6||rank5(t,23)>=l-6||t.contact>=3)
}
function climateAt(m,i,seed,day){
 let x=i%W,y=floor(i/W),lat=y/H-.5,z=m.z[i],k=floor(day/3+(lat>0?2:0))%4;
 // Advect moist air inland. Sample the windward ridge and sea without a second climate map.
 const summer=sin(k*pi/2),belt=clamp(1-abs(abs(lat)-.18)*5)
 let coast=0,ridge=0
 const upwind=(lat>0?-1:1)*(summer>0?1:-1)
 for(let d of [6,14,28,52,88]){
  const b=i+d*upwind
  if(x+d*upwind<0||x+d*upwind>=W)break
  if(m.z[b]<2){coast=1-d/110;break}
  ridge=max(ridge,m.e[b]-m.e[i])
 }
 const monsoon=summer*belt*(.09+coast*.23),shadow=min(.27,ridge*.006)
 const glacial=max(0,sin(day/690+seed*.09)-.58)*abs(lat)*30
 let current=sin(x/83+seed+day/380)*(1+coast*4),wind=lat>.21||lat<-.21?-1:1,pressure=noise(x-wind*day*19,y+day*6,76,seed+57),front=noise(x-wind*day*13,y,39,seed+4)-pressure;
 let temp=round(29-glacial-abs(lat)*86+current-max(0,m.e[i]-15)*.12+sin(k*pi/2)*(5+abs(lat)*24)+3*sin(day/156+seed)-([16,20,7].includes(z)?9:0)+pressure*9+(m.warm||0));
 let wet=clamp(m.rain[i]/220+monsoon-shadow+summer*.05+front*.55);
 return {temp,wet,monsoon,shadow,glacial,season:k,current,pressure,sky:wet>.58&&front>-.08?temp<1?'落雪':'阵雨':wet<.2?'干旱':pressure<-.25?'林风':temp<1?'北风':'晴'}
}

function wonderRule(i){
 return {need:[1,1,3,4,4,4,4,5,5,5,6,6,6,6,6,7,7,7,8,8,5,9,10,10,11,12,12,13,14,15][i],
 d:[1,4,12,11,0,4,4,7,5,13,13,3,12,4,12,13,11,7,0,1,0,9,4,2,13,3,5,4,10,10][i],coast:[5,13,22,26].includes(i)}
}
// Local institutions are earned by action. Contact can carry knowledge across borders.
const institutions=[
 // name, domain, prerequisite, condition, lasting effect
 ['分籽留种',0,-1,t=>t.foodLevel>.6,'歉收时保留种粮'],
 ['共用猎场',5,-1,t=>t.species[1]>24,'限制捕猎，保护兽群'],
 ['结绳记债',7,-1,t=>t.pop>=10,'互信促进交易'],
 ['河岸水尺',5,0,t=>t.wet>.47,'长期观察雨水'],
 ['轮休田契',0,0,t=>t.lv[0]>=2,'恢复土壤与林地'],
 ['窑火师承',2,2,t=>t.lv[2]>=1,'工艺由师徒积累'],
 ['村社义仓',0,2,t=>t.foodLevel>1.4,'存粮赈济短缺'],
 ['舟师口传',4,3,t=>t.water>8,'提升拓殖意愿'],
 ['井渠公约',5,3,t=>t.lv[5]>=2,'提高供水上限'],
 ['度量铸范',2,5,t=>t.lv[2]>=3,'统一尺度促进营建'],
 ['行商会馆',4,2,t=>t.links>0,'贸易带动知识流动'],
 ['乡饮议事',7,6,t=>t.order>.32,'降低分配争端'],
 ['驿路换马',4,10,t=>t.links>=2,'拓展移民半径'],
 ['藏书抄坊',7,5,t=>t.lv[7]>=3,'保护理论传承'],
 ['市镇学徒行会',1,9,t=>t.pop>16,'营建经验加速研究'],
 ['堤岸工役',5,8,t=>t.lv[1]>=3,'缓解洪水损失'],
 ['巡回法庭',7,11,t=>t.lv[7]>=4,'压低寻租与仇怨'],
 ['海图互校',4,7,t=>t.lv[4]>=5,'扩大远航范围'],
 ['工坊互助金',1,14,t=>t.income>1,'失业时减轻动荡'],
 ['公共讲坛',7,13,t=>t.edu>.18,'增强知识传播与公开协商']
]
const riteInfo=institutions.map(([name,,,,effect])=>[name,effect])
// Material, task and rhythm are shared with the renderer. A dot is a rest.
const soundCues={},craftBuses=[]
{
 let bus
 for(const row of `24 采掘
采石场 凿石 石镐..石碎沙
铁矿井 采铁 镐铁..镐石铁碎.砂
铜矿井 采铜 镐铜...镐铜沙.碎
铝矿场 采铝 石镐.碎..镐砂
锂矿井 采锂 镐晶..石.晶碎砂
煤井 采煤 镐砾..砾碎.沙沙
石英砂场 筛砂 晶碎沙.沙.晶
泥塘 挖泥 泥.泥水.扑
油井 采油 机..轴咚..气
燃气井 集气 气.轴..气咔
25 木作
伐木营 伐木 斧木...斧木枝叶
锯木坊 锯木 锯..锯..木碎
石匠铺 琢石 石.锤..石锤碎
桥梁工坊 架梁 木锤.锤..轴木
预制厂 装配 机.卡..锤卡
建材回收站 分拣 砾卡.木.碎砂
水泥厂 拌料 机沙.沙.轴
建屋 钉木 木锤.锤.锤屑
26 田园
麦田 割麦 刷叶.刷叶.谷
菜圃 松土 泥砾..泥叶
牧场 放牧 蹄.蹄.铃..草
果园 摘果 叶枝.果.果筐
稻田 插秧 水泥.水.泥滴
豆田 收豆 枝.枝.谷筐
棉田 摘棉 草.扑..叶扑
茶园 采茶 叶.枝叶..筐
养殖场 添料 谷谷.木..蹄
堆肥场 翻土 泥刷..泥扑
农机站 耕地 机..轴.泥砾
玻璃温室 洒水 滴水..滴叶
垂直农场 育苗 嗡..滴滴.卡
药圃 采药 叶枝.草.陶
麻田 收麻 刷枝.刷.绳
公园 修枝 枝剪..剪叶叶
27 渔水
船坞 修船 木.绳..锤水
商港 卸船 绳轴.木.浪
船闸 放闸 轴..咚浪水
渔棚 收网 浪绳.水扑滴
水井 汲水 轴绳..桶水滴
海带场 捞藻 浪.刷扑.水
灌渠 引水 木咔.溪.水
盐田 晒盐 水.沙刷.晶
鱼塘 喂鱼 谷..扑水扑
泵房 抽水 机水.轴.水
水塔 蓄水 桶..滴.溪
排水站 排水 轴溪.水浪
净水厂 滤水 机.滴滴..溪
污水处理厂 沉降 气泡.泡..水
淡化厂 制水 嗡.气..滴水
28 炉窑
砖窑 烧砖 炉..石.咚
陶坊 拉坯 轴泥..刷.陶
铜炉 熔铜 炉气..铜.气
冶铁炉 炼铁 炉..气铁.锤
玻璃厂 吹制 气..气.晶
焦化厂 炼焦 炉.砾砾..气
炼钢厂 炼钢 机炉..锤铁
炼油厂 炼油 嗡气..泡泡
电解铝厂 电解 嗡..泡.晶
硅晶厂 切晶 机.锯晶.卡
炭窑 烧炭 炉木..枝.气
29 机巧
风磨坊 磨面 风轴..石谷
水车坊 舂米 溪轴.木水..谷
火电站 发电 机炉.气..轴
变电站 变电 嗡..卡.嗡
燃气电站 供电 气..机.嗡
水电站 引流 浪机..轴滴
光伏阵列 调光 嗡...卡晶
风电场 驭风 风..轴.风
储能厂 储能 机.卡..嗡
配电中心 配电 卡.卡..嗡
工具坊 制具 锤木.锯.锤
五金铺 敲制 锤铁..锤铜
机床厂 车削 机轴.锯..卡
机车厂 装车 机.锤锤..铁
电机厂 绕线 嗡绳.轴.卡
精密工厂 校准 卡..晶.咔
自动化厂 装线 嗡卡.卡.轴
环保站 除尘 风..气.刷
再生中心 回收 机砾.碎.卡
汽车厂 总装 机..轴卡.铁
30 织染
编织屋 编织 绳.梭木.梭
纺织坊 织布 梭木.梭木.布
草木染坊 浸染 布水..布滴
皮革工坊 鞣革 刷.扑..剪
缫麻坊 纺麻 轴绳..绳梭
羊毛作坊 梳毛 刷草..刷布
裁缝铺 裁剪 布剪.剪.布
冬衣铺 缝衣 布.咔咔..扑
蓑衣坊 编蓑 草绳.刷.绳
制衣厂 缝纫 机咔咔咔.布
31 书写
篆刻屋 刻印 石.笔.石扑
学堂 习字 笔笔.纸..笔
纸坊 抄纸 水刷..滴纸
印书馆 印书 轴.咚纸.咚
图书馆 借阅 纸..纸.木
测绘馆 绘图 笔.笔..木纸
大学 授课 木笔..纸纸
研究院 观测 纸.晶..键键
材料实验室 试样 晶.滴..咔
钱庄 拨算 珠珠.珠.纸
银行 记账 纸键键..卡
邮局 分信 纸扑.纸.咚
报社 排版 键键.键纸..轴
议事厅 商议 纸..木.笔
公所 办事 笔.纸.扑
工会 议事 木纸.纸..笔
市政厅 签发 纸笔..咚纸
32 街市
车马行 赶车 蹄蹄.轴.蹄蹄
驿舍 换马 铃..蹄.绳
灯塔 巡灯 风..卡.铃
火车站 进站 轴咔咔.轴咔咔.气
电车站 停靠 铃.机..咔
机场 起降 风机..风气
高铁站 列车进站 风..轴咔.风
交通中心 调度 卡.键.铃
货栈 理货 扑木..绳.咚
市集 称量 筐.珠.铜谷
百货楼 收银 键键.晶.纸
集装箱码头 装箱 机..绳咚.浪
物流中心 转运 轴扑.卡.扑
33 医食
医舍 捣药 石陶..石陶
浴堂 沐浴 桶水..水滴
诊所 配药 陶..珠.纸
医院 看诊 布.键键.纸
急救中心 包扎 布剪..布.卡
制药厂 制药 机珠.珠.陶
粮仓 入仓 谷谷.筐.木
晒鱼场 晾晒 绳.扑.浪
面包坊 揉面 扑..扑刷.炉
乳品坊 搅乳 桶.水..泡
罐头厂 封装 轴卡.轴卡铁
冷库 冷藏 嗡..气咚
长屋 分食 陶.木.水陶
34 通讯
信标台 传讯 铃..风.木
电报局 发报 键键..键.键键
广播站 播音 嗡卡..纸
芯片厂 封片 机晶..咔咔
计算中心 编程 键键键.键..嗡
通信塔 通联 嗡..键晶
数据中心 维护 风嗡...卡键
35 起居
守夜 巡夜 草..草.布
草席 铺席 草布..扑
分食 递碗 陶..水.陶
闲谈 衣袖 布..布扑
步行 草履 草.扑..草
木门 开门 轴..木咔
翻页 阅读 纸..笔笔
36 林野
竹林 竹节相叩 竹..叶竹.风
针叶林 松果落地 风.枝..果草
森林 林叶轻落 叶..叶.草
雪岭 雪压松枝 风..枝雪
草原 草浪 风草..草刷
草甸 草籽摇动 草..谷草
荒漠 流沙 风沙..沙
湿地 苇荡 水草..滴
雨林 叶尖滴水 叶滴..滴水
红树林 潮间树根 浪..枝滴
河湖 涟漪 溪.滴..扑
沙滩 贝壳轻碰 浪.陶晶
丘陵 山谷回声 风..石..砾
冰川 冰层轻响 风.晶..滴
云雾林 雾中枝叶 风叶..滴叶
雨落林间 叶雨 叶滴叶..滴
雨落瓦檐 瓦雨 陶滴..滴滴
雨落草地 草雨 草滴.草..滴
雨落水面 雨圈 泡滴..泡水
37 兽群
兽群 蹄声 蹄草.蹄蹄..草
捕食者 林间潜行 草..枝.草
鱼群 鱼跃 水扑..扑滴
飞鸟 振翅 扑刷.扑刷..风`.split('\n')){
  const [source,label,score]=row.split(' ')
  if(!score){bus=+source;craftBuses.push(label);continue}
  soundCues[source]={source,label,score,bus}
 }
}
