const fs=require('fs'),assert=require('node:assert/strict')
const widget=()=>({style:{},append(){},blur(){},replaceChildren(){}})
const ui={canvas:{setPointerCapture(){},getContext:()=>new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})}}
Object.assign(global,{Eye:{start(){}},innerWidth:390,innerHeight:740,Image:class{naturalWidth=256},requestAnimationFrame:f=>global.frame=f,document:{body:{classList:{add(){},remove(){}}},querySelector:q=>ui[q]??=widget(),createElement:t=>t==='canvas'?ui.canvas:widget()}})
eval(fs.readFileSync('dist/paris-art.js','utf8')+';'+fs.readFileSync('dist/places.js','utf8')+fs.readFileSync('dist/earth.js','utf8')+`
frame()
assert(!pin.hidden&&!secondPin.hidden)
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' vs '+b)
const tx=(9442+2312/4096)/16384,ty=(9588+960/4096)/16384
near(maseru[2]/360+.5,tx);near(merc(maseru[3]),ty)
for(const city of [paris,maseru]){
 const [x,y,z]=globePoint(city[2],city[3])
 assert(z>0)
 const [lng,latitude]=globeLocation(x,y)
 near(lng,city[2]);near(latitude,city[3])
}
const [x,y]=globePoint(maseru[2],maseru[3])
for(let i=0;i<22;i++){scale(1.6,x,y);frame()}
assert(detail)
near(mx+(x-cx)/(256*2**level),tx);near(my+(y-cy)/(256*2**level),ty)
leaveMap();frame()
function land(){
 frame(performance.now()+900);frame(performance.now()+3000)
 assert(detail)
}
secondPin.onclick();land()
near(mx,tx);near(my,ty)
secondPin.onclick();land()
near(mx,paris[2]/360+.5);near(my,merc(paris[3]))
const options=[]
list.append=b=>options.push(b)
list.replaceChildren=()=>options.length=0
input.value='Maseru';input.oninput();options[0].onclick();land()
near(mx,tx);near(my,ty)
maseruNames=require('./dist/maseru/names.json').map(a=>[...a,norm(a[1])])
for(const query of ['Limkokwing','LUCT','Limkokwing University campuses']){
 input.value=query;input.oninput()
 assert(options.some(b=>b.textContent.includes('Matlama Road')))
 assert(options.some(b=>b.textContent.includes('MP Campus')))
}
for(const [query,id] of [['LUCT MP','limkokwing-mp'],['Limkokwing Matlama','limkokwing']]){
 input.value=query;input.oninput();options[0].onclick()
 const site=ParisSites.sites.find(s=>s.id===id)
 near(mx,site.lon/360+.5);near(my,merc(site.lat))
}
for(const q of ['Sekhametsi Place','Sekhametsi Investment Consortium']){
 input.value=q;input.oninput();options[0].onclick()
 assert(eyeMode);near(mx,27.486524284/360+.5);near(my,merc(-29.314659415))
}
input.value="routes";input.oninput();assert.equal(options.length,16)
for(const place of [...LesothoAreas,...MaseruTransit,...ParisSites.sites.filter(site=>GreaterMaseru[site.id])]){
 input.value=place.name||place.maseruName;input.oninput()
 assert(options.length,input.value)
 options[0].onclick()
 near(mx,place.lon/360+.5);near(my,merc(place.lat))
}
for(const name of ['Pioneer Mall','Maseru Mall','Kingsway','Basotho Hat','Maseru Bridge','Setsoto Stadium','Our Lady of Victories Cathedral']){
 input.value=name;input.oninput();options[0].onclick()
 assert(mx*16384>=9440&&mx*16384<9445&&my*16384>=9586&&my*16384<9591)
}
`)
const read=id=>require('node:zlib').gunzipSync(fs.readFileSync('dist/maseru/'+id+'.gz'))
assert.equal(read('relief').length,512*512*2)
const layers=new Set()
for(let i=9440;i<=9444;i++)for(let j=9586;j<=9590;j++){
 const [features,labels]=JSON.parse(read(i+'_'+j))
 assert(features.length&&Array.isArray(labels))
 for(const [k] of features)layers.add(k)
}
for(const layer of ['b','s','w','border'])assert(layers.has(layer))
let yards=0,matched=0
for(const id of require('./lesotho-coverage.json')){
 const [features,,tags={}]=JSON.parse(read(id))
 for(const [index,[kind]] of Object.entries(tags)){
 assert.equal(features[index][0],'b')
 assert(['school','church','shop','grocery','industrial'].includes(kind))
 matched++
 }
 for(const [type,,ring] of features)if(type==='yard'){
 assert.equal(ring.length,8)
 assert(ring.every(Number.isFinite))
 assert(Math.abs(Math.hypot(ring[2]-ring[0],ring[3]-ring[1])-20)<.02)
 yards++
 }
}
assert.equal(matched,523)
assert.equal(yards,11404)
for(const i of [2361,2363])for(const j of [2398,2399])assert.equal(read('dem'+i+'_'+j).length,256*256*2)
const air=new Set()
for(const i of [9445,9446,9453,9454])for(const j of [9595,9596]){
 if(i===9454&&j===9596)continue
 const [features]=JSON.parse(read(i+'_'+j))
 assert(features.some(row=>row[0]==='b'))
 for(const [k,v] of features)if(k==='air')air.add(v)
}
assert.deepEqual(air,new Set(['apron','runway','taxiway']))
console.log('Lesotho navigation, search, terrain, 784 tiles and',yards,'frontages passed')
