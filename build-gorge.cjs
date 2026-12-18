"use strict"
// Run with Node and @napi-rs/canvas from the project root.
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const document={createElement:()=>createCanvas(1,1)}
const ParisArt={rng(seed){let s=seed+19;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}}
const source=fs.readFileSync('dist/eye.js','utf8')
const {canyonBed,riverRadius}=eval(source.slice(source.indexOf('function canyonBed('),source.indexOf('function gorge(g,'))+';({canyonBed,riverRadius})')
function gorgeSurface(w,h,F,X,Y,range){
 // Sample a continuous rock field at build time. Different frequencies
 // along and across the cliff produce basalt joints and weathered ledges.
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 const ctx=cv.getContext('2d'),im=ctx.createImageData(w,h),data=im.data
 const rng=ParisArt.rng(1288),n=Float32Array.from({length:65536},()=>rng()-.5)
 function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
 const k=(i+257*j)&65535
 return (1-b)*((1-a)*n[k]+a*n[(k+1)&65535])+b*((1-a)*n[(k+257)&65535]+a*n[(k+258)&65535])
 }
 const clamp=t=>Math.max(0,Math.min(1,t))
 const scale=range/F
 for(let j=0;j<h;j++){
 const y=(j-Y)*scale,t=y-192,river=canyonBed(y),width=riverRadius(y)
 const bend=8*Math.sin(t*.043)+t*.07
 for(let i=0;i<w;i++){
 const x=(i-X)*scale
 const grain=rng()-.5,large=noise(x*.019,y*.018),mid=noise(x*.09,y*.11),fine=noise(x*.48,y*.52)
 const rough=large*14+mid*5+fine*2+grain
 const rim=-103+6*Math.sin(x*.011)+rough*.45
 if(y<rim-20+8*Math.sin(.017*x)+rough*.24)continue
 const lip=Math.max(rim+3,-94*(1-Math.exp(-Math.max(0,Math.abs(x)-9)/72))+rough*.74+7*Math.sin(x*.03))
 const foot=191-0.002*x*x+rough

 let r,g,b
 if(y<rim){
 const v=rough*.85+13*Math.sin(.022*x+.04*y)
 r=104+v;g=127+v;b=150+v
 }else if(y<lip){
 const v=155+rough*3+fine*25+grain*26+14*Math.cos(x*.04+y*.07)
 r=v+12;g=v+2;b=v*.71
 if(y>lip-6+mid*5){r*=.71;g*=.7;b*=.75}
 }else{
 const u=x+.04*y+large*3+mid*.62
 const k=noise(u*.12,y*.014),joint=noise(u*.65,y*.036)
 const seam=Math.abs(noise(u*.069,y*.009))
 const stratum=noise(x*.031,y*.36)*8
 const shadow=clamp(.8-(x-22)*.005+y*.0017+large*.17)
 const value=(k*44+joint*32+stratum+rough*1.8+grain*24+fine*17-28*clamp(1-seam*24))*(1-.63*shadow)
 const ledge=clamp((y-lip)/115)
 r=114-64*shadow-13*ledge+value;g=100-39*shadow-11*ledge+value;b=92-5*shadow-8*ledge+value
 if(y<lip+4){r+=17;g+=15;b+=10}
 if(y>foot&&y<193){r=36+rough;g=53+rough;b=76+rough}
 }
 // Sloping scree on each side, with a high, sunlit spur on the right.
 const bank=Math.abs(x-river),margin=bank-width
 const slope=Math.max(lip+15,x<river?214+(x+36)*1.17+rough*1.8:230-Math.max(0,x-22)*.76+rough*2+12*Math.cos(.04*x))
 const inPool=(x*x/3400+(y-194)**2/191)<1+mid*.21
 if((y>slope||t>0)&&!inPool){
 const light=clamp(.55+.5*Math.sin((x-bend)*.033+t*.019)+.45*large+.15*mid)
 const spur=x-151+.77*t
 const shoulder=clamp(1-Math.abs(spur)/62)*clamp((t+4)/29)*clamp((144-t)/42)
 const sun=clamp(clamp((t-12)/68)*light*.78+shoulder*1.28)
 const turf=clamp((margin-8)/24)
 const bush=clamp((noise(x*.23,y*.22)+fine*.28-.12)*6)*(1-.77*shoulder)
 const v=rough*2.5+grain*39+fine*27-38*bush+mid*20+11*Math.sin(.05*x+.083*y)
 r=41+sun*(42+77*turf)+v;g=65+sun*(39+70*turf)+v;b=54+sun*39+v*.74
 const block=x-151+.36*(y-205)+mid*13+large*9
 const cap=186-.22*block+rough*.65+Math.max(0,Math.abs(block)-13)*.96
 const outcrop=y>cap&&y<233+rough*1.6&&Math.abs(block)<26+mid*13
 if(y<slope+21+mid*26&&margin>40||large+mid*.43>.29&&margin>26||outcrop){
 const rock=noise(x*.3,y*.14)*29+grain*27+mid*32
 const lit=outcrop?clamp(1-(y-cap)/12):sun*.5
 r=61+lit*133+rock;g=59+lit*107+rock;b=64+lit*55+rock
 }
 if(margin<6+mid*5){r*=.62;g*=.66;b*=.81}
 }
 if(inPool||t>0&&margin<mid*4+grain*2){
 const sun=clamp((t-20)/65)*(.64+.32*Math.sin(t*.108)+mid*.4)
 const foam=clamp(sun*.82+grain*.7+fine*.5)*clamp((t-16)/30)
 const v=noise(x*.12,y*1.5)*16+foam*167
 r=30+v;g=51+v;b=74+v
 }
 if(y>432+.82*(x+90)+rough*1.2){
 const v=rough*4+fine*48+grain*49
 r=166+v;g=127+v;b=103+v
 }
 const haze=clamp((210-y)/270)*.16
 const p=4*(j*w+i)
 data[p]=r*(1-haze)+haze*155;data[p+1]=g*(1-haze)+haze*177;data[p+2]=b*(1-haze)+haze*208;data[p+3]=255
 }
 }
 ctx.putImageData(im,0,0)
 return cv
}

const canvas=gorgeSurface(1440,900,1,720,150,1)
fs.writeFileSync('dist/maseru/gorge.webp',canvas.toBuffer('image/webp',78))
