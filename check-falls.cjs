const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib')
const source=fs.readFileSync('dist/eye.js','utf8')
const {overlook,fallsVisible}=eval(source.replace('return {start,drag,move,render,flow,indexRoads}','return {overlook,fallsVisible}')+';Eye')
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
