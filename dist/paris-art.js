// Small reusable materials for the perspective renderer, painted once per variant.
const ParisArt=(()=>{
const cache=new Map()
function rng(seed){let s=seed+19;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function texture(key,w,h,paint){
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit}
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
 rect(35,y+21,74,92,gradient(g,35,y+21,107,y+115,'#61503d','#dbc9ac','#ffefd6'))
 rect(40,y+25,64,83,'#464035')
 gloss(43,y+29,58,78)
 if(!night){
 g.fillStyle='#d7ebf327'
 g.beginPath();g.moveTo(43,y+29);g.lineTo(98,y+29);g.lineTo(43,y+71);g.fill()
 for(let u=45;u<99;u+=8)rect(u,y+69+rnd()*9,7,19,'#112b385c')
 }
 rect(38,y+106,68,3,'#f7e4c2')
 rect(27,y+109,89,6,gradient(g,0,y+109,0,y+115,'#4c382ab0','#41342500'))
 for(let j of [43,71,99])rect(j,y+29,2,78,'#e8e2ce')
 for(let j of [49,79,104])rect(43,y+j,58,2,'#ded3b8')
 rect(44,y+29,55,8,'#10171c77')
 if(rnd()>.48)rect(45,y+30,53,10+rnd()*32,'#c8b999bc')
 let continuous=k===1||k===floors-2,base=continuous?0:31,ww=continuous?W:82
 rect(base,y+86,ww,3,'#252522');rect(base,y+110,ww,2,'#252522')
 for(let j=base;j<base+ww;j+=7){rect(j,y+87,1.8,24,'#2e302b');rect(j-1,y+99,4,3,'#373a33')}
 if(rnd()>.55)for(let j=40;j<99;j+=3)rect(j,y+91-rnd()*6,5,6,rnd()>.8?'#b14140':'#49613f')
 if(continuous){
 rect(0,y+84,W,2,'#ede0c3')
 for(let u=3;u<W;u+=14){
 g.strokeStyle='#232421';g.lineWidth=1.1
 g.beginPath();g.ellipse(u,y+98,4,9,0,0,Math.PI*2);g.stroke()
 }
 }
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
 for(let i=0;i<6;i++){
 const a=i*Math.PI/3
 limb(180,445,180+19*Math.sin(a),480,4)
 }
 function fork(x,y,a,L,d){
 const u=x+L*Math.sin(a),v=y-L*Math.cos(a)
 limb(x,y,u,v,d)
 if(d>1.7)for(let sign of [-1,1])fork(u,v,a+sign*(.18+rnd()*.43),L*.67,d*.66)
 }
 for(let sign of [-1,1])for(let i=0;i<3;i++)fork(178,340-i*22,sign*(.34+rnd()*.65),51+rnd()*19,7)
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
 if(q>36&&r>.04){
 g.strokeStyle='#ffffff21';g.lineWidth=r*.55
 g.beginPath();g.moveTo(A[0]-r*.37,A[1]);g.lineTo(B[0]-r*.37,B[1]);g.stroke()
 }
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
 g.fillStyle=color(c)
 if(q>50&&radius>.07&&type!=='block'){
 const grad=g.createLinearGradient(U-radius,0,U+radius,0)
 grad.addColorStop(0,color(c));grad.addColorStop(.35,color(c));grad.addColorStop(1,color((c>>1)&0x7f7f7f))
 g.fillStyle=grad
 }
 if(type==='block')g.fillRect(U-radius,V-b,2*radius,2*b)
 else if(type==='coat'){
 g.beginPath();g.moveTo(U-radius,V-.18)
 g.quadraticCurveTo(U,V-.36,U+radius,V-.18)
 g.lineTo(U+radius*.92,V+.24);g.lineTo(U-radius*.92,V+.24);g.fill()
 }else{g.beginPath();g.ellipse(U,V,radius,b,0,0,Math.PI*2);g.fill()}
 if(type==='coat'){
 g.fillStyle='#ffffff1c';g.fillRect(U-radius*.65,V-.15,radius*.21,.29)
 }
 }])
 }
 g.save();g.translate(u,v);const stature=action==='sit'||action==='coffee'?1:seed%13===0?.79:.94+.025*(seed%5)
 g.scale(q*stretch*stature,q*stature)
 g.fillStyle='#19162135';g.beginPath();g.ellipse(.14,0,.46,.08,.08,0,Math.PI*2);g.fill()
 g.fillStyle='#15152145';g.beginPath();g.ellipse(0,0,.22,.04,0,0,Math.PI*2);g.fill()
 function paintLayer(){
 // Positive depth points away. Sort within each clothing layer.
 shape.sort((a,b)=>b[0]-a[0])
 for(const [,draw] of shape)draw()
 shape.length=0
 }
 function finishLegs(sway,hips,pant){
 paintLayer()
 // Follow the same pelvis anchor as the thigh joints. The hem covers the upper edge.
 const [x,y]=project([sway,hips,0])
 const r=Math.hypot(.18*dz,.13*dx)
 g.fillStyle=color(pant)
 g.beginPath();g.moveTo(x-r,y-.05);g.lineTo(x+r,y-.05)
 g.lineTo(x+r,y+.086)
 g.quadraticCurveTo(x,y+.157,x-r,y+.086);g.closePath();g.fill()
 }
 StreetHuman.human({part,limb,finishLegs},seed,action,time,speed,q>34)
 paintLayer()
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

