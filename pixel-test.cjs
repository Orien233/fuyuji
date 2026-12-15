const assert=require('assert/strict'),fs=require('fs')
const src=['pixel.js','guest-art.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')
new Function('assert',src+'\n('+verify.toString()+')()')(assert)
function verify(){
 for(const e of examples72){
  const x=FJ72.read(e.code)
  assert.equal(FJ72.encode(x),e.code)
  assert.equal(FJ72.read(FJ72.encode(x,true)).code,e.code)
 }
 for(const n of [1,15,16,32,64,128,255]){
  const obj=FJ72.read(examples72[0].code)
  obj.colors=Array.from({length:n},(_,i)=>i.toString(16).padStart(6,'0'))
  obj.layers=obj.layers.map(g=>g.map(r=>r.map(x=>x?n:0)))
  const code=FJ72.encode(obj)
  assert.deepEqual(FJ72.read(code).layers,obj.layers)
  assert.equal(FJ72.encode(FJ72.read(code)),code.toUpperCase())
 }
 for(const code of ['','123','464A010100','X'.repeat(16385),examples72[1].code+'F',examples72[1].code.slice(0,-1),'464A010101123456012', '464A01010112345602','464A010201123456FF00000001']){
  assert.throws(()=>FJ72.read(code))
 }
 console.log('FJ Pixel v1 · 9 examples, 7 palette sizes, malformed data OK')
}
