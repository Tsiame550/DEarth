const fs=require('fs'),assert=require('node:assert/strict')
const widget=()=>({style:{},append(){},blur(){},replaceChildren(){}})
const ui={canvas:{setPointerCapture(){},getContext:()=>new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})}}
Object.assign(global,{innerWidth:390,innerHeight:740,Image:class{naturalWidth=256},requestAnimationFrame:f=>global.frame=f,document:{body:{classList:{add(){},remove(){}}},querySelector:q=>ui[q]??=widget(),createElement:t=>t==='canvas'?ui.canvas:widget()}})
eval(fs.readFileSync('dist/places.js','utf8')+fs.readFileSync('dist/earth.js','utf8')+`
frame()
for(let i=0;i<20;i++){$('#more').onclick();frame()}
assert.equal(level,20);assert(detail);assert.equal(mx,14/360+.5);assert.equal(my,merc(11))
document.onkeydown({key:'Escape'});frame();assert(!detail)
pin.onclick();frame(performance.now()+2800);assert.equal(level,18.5)
for(let i=0;i<16;i++){$('#less').onclick();frame()}
assert(!detail)
canvas.onpointerdown({pointerId:1,clientX:100,clientY:200})
canvas.onpointerdown({pointerId:2,clientX:200,clientY:200})
canvas.onpointermove({pointerId:2,clientX:310,clientY:200});frame()
assert(detail);assert(tiles.size<=100);console.log('Zoom, city marker, Earth return and pinch passed')
`)
eval(fs.readFileSync('dist/places.js','utf8')+fs.readFileSync('dist/eye.js','utf8')+fs.readFileSync('dist/earth.js','utf8')+`
enterMap(paris[2],paris[3],18)
const finger=(pointerId,clientY)=>({pointerId,clientY,clientX:pointerId*100})
for(const delta of [-62,62]){
 for(let i of [1,2])canvas.onpointerdown(finger(i,300))
 for(let step=1;step<=6;step++)for(let i of [1,2])canvas.onpointermove(finger(i,300+step*delta/6))
 assert.equal(eyeMode,delta<0)
 for(let i of [1,2])canvas.onlostpointercapture(finger(i,300))
}
$('#angle').onclick();assert(eyeMode)
$('#less').onclick();assert(!eyeMode)
console.log('Eye-level gesture, toggle and zoom return passed')
`)
eval(fs.readFileSync('dist/places.js','utf8')+fs.readFileSync('dist/earth.js','utf8')+`
neighborhoods=require('./dist/neighborhoods.json').map(a=>[...a,norm(a[1])])
const options=[]
list.append=b=>options.push(b)
list.replaceChildren=()=>options.length=0
for(let i=1;i<=20;i++){
 input.value='Paris '+i
 input.oninput()
 assert.equal(parseInt(options[0].textContent),i)
 options[0].onclick()
 assert(detail&&level===16.6)
}
const Eye={start(){},move(d){distance+=d;return [5000,5000]}}
let distance=0
setEye(true)
more.onpointerdown({pointerId:3})
frame(performance.now()+460)
assert(distance>0)
more.onpointerup()
const old=distance
more.onclick()
assert.equal(distance,old)
console.log('All district searches and hold-to-walk passed')
`)