// Local axes face Kingsway. Preserve the mapped base ring, including the curved wing.
function basothoHat(site,ring,M){
 const faces=[],face=(color,...verts)=>faces.push([color,verts])
 const point=(i,h)=>[(site.x-ring[i])*M,h,(site.y-ring[i+1])*M]
 for(let i=2;i<ring.length;i+=2){
 const a=point(i-2,0),b=point(i,0)
 const P=(t,h)=>[a[0]+(b[0]-a[0])*t,h,a[2]+(b[2]-a[2])*t]
 const wall=(l,r,b,t,col)=>face(col,P(l,b),P(r,b),P(r,t),P(l,t))
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/3.2)
 for(let k=0;k<n;k++){
 const l=k/n,r=(k+1)/n,u=l+.12/n,v=r-.12/n
 wall(l,r,0,.47,'#624433');wall(l,r,2.72,3.4,'#b89668')
 wall(l,u,.47,2.72,'#cfb386');wall(v,r,.47,2.72,'#b49163')
 wall(u,v,.47,.91,'#c9a36e');wall(u,v,.91,2.72,'#2b4245')
 wall(u,v,2.04,2.14,'#76512e')
 wall((u+v)/2-.014,(u+v)/2+.014,.91,2.72,'#936c47')
 }
 }
 function roof(x,z,R,h,main){
 const n=48
 const vertex=(i,r,y)=>[x+r*Math.sin(i*2*Math.PI/n),y,z+r*Math.cos(i*2*Math.PI/n)]
 const section=(a,b,y,Y,palette)=>{
 for(let j=0;j<n;j++)face(palette[j%palette.length],vertex(j,a,y),vertex(j+1,a,y),vertex(j+1,b,Y),vertex(j,b,Y))
 }
 const thatch=['#6a6255','#736c60','#797064','#70695d','#696459','#7b7367','#756e63']
 section(R,R,3.22,3.46,['#433b33'])
 section(R,R*.9,3.46,5.42,thatch)
 if(!main){section(R*.9,0,5.42,8.8,thatch);return}
 // Recessed upper gallery between the two thatched eaves.
 section(R*.9,R*.88,5.42,5.74,['#3c3736'])
 section(R*.88,R*.79,5.74,5.92,['#948878'])
 section(R*.73,R*.73,5.92,8.15,['#272829','#424039','#3c4140'])
 section(R*.735,R*.735,7,7.09,['#987959'])
 for(let j=0;j<n;j+=3){
 const post=(i,y)=>vertex(i,R*.756,y)
 face('#d8c6a8',post(j,5.85),post(j+.24,5.85),post(j+.24,8.2),post(j,8.2))
 }
 section(R*.76,R*.76,8.1,8.32,['#453b31'])
 for(let j=0;j<8;j++){
 const r=t=>R*.76*(1-t)+.6*t
 section(r(j/8),r((j+1)/8),8.32+j*1.33,8.32+(j+1)*1.33,thatch)
 }
 section(.6,0,18.96,19.45,['#433e39'])
 h=15.95
 // Woven crown loops at the apex.
 for(let k=0;k<4;k++){
 const q=k*Math.PI/4
 const loop=(t,r)=>[1.35*r*Math.cos(t)*Math.cos(q),h+4.33+1.85*r*Math.sin(t),1.35*r*Math.cos(t)*Math.sin(q)]
 for(let i=0;i<20;i++){
 const a=i*Math.PI/10,b=a+Math.PI/10
 face('#312f2c',loop(a,1.03),loop(b,1.03),loop(b,.92),loop(a,.92))
 }}
 }
 roof(14.6,-21.6,16.3,5,false)
 roof(0,0,12.4,9.5,true)
 return faces
}
// The source ring stays in the atlas. Convert to metres in the approach frame.
function mallModel(site,ring,M){
 const pioneer=site.id==='pioneer-mall',faces=[],outline=[]
 for(let i=0;i<ring.length;i+=2){
 const u=(ring[i]-site.x)*M,v=(ring[i+1]-site.y)*M
 outline.push([u*site.c+v*site.s,-u*site.s+v*site.c])
 }
 const H=pioneer?9:7.6,stone=pioneer?'#c2b5a3':'#e0c59e',trim=pioneer?'#565e68':'#97563d'
 const face=(c,...p)=>faces.push([c,p])
 for(let i=1;i<outline.length;i++){
 const [x,z]=outline[i-1],[X,Z]=outline[i],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz)
 if(!L)continue
 const P=(t,y,d=0)=>[x+t*dx+d*dz/L,y,z+t*dz-d*dx/L]
 const wall=(a,b,y,h,c,d=0)=>face(c,P(a,y,d),P(b,y,d),P(b,h,d),P(a,h,d))
 const front=dx<-.65*L&&z>-10
 if(!pioneer&&front&&Math.abs(x)<10&&L>15)continue
 const n=Math.ceil(L/(front?4.6:15))
 for(let j=0;j<n;j++){
 const a=j/n,b=(j+1)/n,l=a+.07/n,r=b-.07/n
 if(!front){
 wall(a,b,0,H-.48,j%2?stone:pioneer?'#b6aea4':'#d5bb98')
 }else{
 wall(a,l,0,4.7,stone);wall(r,b,0,4.7,stone)
 wall(l,r,0,.27,'#635e5a')
 wall(l,r,.27,3.6,j%2?'#384955':'#33414a')
 wall(l,r,3.6,4.7,'#79939d')
 wall(l,r,3.47,3.61,'#26383e',.05)
 wall((a+b)/2-.016/n,(a+b)/2+.016/n,.25,4.7,'#acb8b3',.06)
 wall(a,b,4.7,H-.48,stone)
 const e=2.3
 face('#877f73',P(a,4.72),P(b,4.72),P(b,4.72,e),P(a,4.72,e))
 wall(a,b,4.64,5,trim,e)
 wall(a,a+.075/n,0,4.68,'#797571',e-.15)
 }
 wall(a,b,H-.48,H,trim)
 }
 }
 // Coordinates in the entrance plane, positive depth towards the car park.
 const at=(u,h,d)=>pioneer?[30-u,h,-71.8-d]:[-2.5+u,h,10.2+d]
 const panel=(a,b,y,Y,d,c)=>face(c,at(a,y,d),at(b,y,d),at(b,Y,d),at(a,Y,d))
 const brace=(a,y,b,Y,d,w,c)=>{
 const k=w/Math.hypot(b-a,Y-y)/2,u=(Y-y)*k,v=(a-b)*k
 face(c,at(a+u,y+v,d),at(b+u,Y+v,d),at(b-u,Y-v,d),at(a-u,y-v,d))
 }
 const steel='#343e42',ivory='#ede7d6'
 site.signs=[]
 if(pioneer){
 // Pioneer Road, entrance 1. Sloping fascia with a diagonal two-tone panel.
 for(let i=-7;i<7;i++){
 const u=i*4.8
 panel(u,u+4.8,0,8.95,.45,ivory)
 panel(u,u+4.8,5.05,6.63,.56,'#b5785e')
 panel(u,u+4.8,6.63,8.95,.56,'#53565a')
 panel(u+.23,u+4.57,.47,4.5,.58,i%2?'#38434a':'#445159')
 for(let j=1;j<=4;j++)panel(u+.865*j,u+.865*j+.12,.47,4.5,.61,'#ddd9cf')
 panel(u+.23,u+4.57,3.86,4.05,.62,'#c8c8bd')
 }
 const outline=[[-5.1,0],[5.1,0],[7.6,15.4],[-7.6,14.6]]
 for(let k of [-1,1]){
 face('#8c897e',at(k*5.1,0,0),at(k*5.1,0,3),at(k*7.6,15+k*.4,3),at(k*7.6,15+k*.4,0))
 }
 face(ivory,...outline.map(([u,h])=>at(u,h,3)))
 face('#bdc4c6',at(-5.1,0,3.02),at(5.1,0,3.02),at(6.76,10,3.02),at(-6,6.1,3.02))
 brace(-6,6.1,6.76,10,3.1,.23,'#76766b')
 for(let k of [-1,1])brace(k*5.1,0,k*7.6,15+.4*k,3.18,.57,'#4f514c')
 brace(-8.5,14.55,8.5,15.45,3.24,.86,'#40423d')
 panel(-3.8,3.8,0,5.1,3.12,'#332929')
 panel(-3.35,3.35,0,4.44,3.17,'#223137')
 for(let i=-2;i<=2;i++)panel(i*1.55-.08,i*1.55+.08,0,4.44,3.23,'#736e64')
 for(let i=-3;i<3;i++){
 panel(i*1.05,i*1.05+1,1.2,1.31,3.27,'#d8dfda')
 panel(i*1.05,i*1.05+.045,.1,4.3,3.26,'#aab0ad')
 }
 for(const u of [-.3,.3])panel(u-.055,u+.055,.76,1.65,3.3,'#d7c9a3')
 panel(-3.6,3.6,4.35,4.63,3.28,'#706b5b')
 panel(-.08,.1,5.46,6.21,3.22,'#27272a')
 site.signs.push([at(-4.5,10.1,3.28),at(4.5,10.1,3.28),at(-4.5,12.6,3.28)])
 }else{
 // Front plaza. The central mast branches out under a ribbed, rising roof.
 for(let j=-6;j<6;j++){
 const u=j*1.6
 panel(u,u+1.6,0,7.7,.55,'#786d63')
 panel(u+.06,u+1.54,.18,3.92,.63,j%2?'#354044':'#435055')
 panel(u+.06,u+1.54,1.12,1.55,.68,'#adb5ae')
 panel(u,u+1.6,3.92,4.18,.71,'#322e29')
 panel(u,u+1.6,4.2,6.7,.72,'#b9ad9e')
 panel(u,u+1.6,6.7,7.78,.8,'#75695c')
 if(j%4===0)panel(u-.15,u+.15,0,6.7,.9,'#665c52')
 }
 panel(-4.35,4.35,0,6.8,1,'#c1b8a8')
 panel(-4,4,.05,4,1.1,'#14232a')
 for(let i=-3;i<=3;i++){
 panel(i*1.12-.055,i*1.12+.055,0,4,1.18,'#93938b')
 if(Math.abs(i)>1)panel(i*1.12-.44,i*1.12+.44,.1,3.95,1.14,'#3b494c')
 }
 for(let i=-4;i<4;i++){
 const u=i*1.8
 for(let j=0;j<6;j++){
 const d=j*2,h=7.6+d*.12
 face((i+j)%2?'#827569':'#8e8176',at(u,h,d),at(u+1.8,h,d),at(u+1.8,h+.24,d+2),at(u,h+.24,d+2))
 face(steel,at(u,h-.27,d+.08),at(u+.13,h-.27,d+.08),at(u+.13,h-.03,d+2.08),at(u,h-.03,d+2.08))
 }
 }
 for(let d=0;d<=12;d+=2){
 const h=7.6+d*.12
 panel(-7.2,7.2,h-.22,h,d,steel)
 }
 // Small suspended pennants below the leading truss in the plaza photo.
 for(let i=-5;i<=5;i++){
 const u=i*1.23,y=8.9+.008*u*u
 face(['#a04646','#ead7b9','#436f76'][(i+6)%3],at(u-.23,y,11.96),at(u+.23,y,11.96),at(u,y-.41,11.96))
 }
 panel(-7.25,7.25,8.98,9.22,12.05,'#c1b4a5')
 panel(-5.6,5.6,9.05,9.19,13.3,steel)
 for(let u of [-5.5,-1.8,1.8,5.5])face(steel,at(u,9,12),at(u+.13,9,12),at(u+.13,9.14,13.3),at(u,9.14,13.3))
 for(let k of [-1,1]){
 const a=k*6.6,b=k*17
 face('#726257',at(a,6.5,0),at(b,6.5,0),at(b,6.8,5),at(a,6.8,5))
 panel(a,b,6.57,6.87,5.05,'#c5b7a5')
 brace(8*k,0,7*k,6.65,4.95,.24,steel)
 brace(8*k,3.6,11*k,6.65,4.93,.14,steel)
 brace(0,4.35,k*5.55,8.9,9.13,.19,steel)
 brace(0,4.35,k*3.55,8.27,8.9,.14,steel)
 }
 for(let j=0;j<8;j++){
 const point=(i,h,r)=>at(r*Math.cos(i*Math.PI/8),h,9+r*Math.sin(i*Math.PI/8))
 for(const [y,Y,r,col] of [[0,2.25,.59,'#a39785'],[2.25,8.6,.32,'#465054']]){
 face(j<4?col:j<6?'#666561':'#514d48',point(j,y,r),point(j+1,y,r),point(j+1,Y,r),point(j,Y,r))
 }
 }
 }
 // Separate the roof from the street faces so the entire concave outline
 // covers its inner walls in plan view, regardless of the painter's sort.
 site.roofStart=faces.length
 face(pioneer?'#bfc3c6':'#dfd6c1',...outline.map(([x,z])=>[x,H,z]))
 const band=(x,z,X,Z,w,c,h=.15)=>{
 const d=Math.hypot(X-x,Z-z),u=(Z-z)*w/(2*d),v=(x-X)*w/(2*d)
 face(c,[x+u,H+h,z+v],[X+u,H+h,Z+v],[X-u,H+h,Z-v],[x-u,H+h,z-v])
 }
 if(pioneer){
 for(let [a,b,z] of [[-56,114,5],[-38,35,-29],[-18,15,29],[48,78,29]]){
 band(a,z,b,z,4.5,'#747a80')
 for(let x=a;x<b-3;x+=4.3)band(x,z,x+3.6,z,3.25,z<0?'#4d535a':'#e7e7dd',.32)
 }
 for(let x of [-46,-34,10,40,82])band(x,38,x,45,5,'#e3dfd5',.4)
 }else{
 for(const k of [-1,1]){
 for(let j=-2;j<=2;j++)band(k*16,-31+j*10,k*158,19+j*10,1.15,'#d4cab5')
 band(k*32,-18,k*129,16,2.4,'#afa898',.3)
 }
 band(-2,-85,-2,8,15,'#ece3cf',.38)
 }
 return faces
}
// Campus rings in metres relative to the entrance approach, from the local
// atlas. Matlama's polygon crosses the z14 north edge and was joined first.
const campuses={"limkokwing":{"keys":[[3991,-7],[4013,-13],[4023,-13],[3966,18]],"rings":[[[-23.0,-19.48],[-23.52,-14.79],[-26.65,-14.79],[-26.13,-18.96],[-33.94,-19.48],[-34.98,-0.74],[-26.65,-0.21],[-26.65,-5.94],[-6.34,-4.9],[-6.86,1.35],[0.95,1.87],[1.47,-7.5],[18.65,-6.46],[19.69,-27.29],[21.78,-27.29],[22.3,-40.83],[12.92,-41.35],[12.92,-38.75],[-7.9,-39.79],[-7.38,-41.35],[-22.48,-34.58],[-22.48,-30.94],[-15.71,-30.42],[8.76,-29.37],[8.24,-18.44],[3.55,-18.44],[4.07,-27.81],[-22.48,-29.37],[-23.0,-21.04],[-15.71,-21.04],[-5.82,-20.52],[-5.82,-17.4],[-19.36,-17.92],[-19.36,-19.48],[-23.0,-19.48]]]},"limkokwing-mp":{"keys":[[3881,561],[3782,517],[3920,616],[3863,608],[3901,592],[3900,508],[3924,632]],"rings":[[[7.37,-31.85],[5.22,3.49],[-7.54,2.38],[-4.94,-32.69],[7.37,-31.85]],[[-39.13,0.09],[-36.88,-44.36],[-33.85,-44.33],[-33.64,-46.65],[-22.93,-46.18],[-25.66,1.03],[-39.13,0.09]],[[42.4,-34.16],[12.59,-35.37],[13.59,-54.91],[43.58,-52.99],[42.4,-34.16]],[[23.32,-11.05],[15.64,-11.49],[16.58,-32.91],[23.81,-32.75],[23.32,-11.05]],[[26.58,-32.27],[33.81,-32.11],[32.6,-10.24],[26.08,-10.58],[26.58,-32.27]],[[-10.97,-54.72],[9.3,-53.89],[8.39,-35.5],[-11.87,-36.33],[-10.97,-54.72]],[[50.59,-31.58],[49.94,5.3],[38.07,4.73],[38.45,-31.7],[50.59,-31.58]]]}}
function university(site){
 const mp=site.id==='limkokwing-mp',faces=[]
 const face=(c,...p)=>faces.push([c,p])
 const strip=(x,X,y,Y,z,c)=>face(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z])
 const metal='#30353a',purple='#452780',cream='#f4edd9'
 for(const [index,ring] of campuses[site.id].rings.entries()){
 const brick=mp&&[0,1,6].includes(index),floors=mp&&index!==3&&index!==4?2:1
 const H=3.48*floors,roof=mp?(index===5||index===2?'#45766e':'#888773'):'#a5a596'
 for(let j=1;j<ring.length;j++){
 const [x,z]=ring[j-1],[X,Z]=ring[j],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz)
 const bays=Math.ceil(L/3.45)
 const P=(u,h)=>[x+u*dx,h,z+u*dz]
 const panel=(a,b,y,t,c)=>face(c,P(a,y),P(b,y),P(b,t),P(a,t))
 const wall=brick?(Math.abs(dx)>Math.abs(dz)?'#b4704c':'#995636'):Math.abs(dx)>Math.abs(dz)?cream:'#d5d1bf'
 for(let k=0;k<bays;k++){
 const a=k/bays,b=(k+1)/bays,l=a+.19/bays,r=b-.19/bays
 const door=!mp&&j===8&&k===2
 for(let f=0;f<floors;f++){
 const y=f*3.48
 if(L<2.4){panel(a,b,y,y+3.48,wall);continue}
 panel(a,b,y,y+.34,mp?'#e3dac4':purple)
 panel(a,l,y+.34,y+3.26,wall);panel(r,b,y+.34,y+3.26,wall)
 if(!door)panel(l,r,y+.34,y+1,wall)
 panel(l,r,y+(door?.34:1),y+2.62,door?'#514233':'#324351')
 panel(l,r,y+2.62,y+3.26,wall)
 panel(a,b,y+3.26,y+3.48,mp?'#faf0df':'#cfc7b1')
 const u=(l+r)/2
 panel(u-.014/bays,u+.014/bays,y+1,y+2.62,'#c6c9c0')
 panel(l,r,y+2.12,y+2.19,'#ced5d3')
 }
 }
 panel(0,1,H,H+.21,roof)
 }
 if(brick){
 const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
 const a=Math.min(...xs),b=Math.max(...xs),m=(a+b)/2,l=Math.min(...zs),r=Math.max(...zs)
 for(const z of [l,r])face('#ac6241',[a,H,z],[b,H,z],[m,H+2.3,z])
 for(const u of [a-.4,b+.4]){
 face(u<m?'#898970':'#717863',[u,H,l-.45],[u,H,r+.45],[m,H+2.4,r+.45],[m,H+2.4,l-.45])
 face(cream,[u,H,r+.47],[m,H+2.4,r+.47],[m,H+2.18,r+.47],[u,H-.22,r+.47])
 }
 }else face(roof,...ring.map(([x,z])=>[x,H+.22,z]))
 }
 if(mp){
 // Wide portal facing Moshoeshoe Road. Flanking panels and a central display.
 for(const side of [-1,1]){
 const x=13+side*8.6
 strip(x-3.1,x+3.1,0,8.15,24,metal)
 strip(x-3.06,x+3.06,.3,7.9,24.08,'#25242d')
 const p=(i,r)=>[x+r*Math.cos(i*Math.PI/12),4.1+r*Math.sin(i*Math.PI/12),24.15]
 for(let i=0;i<24;i++){
 face('#c3d0cf',p(i,2.36),p(i+1,2.36),[x,4.1,24.15])
 face('#478a71',p(i,2.29),p(i+1,2.29),[x,4.1,24.16])
 }
 for(let j=-4;j<=4;j++){
 const h=j*.46,w=Math.sqrt(2.28**2-h*h)
 strip(x-w,x+w,4.08+h,4.13+h,24.2,'#d0d8d2')
 strip(x+h,x+h+.047,4.1-w,4.1+w,24.21,'#d0d8d2')
 }
 for(let y of [.1,2.02])strip(Math.min(13+side*3.8,13+side*5.6),Math.max(13+side*3.8,13+side*5.6),y,y+.07,24.32,metal)
 strip(x-2.15,x+2.15,3.46,4.72,24.24,'#172134')
 for(let i=0;i<11;i++){
 const u=13+side*(3.8+i*.18)
 strip(u,u+.055,0,2.05,24.3,metal)
 }
 }
 strip(7.4,18.6,5.7,8.15,24,metal)
 strip(7.8,18.2,6.07,7.8,24.1,'#231b1b')
 for(let j=0;j<5;j++){
 const z=1-j*3
 face('#5d635e',[9,2.48,z],[16,2.48,z],[16,2.48,z-3],[9,2.48,z-3])
 for(let x of [9,16])strip(x,x+.11,0,2.48,z,metal)
 }
 site.lettering=[[8,18,6.38,7.38,24.3,'LIMKOKWING UNIVERSITY','#ee735e'],...[2.6,19.8].map(x=>[x,x+3.9,3.7,4.4,24.35,'LIMKOKWING',cream])]
 }else{
 // Matlama Road frontage and curved planting bed.
 const point=(i,h,r)=>[-15+Math.cos(i*Math.PI/18)*r,h,-.7+Math.sin(i*Math.PI/18)*r*.56]
 for(let i=0;i<36;i++){
 face(i%2?'#985744':'#865745',point(i,0,4.2),point(i+1,0,4.2),point(i+1,.39,4.2),point(i,.39,4.2))
 face('#735240',point(i,.39,4.2),point(i+1,.39,4.2),point(i+1,.39,3.95),point(i,.39,3.95))
 face('#82904c',point(i,.38,3.95),point(i+1,.38,3.95),[-15,.38,-.7])
 }
 for(let x of [-25,-20,-15,-10,-7])strip(x,x+.3,0,3.44,-4.38,cream)
 face('#b9ad94',[-26,3.46,-6.2],[-6.4,3.46,-5],[-6.4,3.33,-4],[-26,3.33,-4])
 strip(-19,-12.5,2.55,3.31,-3.83,purple)
 // Spiky foliage and a slender trunk inside the brick planter.
 strip(-13.28,-13.15,.38,1.69,-.35,'#766141')
 for(let i=0;i<54;i++){
 const a=i*2.4,h=1.59+i%9*.067,r=.39+i%7*.088
 const leaf=(t,w)=>[-13.21+r*t*Math.cos(a)+w*Math.sin(a),h+.38*Math.sin(3*t)-t*t*.58,-.35+r*t*Math.sin(a)-w*Math.cos(a)]
 const color=['#849135','#5b7423','#afb947','#425a25'][i%4]
 face(color,leaf(0,0),leaf(.55,.066),leaf(.55,-.066))
 face(color,leaf(.55,.066),leaf(1,0),leaf(.55,-.066))
 }
 site.lettering=[[-18.88,-12.62,2.63,3.22,-3.78,'LIMKOKWING UNIVERSITY',cream]]
 }
 return faces
}
// Local coordinates in metres. Positive z faces the main approach.
const GreaterMaseru={
'sekhametsi':{site:['sekhametsi',27.486524284,-29.314659415,.3526196055,21.5,61,0,'Sekhametsi Place on Kingsway'],keys:[[3812,1881,3883,1907]],rings:[[[-34.74,-22.75],[4.65,-22.81],[4.81,-38.97],[13.72,-38.91],[13.9,-48.97],[34.33,-49.27],[34.7,0],[-34.7,0]]],n:4,wall:'#1979a6',roof:'#b0adac'},
"airport":{"site":["airport",27.5590397,-29.4554331,0,20,64,77,"Moshoeshoe I International Airport"],"keys":[[17378,32181,17327,32167]],"rings":[[[0.3,62.0],[0.9,58.9],[7.6,61.0],[31.6,-29.1],[26.4,-30.7],[26.9,-33.3],[11.8,-37.5],[17.0,-55.7],[-10.6,-63.0],[-14.8,-47.9],[-12.7,-47.4],[-27.3,4.2],[-13.2,7.9],[-17.4,23.5],[-23.1,21.9],[-24.7,28.7],[-20.0,30.3],[-26.2,54.7]]],"n":2,"wall":"#d7ccaf","roof":"#c6c9ca","clearance":48},
"nul":{"site":["nul",27.7211431,-29.4502322,0,23,53,-60,"National University of Lesotho \u00b7 Roma"],"keys":[[47515,30932,47551,30919],[47612,30878,47610,30873],[47645,30751,47762,30708],[47724,30937,47772,30919],[47784,31101,47775,31104]],"rings":[[[-42.0,-8.6],[-30.0,24.7],[-36.3,27.4],[-32.1,37.8],[-25.3,35.2],[-22.2,43.5],[-6.6,38.3],[-9.7,28.9],[21.0,18.0],[20.0,15.4],[21.6,14.9],[17.9,6.0],[-14.4,16.9],[-18.6,6.0],[-13.9,4.4],[-11.8,11.2],[17.4,0.8],[13.2,-10.2],[21.6,-12.8],[27.3,3.9],[49.2,-3.9],[36.7,-38.3],[15.3,-30.5],[19.0,-20.6],[11.1,-17.5],[7.5,-28.4],[-22.2,-17.5],[-19.1,-8.6],[-20.6,-8.1],[-23.2,-15.4]],[[8.5,-36.7],[41.9,-48.7],[39.8,-53.9],[27.3,-49.8],[22.6,-62.3],[16.4,-60.2],[20.5,-47.1],[5.4,-41.9]],[[25.7,-102.9],[29.9,-91.4],[54.4,-100.8],[57.0,-93.0],[54.9,-92.5],[55.9,-88.8],[33.0,-80.0],[38.2,-65.9],[51.3,-70.6],[52.3,-66.9],[65.3,-71.6],[67.9,-63.8],[49.7,-57.0],[53.3,-59.7],[50.2,-68.0],[38.8,-63.8],[42.4,-55.0],[46.6,-55.0],[42.9,-53.9],[46.6,-44.0],[108.6,-67.5],[103.9,-80.0],[76.8,-71.1],[73.7,-79.5],[82.5,-80.5],[85.1,-93.0],[80.4,-94.6],[75.7,-100.8],[69.0,-93.5],[64.8,-105.0],[90.3,-115.9],[86.7,-125.3]],[[66.9,-6.0],[79.9,30.5],[91.4,38.3],[109.6,30.5],[105.4,20.6],[89.8,27.4],[85.6,17.5],[95.0,13.8],[91.9,6.0],[84.1,9.6],[79.9,0.8],[95.5,-6.0],[91.9,-15.4]],[[98.2,79.5],[94.0,69.0],[102.3,65.9],[91.4,38.3],[79.9,30.5],[74.7,32.6],[82.0,50.8],[77.8,52.4],[82.5,64.3],[86.7,62.8],[93.5,81.0]]],"n":2,"wall":"#cb9368","roof":"#b35840","clearance":48},
"lesotho-high":{"site":["lesotho-high",27.501018,-29.3169771,0,49,18,18,"Lesotho High School"],"keys":[[6527,2439,6591,2424],[6536,2406,6531,2383],[6502,2334,6564,2324],[6494,2329,6504,2381],[6457,2336,6466,2389],[6451,2392,6508,2381],[6428,2389,6435,2423],[6408,2386,6406,2373],[6446,2454,6478,2448],[6485,2448,6521,2440],[6577,2372,6573,2350],[6572,2284,6576,2313],[6516,2280,6552,2275],[6435,2290,6486,2282]],"rings":[[[-17.9,-0.8],[-15.8,8.6],[18.1,0.8],[15.5,-8.6]],[[-13.2,-18.0],[9.7,-22.7],[7.1,-35.2],[-15.8,-30.0]],[[-30.9,-55.5],[-28.8,-44.5],[3.0,-49.8],[1.4,-60.7]],[[-35.1,-58.1],[-41.8,-57.1],[-35.6,-29.4],[-29.9,-31.0]],[[-54.4,-54.4],[-61.1,-53.4],[-55.9,-25.8],[-49.7,-26.8]],[[-57.5,-25.3],[-55.9,-16.4],[-26.2,-22.7],[-27.8,-31.0]],[[-69.5,-26.8],[-78.3,-25.3],[-74.7,-7.6],[-65.8,-9.1]],[[-79.9,-28.4],[-61.1,-31.5],[-62.2,-38.3],[-80.9,-35.2]],[[-60.1,7.0],[-58.0,17.5],[-41.3,14.3],[-43.4,3.9]],[[-39.8,3.9],[-37.7,13.3],[-18.9,9.1],[-21.0,-0.3]],[[8.2,-35.7],[18.6,-38.3],[16.0,-49.8],[6.1,-47.2]],[[5.6,-81.5],[-3.3,-80.0],[-1.2,-65.4],[7.6,-66.4]],[[-23.6,-83.6],[-22.0,-73.2],[-3.3,-75.8],[-4.9,-86.2]],[[-65.8,-78.4],[-61.1,-53.4],[-35.1,-58.1],[-39.2,-82.6]]],"n":2,"wall":"#e9dab9","roof":"#ad493b","clearance":48},
"qmmh":{"site":["qmmh",27.5289392,-29.342916,0,106,200,-24,"Queen Mamohato Memorial Hospital (QMMH)"],"keys":[[11432,8124,11447,8128]],"rings":[[[-174.1,71.5],[-175.7,77.2],[-179.9,76.2],[-181.9,84.0],[-113.2,101.7],[-110.0,89.2],[-127.2,85.0],[-126.2,80.3],[-108.5,85.0],[-105.4,72.5],[-107.4,70.9],[-106.9,67.8],[-103.8,67.8],[-100.1,53.8],[-91.8,55.8],[-91.3,52.7],[-75.7,56.9],[-74.6,52.7],[-64.2,55.3],[-62.6,48.5],[-68.4,47.0],[-65.2,35.5],[-68.9,37.6],[-63.7,31.9],[-59.0,32.9],[-60.0,36.6],[-49.6,39.2],[-53.3,53.2],[-28.8,59.5],[-25.1,46.5],[39.0,63.1],[39.5,60.5],[52.5,64.2],[59.3,38.6],[67.6,40.7],[61.4,66.8],[56.2,65.2],[52.5,79.3],[57.7,80.8],[56.2,86.1],[72.8,90.2],[73.9,86.1],[77.0,87.1],[81.2,69.9],[84.8,70.4],[80.1,88.1],[84.3,89.2],[83.2,92.8],[98.4,96.5],[99.9,91.3],[104.6,92.8],[108.8,75.6],[104.1,74.6],[110.9,50.6],[118.2,52.2],[118.7,50.1],[126.0,52.2],[131.2,30.8],[145.8,34.5],[150.5,17.3],[135.3,13.6],[135.9,11.0],[157.2,16.8],[162.4,-2.0],[140.6,-7.7],[142.1,-14.5],[164.0,-8.8],[172.9,-43.7],[169.7,-44.2],[171.3,-49.4],[161.4,-52.0],[160.4,-47.8],[151.0,-49.9],[158.8,-79.6],[146.3,-82.8],[143.2,-71.3],[147.9,-70.2],[139.0,-35.9],[126.5,-39.0],[125.5,-34.8],[112.4,-38.5],[115.0,-48.9],[120.8,-47.3],[124.4,-62.4],[117.6,-64.0],[119.2,-70.8],[130.7,-68.2],[132.7,-77.0],[107.7,-83.3],[103.6,-67.6],[101.0,-68.2],[90.5,-28.0],[86.9,-29.1],[93.1,-53.6],[29.6,-70.2],[22.8,-44.7],[16.0,-46.8],[22.3,-71.8],[-8.4,-79.6],[-7.4,-83.8],[23.9,-75.5],[25.4,-82.8],[29.1,-81.7],[31.7,-92.7],[29.1,-93.7],[31.1,-102.0],[-33.5,-118.7],[-35.5,-112.4],[-37.6,-113.0],[-40.2,-104.1],[-36.1,-103.1],[-38.7,-93.7],[-11.1,-86.4],[-12.6,-80.7],[-40.2,-87.4],[-41.8,-81.7],[-46.0,-82.8],[-47.5,-77.0],[-45.4,-76.0],[-48.6,-63.0],[-19.4,-55.7],[-21.5,-48.4],[-52.7,-56.2],[-59.0,-32.2],[-31.4,-24.9],[-38.1,1.1],[-44.4,-0.4],[-39.2,-21.3],[-85.6,-33.3],[-78.3,-60.9],[-119.9,-71.8],[-122.5,-60.3],[-99.1,-54.6],[-104.8,-32.2],[-120.5,-35.9],[-125.7,-11.9],[-144.4,-16.6],[-148.6,-2.0],[-151.7,-3.0],[-152.2,0.6],[-154.8,0.1],[-160.6,15.7],[-162.7,15.2],[-166.3,29.3],[-161.6,30.8],[-163.2,36.6],[-166.3,36.0],[-168.9,47.0],[-165.8,48.0],[-167.4,55.3],[-171.0,54.3],[-174.1,65.7],[-165.3,68.3],[-166.3,73.5]]],"n":1,"wall":"#e6e4db","roof":"#f9f7f2","clearance":48},
"parliament":{"site":["parliament",27.4925994,-29.3228377,0,-69,43,-15,"Parliament of Lesotho"],"keys":[[4943,3750],[4991,3801]],"rings":[[[-25.5,29.4],[37.0,16.4],[33.9,1.3],[18.2,4.4],[15.1,-10.2],[33.9,-14.3],[30.8,-28.9],[-40.1,-14.3],[-37.0,0.8],[-20.8,-2.9],[-17.7,12.8],[-28.6,14.8]],[[-0.5,56.0],[5.2,59.6],[12.0,60.7],[18.2,58.6],[24.0,54.4],[27.1,48.7],[28.1,41.9],[26.6,35.7],[22.4,30.0],[16.7,26.8],[9.9,25.8],[3.1,27.3],[-2.1,31.5],[-5.7,37.2],[-6.8,44.0],[-4.7,50.8]],[[-36.6,54.7],[-32.8,64.8],[-26.8,73.8],[-19.0,81.2],[-9.8,86.7],[0.5,90.0],[11.2,91.0],[21.9,89.5],[32.0,85.7],[40.9,79.7],[48.3,71.9],[33.2,60.5],[28.7,65.2],[23.3,68.8],[17.2,71.1],[10.7,72.0],[4.2,71.4],[-2.0,69.4],[-7.6,66.1],[-12.3,61.6],[-15.8,56.2],[-18.1,50.1]]],"n":4,"wall":"#e8e6da","roof":"#929897","clearance":48},
"royal-palace":{"site":["royal-palace",27.4831674,-29.3110382,0,-60,51,-28,"Royal Palace of Lesotho"],"keys":[[3155,1113],[3276,1296],[3292,1396]],"rings":[[[-41.0,-30.1],[-22.3,11.6],[-7.2,18.3],[-8.2,25.6],[-1.4,26.1],[0.7,22.5],[5.9,23.5],[6.9,19.4],[28.3,23.5],[30.9,10.5],[40.8,-2.0],[33.5,-8.2],[-7.7,-16.1],[-13.4,-10.3],[-17.6,-10.3],[-29.6,-34.8]],[[22.0,65.2],[22.0,72.5],[17.3,72.0],[17.3,68.3],[9.0,68.3],[9.0,72.0],[-4.0,71.5],[-4.0,78.2],[-0.9,78.2],[-1.4,91.3],[-5.1,91.3],[-5.1,101.7],[17.9,102.2],[17.9,99.1],[21.5,99.1],[21.5,107.4],[30.9,107.4],[30.9,93.3],[18.4,92.8],[18.9,79.8],[31.4,80.3],[31.9,65.2]],[[30.4,117.3],[31.9,132.9],[15.2,134.0],[15.8,143.9],[47.0,141.8],[60.1,151.2],[54.8,157.4],[59.5,161.6],[65.3,155.9],[71.0,159.0],[66.3,165.2],[84.5,179.8],[102.3,157.4],[91.3,149.1],[96.5,142.3],[89.2,136.6],[82.5,143.9],[74.1,137.6],[70.5,141.8],[55.4,130.9],[56.9,127.7],[48.6,121.0],[42.3,128.8],[41.3,117.3]]],"n":2,"wall":"#e3c498","roof":"#a55040","clearance":48},
"justice":{"site":["justice",27.4860108,-29.3207989,0,-81,41,-14,"Palace of Justice"],"keys":[[3827,3302]],"rings":[[[32.9,23.1],[31.9,-8.7],[27.7,-19.1],[21.5,-26.4],[13.7,-31.6],[4.3,-34.2],[-5.1,-34.2],[-14.5,-31.1],[-22.3,-25.3],[-28.0,-17.5],[-33.2,-1.4],[-32.7,24.7],[-18.6,24.2],[-18.6,28.9],[-8.7,28.3],[-8.7,32.0],[9.5,31.5],[9.5,28.9],[22.0,28.3],[23.6,23.6]]],"n":3,"wall":"#d7c2a5","roof":"#75665b","clearance":48},
"standard-bank":{"site":["standard-bank",27.4828389,-29.314484,0,-36,24,10,"Standard Lesotho Bank"],"keys":[[3135,1924]],"rings":[[[-19.54,8.6],[-16.41,-13.29],[19.54,-8.6],[16.93,13.29]]],"n":2,"wall":"#af9f86","roof":"#e2ded6","view":[10,-36,0,-10,0.1]},
"kingsway-tower":{"site":["kingsway-tower",27.4831393,-29.3147974,0,-66,22,29,"Kingsway office tower"],"keys":[[3206,1944]],"rings":[[[-11.72,-15.89],[14.85,-12.76],[11.72,15.89],[-14.85,12.76]]],"n":10,"wall":"#d5b88e","roof":"#9c9485","view":[29,-66,0,0,0.21]},
"book-centre":{"site":["book-centre",27.4839467,-29.3145425,0,-34,25,9,"Maseru Book Centre"],"keys":[[3342,1898]],"rings":[[[-19.28,-11.46],[-1.04,-8.86],[-1.56,-6.77],[21.88,-3.65],[19.8,12.5],[-21.88,6.77]]],"n":3,"wall":"#ca997a","roof":"#a49b8e","view":[9,-34,-10,-9,0.13]},
"ministry-kingsway":{"site":["ministry-kingsway",27.4854702,-29.3142057,0,37,37,-9,"Ministry of Defence and National Security"],"keys":[[3636,1815]],"rings":[[[-14.07,-17.19],[-5.21,-14.07],[-6.77,-9.9],[4.69,-5.73],[6.25,-9.38],[16.67,-5.73],[15.11,-2.08],[33.87,5.21],[28.13,20.32],[10.42,13.55],[7.29,21.36],[-2.6,17.71],[0.0,9.9],[-13.03,5.21],[-13.55,7.82],[-26.05,3.13],[-20.84,-10.42],[-17.19,-8.86]]],"n":2,"wall":"#d8c6ac","roof":"#507360","view":[-9,37,3,8,0.105]},
"library":{"site":["library",27.4850694,-29.3148336,0,-52,29,22,"Lesotho State Library"],"keys":[[3553,1940]],"rings":[[[-18.4,-22.0],[-26.7,8.2],[-12.1,12.4],[-12.7,15.5],[2.5,19.7],[3.0,16.5],[18.6,21.2],[26.9,-9.5]]],"n":4,"wall":"#d69983","roof":"#84bfa6","view":[22,-52,0,-8,0.155]},
"central-bank":{"site":["central-bank",27.4891859,-29.3130187,0,-58,42,58,"Central Bank of Lesotho"],"keys":[[4323,1521]],"rings":[[[-17.0,-38.2],[-21.2,-36.6],[-38.4,16.0],[-34.7,20.7],[16.8,37.9],[21.5,36.4],[38.2,-16.3],[36.6,-19.9]]],"n":7,"wall":"#39717a","roof":"#b9b8af","clearance":48},
"avani-lesotho":{"site":["avani-lesotho",27.4885061,-29.3184422,0,-87,70,0,"Avani Lesotho Hotel"],"keys":[[4332,2667]],"rings":[[[53.7,-45.2],[31.3,-44.7],[23.0,-38.9],[9.9,-41.0],[-5.7,-37.4],[-23.9,-16.0],[-47.9,-16.0],[-48.4,-7.2],[-50.0,-7.7],[-50.5,9.5],[-45.3,9.0],[-44.8,15.8],[-37.0,15.2],[-37.0,21.5],[-40.6,21.5],[-40.6,27.8],[-37.5,27.2],[-37.5,35.0],[-40.1,36.1],[-40.1,55.4],[-33.3,54.3],[-32.8,36.6],[-20.3,35.6],[-20.3,41.3],[-10.9,40.3],[-11.4,35.0],[-7.3,36.1],[12.5,55.9],[28.2,39.7],[7.3,18.4],[7.3,2.2],[10.5,1.2],[11.0,-3.5],[5.2,-4.0],[5.2,-7.2],[17.2,-18.1],[21.9,-13.4],[29.7,-19.7],[27.6,-15.0],[39.1,-0.9],[44.3,-6.1],[50.6,-4.0],[64.1,-16.0],[57.9,-24.3],[52.1,-19.1],[47.4,-23.8],[42.2,-23.8],[41.2,-29.0],[53.7,-29.0]]],"n":5,"wall":"#a68a70","roof":"#746158","clearance":48},
"avani-maseru":{"site":["avani-maseru",27.4733789,-29.3168346,0,80,84,0,"Avani Maseru Hotel"],"keys":[[1310,2412]],"rings":[[[-51.6,1.0],[-28.1,26.6],[-25.0,24.5],[-13.6,38.5],[-2.6,29.7],[-0.0,31.8],[5.2,28.6],[78.1,29.7],[79.2,3.1],[13.5,1.5],[14.1,-7.3],[18.2,-11.5],[13.0,-16.7],[-0.5,-5.7],[-15.6,-27.1],[-18.3,-34.4],[-47.9,-63.6],[-59.9,-52.1],[-56.8,-43.3],[-47.4,-32.3],[-52.1,-28.2],[-37.5,-10.4]]],"n":4,"wall":"#e2d9cf","roof":"#7d847d","clearance":48},
"lerotholi":{"site":["lerotholi",27.4842927,-29.3052152,0,50,25,18,"Lerotholi Polytechnic"],"keys":[[3396,-74],[3385,-238],[3506,-107],[3336,-171],[3417,-249]],"rings":[[[-24.7,0.0],[-23.2,9.9],[24.7,0.0],[23.2,-9.9]],[[-30.5,-85.4],[-41.9,-77.1],[-18.0,-36.5],[-3.9,-45.3],[10.2,-22.4],[14.8,-25.5],[10.7,-32.3],[11.7,-33.3],[-6.5,-63.0],[-11.7,-59.9],[-14.3,-64.1],[-16.4,-62.5]],[[32.6,-17.2],[33.1,-14.1],[27.9,-13.0],[28.9,-5.2],[72.2,-13.0],[70.6,-21.4],[40.4,-15.6],[39.9,-18.8]],[[-56.0,-50.5],[-49.2,-38.0],[-45.6,-40.1],[-38.8,-28.1],[-36.2,-30.2],[-28.9,-18.8],[-19.5,-24.5],[-26.3,-35.4],[-28.4,-34.4],[-35.7,-46.4],[-37.8,-45.3],[-44.5,-56.8]],[[-13.8,-91.2],[-4.4,-72.9],[1.3,-75.5],[3.4,-71.4],[7.0,-73.5],[-1.8,-90.1],[3.4,-92.7],[9.6,-80.8],[24.7,-88.6],[23.2,-93.8],[16.4,-92.2],[9.6,-104.2]]],"n":2,"wall":"#b97b5e","roof":"#727f83","clearance":48},
"lce":{"site":["lce",27.5045251,-29.3235708,0,26,29,56,"Lesotho College of Education"],"keys":[[7162,3839],[7071,3806],[7161,3887],[7203,3573],[7163,3926]],"rings":[[[-27.7,-5.9],[-27.7,6.1],[28.1,5.6],[28.1,-5.9]],[[-75.1,-23.1],[-74.6,-3.3],[-49.0,-3.3],[-49.0,-1.2],[-33.9,-1.2],[-33.9,-26.2],[-49.5,-25.7],[-49.5,-23.6]],[[-28.2,19.1],[-28.7,31.1],[14.0,31.6],[14.0,19.7]],[[-6.3,-144.4],[-5.8,-113.2],[-2.7,-113.2],[-2.7,-117.4],[2.6,-117.4],[2.6,-127.3],[11.4,-127.8],[11.4,-145.0]],[[-27.1,39.5],[-26.6,48.8],[20.3,48.3],[20.3,38.9]]],"n":2,"wall":"#d3ab87","roof":"#8c5045","clearance":48},
"sefika":{"site":["sefika",27.493737,-29.3137748,0,0,112,-54,"Sefika Shopping Centre"],"keys":[[5204,1946]],"rings":[[[-0.0,99.1],[28.1,105.3],[30.7,92.8],[38.5,94.4],[49.5,44.3],[43.2,42.8],[49.5,14.1],[34.9,11.0],[37.0,-0.5],[45.3,1.1],[46.9,-6.2],[59.9,-3.1],[64.1,-21.8],[59.4,-22.9],[62.0,-33.8],[-89.6,-66.6],[-96.9,-32.2],[-37.0,-19.2],[-37.5,-16.1],[-6.8,-9.3],[-8.4,-3.1],[-3.1,4.8],[-6.3,6.8],[-2.1,13.6],[1.0,11.5],[4.7,16.7],[17.7,19.9]]],"n":1,"wall":"#e2d7ba","roof":"#928f83","clearance":48},
"postbank":{"site":["postbank",27.4841157,-29.3141168,0,36,26,-7,"Lesotho PostBank"],"keys":[[3365,1808]],"rings":[[[-23.7,-10.9],[-25.3,7.3],[23.7,10.9],[25.3,-7.3]]],"n":2,"wall":"#d8cfbd","roof":"#e9e6dc","view":[-7,36,0,8,0.111]},
"nedbank":{"site":["nedbank",27.4844952,-29.3145721,0,-31,22,12,"Nedbank"],"keys":[[3445,1942,3451,1901]],"rings":[[[-18.9,8.2],[15.0,13.4],[17.6,-3.3],[20.2,-2.8],[21.2,-7.5],[-15.8,-13.2]]],"n":3,"wall":"#d3d5c9","roof":"#9a8882","view":[12,-31,0,-8,0.14]},
}
// Coordinates in metres east and south of each mapped centre. Tile keys
// suppress only the footprints replaced by the detailed models.
function maseruLandmark(site,spec){
 const faces=[],tops=[],id=site.id,glass=id==='central-bank',hotel=id.startsWith('avani')||id==='lesotho-high',shop=id==='sefika'
 const palace=id==='royal-palace',parliament=id==='parliament'
 const pitch=palace||id==='lce'||id==='lerotholi'
 for(const [part,ring] of spec.rings.entries()){
 const bank=id==='standard-bank',library=id==='library',tower=id==='kingsway-tower',book=id==='book-centre',ministry=id==='ministry-kingsway'
 const floors=part?(parliament&&part===1?3:Math.min(2,spec.n)):spec.n
 const level=bank?4.7:id==='qmmh'?4.8:shop?5:parliament?4.2:3.55,h=floors*level
 const roof=parliament&&part===2?'#a4483c':spec.roof
 const bounds=ring.reduce(([l,r,t,b],[x,z])=>[Math.min(l,x),Math.max(r,x),Math.min(t,z),Math.max(b,z)],[Infinity,-Infinity,Infinity,-Infinity])
 const [l,r,t,b]=bounds
 const sign=Math.sign(ring.reduce((a,[x,z],i)=>a+x*ring[(i+1)%ring.length][1]-z*ring[(i+1)%ring.length][0],0))
 for(let i=0;i<ring.length;i++){
 const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
 const P=(a,y,d=0)=>[x+dx*a+sign*dz*d,y,z+dz*a-sign*dx*d]
 const count=Math.max(1,Math.round(L/(bank?6:tower?4.6:id==='qmmh'?5.5:shop?7:hotel?4.5:3.6))),w=L/count
 const front=parliament&&!part&&L>68
 for(let j=0;j<count;j++){
 const a=j*w,e=a+w,mid=(j+.5)/count
 const wall=(col,A,B,y,Y,d=0)=>faces.push([col,[P(A,y,d),P(B,y,d),P(B,Y,d),P(A,Y,d)]])
 const material=glass&&(j===0||j===count-1)?'#a59d90':spec.wall
 if(spec.view){
 // Local wall coordinates keep the glazing and fascia parallel to each mapped edge.
 const north=sign*dx>.8,street=(id==='postbank'||ministry)?sign*dx<-.8:north
 const entrance=street&&L>14&&j===Math.floor(count/2)
 wall(material,a,e,0,h)
 wall('#605a53',a,e,0,.34,.02)
 if(w<1)continue
 for(let k=0;k<floors;k++){
 const y=k*level,retail=!k&&street&&!library&&!ministry
 const gap=bank?.62:tower?.12:library?((j%4===1||j%4===2)?.43:w*.42):ministry?.56:.19
 const lo=y+((!k&&entrance)||retail?.12:bank?.77:1.05),hi=y+level-(bank?.95:.69)
 const A=a+gap,B=e-gap
 wall('#212730',A,B,lo,hi,.05)
 wall(bank?'#30353b':tower?'#333641':retail?'#31434a':'#526572',A+.1,B-.1,lo+.15,hi-.14,.09)
 wall('#121c2866',A,B,hi-.4,hi,.11)
 wall('#d6ece32b',A,B,lo+.21,lo+.58,.12)
 for(let m=1;m<(bank||tower?4:2);m++){
 const x=A+(B-A)*m/(bank||tower?4:2)
 wall('#978e81',x-.035,x+.035,lo,hi,.15)
 }
 if(library){
 for(const dy of [.12,.5,.87,2.94])wall('#f3e6ce',a,e,y+dy,y+dy+.19,.17)
 if(j%4===0)wall('#ecdfc8',a,a+.45,y,y+level,.21)
 }
 if(tower)wall('#b7936a',a,a+.18,y,y+level,.19)
 }
 if(bank){
 for(const x of [a+.06,a+w-.56]){
 wall('#746958',x,x+.5,0,h-1,.52)
 wall('#cfbd9f',x,x+.36,0,h-1,.6)
 }
 wall('#655848',a,e,h-1.32,h-1,.55)
 wall('#c1b294',a,e,h-1,h,.65)
 wall('#605952',a,e,h-.16,h+.1,.68)
 }
 if(entrance){
 wall('#151e28',a+.46,e-.46,0,3.1,.2)
 for(let m of [-1,1]){
 const x=a+w/2+m*.49
 wall('#536772',x-.44,x+.44,.12,2.65,.22)
 wall('#dbdbca',x-.035,x+.035,.94,1.57,.26)
 }
 }
 if(street&&!bank&&!tower&&!library&&!ministry){
 wall(book?(i===0?'#9d4d38':'#376b78'):id==='postbank'?'#233d67':'#126044',a,e,3,3.95,.49)
 faces.push(['#514f49',[P(a,3),P(e,3),P(e,3,1.64),P(a,3,1.64)]])
 wall('#ede1cc',a,e,2.88,3.08,1.64)
 }
 if(street&&!j&&L>14&&!ministry&&!tower&&(!book||!i)){
 const y=bank?h-1.04:library?3.4:3.07
 const A=L*(sign>0?.76:.24),B=L-A
 wall(bank?'#184888':library?'#61473e':book?'#924534':id==='postbank'?'#243e65':'#136041',A,B,y,y+.88,.79)
 ;(site.labels??=[]).push([P(A,y+.12,.83),P(B,y+.12,.83),P(A,y+.75,.83),site.maseruName])
 }
 wall(library?'#f4ebd7':'#928e85',a,e,h-.25,h+.07,.24)
 continue
 }
 if(front&&mid>.18&&mid<.82){
 const H=h+6
 wall('#deddd3',a,e,h,H)
 wall('#27394b',a+.28,e-.28,h+.75,H-1,.1)
 wall('#f5f0e2',a,a+.4,h,H,.35)
 tops.push(['#b0ada5',[P(a,H),P(e,H),P(e,H,-12),P(a,H,-12)]])
 }
 wall(material,a,e,0,h)
 wall(dz*sign<-.2?'#17223136':'#fff5d912',a,e,0,h,.01)
 wall('#69635c',a,e,0,.32,.025)
 wall('#ece6d9',a,e,h-.24,h,.09)
 if(w<1.3||glass&&(j===0||j===count-1))continue
 const curtain=glass||id==='airport'||front&&Math.abs(mid-.5)<.33
 for(let k=0;k<floors;k++){
 const y=k*level,door=!k&&(shop||j===Math.floor(count/2)&&L>12)
 const pad=curtain?.04:hotel||shop?.22:w*.19
 const bottom=y+(door?.12:curtain?.23:.88),top=y+level-(curtain?.24:.6)
 wall(door?'#1d3136':curtain?glass?'#174150':'#1a3047':'#39434a',a+pad,e-pad,bottom,top,.08)
 wall(glass?(j%4===0?'#336774':'#26545e'):front?'#263e51':hotel?'#839b9c':'#586e7a',a+pad+.08,e-pad-.08,bottom+.15,top-.18,.1)
 wall('#0d223853',a+pad,e-pad,top-.5,top,.13)
 if(!curtain)wall('#dbd7cb',a+w*.49,a+w*.51,bottom,top,.16)
 if(glass){
 wall('#8fa5a6',a,a+.105,y,y+level,.23)
 wall('#283f49',a,e,y+.06,y+.29,.26)
 wall('#a9dae228',a+.11,e-.08,y+1.5,y+1.82,.25)
 if(!k&&L>35){
 wall('#dfd5c2',a,a+.42,0,3.25,1.45)
 wall('#243c45',a,e,3.04,3.42,1.72)
 faces.push(['#576065',[P(a,3.08),P(e,3.08),P(e,3.08,1.72),P(a,3.08,1.72)]])
 }
 }
 if(front&&k){
 wall('#a59b85',a+.02,a+.3,y,y+level,.56)
 wall('#f1e6ca',a+.05,a+.19,y,y+level,.59)
 }
 if(hotel&&k){
 wall('#32393a',a+.4,e-.4,y+.14,y+1,.36)
 wall('#d8c9ac',a+.3,a+.45,y+.16,y+2.95,.32)
 wall('#354346',a+w*.46,a+w*.52,y+.15,y+2.92,.42)

 wall('#463f3a',a,e,y-.3,y,.72)
 wall('#bdb7a7',a,e,y,y+.13,.78)
 wall('#293539',a,e,y+.94,y+1,.78)
 for(let m=0;m<4;m++)wall('#303838',a+m*w/4,a+m*w/4+.055,y,y+.94,.78)
 }
 if(shop&&L>15){
 // Continuous arcade, edge beam, recessed shop doors and bollards.
 faces.push(['#544c43',[P(a,3.18),P(e,3.18),P(e,3.18,2.8),P(a,3.18,2.8)]])
 wall('#e2d4b8',a,e,3.14,3.43,2.8)
 wall('#a78c6a',a,a+.25,0,3.19,2.64)
 wall('#423f39',a,a+.28,0,.54,2.66)
 wall('#d9d4bc',a+w*.31,a+w*.32,0,2.86,.19)
 wall('#d9d4bc',a+w*.66,a+w*.67,0,2.86,.19)
 wall('#d4ddd983',a+.24,e-.24,1.04,1.18,.22)
 }
 if(shop)wall(['#1a6b67','#af503b','#30517c'][j%3],a,e,3.3,4.35,.35)
 }
 if(id==='qmmh'||id==='lesotho-high'){
 wall('#7e766b',a,a+.38,0,h,.94)
 wall('#d9d2bc',a,e,h-.5,h,1.04)
 faces.push(['#746c60',[P(a,h),P(e,h),P(e,h,1.2),P(a,h,1.2)]])
 }
 if(id==='airport'||id==='nul'||id==='lesotho-high'){
 wall(spec.roof,a,e,h-.42,h+.21,.32)
 if(id==='airport')wall('#204968',a,e,3.4,3.96,.25)
 }
 if(front&&!curtain||id==='justice'||palace)wall('#f9eed9',a,a+.42,0,h-.5,.46)
 if(front&&Math.abs(mid-.5)<.15){
 faces.push(['#46505a',[P(a,5),P(e,5),P(e,5,7),P(a,5,7)]])
 wall('#bfbab0',a,a+.4,0,5,6.8);wall('#303d4b',a,e,4.52,5.14,7)
 for(let step=0;step<5;step++)wall(step%2?'#acaaa8':'#cbc7bd',a,e,step*.16,step*.16+.16,9-step*.4)
 }
 }
 if(pitch||parliament&&part){
 const apex=parliament&&part===1?[10,h+7,43]:[(l+r)/2,h+3,(t+b)/2]
 const tri=[i%2?roof:'#00000016',[P(0,h),P(L,h),apex]]
 if(part!==2||!parliament){faces.push([roof,tri[1]],tri);tops.push([roof,tri[1]],tri)}
 }
 }
 if(library||ministry){
 // Split the roof into hips along the long axis of the block.
 const angle=library?.27:.36,c=Math.cos(angle),s=Math.sin(angle)
 const V=(x,z,y=h)=>[c*x-s*z,y,s*x+c*z]
 const sections=library?[[-23.6,-2,-16,15,8],[-2,23.6,-16,15,9.5]]:[[-23,27,-8,7,3.5],[-21,-10,4,13,3],[3,14,4,16,3.4]]
 for(const [a,b,t,u,rise] of sections){
 const corners=[V(a,t),V(b,t),V(b,u),V(a,u)],mid=(a+b)/2,d=Math.max(0,(b-a-u+t)/2)
 for(let i=0;i<4;i++){
 const peak=x=>V(mid+x,library?-5:(t+u)/2,h+rise)
 const pts=[corners[i],corners[(i+1)%4],peak(i<2?d:-d)]
 if(d&&i%2===0)pts.push(peak(i?d:-d))
 const face=[i===0?roof:i===1?library?'#558b7b':'#365646':i===2?library?'#739d85':'#49624e':library?'#9ccdb1':'#67816b',pts]
 faces.push(face);tops.push(face)
 }
 }
 }
 tops.unshift([roof,ring.map(([x,z])=>[x,h,z])])
 // Clip estimated standing seams against each roof, including recessed wings.
 if(['qmmh','airport','nul','lesotho-high'].includes(id)){
 const angle=id==='nul'?-.34:id==='lesotho-high'?-.21:.25
 const cs=Math.cos(angle),sn=Math.sin(angle)
 const contour=ring.map(([x,z])=>[x*cs+z*sn,z*cs-x*sn])
 const at=(x,z)=>[x*cs-z*sn,h+.04,z*cs+x*sn]
 const X=contour.map(p=>p[0])
 for(let x=Math.min(...X)+2;x<Math.max(...X);x+=4){
 const cuts=[]
 for(let i=0;i<contour.length;i++){
 const [a,b]=contour[i],[c,d]=contour[(i+1)%contour.length]
 if((a>x)!==(c>x))cuts.push(b+(d-b)*(x-a)/(c-a))
 }
 cuts.sort((a,b)=>a-b)
 for(let j=1;j<cuts.length;j+=2){
 const a=cuts[j-1],b=cuts[j]
 if(b-a<1)continue
 tops.push(['#38465542',[at(x,a),at(x+.22,a),at(x+.22,b),at(x,b)]])
 if(b-a>8)tops.push(['#30343b14',[at(x,a),at(x+1.8,a),at(x+1.8,b),at(x,b)]])
 }
 }
 }
 }
 if(id==='sekhametsi'){
 const slab=(x,z,w,d,c)=>tops.push([c,[[x,14.3,z],[x+w,14.3,z],[x+w,14.3,z+d],[x,14.3,z+d]]])
 slab(-6,-1,12,3.5,'#6cacc5')
 slab(-19,-19,17,5,'#edeae4');slab(20,-46,13,10,'#e8e7e4')
 for(let i=-32;i<33;i+=5)slab(i,-21,.12,20,'#757b82')
 for(let i=0;i<9;i++)slab(-32+i*7,-5,1.4,1.7,'#dedede')
 }
 site.roofStart=faces.length
 return faces.concat(tops)
}
// Facade material in metres, measured down from the top of the portal.
// Drawn once, then projected onto the individual planes of the building.
function sekhametsiGlass(side,night){
 const W=side?50:70
 return ParisArt.texture('sek'+side+night,W*32,480,g=>{
 const rnd=ParisArt.rng(340),grad=(y,h,...colors)=>ParisArt.gradient(g,0,y,0,y+h,...colors)
 g.scale(32,32);g.translate(side?0:35,0)
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const label=(s,x,y,h,w,c)=>{g.font='bold '+h*32+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.save();g.scale(1/32,1/32);g.fillText(s,x*32,y*32,w*32);g.restore()}
 const x0=side?0:-35
 rect(x0,0,W,15,'#131e31')
 rect(x0,1.6,W,7.25,grad(1.6,7.25,...(night?['#142740','#375774','#11233b']:['#1476ae','#40a3d5','#067eb5','#55acd2','#263e55'])))
 for(let i=0;i<165;i++){
 const x=x0+rnd()*W,y=2.1+rnd()*5.7,r=.4+rnd()*2
 const glow=g.createRadialGradient(x,y,0,x,y,r)
 glow.addColorStop(0,night?'#739cc217':'#ebfaff58');glow.addColorStop(1,'#ebfaff00')
 rect(x-r,y-r,r*2,r*2,glow)
 }
 for(let i=0;i<120;i++){
 const x=x0+rnd()*W,h=rnd()*.92
 rect(x,8.84-h,1.3,h,'#13263268')
 }
 for(let i=0;i<40;i++){
 const x=x0+i*W/40
 for(let j=0;j<4;j++)rect(x,1.6+j*1.8,W/40,1.8,night&&rnd()<.12?'#ffe3a87a':rnd()<.5?'#00365923':'#defaff14')
 rect(x,1.6,.045,7.3,'#112e46c9');rect(x+.045,1.6,.025,7.3,'#e7ffff88')
 }
 for(let y of [1.6,3.4,5.2,7.02,8.82])rect(x0,y,W,.045,'#133353')
 rect(x0,5.18,W,.43,grad(5.18,.43,'#768998','#0d2540','#071d37'))
 rect(x0,8.78,W,2.43,grad(8.78,2.43,'#14213e','#252f49','#101628'))
 rect(x0,11.21,W,3.79,grad(11.21,3.79,'#667387','#dadbe0','#a0a7b2'))
 for(let i=x0;i<x0+W;i+=4.1)rect(i,11.21,.028,3.8,'#596071')
 rect(x0,14.41,W,.59,'#172231')
 function windows(l,r){
 rect(l,11.23,r-l,3.6,grad(11.23,3.6,'#0c141b',night?'#d9a463':'#544945','#14212b','#607681'))
 for(let x=l;x<r-.4;x+=.43)rect(x,12.15+rnd(),.4,rnd()*1.3,rnd()<.5?'#1a1d27b0':'#e5b7953b')
 for(let x=l;x<r;x+=1.6)rect(x,11.2,.092,3.65,'#101720')
 rect(l,11.81,r-l,.065,'#1a232d');rect(l,14.46,r-l,.06,'#c8ccd0')
 }
 if(side){
 rect(.2,1.6,13,6.9,'#10243c');rect(.4,1.85,12.6,6.4,'#114785')
 label('Lumelang',6.4,4.2,1.1,10,'#c9e8ff');label('Lehae la liphetoho',6.4,5.4,.79,11,'#bbdafa')
 label('#Changeables',5.1,7.1,.55,8,'#9dbfe4')
 }else{
 windows(-33,10);windows(20,23)
 // Reflected shop windows, skyline and sky in the sloping entrance glass.
 const reflection=(y,h)=>{
 for(let x=-6;x<6;x+=.18){
 const r=.3+.14*Math.sin(x*3)+.24*rnd()+.24*Math.cos(x*1.6)
 rect(x,y+h-h*r,.19,h*r,'#0d1928a3')
 if(rnd()>.6)rect(x,y+h*.8,.14,h*.16,'#baddec77')
 }
 for(let i=0;i<180;i++){
 const x=rnd()*11.9-6
 rect(x,y+rnd()*h,.03+rnd()*.2,.016+rnd()*.05,'#e0f0ff2e')
 }
 }
 rect(-8,.4,16,1.3,grad(.4,1.3,'#d1d1d1','#abaeb9'))
 for(const x of [-7.8,5.6]){
 rect(x,0,2.2,8.9,grad(0,9,'#bfc0cc','#969eb1','#dedde2'))
 rect(x+.06,0,.09,8.9,'#e5efff99')
 }
 rect(-5.6,5,11.2,3.86,grad(5,3.86,'#061b33','#134d71','#5599b3'))
 rect(-6.1,8.5,12.2,2.7,grad(8.5,2.7,'#61abc9','#215072','#132129','#39555b'))
 reflection(8.5,2.7)
 for(let i=-6;i<=6;i+=1.5){
 rect(i,5,.036,6.2,'#172633')
 rect(i+.036,5,.025,6.2,'#b6e9fd77')
 }
 rect(-6,6.78,12,.035,'#112334')
 for(let i=0;i<2;i++){
 g.beginPath();g.moveTo(-5.6+7*i,6.9);g.lineTo(-3.3+7*i,6.9);g.lineTo(-1.2+7*i,8.5);g.lineTo(-3.9+7*i,8.5)
 g.closePath();g.fillStyle='#acdff745';g.fill()
 }
 for(const [s,y,h] of [['SEKHAMETSI PLACE',9.94,.64],['ON KINGSWAY',10.63,.54]]){
 label(s,.04,y+.06,h,9.8,'#051523');label(s,0,y,h,9.8,'#f8dfaf')
 }
 rect(-6,11.2,12,3.8,'#101720')
 rect(-4.8,11.45,9.6,3.27,grad(11.45,3.27,'#1a2631','#71818c','#c4d0c6','#475765'))
 for(let x=-4.8;x<4.8;x+=.3){
 rect(x,11.55,.3,3.18,'rgba(3,19,28,'+(.15+rnd()*.46)+')')
 rect(x,12+rnd(),.3,rnd()*.9,'#15273044')
 }
 for(let x=-4.8;x<=4.81;x+=1.2)rect(x,11.45,.1,3.27,'#0e1621')
 for(let y of [11.95,14.4])rect(-4.8,y,9.6,.09,'#121f28')
 rect(-.42,11.24,.84,3.76,'#131b24')
 for(let x of [-2.25,1.95])rect(x,12.9,.08,.76,'#e9dfc7')
 rect(-6,14.62,12,.38,'#121822')
 rect(-6,14.72,12,.04,'#ffffff70')
 }
 })
}
function sekhametsiView(g,site,M,project,night){
 const P=(x,h,z)=>project(...ParisSites.local(site,x,z,M),h)
 const planes=[]
 // Rooftop sign and the exposed steel frame on the west end.
 for(const x of [-26,13]){
 const pts=[[x,13.2],[x+8,13.2],[x+8,16.9],[x,16.9]].map(([u,h])=>P(u,h,-2))
 if(pts.some(p=>!p)||pts[1][0]<pts[0][0])continue
 g.beginPath();for(const [u,v] of pts)g.lineTo(u,v)
 if(x>0){g.closePath();g.fillStyle=night?'#192940':'#205f91';g.fill()}
 g.strokeStyle='#252f43';g.lineWidth=1.3;g.stroke()
 }
 function plane(x,z,X,Z,u,v,lo,hi,side=false,dz=0){
 const A=P(x,lo,z),B=P(X,lo,Z)
 if(!A&&!B)return
 const steps=A&&B&&Math.abs(A[2]-B[2])<.01&&!dz?1:Math.ceil(Math.hypot(X-x,Z-z)/.28)
 for(let i=0;i<steps;i++){
 const at=(j,h)=>P(x+(X-x)*j/steps,h,z+(Z-z)*j/steps+(h===hi?dz:0))
 const a=at(i,lo),b=at(i+1,lo),c=at(i,hi),d=at(i+1,hi)
 if(!a||!b||!c||!d||b[0]<=a[0]||b[0]<0||a[0]>g.canvas.width)continue
 const left=(side?0:35)+u+(v-u)*i/steps
 planes.push([a[2]+b[2],a,b,c,d,left,(v-u)/steps,lo,hi,side])
 }
 }
 plane(-34.7,0,34.7,0,-34.7,34.7,0,13.4)
 plane(34.7,0,34.33,-49.27,0,49.27,0,13.4,true)
 plane(-34.74,-22.75,-34.7,0,15,38,0,13.4,true)
 for(const x of [-7.8,5.6])plane(x,.35,x+2.2,.35,x,x+2.2,6.1,15)
 plane(-5.6,.26,5.6,.26,-5.6,5.6,13,14.6)
 plane(-6.1,2.5,6.1,2.5,-6.1,6.1,3.8,6.5)
 plane(-6.1,2.5,6.1,2.5,-6.1,6.1,6.5,9.9,false,-2.25)
 for(const [,a,b,c,d,left,width,lo,hi,side] of planes.sort((a,b)=>b[0]-a[0])){
 const w=b[0]-a[0],h=(a[1]+b[1]-c[1]-d[1])*.5
 if(h<=0)continue
 g.save();g.transform(1,(d[1]-c[1])/w,(a[0]-c[0])/h,1,c[0],c[1])
 g.drawImage(sekhametsiGlass(side,night),left*32,(15-hi)*32,width*32,(hi-lo)*32,0,0,Math.max(w,d[0]-c[0])+.65,h+.35)
 g.restore()
 }
}

