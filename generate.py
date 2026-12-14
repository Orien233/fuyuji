import json,sys,urllib.request as net,os,time,re
from pathlib import Path
key=os.getenv("DEEPSEEK_API_KEY") or sys.stdin.readline().strip()
groups=['农耕制度与前现代生活','城市经济和阶层流动','知识发明与科研分支','政治改革和社会思想','列国外交和边疆治理','历史人物与文化传承','生态环境与灾害适应']
themes=[
'梯田堤埂 盐碱洗田 渔场轮捕 牧道争用 粮种保管 嫁接果园 农具共用 畜力租借 驿站供役 晒盐分成 纸坊水权 肥田轮作 粮仓鼠害 茶山地契 窑工传承 染坊废水 木料公山 纺织作坊 海塘维护 渡口收税',
'猎物分配 贝币交换 集市度量 工匠拜师 赈粥迁户 庄园租佃 马市担保 行会互保 商队汇票 城墙劳役 谷价投机 织户负债 工人租房 铁路通勤 工伤保险 矿区衰退 银行挤兑 港区搬迁 自动化转岗 数字平台抽佣',
'结绳历法 星象导航 制陶火候 矿石分选 草药辨认 水轮改造 山地测绘 活字铸造 船体防漏 桥梁承重 透镜研磨 工匠图谱 蒸汽压力 疫病统计 电网调度 无线传播 材料实验 机器翻译 量子通信 异星观测',
'长老轮值 族群通婚 粮税改革 宗教宽容 城邦议事 学院辩论 官吏选拔 地方自治 农民请愿 公田分配 异端审判 印刷审查 工会罢工 议会预算 妇女参政 福利改革 隐私立法 合成公民',
'部落互市 河界划分 人质归乡 联姻破裂 朝贡豁免 牧场共享 边镇减税 宗教庇护 海盗赎俘 使节误译 边民双籍 驿道商约 关税同盟 殖民自治 战后赔款 难民安置 货币联盟 能源制裁 文化独立 星际谈判',
'岩画传人 史诗歌手 祭礼乐官 民间医者 丝路译者 修桥匠师 地方史家 戏班女伶 报社记者 城市摄影师 数字档案员 记忆修复师',
'旱季寻水 兽群迁离 山火复绿 河滩淤积 林地禁伐 涌泉枯竭 渔港污染 城市热岛 冰川退缩 海面上涨']
jobs=[(g,i,t,0 if g==0 else (min(3,i*4//(len(row.split())*3//5)) if i<len(row.split())*3//5 else min(7,4+(i-len(row.split())*3//5)*4//(len(row.split())-len(row.split())*3//5)))) for g,row in enumerate(themes) for i,t in enumerate(row.split())]
ages='石木 陶土 青铜 彩窗 蒸汽 电气 信息 星海'.split()
out=Path('.check-ds');out.mkdir(exist_ok=True)
ledger=out/'usage'
def batch(j):
 g,i,theme,era=j
 f=out/f'{g}-{i}.json'
 if f.exists():return
 prompt=f'''为旁观模拟游戏浮屿纪写一条中文分支历史。领域{groups[g]}，题材{theme}。按题材选择合乎史实的时代，禁混入后世词汇。输出json格式 {{"nodes":[["短标题","具体生活场景及因果细节"],...]}}。严格五项，顺序为起因、互助应对、逐利应对、互助后续、逐利后续。两支互斥，各有得失。每项标题四至八字，正文25到48字。只写具体人和事，避免抽象空话。无真实人名地名和数字属性；不含英文、标签、音效、引号或项目符号。'''
 data=json.dumps(dict(model='deepseek-flash',thinking={'type':'disabled'},messages=[dict(role='user',content=prompt)],response_format={'type':'json_object'},max_tokens=900)).encode()
 req=net.Request('https://api.deepseek.com/chat/completions',data,{'Content-Type':'application/json','Authorization':'Bearer '+key})
 with net.urlopen(req,timeout=65) as resp:r=json.load(resp)
 u=r['usage']
 with ledger.open('a') as log:print(u['prompt_tokens'],u['completion_tokens'],file=log)
 a=json.loads(r['choices'][0]['message']['content'])['nodes']
 assert len(a)==5 and all(len(p)==2 and 2<=len(p[0])<=14 and 10<=len(p[1])<=100 and not re.search(r'[<>&{}$]', ''.join(p)) for p in a)
 f.write_text(json.dumps([g,i,theme,a],ensure_ascii=False),encoding='utf8')
if __name__=='__main__':
 from concurrent.futures import ThreadPoolExecutor
 # Charge worst case for unsuccessful calls too. Each payload is under 4k input tokens.
 counter=out/'reserved'
 for start in range(0,min(len(jobs),int(sys.argv[1])),5):
  block=[j for j in jobs[start:min(start+5,int(sys.argv[1]))] if not (out/f'{j[0]}-{j[1]}.json').exists()]
  if not block:continue
  n=int(counter.read_text()) if counter.exists() else 0
  if (n+len(block))*.016>20:break
  counter.write_text(str(n+len(block)))
  with ThreadPoolExecutor(max_workers=5) as pool:
   for future in [pool.submit(batch,j) for j in block]:
    try:future.result()
    except (ValueError,AssertionError,KeyError):print('invalid batch')
    except Exception as e:sys.exit(str(type(e))+str(getattr(e,'code','')))
  print(len(list(out.glob('*.json'))),flush=True)
