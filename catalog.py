"""Offline content drafts. The game never imports this module or calls an API."""
import os,sys,pathlib,json,time,concurrent.futures as cf,urllib.request as net,threading
fields="""野生食物采集 早期栽培 农田土壤 传统牧业 古代粮食储藏 果树园艺 传统渔业 古代食品加工 茶与香料 近代农学 现代农具 精准农业
古代计数 初等几何 古代天文 经典力学 古典光学 古典声学 近代数学 热学 电磁学 现代物理 宇宙学 现代测量
石器打制 黏土陶器 古代铜工 传统铁艺 古代颜料 天然纤维 玻璃制作 建筑石材 矿物分类 现代合金 高分子材料 可回收材料
早期手工工具 原始木工 榫卯工艺 传统织造 古代机械 传统水力机械 传统车床 精密加工 工厂计量 制造自动化 机器人制造 数字工厂
原始取火 柴薪使用 古代炉窑 古代风力 古代水能 照明史 蒸汽动力 电力基础 水电设备 风力发电 光伏发电 电力储存
早期居所 土木营造 砖瓦屋面 古代拱券 传统桥梁 古代运河 农田水利 古代城建 近代城市给排水 现代建筑 抗震建筑 绿色城市
早期个人清洁 传统护理 传统草药文化 古代供水 古代体育 古代助行器具 古代医书 近代公共卫生 现代康复 现代运动科学 医院管理 无障碍辅助器具
徒步旅行 传统车马 古代舟楫 风帆航行 古代导航 港口建设 运河运输 铁路 近代自行车 民用航空 民航机场 高速铁路
古代信号 传统邮递 古代密码史 早期印刷 机械计算 光通信史 近代电报 电话和广播 模拟电子 数字计算机 公共互联网 人机交互
史前艺术 原始音乐 古代宗教祭礼 古代书写 古代学校 古代雕塑 传统戏剧 古代绘画 古代乐器 传统图书馆 现代电影 数字艺术
氏族习俗 古代度量 古代市集 古代货币 古代法制 古代税制 古代官署 商路贸易 传统银行 近代会计 现代城市治理 现代公共政策
古代使节 古代盟约 古代迁居 古代粮秣管理 古代信使 古代和平仪式 中世纪行会 古代军政史 近代人道救援 公民避难 战后重建 国际维和
物候观察 节气观测 传统森林保护 古代舆图 古代海洋地理 山地地理 古代水文 近代地质学 近代气象 现代生态恢复 现代环境监测 气候适应
古代星图 古代历法 早期观星 古典宇宙观 近代天文学 天文台 空间观测 载人航天生活 未来轨道居住 架空星际文化 架空外星生态观察 架空深空城市
橄榄栽培 葡萄收获 奶酪制作 盐渍食品加工 古代稻作 农田排涝 古代游牧放羊 传统糖料加工
量角仪器 古典圆锥曲线教具 古代浮力器具 光谱仪器 几何量具 热容量测量 古代算筹与珠算 电学教学用具
青瓷 低温彩陶 石材打磨 染织原料 有色玻璃 竹编材料 冶铸史 纸张原料
古典传动机械 传统磨坊 传统制表 机械零件检测 木工量具 近代木工机械 早期缝纫机械 传统碾压工具
古代灯具 古代灯油 风车叶片 水轮机 传统畜力驱动 地热供暖 太阳能集热 飞轮储能
古代屋檐装饰 罗马水道 传统民居 通风建筑 古代建筑测量 泥瓦匠工具 石拱桥梁 建筑防潮
古代洗浴 运动护具 医院无障碍设施 古代助听器材 传统口腔清洁 传统髪饰 古代公共浴场 近代护理家具
航海测绘 渡口摆渡 骡马驮运 蒸汽客船 民用帆船 城市轨道交通 单车传动 现代邮轮设施
机械打字机 近代留声机 光学摄影 电子计算设备 传统图书出版 电唱机 机电式计算器 模拟广播设备
古代打击乐器 古代弦乐器 传统制墨 古代竹简 石窟艺术 古代马赛克 美术印刷 图书装订
商队凭证 市镇集市 古代账房 传统外交礼仪 商会契约 古代官印 古代文书 传统货栈
古代外交仪礼 古代盟约信物 古代驿传 和平使团 人道援助物资 灾后临时居住 古代军需账册 国际救助标识
地质测绘 古代湿地保护 雨量观测 海岸测量 传统渔业保护 河道勘测 城市绿化 近代地质勘察
古代星盘 星座模型 小型科普天文台 天文摄影 近代星图绘制 未来轨道温室 架空外太空艺术 未来环形聚居地""".splitlines()
out=pathlib.Path('.check-codex7')
out.mkdir(exist_ok=True)
lock=threading.Lock()
key=os.getenv('DEEPSEEK_API_KEY') or sys.stdin.readline().strip()
def ask(prompt,tag,n):
 data=dict(model='deepseek-flash',thinking={'type':'disabled'},messages=[dict(role='user',content=prompt)],max_tokens=n,temperature=.63)
 req=net.Request('https://api.deepseek.com/chat/completions',json.dumps(data).encode(),{'Content-Type':'application/json','Authorization':'Bearer '+key})
 with net.urlopen(req,timeout=155) as f:r=json.load(f)
 with lock,(out/'usage').open('a') as log:
  u=r['usage'];print(tag,u['prompt_tokens'],u['completion_tokens'],u.get('prompt_cache_hit_tokens',0),file=log)
 return r['choices'][0]['message']['content']
