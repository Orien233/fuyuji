const {chromium}=require('playwright')
const fs=require('fs'),http=require('http')
const server=http.createServer((req,res)=>{
 const name=req.url.slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(name)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':name.endsWith('manifest')?'application/manifest+json':'text/html;charset=utf-8')
 res.end(fs.readFileSync(name))
})
server.listen(8793,'127.0.0.1')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:8793/')
 await page.waitForFunction(()=>v?.towns.length)
 await page.evaluate(()=>{run=false;window.AudioContext=class extends OfflineAudioContext{constructor(){super(2,24000*36,24000)}}})
 for(let i=1;i<=8;i++){
  let data=await page.evaluate(async id=>{
   sleepMode=true;applyRoom(id)
   const s=audioWorld(),a=s.a;s.master.gain.setValueAtTime(.58,0)
   let next=0
   const schedule=()=>{s.update();if((next+=.5)<35.9)a.suspend(next).then(()=>{schedule();a.resume()})}
   schedule()
   const b=await a.startRendering()
   let peak=0,total=0,hf=0,tail=0
   for(let k=0;k<2;k++){
    let ch=b.getChannelData(k)
    for(let i=1;i<ch.length;i++){
      peak=Math.max(peak,Math.abs(ch[i]));total+=ch[i]**2;hf+=(ch[i]-ch[i-1])**2
      if(i>ch.length*.75)tail+=ch[i]**2
    }
   }
   return {scene:rooms[id],peak:+peak.toFixed(4),rms:+Math.sqrt(total/(2*b.length)).toFixed(5),brightness:+(hf/total).toFixed(3),tail:+(tail/total).toFixed(3)}
  },i)
  console.log(JSON.stringify(data))
  if(!data.rms||data.peak>.95||!data.tail)throw Error('invalid audio')
 }
 }finally{await browser.close();server.close()}
})()
