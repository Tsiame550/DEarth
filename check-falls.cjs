const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib')
const source=fs.readFileSync('dist/eye.js','utf8')
const {overlook,fallsVisible}=eval(source.replace('return {start,drag,move,render,flow,indexRoads,follow}','return {overlook,fallsVisible}')+';Eye')
const xy=(lon,lat)=>[((lon+180)/360*16384-9468)*4096,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-9617)*4096]
const falls=xy(28.046566844,-29.876671503),lookouts=[xy(28.05107832,-29.87643428),xy(28.04925978,-29.87475042)]
const groups={falls,lookouts},M=.518
for(const pos of [falls,...lookouts]){
 const camera=overlook(groups,...pos,M)
 assert(camera)
 assert(fallsVisible(groups,camera,[0,400],390,335))
 assert(!fallsVisible(groups,camera,[400,0],390,335))
 assert(!fallsVisible(groups,camera,[0,-400],390,335))
 assert(!fallsVisible(groups,{...camera,x:camera.x+20/M},[0,400],390,335))
}
const [features]=JSON.parse(zlib.gunzipSync(fs.readFileSync('dist/maseru/9468_9617.gz')))
let count=0,nearest=Infinity
for(const [k,width,a] of features){
 if(!['s','j'].includes(k)||width<3)continue
 for(let i=2;i<a.length;i+=2){
 const dx=a[i]-a[i-2],dy=a[i+1]-a[i-1],steps=Math.ceil(Math.hypot(dx,dy)*M)
 for(let j=0;j<steps;j++){
 const x=a[i-2]+dx*j/steps,y=a[i-1]+dy*j/steps
 const d=Math.hypot(x-falls[0],y-falls[1])*M
 if(d>620)continue
 nearest=Math.min(nearest,d)
 assert.equal(overlook(groups,x,y,M),null)
 assert(!fallsVisible(groups,{x,y,M},[0,d],390,335))
 count++
 }
 }
}
assert(nearest<40&&count>500)
console.log(count,'nearby road samples including',nearest.toFixed(1),'m from the falls passed')
// Use the actual frame code to check motion and lazy texture loading.
const renderGorge=eval(source.replace('return {start,drag,move,render,flow,indexRoads,follow}','return {gorge}')+';Eye.gorge')
let loads=0
global.Image=class{
 set src(url){
 const bytes=fs.readFileSync('dist/'+url)
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 this.naturalWidth=this.width=1440
 loads++
 }
}
global.ParisArt={rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}}
const segments=[]
const g=new Proxy({createRadialGradient(){return {addColorStop(){}}},lineTo(x,y){segments.push([x,y])},drawImage(img,...args){assert(args.every(Number.isFinite))}},{get:(o,k)=>o[k]||(()=>{})})
const eye=overlook(groups,...falls,M)
function frame(t){
 segments.length=0
 renderGorge(g,390,760,507,213,[-60,432],t,0,false,eye,lookouts)
 return segments.slice()
}
const first=frame(1),next=frame(1.5)
assert.notDeepEqual(first.slice(0,200),next.slice(0,200))
assert.notDeepEqual(first.slice(-100),next.slice(-100))
eye.x+=3;frame(2)
assert.equal(loads,1)
console.log('Moving waterfall and river, single terrain load and overlook motion passed')