const ParisSites=(()=>{
 const sites=[
 ...Object.values(GreaterMaseru).map(o=>o.site),
 ['limkokwing',27.4870451,-29.3057025,Math.PI/2,5.45,44,-14.7,'Limkokwing University · Matlama Road'],
 ['limkokwing-mp',27.4863203,-29.3082789,1.02,46,58,13,'Limkokwing University · MP Campus'],
 ['pioneer-mall',27.4781102,-29.3170168,-.7,-108,165,31,'Pioneer Mall'],
 ['maseru-mall',27.4836946,-29.3358976,Math.PI,32,270,1,'Maseru Mall'],
 ['maseru-cathedral',27.494927645,-29.316979415,1.97,60,25,-9,'Our Lady of Victories Cathedral'],
 ['setsoto',27.501338124,-29.311048342,0,0,115,-18,'Setsoto Stadium'],
 ['basotho-hat',27.4784213,-29.3130083,Math.PI,34,14,4,'Basotho Hat'],
 ['arc',2.29503,48.87378,-1.05,92,26,3],
 ['louvre',2.33586,48.861015,1.27,66,26,-10],
 ['notre-dame',2.34993,48.853,1.995,147,73,1],
 ['montmartre',2.34303,48.88649,-.08,98,46,1]
 ].map(([id,lon,lat,a,d,r,offset,maseruName])=>({id,lon,lat,a,d,r,offset,maseruName,c:Math.cos(a),s:Math.sin(a)}))
 function local(site,x,z,M){
 return [site.x+(x*site.c-z*site.s)/M,site.y+(x*site.s+z*site.c)/M]
 }
 function prepare(project,groups,x,y,M,rx,ry){
 groups.sites=[]
 for(const site of sites){
 ;[site.x,site.y]=project(site.lon,site.lat)
 if(Math.abs(x-site.x)>rx+Math.max(150,site.r)/M||Math.abs(y-site.y)>ry+160/M)continue
 const spec=GreaterMaseru[site.id]
 if(spec){
 if(Math.hypot(x-site.x,y-site.y)*M>Math.max(165,site.r+95))continue
 const X=(9442-8295)*4096,Y=(9588-5635)*4096
 groups.b=groups.b.filter(f=>!spec.keys.some(key=>key.every((v,i)=>f.rings[0][i]===v+(i%2?Y:X))))
 site.clearance=spec.clearance
 // Detailed meshes are created on first draw, after visibility checks.
 groups.sites.push(site)
 continue
 }
 if(campuses[site.id]){
 if(Math.hypot(x-site.x,y-site.y)*M>Math.min(220,Math.hypot(rx,ry)*M+70))continue
 const X=(9442-8295)*4096,Y=(9588-5635)*4096
 groups.b=groups.b.filter(f=>!campuses[site.id].keys.some(([u,v])=>f.rings[0][0]===X+u&&f.rings[0][1]===Y+v))
 site.mesh??=university(site)
 groups.sites.push(site)
 continue
 }
 if(site.id==='maseru-cathedral'||site.id==='setsoto'){
 // Replace only the mapped church or the four stand outlines. Match tile bounds in source units.
 const bounds=site.id==='setsoto'?[[2404,960,2656,1040],[2388,1094,2424,1252],[2624,1110,2668,1238],[2411,1299,2654,1384]]:[[1287,2411,1375,2481]]
 const X=(9443-8295)*4096,Y=(9588-5635)*4096
 groups.b=groups.b.filter(f=>!bounds.some(([l,t,r,b])=>f.l===X+l&&f.r===X+r&&f.t===Y+t&&f.b===Y+b))
 groups.sites.push(site)
 continue
 }
 if(site.id.endsWith('-mall')){
 const pioneer=site.id==='pioneer-mall',X=(9442-8295)*4096,Y=((pioneer?9588:9589)-5635)*4096
 const building=groups.b.find(f=>f.l-X===(pioneer?2088:2838)&&f.t-Y===(pioneer?2228:2267)&&f.r-X===(pioneer?2559:3751)&&f.b-Y===(pioneer?2598:2594))
 if(!building)continue
 site.mesh??=mallModel(site,building.rings[0],M)
 groups.sites.push(site);groups.b=groups.b.filter(f=>f!==building)
 continue
 }
 if(site.id==='basotho-hat'){
 const building=groups.b.find(f=>f.l<=site.x&&f.r>=site.x&&f.t<=site.y&&f.b>=site.y&&f.rings[0].length===68)
 if(!building)continue
 site.mesh??=basothoHat(site,building.rings[0],M)
 groups.sites.push(site);groups.b=groups.b.filter(f=>f!==building)
 continue
 }
 groups.sites.push(site)
 groups.b=groups.b.filter(f=>{
 const dx=((f.l+f.r)/2-site.x)*M,dy=((f.t+f.b)/2-site.y)*M
 return Math.abs(dx*site.c+dy*site.s)>(site.id==='notre-dame'?34:site.r)||Math.abs(dy*site.c-dx*site.s)>site.r
 })
 }}
 function build(id){
 const faces=[],stone='#dfceb0',trim='#f8e8cb',shade='#a59580',slate='#526274',glass='#324459'
 function face(col,...points){faces.push([col,points])}
 function box(x,z,y,w,d,h,col=stone){
 const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h
 face(col,[l,y,f],[r,y,f],[r,t,f],[l,t,f])
 face(col,[r,y,b],[l,y,b],[l,t,b],[r,t,b])
 for(const [a,k] of [[l,-1],[r,1]])face(col===stone?shade:col,[a,y,z+k*d/2],[a,y,z-k*d/2],[a,t,z-k*d/2],[a,t,z+k*d/2])
 face(col===stone?trim:col,[l,t,f],[r,t,f],[r,t,b],[l,t,b])
 }
 function front(x,z,y,w,h,col){
 z+=.7;face(col,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z])
 }
 function arch(x,z,y,r,h,col){
 front(x,z,y,2*r,h,col);z+=.7
 for(let i=0;i<16;i++){
 const p=k=>[x+r*Math.cos(k*Math.PI/16),y+h+r*Math.sin(k*Math.PI/16),z]
 face(col,[x,y+h,z],p(i),p(i+1))
 }}
 function lathe(x,z,profile,col,n=20){
 const p=([r,h],i)=>[x+r*Math.sin(i*2*Math.PI/n),h,z+r*Math.cos(i*2*Math.PI/n)]
 for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
 let a=profile[j-1],b=profile[j]
 face(i>n/2&&col===trim?stone:col,p(a,i),p(a,i+1),p(b,i+1),p(b,i))
 }}
 function cross(x,z,y){
 box(x,z,y,.45,.45,4,'#967342');box(x,z,y+2.6,2.5,.48,.39,'#967342')
 }
 if(id==='maseru-cathedral'){
 const sand='#c4a579',dark='#826648',cap='#e2c99e',window='#343338'
 // Nave, transepts, clerestory and pitched roof, facing west-northwest.
 box(0,0,0,16.3,41,10.7,sand)
 box(0,-12.5,0,26,15,11.5,'#b4966e')
 box(0,-20.8,0,10,5,10,sand)
 box(0,0,10.7,10.6,41,4.2,'#d0b286')
 for(const sign of [-1,1]){
 const roof=(x,y,X,Y,z,d,c)=>face(c,[sign*x,y,z],[sign*X,Y,z],[sign*X,Y,z-d],[sign*x,y,z-d])
 roof(0,18,5.8,14.75,21,42,sign===1?'#796e60':'#ad9d85')
 roof(5.3,12.25,8.6,10.65,20.6,41.5,'#93836c')
 for(let z=-17;z<18;z+=4.5){
 box(sign*8.18,z,0,.68,.56,10.85,'#ae8b60')
 box(sign*5.32,z,12.6,.1,1.65,1.78,window)
 if(z>-5)box(sign*8.18,z+2.1,3.1,.1,1.35,5.9,'#51483c')
 }
 }
 face(sand,[-5.3,14.9,20.55],[5.3,14.9,20.55],[0,18,20.55])
 for(let i=0;i<5;i++)box(0,21.2+i*.38,0,6+i*.44,.39,.67-i*.13,i%2?'#b69979':'#c5ab8b')
 for(let i=0;i<26;i++)front(0,19.91,i*.57,10.5,.038,'#a78a66')
 arch(0,20,0,2.05,3.5,dark);arch(0,20.1,0,1.65,3.35,'#53372b')
 front(0,20.2,0,.08,4.9,cap)
 arch(0,20.04,7,1.65,4.5,cap);arch(0,20.15,7.2,1.34,4.27,'#35475b')
 for(let k=-2;k<=2;k++)front(k*.48,20.25,7.25,.105,5.36-k*k*.115,cap)
 for(let k=0;k<5;k++)front(0,20.26,7.8+k*.96,2.6,.095,sand)
 box(0,20.4,17.8,.36,.38,1.85,dark);box(0,20.4,18.85,1.35,.38,.32,dark)
 for(const x of [-6.25,6.25]){
 box(x,18.65,0,4.6,5.1,21.4,sand)
 for(let k=0;k<36;k++)front(x,20.55,k*.59,4.58,.045,'#9f805a')
 for(let side of [-1,1])box(x+side*2,21.23,0,.54,.48,21.6,'#d7b98d')
 for(let j=-1;j<=1;j++){
 const u=x+j*.91
 for(let k=0;k<3;k++)front(u,20.65,3+k*4.5,.39,3.85,window)
 arch(u,20.67,17,.29,2.15,window)
 }
 for(let y of [2.5,16.25,20.4,21.35])box(x,18.65,y,4.95,5.5,.27,cap)
 box(x,18.65,21.55,3.12,3.4,2.75,'#b19772')
 for(let j=-1;j<=1;j++)for(let y of [22,23.1])front(x+j*.87,19.75,y,.6,.75,window)
 box(x,18.65,24.3,3.4,3.7,.28,cap)
 box(x,18.65,24.58,1.28,1.3,2.15,dark)
 box(x,18.65,26.73,1.6,1.65,.2,cap)
 box(x,18.65,26.93,.15,.16,2.05,'#463b32');box(x,18.65,28.2,1.29,.17,.14,'#463b32')
 }
 // Palm silhouettes along the approach, based on the historic exterior photo.
 for(const [x,z,h] of [[-12,27,8.3],[11,28,7.4],[15,22,6.4]]){
 lathe(x,z,[[.4,0],[.27,h-.6],[.52,h]],'#755035',8)
 for(let k=0;k<15;k++){
 const a=k*2.4,r=2.6+k%4*.59
 const leaf=(t,u)=>[x+r*t*Math.cos(a)+u*Math.sin(a),h+(2+k%3)*Math.sin(t*2.65)-t*t*(1+k%4),z+r*t*Math.sin(a)-u*Math.cos(a)]
 for(let j=0;j<4;j++){
 const t=j/4,v=t+.25,w=.42*Math.sin(t*Math.PI),W=.42*Math.sin(v*Math.PI)
 face(['#435321','#626931','#384726','#767838'][k%4],leaf(t,w),leaf(v,W),leaf(v,-W),leaf(t,-w))
 }
 }
 }
 }else if(id==='setsoto'){
 const quad=(x,z,X,Z,h,c)=>face(c,[x,h,z],[X,h,z],[X,h,Z],[x,h,Z])
 // The pitch is divided into strips for near-plane clipping at field level.
 for(let i=-9;i<9;i++){
 const z=i*6.3
 quad(-47,z,47,z+6.3,.04,i%2?'#77954c':'#809d51')
 }
 const white='#f6f2d9'
 for(const side of [-1,1]){
 for(const x of [34,20.16,9.16])quad(side*x-.1,side*(x===34?-52.5:x===20.16?36:47),side*x+.1,side*52.5,.1,white)
 for(const [z,w] of [[52.5,34],[36,20.16],[47,9.16]])quad(-w,z*side-.1,w,z*side+.1,.11,white)
 for(const x of [-3.66,3.66])box(x,side*52.5,0,.16,.16,2.44,white)
 box(0,side*52.5,2.44,7.5,.17,.16,white)
 }
 quad(-34,-.1,34,.1,.12,white)
 function arcBand(radius,width,z,angle,span,col,y,n){
 const p=(i,r)=>[r*Math.sin(angle+span*i/n),y,z+r*Math.cos(angle+span*i/n)]
 for(let i=0;i<n;i++)face(col,p(i,radius),p(i+1,radius),p(i+1,radius+width),p(i,radius+width))
 }
 arcBand(9.1,.18,0,0,Math.PI*2,white,.12,40)
 for(let side of [-1,1]){
 const a=side>0?0:Math.PI
 arcBand(0,38,side*44,a-Math.PI/2,Math.PI,'#79994e',.01,36)
 arcBand(38,10,side*44,a-Math.PI/2,Math.PI,'#a6604e',.08,36)
 quad(side*38,-44,side*48,44,.08,'#a6604e')
 for(let j=0;j<=8;j+=2){
 const r=38+j*1.23
 arcBand(r,.11,side*44,a-Math.PI/2,Math.PI,'#e2cbb8',.1,30)
 quad(side*r,-44,side*(r+.11),44,.1,'#e2cbb8')
 }
 // Stepped seating blocks with concrete aisles and a central concourse.
 for(const end of [false,true]){
 const L=end?12:8
 function p(i,d,y){
 if(end){const t=(i/L-.5)*1.66;return [(88+d)*Math.sin(t),y,side*(3+(88+d)*Math.cos(t))]}
 return [side*((side<0?52.6:51.5)+d),y,(i/L-.5)*(side<0?80:66)]
 }
 for(let i=0;i<L;i++){
 const strip=(d,D,y,Y,c,j=i,k=i+1)=>face(c,p(j,d,y),p(k,d,y),p(k,D,Y),p(j,D,Y))
 strip(0,0,0,1.5,'#988c79')
 strip(19,19,0,12.9,'#887e6d')
 for(let j=0;j<2;j++){
 const d=j*10,h=1.5+j*6
 strip(d,d+9,h,h+5.4,(i+j)%2?'#29456b':'#deba47',i+.04,i+.96)
 strip(d,d+9,h,h+5.4,'#c2bdb0',i,i+.045)
 strip(d,d+9,h,h+5.4,'#bcb6a9',i+.955,i+1)
 strip(d+9,d+10,h+5.4,h+6,'#e5ddca')
 for(let k=1;k<6;k++)strip(d+1.5*k,d+1.5*k+.13,h+.9*k,h+.9*k+.08,'#34343455')
 }
 for(let j of [i,i+1])face('#998f80',p(j,0,0),p(j,19,0),p(j,19,12.9),p(j,0,1.5))
 }
 }
 }
 }else if(id==='louvre'){
 for(let side=0;side<4;side++){
 const node=(i,j)=>{
 const u=17.7*(i-j)/12,v=17.7*(i+j)/12
 return [[u,v],[-v,u],[-u,-v],[v,-u]][side].flatMap((a,k)=>k?[a]:[a,21.6*(1-(i+j)/12)])
 }
 for(let i=0;i<12;i++)for(let j=0;j<12-i;j++){
 let pts=[node(i,j),node(i+1,j)]
 if(i+j<11)pts.push(node(i+1,j+1))
 pts.push(node(i,j+1))
 face(['#548297b8','#a8cdd5be','#6192a5ab','#84a7b9b8'][(i*7+j*3+side)%4],...pts)
 }
 }
 for(let z of [-1])for(let i=-6;i<=6;i++){
 const x=i*7
 box(x,z*86,0,7,12,20)
 for(let h of [7,14,20])box(x,z*86,h,7,13,.5,trim)
 box(x,z*86,20,7,11,4,slate)
 for(let h of [0,8,15])for(let u of [-1.6,1.6])arch(x+u,z*79,h,1.1,3.5,glass)
 }
 for(let x of [-27,27])for(let z of [-18,18])box(x,z,.06,14,17,.22,'#6aa7aa')
 }else if(id==='arc'){
 for(let sign of [-1,1]){
 box(sign*14.75,0,0,15,22,1.4)
 box(sign*14.75,0,1.4,15,22,36)
 for(let z of [-11.2,11.2]){
 front(sign*14.75,z,7,11,18,shade)
 for(let i=-4;i<=4;i++)arch(sign*14.75+i,z*1.08,8,.65,8+4*Math.cos(i),i%2?stone:'#bfac90')
 front(sign*14.75,z,27,12,5,trim)
 for(let i=-5;i<=5;i++)front(sign*14.75+i,z*1.07,28,.55,3,shade)
 }}
 for(let i=0;i<32;i++){
 const p=(k,z)=>[7.25*Math.cos(k*Math.PI/32),22+7.25*Math.sin(k*Math.PI/32),z]
 for(let z of [-11,11])face(i%2?stone:'#d7c2a4',p(i,z),p(i+1,z),[p(i+1,z)[0],37.5,z],[p(i,z)[0],37.5,z])
 face(shade,p(i,-11),p(i,11),p(i+1,11),p(i+1,-11))
 }
 box(0,0,37,45,22,13)
 for(let y of [37,40,42,49])box(0,0,y,46,23,.8,trim)
 for(let i=-21;i<=21;i+=2){front(i,11.1,43,1.5,4,shade);front(i,11.8,43.3,1.2,3.5,stone);front(i,11.15,38,1.2,1.5,'#816f5d')}
 }else if(id==='notre-dame'){
 box(0,-4,0,38,118,27)
 box(0,0,0,49,17,35)
 box(0,0,26,18,111,9)
 for(let sign of [-1,1]){
 face(slate,[0,45,-58],[0,45,56],[sign*11,34,56],[sign*11,34,-58])
 for(let z=-50;z<49;z+=8){
 box(20*sign,z,0,2,2,24);box(20*sign,z,24,1,1,4,trim)
 face(stone,[10*sign,34,z],[21*sign,22,z],[21*sign,19,z],[10*sign,31,z])
 }
 box(sign*13,54,0,14,16,69)
 for(let j of [-3,3]){arch(sign*13+j,62.1,47,2.1,16,glass);front(sign*13+j,62.2,47,.33,18,shade)}
 for(let y of [19,23,39,44,68])box(sign*13,54,y,15,17,1,trim)
 }
 box(0,54,0,13,16,43)
 for(let i=-19;i<20;i+=2){arch(i,62.5,39,.6,3,glass);arch(i,62.5,20,.75,2,shade)}
 for(let x of [-13,0,13])for(let r=5;r>=3;r-=.5)arch(x,63-r*.1,0,r,8,r===3?glass:r%1?shade:stone)
 for(let x of [-19,-7,7,19])box(x,63,0,1.5,2,46,trim)
 for(let i=0;i<24;i++){
 const p=(j,r)=>[r*Math.cos(j*Math.PI/12),31+r*Math.sin(j*Math.PI/12),64.1]
 face(i%2?glass:'#64879b',p(i,0),p(i,5.4),p(i+1,5.4))
 face(trim,p(i,0),p(i,5.4),p(i+.15,5.4))
 }
 lathe(0,0,[[5,43],[4,60],[2,67],[.15,92]],slate,8);cross(0,0,92)
 }else{
 box(0,-4,0,42,60,24,trim);box(0,0,0,69,23,23,trim)
 for(let k=0;k<9;k++)box(0,35-k*.7,k*.28,39,12-k*.85,.3)
 for(let x of [-11,0,11]){
 arch(x,32,2,5,9,shade);arch(x,32.1,2,4,9,glass)
 for(let u of [-4.6,4.6])lathe(x+u,32.5,[[.8,2],[.6,11],[1,12]],trim,8)
 }
 box(0,29,2,34,6,14,trim)
 face(trim,[-18,16,32],[18,16,32],[0,26,32]);cross(0,31,25)
 for(let [x,z,k] of [[-21,15,.56],[21,15,.56],[-20,-14,.5],[20,-14,.5],[0,0,1]]){
 lathe(x,z,[[14,20],[14,23],[12,24],[12,38],[13,39],[12,41],[11,48],[8,55],[4,60],[2,61],[2,65],[0,67]].map(([r,y])=>[r*k,20+(y-20)*k]),trim)
 for(let j=0;j<16;j++){
 let a=j*Math.PI/8
 lathe(x+Math.sin(a)*12*k,z+Math.cos(a)*12*k,[[.75*k,20+5*k],[.65*k,20+19*k]],stone,6)
 }
 cross(x,z,20+47*k)
 }
 lathe(14,-31,[[7,20],[7,63],[8,65],[6,69],[2,78],[0,80]],stone);cross(14,-31,80)
 }
 return faces
 }
 // Cache only visible projected faces for a stationary street camera.
 const projections=new Map(),recentBuildings=new Set()
 function detail(site,spec){
 recentBuildings.delete(site)
 recentBuildings.add(site)
 if(recentBuildings.size>10){
 const oldest=recentBuildings.values().next().value
 recentBuildings.delete(oldest)
 projections.delete(oldest)
 delete oldest.mesh
 delete oldest.labels
 }
 return site.mesh??=maseruLandmark(site,spec)
 }
 function draw(g,site,M,project,scale,depth,night=false,frame=null){
 if(depth&&site.id==='sekhametsi'){
 const a=project(...local(site,-30,0,M),1),b=project(...local(site,30,0,M),1)
 const left=depth(...local(site,-1,0,M)),right=depth(...local(site,1,0,M))
 const front=depth(...local(site,0,1,M))-depth(...local(site,0,0,M))
 if((a&&b&&b[0]>a[0])||((!a||!b)&&(front<0||Math.abs(right-left)>1.5)))return sekhametsiView(g,site,M,project,night)
 }
 const spec=GreaterMaseru[site.id]
 const faces=spec?detail(site,spec):(site.mesh??=build(site.id))
 const cached=frame&&projections.get(site)
 const reuse=cached&&cached.key===frame.key
 const list=reuse?cached.list:[]
 if(!reuse){
 for(let i=0;i<faces.length;i++){
 let [color,points]=faces[i]
 const roof=site.roofStart!==undefined&&i>=site.roofStart
 if(roof&&depth)continue
 const ground=site.id==='setsoto'&&points.every(p=>p[1]<.2)
 if(ground&&depth){
 // Clip field markings and turf at the near plane when walking inside the stadium.
 const clipped=[]
 let a=points.at(-1),d=depth(...local(site,a[0],a[2],M))
 for(const b of points){
 const e=depth(...local(site,b[0],b[2],M))
 if((d>.51)!==(e>.51))clipped.push(a.map((v,i)=>v+(b[i]-v)*(.51-d)/(e-d)))
 if(e>.51)clipped.push(b)
 a=b;d=e
 }
 if(clipped.length<3)continue
 points=clipped
 }
 const verts=points.map(([x,h,z])=>project(...local(site,x,z,M),h))
 if(verts.some(v=>!v))continue
 if(frame&&(verts.every(v=>v[0]<-1)||verts.every(v=>v[0]>frame.w+1)||verts.every(v=>v[1]<-1)||verts.every(v=>v[1]>frame.h+1)))continue
 list.push([roof?-1e9-i:ground?10000-points[0][1]:verts.reduce((s,v)=>s+v[2],0)/verts.length,verts,color])
 }
 list.sort((a,b)=>b[0]-a[0])
 if(frame&&list.length>80){
 projections.set(site,{key:frame.key,list})
 if(projections.size>3)projections.delete(projections.keys().next().value)
 }
 }
 for(let [,pts,color] of list){
 g.beginPath();for(let [u,v] of pts)g.lineTo(u,v)
 g.closePath();g.fillStyle=color;g.fill()
 g.strokeStyle=site.id==='louvre'?'#2e505c':'#64564235';g.lineWidth=scale*(site.id==='louvre'?.72:.48);g.stroke()
 }
 if(depth&&site.labels)for(const [a,b,c,text] of site.labels){
 const [A,B,C]=[a,b,c].map(([x,y,z])=>project(...local(site,x,z,M),y))
 if(!A||!B||!C||B[0]-A[0]<24)continue
 g.save()
 g.transform((B[0]-A[0])/240,(B[1]-A[1])/240,0,(A[1]-C[1])/16,A[0],A[1])
 g.fillStyle=({'standard-bank':'#174588',library:'#61473e','book-centre':'#924534',postbank:'#243e65',nedbank:'#136041'})[site.id]
 g.fillRect(0,-21,240,24)
 g.font='bold 18px sans-serif';g.textAlign='center';g.fillStyle='#fffefa'
 g.fillText(text,120,-2,230);g.restore()
 }
 if(depth&&site.lettering)for(const [l,r,b,t,z,text,color] of site.lettering){
 const A=project(...local(site,l,z,M),b),B=project(...local(site,r,z,M),b),C=project(...local(site,l,z,M),t)
 if(!A||!B||!C||B[0]-A[0]<20)continue
 g.save();g.transform((B[0]-A[0])/220,(B[1]-A[1])/220,0,(A[1]-C[1])/18,A[0],A[1])
 g.font='bold 17px sans-serif';g.textAlign='center';g.fillStyle=color
 g.fillText(text,110,-2,215);g.restore()
 }
 if(depth&&site.signs)for(const sign of site.signs){
 const [a,b,c]=sign.map(([x,y,z])=>project(...local(site,x,z,M),y))
 if(!a||!b||!c||b[0]-a[0]<22)continue
 const w=b[0]-a[0],h=a[1]-c[1]
 if(h<=0)continue
 g.save()
 g.transform(w/160,(b[1]-a[1])/160,0,h/44,a[0],c[1]+h*.23)
 g.fillStyle='#993e32';g.font='bold 24px sans-serif';g.textAlign='center'
 g.fillText('pioneer',62,15,100)
 g.fillStyle='#884535';g.fillRect(113,2,23,16)
 g.fillStyle='#e9c782';g.fillRect(114,11,10,7)
 g.restore()
 }
 }
 return {sites,prepare,draw,local}
})()

