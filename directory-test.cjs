const fs=require('fs'),assert=require('node:assert/strict')
const load=p=>fs.readFileSync(p,'utf8')
const src=['common.js','atlas.js','knowledge.js','library.js'].map(load).join('\n')
new Function('assert',src+'\n('+check.toString()+')()')(assert)
function check(){
 assert.equal(tracks7.length,classification71.length)
 assert(/^[0-5]+$/.test(classification71))
 for(const tab of [1,2,3]){
  const root=tree71(tab)
  assert.equal(root.ids.length,tab===3?2000:10000)
  const seen=new Set()
  function walk(p){
   if(p.children.size){
    assert.equal([...p.children.values()].reduce((a,c)=>a+c.ids.length,0),p.ids.length)
    for(const [k,c] of p.children){assert(k);walk(c)}
   }else for(const i of p.ids){assert(!seen.has(i));seen.add(i)}
  }
  walk(root);assert.equal(seen.size,root.ids.length)
 }
 assert.equal(tree71(1).children.size,14)
 assert.equal(tree71(2).children.size,8)
 console.log('all three directories cover each expected item once')
}
