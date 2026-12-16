// Small reusable materials for the perspective renderer, painted once per variant.
const ParisArt=(()=>{
const cache=new Map()
function rng(seed){let s=seed+19;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function texture(key,w,h,paint){
 if(cache.has(key))return cache.get(key)
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 paint(cv.getContext('2d'),w,h)
 if(cache.size>60)cache.delete(cache.keys().next().value)
 cache.set(key,cv);return cv
}
function gradient(g,x,y,u,v,...colors){
 let a=g.createLinearGradient(x,y,u,v)
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
function bay(seed,floors,night){
 seed%=12
 return texture('wall'+seed+'-'+floors+'-'+night,144,floors*128,(g,W,H)=>{
 const rnd=rng(seed)
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const stone=['#e4d5ba','#decdb4','#ebdfc7','#d2c3ad'][seed%4]
 const shop=['#273e39','#692d28','#233443','#605a45','#382925','#37423f'][seed%6]
 const gloss=(x,y,w,h)=>rect(x,y,w,h,night&&rnd()>.45?gradient(g,x,y,x,y+h,'#76563f','#ffd384','#edb159'):gradient(g,x,y,x+w,y+h,'#223441','#61808e','#273a43','#1c252a'))
 rect(0,0,W,H,stone)
 for(let y=0;y<H;y+=18){
 rect(0,y,W,1,'#8c725b5c');rect(0,y+1,W,1,'#fff9')
 rect((y%36?30:90),y,1,18,'#745f4944')
 }
 for(let i=0;i<3500;i++)rect(rnd()*W,rnd()*H,1+rnd()*3,1,'#67402f14')
 const trim=y=>{rect(0,y,W,12,gradient(g,0,y,0,y+12,'#fff3de','#b9a78e','#705948','#382c1c04'))}
 for(let k=1;k<floors;k++){
 let y=H-128*(k+1)
 if(k===floors-1&&floors>=4){
 rect(0,0,W,120,gradient(g,0,0,0,120,'#89959d','#525e6a','#48525f'))
 for(let a=0;a<W;a+=24){rect(a,0,2,120,'#23323eaa');rect(a+2,0,1,120,'#ffffff75')}
 rect(30,25,87,93,'#26323c');rect(36,20,72,96,stone)
 rect(31,15,82,9,'#b4ab99')
 }else{
 rect(30,y+13,90,105,'#75604e4d')
 rect(31,y+10,82,105,'#f5e7cd')
 rect(28,y+6,88,6,'#907d69');rect(27,y+4,90,5,'#fff1d6')
 for(let a of [12,116]){
 rect(a,y+17,16,90,seed%3?'#878b7d':'#b2ac9f')
 for(let l=0;l<89;l+=4)rect(a,y+17+l,16,1,'#434c49a0')
 }}
 rect(40,y+25,64,83,'#464035')
 gloss(43,y+29,58,78)
 for(let j of [43,71,99])rect(j,y+29,2,78,'#e8e2ce')
 for(let j of [49,79,104])rect(43,y+j,58,2,'#ded3b8')
 rect(44,y+29,55,8,'#10171c77')
 if(rnd()>.48)rect(45,y+30,53,10+rnd()*32,'#c8b999bc')
 let continuous=k===1||k===floors-2,base=continuous?0:31,ww=continuous?W:82
 rect(base,y+86,ww,3,'#252522');rect(base,y+110,ww,2,'#252522')
 for(let j=base;j<base+ww;j+=7){rect(j,y+87,1.8,24,'#2e302b');rect(j-1,y+99,4,3,'#373a33')}
 if(rnd()>.55)for(let j=40;j<99;j+=3)rect(j,y+91-rnd()*6,5,6,rnd()>.8?'#b14140':'#49613f')
 trim(y+112)
 }
 let y=H-128
 rect(0,y,W,128,shop)
 for(let j of [7,90]){
 let width=j===7?76:45
 gloss(j,y+37,width,81);rect(j,y+40,width,4,'#edc58780')
 for(let i=0;i<5;i++)rect(j+5+i*6,y+78-rnd()*15,4,14,'#ebc7898c')
 rect(j,y+112,width,6,'#171c1c')
 }
 rect(3,y+3,138,26,'#090c1044')
 g.fillStyle='#fff1cd';g.font='bold 12px Georgia';g.textAlign='center'
 g.fillText(['CAFÉ','BOULANGERIE','LIBRAIRIE','ATELIER','BRASSERIE','FLEURS'][seed%6],72,y+20)
 rect(0,y+29,W,12,seed%2?'#80352c':'#3e5249')
 for(let j=0;j<W;j+=12)rect(j,y+29,5,12,'#f6e7c74d')
 rect(0,y+41,W,14,gradient(g,0,y+41,0,y+55,'#101010aa','#0000'))
 if(seed%4===3){
 rect(0,y,W,128,stone)
 for(let j=0;j<128;j+=16)rect(0,y+j,W,1,'#58452c66')
 g.beginPath();g.arc(72,y+50,43,Math.PI,2*Math.PI);g.fillStyle=night?'#ffce86':'#304049';g.fill()
 g.strokeStyle='#74624e';g.lineWidth=5;g.stroke()
 for(let i=1;i<8;i++){
 g.beginPath();g.moveTo(72,y+50);g.lineTo(72+42*Math.cos(i*Math.PI/8),y+50-42*Math.sin(i*Math.PI/8));g.lineWidth=2;g.stroke()
 }
 rect(26,y+48,92,80,'#181916')
 for(let x of [29,73]){
 rect(x,y+51,42,76,shop)
 for(let j of [54,92]){
 rect(x+4,y+j,34,31,'#151419');rect(x+6,y+j+2,31,28,'#fff2');rect(x+8,y+j+4,27,24,shop)
 }
 }
 for(let x of [65,76])rect(x,y+84,4,5,'#eac16c')
 rect(3,y+55,21,14,'#173865');g.font='bold 10px Georgia';g.fillStyle='white';g.fillText(String(7+seed*2),13,y+66)
 trim(y-3)
 }
 rect(0,0,W,H,night?'#15203291':gradient(g,0,0,0,H,'#fff0','#a4784611','#14213640'))
 if(night)for(let i=1;i<floors;i++){
 if((i*7+seed*3)%5>1)continue
 const top=H-128*(i+1)
 for(let x of [46,74])for(let y of [39,53,82])rect(x,top+y,23,y===53?24:y===82?15:9,'#ffd688b8')
 }
 })
}
function crown(seed,pine,night){
 seed%=6
 return texture('tree'+seed+pine+night,360,480,(g)=>{
 const rnd=rng(seed*31),leaf=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function limb(x,y,u,v,d){
 g.lineCap='round';g.lineWidth=d;g.strokeStyle='#51483b';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 g.lineWidth=d*.28;g.strokeStyle='#aa9472';g.beginPath();g.moveTo(x-d*.23,y);g.lineTo(u-d*.23,v);g.stroke()
 }
 limb(180,480,177,285,14);limb(177,290,174,140,10)
 let clusters=[]
 for(let i=0;i<42;i++){
 const a=rnd()*6.28,r=Math.sqrt(rnd()),v=185+Math.sin(a)*r*137,u=180+Math.cos(a)*r*(pine?v*.35:125)
 let mid=175+(u-175)*.5
 limb(177,310-rnd()*60,mid,v+45,4+rnd()*3);limb(mid,v+45,u,v,3)
 clusters.push([u,v])
 }
 const colors=seed%2?['#203822','#34522b','#54703a','#779144','#afbb5b']:['#253b2e','#365236','#486c39','#73944b','#9fb76b']
 for(let [u,v] of clusters)leaf(u,v,28,colors[0])
 for(let [u,v] of clusters.sort((a,b)=>b[1]-a[1])){
 for(let i=0;i<220;i++){
 let t=rnd()*6.28,r=Math.sqrt(rnd()),x=r*Math.cos(t),y=r*Math.sin(t)
 leaf(u+x*41,v+y*38,1+rnd()*6,colors[Math.max(0,Math.min(4,Math.floor(2.9-y-x*.78-v/190+rnd()*1.6)))])
 }}
 if(night){
 g.globalCompositeOperation='source-atop'
 g.fillStyle='#071732a0';g.fillRect(0,0,360,480)
 }
 })
}
return {bay,crown,texture,rng,gradient}
})()
function walker(g,u,v,q,seed,time,dx,dz,stretch=1,speed=1.25,action="walk"){
 const shape=[],color=n=>'#'+n.toString(16).padStart(6,'0')
 const project=([x,y,z])=>[x*dz+z*dx,-y,z*dz-x*dx]
 function limb(a,b,r,c){
 let A=project(a),B=project(b)
 shape.push([(A[2]+B[2])/2,()=>{
 g.lineCap='round';g.strokeStyle=color(c);g.lineWidth=r*1.75
 g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()
 }])
 }
 function part(type,c,x,y,z,a,b,d){
 if(type==='shade')return
 let [U,V,D]=project([x,y,z])
 if(type==='coat'){a*=.198;b=.29;d=.14;V-=.24}
 if(type==='face'){a=.096;b=.123;d=.1}
 if(type==='block'){a/=2;b/=2;d/=2}
 let radius=Math.hypot(a*dz,d*dx)
 shape.push([D,()=>{
 g.fillStyle=color(c);g.beginPath();g.ellipse(U,V,radius,b,0,0,Math.PI*2);g.fill()
 if(type==='coat'){
 g.fillStyle='#ffffff1c';g.fillRect(U-radius*.65,V-.15,radius*.21,.29)
 }
 }])
 }
 g.save();g.translate(u,v);const stature=action==='sit'?1:seed%13===0?.79:.94+.025*(seed%5)
 g.scale(q*stretch*stature,q*stature)
 g.fillStyle='#19162152';g.beginPath();g.ellipse(.14,0,.46,.08,.08,0,Math.PI*2);g.fill()
 StreetHuman.human({part,limb},seed,action,time,speed,q>34)
 // Positive depth points away. Paint the far side first so hair hides a receding face.
 shape.sort((a,b)=>b[0]-a[0]);for(const [,draw] of shape)draw()
 g.restore()
}

// Project the landmark's four faces, cross braces, arches and decks into the street camera.
function ironwork(g,view,pt,line,poly,ex,ey,M,F,night,time=0){
 const tau=[-1,1],metal=night?'#daa050':'#685044',deep=night?'#b67d39':'#412d26'
 function point(x,y,z){
 const v=view(ex+(.68*x+.733*z)/M,ey+(-.733*x+.68*z)/M)
 return [...pt(v,y),v[1]]
 }
 function beam(a,b,w,col=metal){
 if(a[2]<1||b[2]<1)return
 line(a,b,col,Math.max(.39,F*w*2/(a[2]+b[2])))
 }
 const levels=[[0,50,25,5],[57.63,28,15,6],[115.73,14,10,6],[170,7,6.8,7],[228,4,4,7],[276,3.2,4,0]]
 for(let x of tau)for(let z of tau)for(let i=0;i<5;i++){
 const [y,r,w,n]=levels[i],[Y,R,W]=levels[i+1]
 function ring(k){
 const t=k/n,a=r+(R-r)*t,b=(w+(W-w)*t)/2
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,s])=>point(x*a+u*b,y+(Y-y)*t,z*a+s*b))
 }
 for(let j=0;j<n;j++){
 let a=ring(j),b=ring(j+1),mid=ring(j+.5)
 for(let m=0;m<4;m++){
 const l=(m+1)%4
 beam(a[m],b[m],w/22+.26,deep);beam(a[m],a[l],w/40+.12)
 beam(a[m],b[l],w/59+.1);beam(a[l],b[m],w/59+.1)
 if(i<2)beam(mid[m],mid[l],.24,deep)
 }
 }
 }
 for(let s of tau)for(let swap of [false,true]){
 const p=(x,y)=>swap?point(x,y,s*(52-.32*y)):point(s*(52-.32*y),y,x)
 for(let i=-18;i<18;i++){
 const arch=(j,h=0)=>p(j*2,49-27*(j/18)**2-h)
 beam(arch(i),arch(i+1),1.3,deep);beam(arch(i,1.55),arch(i+1,1.55),.57)
 beam(arch(i,1.55),arch(i+1),.2);beam(arch(i),p(i*2,55),.38)
 beam(arch(i),p((i+1)*2,55),.25)
 }
 }
 for(let [y,r] of [[57.63,35.5],[115.73,20],[276,9]]){
 for(let s of tau)for(let swap of [false,true]){
 const p=(u,v)=>swap?point(u,y+v,s*r):point(s*r,y+v,u)
 const face=[p(-r,-4),p(r,-4),p(r,2),p(-r,2)]
 if(face.every(v=>v[2]>1))poly(face,night?'#d79b48':'#493933')
 for(let u=-r;u<r-2;u+=3){
 beam(p(u,-3.6),p(u+2.9,-.4),.3,deep);beam(p(u,-.4),p(u+2.9,-3.6),.3,deep)
 if(night&&Math.sin(time*3+u*17+y)>.83)beam(p(u,-1),p(u,-.55),1,'#fff8cb')
 }
 for(let h of [-3.6,-.4,2])beam(p(-r,h),p(r,h),.56,'#b89069')
 for(let u=-r+1;u<r;u+=2)beam(p(u,0),p(u,1.6),.8,night?'#fff1b8':'#8c9189')
 }}
 for(let [a,b,w] of [[278,288,12],[288,300,6],[300,316,2],[316,330,.85]])beam(point(0,a,0),point(0,b,0),w,deep)
}