// Road centreline segments in OpenFreeMap 14/9443/9588. Offsets and stall
// intervals are illustrative, chosen in the clear space beside each road.
const StreetMarkets=(()=>{
 const stalls=[],places=[],M=.521
 function row(name,id,x,y,X,Y,width,side,distances){
 const length=Math.hypot(X-x,Y-y),a=(X-x)/length,b=(Y-y)/length
 const nx=b*side,ny=-a*side,d=width/2+3.65
 for(const distance of distances){
 const u=9443+(x+(a*distance-nx*d)/M)/4096,v=9588+(y+(b*distance-ny*d)/M)/4096
 const seed=stalls.length
 const stall={x:(u-8295)*4096,y:(v-5635)*4096,a,b,nx,ny,seed,color:['#c05543','#e68861','#ca624c','#417f80','#dd775b','#d9b979','#b4463b'][seed%7]}
 stalls.push(stall)
 if(name&&distance===distances[0])places.push({...stall,name,id,lon:u/16384*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-v/8192)))*180/Math.PI})
 }
 }
 row('Kingsway vendors','kingsway-vendors',467,2114,666,2151,10,1,[12,16,20,24,28,40,44,48,52,76,80])
 row(null,null,467,2114,666,2151,10,-1,[40,44,64,68,72,88])
 row('Market Road vendors','market-road',1417,2090,1715,2020,6,1,[12,16,20,24,40,44,48,52,64,68,72,76,104,108,112,116,120,124,128,136,140])
 row(null,null,1417,2090,1715,2020,6,-1,[20,24,28,32,48,52,56,84,88,92,108,112,128,132,136,140])
 row('Pitso Road vendors','pitso-road',1715,2020,1663,1788,6,1,[16,20,24,32,36,40,76,80,84,88])
 row(null,null,1715,2020,1663,1788,6,-1,[12,16,84,88,92])
 return {places,stalls,near(x,y,rx,ry){
 if(Math.abs(x-stalls[0].x)>rx+1400||Math.abs(y-stalls[0].y)>ry+500)return []
 return stalls.filter(f=>Math.abs(f.x-x)<rx+5&&Math.abs(f.y-y)<ry+5)
 }}
})()

