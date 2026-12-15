// FJ Pixel v1. No script or URL data in the wire format.
const FJ72=(()=>{
 const body=[['后发与披风',24,24],['头部',16,16],['五官',12,6],['前发与帽子',20,16],['躯干',12,12],['左臂',6,10],['右臂',6,10],['左腿',6,8],['右腿',6,8],['前景装饰',16,14]]
 const prop=[['手持物',16,16]]
 const hex=(n,size=2)=>n.toString(16).toUpperCase().padStart(size,'0')
 function read(raw){
  if(typeof raw!=='string'||raw.length>16384)throw Error('请输入 16384 字符以内的像素编码')
  const bad=raw.search(/[^0-9a-fA-F\s|,，:：_-]/)
  if(bad>=0)throw Error('第 '+(bad+1)+' 个字符不是十六进制数字或分隔符')
  const s=raw.replace(/[^a-f0-9]/ig,'').toUpperCase()
  let p=0
  function take(n,label){
   if(p+n>s.length)throw Error(label+' 缺少 '+(p+n-s.length)+' 位')
   const v=s.slice(p,p+n);p+=n;return v
  }
  const byte=k=>parseInt(take(2,k),16)
  if(take(6,'文件头')!=='464A01')throw Error('需要 FJ Pixel v1 文件头 464A01')
  const type=byte('类型'),count=byte('色数')
  if(type!==1&&type!==2)throw Error('类型仅接受 01 人物或 02 手持物')
  if(!count)throw Error('调色板至少需要一种颜色')
  const colors=Array.from({length:count},(_,i)=>take(6,'颜色 '+(i+1)))
  const grip=type===2?[byte('握点 X'),byte('握点 Y'),byte('朝向'),byte('位置')]:null
  if(grip&&(grip[0]>15||grip[1]>15||grip[2]>1||grip[3]>2))throw Error('握点 00–0F，朝向 00–01，位置 00–02')
  const step=count>15?2:1,layers=[],modes=[]
  for(const [i,[name,w,h]] of (type===1?body:prop).entries()){
   const mode=byte(name+' 图层模式')
   modes.push(mode)
   if(mode===0){layers.push(Array.from({length:h},()=>Array(w).fill(0)));continue}
   if(mode===2&&type===1&&(i===6||i===8)){layers.push(layers[i-1].map(r=>r.slice().reverse()));continue}
   if(mode!==1)throw Error(name+' 模式无效，检查上一层像素数 · 第 '+(p-1)+' 位')
   layers.push(Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
    const at=name+' 第 '+(y+1)+' 行第 '+(x+1)+' 像素'
    const v=parseInt(take(step,at),16)
    if(v>count)throw Error(at+' 超出调色板 · '+hex(v,step))
    return v
   })))
  }
  if(p!==s.length)throw Error('末尾多出 '+(s.length-p)+' 位，请检查行宽或重复内容')
  if(!layers.some(l=>l.some(r=>r.some(Boolean))))throw Error('全部图层透明')
  return {type,colors,grip,layers,modes,code:s}
 }
 function encode(o,pretty=false){
  const sep=pretty?'\n':'',n=o.colors.length
  return ['464A01'+hex(o.type)+hex(n),o.colors.join(pretty?' ':'').toUpperCase(),...(o.grip?[o.grip.map(v=>hex(v)).join('')]:[]),
   ...o.layers.map((g,i)=>o.modes[i]===1?'01'+sep+g.map(r=>r.map(v=>hex(v,n>15?2:1)).join('')).join(sep):hex(o.modes[i]))].join(sep)
 }
 return {read,encode,body,prop}
})()
