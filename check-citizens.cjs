// Exercise the production mesh and depth buffer without a browser dependency.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {mesh,drawCitizen}=eval(fs.readFileSync('dist/walk.js','utf8')+';StreetHuman')
let pixels,draws=0,probe
const scratch={
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData(data){pixels=data.data}
}
global.document={createElement:()=>({getContext:()=>scratch})}
const screen={
 save(){},restore(){},beginPath(){},ellipse(){},fill(){},
 drawImage(cv,x,y,width,rows,l,top,w,h){
 assert(width<=480&&rows<=480&&w>0&&h>0)
 draws++
 if(!probe)return
 // Every scan line through the pelvis needs an opaque centre.
 for(let Y=probe.y-8;Y<probe.y+7;Y++){
 const j=Math.floor((Y-top)*rows/h)
 let count=0
 for(let X=probe.x-3;X<probe.x+3;X++){
 const i=Math.floor((X-l)*width/w)
 if(pixels[(j*480+i)*4+3]===255)count++
 }
 assert(count>=5,'Gap across hip in '+JSON.stringify(probe))
 }
 }
}
for(const action of ['walk','run','idle','coffee','sit','chat','shop','commute','call','photo','wave','drink','work']){
 const speed=action==='walk'?1.32:action==='run'?2.35:0
 for(const fine of [true,false]){
 const {points,faces,rig}=mesh(3,action,1.3,speed,fine)
 assert(points.length>250&&faces.length>450)
 assert(points.every(p=>p.every(Number.isFinite)))
 assert(faces.every(([a,b,c])=>points[a]&&points[b]&&points[c]))
 assert.equal(rig.legs.length,2)
 assert.equal(rig.arms.length,2)
 for(const {hip,side} of rig.legs){
 assert.equal(hip[1],rig.hips)
 assert(Math.abs(hip[0]-rig.sway-side*.094)<1e-8)
 }
 }
}
for(const [action,speed] of [['walk',1.35],['run',2.35]])for(let seed of [0,3,7,13]){
 const scale=seed%13===0?.79:.94+.025*(seed%5)
 for(let i=0;i<12;i++){
 const t=i/11
 const {rig}=mesh(seed,action,t,speed)
 for(let j=0;j<8;j++){
 const a=j*Math.PI/4
 probe={seed,action,i,j,x:120+90*rig.sway*scale*Math.cos(a),y:25+90*(1.68-rig.hips*scale)}
 drawCitizen(screen,[0,4],Math.sin(a),Math.cos(a),360,25,240,220,seed,t,speed,action)
 }
 }
}
assert.equal(draws,768)
console.log('13 mesh actions and 768 depth-tested walk/run poses passed')