const MaseruTransit=[
 ['maseru-bridge','Maseru Bridge',27.4545202,-29.2979314],
 ['sefika-rank','Sefika Taxi Rank',27.492846,-29.313055],
 ['bus-station','Maseru Bus Station',27.498629,-29.313359],
 ['long-distance','Long Distance Minibus',27.497519,-29.321156],
 ['metretaxi','Metretaxi Taxi Rank',27.484263,-29.335079]
].map(([id,name,lon,lat])=>({id,name,lon,lat}))

const LesothoAreas=[
 ['mokhotlong','Mokhotlong',29.065568,-29.288495],
 ['qachas-nek','Qacha’s Nek',28.683,-30.117],
 ['katse','Katse Dam',28.50631356,-29.33684693],
 ['mohale','Mohale Dam',28.09666514,-29.45780168],
 ['thaba','Thaba Bosiu',27.66752243,-29.347242],
 ['sani','Sani Pass',29.292722,-29.588139],
 ['afriski','Afriski',28.72778893,-28.8226901],
 ['kome','Ha Kome Cave Dwellings',27.86682129,-29.24448726],
 ['thetsane-west','Thetsane West',27.4468625,-29.337843],
 ['matala-circle','Matala Circle',27.5361409,-29.3683875],
 ['fuel-matala','Puma · Ha Matala',27.5377464294,-29.3687634122],
 ['fuel-south','Puma · Maseru',27.4856954813,-29.3323948478],
 ['khubetsoana','Khubetsoana',27.5237292,-29.2829225],
 ['lithabaneng','Lithabaneng',27.5428963,-29.35261],
 ['ha-matala','Ha Matala',27.5363088,-29.3690486],
 ['ha-abia','Ha Abia',27.531395,-29.3787721],
 ['ha-foso','Ha Foso',27.5740421,-29.2695914],
 ['sea-point','Sea Point',27.4940479,-29.3083259],
 ['morija','Morija',27.514261,-29.6250077],
 ['teyateyaneng','Teyateyaneng',27.742753,-29.1519739],
 ['hillsview','Hillsview',27.4777669,-29.3271522],
 ['thetsane','Lower Thetsane',27.4736631,-29.3331758],
 ['maseru-east','Maseru East',27.5075287,-29.3084616],
 ['qoaling','Qoaling',27.5063753,-29.3391524],
 ['rondavels','Morija rondavel',27.490056753,-29.627334584],
 ['pasture','Morija pasture',27.488077283,-29.624881779],
 ["mafeteng", "Mafeteng", 27.23883032798767, -29.82244837051125],
 ["mohales-hoek", "Mohale's Hoek", 27.477010488510132, -30.151630725730808],
 ["maputsoe", "Maputsoe", 27.897956371307373, -28.886870267429817],
 ["hlotse", "Hlotse", 28.043219447135925, -28.870988659769356],
 ["semonkong", "Semonkong", 28.05110514163971, -29.840011067483548],
 ["maletsunyane-falls", "Maletsunyane Falls", 28.04656684398651, -29.876671502552227],
 ["butha-buthe", "Butha-Buthe", 28.250248432159424, -28.76710893123999],
 ['highland-road','Semonkong mountain road',28.07195663,-29.87476438],
 ['stone-house','Semonkong stone rondavel',28.0505231,-29.84622056],
 ['hoohlo','Ha Hoohlo',27.459619,-29.2997559]
].map(([id,name,lon,lat])=>({id,name,lon,lat}))
