const assert=require('node:assert/strict'),fs=require('node:fs')
const requests=[],widget=()=>({style:{},append(){},blur(){},replaceChildren(){},getContext(){return {}}})
const ui={}
Object.assign(global,{innerWidth:390,innerHeight:760,location:{protocol:'https:',hash:''},Image:class{},requestAnimationFrame(){},document:{querySelector:q=>ui[q]??=widget(),createElement:widget},fetch:async path=>{
 requests.push(path)
 return {json:async()=>JSON.parse(fs.readFileSync('dist/'+path))}
}})
eval(fs.readFileSync('dist/places.js','utf8')+fs.readFileSync('dist/earth.js','utf8')+`
assert.deepEqual(requests,['maseru/names.json'])
input.onfocus()
input.onfocus()
setImmediate(()=>{
 assert.deepEqual(requests,['maseru/names.json','neighborhoods.json','streets.json'])
 assert(roads.length&&neighborhoods.length)
 console.log('Deferred search indexes loaded once')
})
`)