def make(i):
 g,j=divmod(i,12) if i<168 else (14+(i-168)//8,(i-168)%8);name=fields[g].split()[j]
 dst=out/f'{i}.txt'
 if dst.exists():return
 prompt=f"""为文明模拟整理{name}的知识史。列出28个不同的具体民用实物。每行用竖线分成8列：物名|时代数字|原理概念|基础技艺|加工或设计方法|检验观察|使用实物才能研究的后续知识|造型。每个知识名4至11字，独立具体且能区分于其他领域，不用泛称或编号，无解释。造型选器皿/工具/卷册/衣饰/设施/车船/仪器/食物/材料。时代0史前1农耕2古典3中世4蒸汽5电气6现代7架空未来。史实不穿越，除显式架空外用真实术语。仅限民用日常、文史、工艺或基础科学名词，禁武器军械、核技术、生物实验、病原、攻击性网络技术及操作教程。仅纯文本行，无标题。禁止跨领域填充。避免过于通用的基础技艺，名称中保留学科特征。"""
 try:
  txt=ask(prompt,i,3200)
  if txt.count('|')<90:raise ValueError('short')
  dst.write_text(txt,encoding='utf8')
 except Exception as e:print('failed',i,str(e)[:60],flush=True)
def audit(i):
 src=out/f'{i}.txt';dst=out/f'{i}.review'
 if not src.exists() or dst.exists():return
 prompt="""独立审读下面文明模拟民用物品清单。时代0史前1农耕2古典3中世4蒸汽5电气6现代7架空未来。顺序为物名|时代|原理|技艺|加工|验证|后续知识|形状。指出显著年代错误、因果倒置、重复、危险、不实或生造的项目。可疑也删除。只返回要剔除的物名，每行一个，没有则只写无。\n"""+src.read_text(encoding='utf8')
 try:dst.write_text(ask(prompt,'r'+str(i),700),encoding='utf8')
 except Exception as e:print('failed review',i,str(e)[:50],flush=True)
if __name__=='__main__':
 jobs=[g*12+j for j in range(12) for g in range(14)]+[168+g*8+j for j in range(8) for g in range(14)]
 with cf.ThreadPoolExecutor(max_workers=14) as pool:
  for k in range(0,len(jobs),28):
   batch=jobs[k:k+28]
   list(pool.map(make,batch))
   if sum((out/f'{i}.txt').exists() for i in batch)<14:sys.exit(1)
   print('drafted',k+28,flush=True)
  list(pool.map(audit,jobs))
