// Coordinates are in 4096-unit zoom-14 tiles. One local unit is about 39 cm.
const LivingCity=(()=>{
let M=.393
const T=4096,A=0,cache=new Map(),pending=new Set(),errors=new Map()
let fixedSun=null,scheduled,night=false,rain=false,motion=true,tilt=true,active=false
const project=(lon,lat)=>[((lon+180)/360*16384-8295)*T,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-5635)*T]
function key(i,j){return i>=0&&i<5&&j>=0&&j<3?''+i+j:(i+8295)+'_'+(j+5635)}
async function load(id){
 if(cache.has(id)||pending.has(id)||pending.size>=4||Date.now()-(errors.get(id)||0)<15000)return
 pending.add(id)
 try{
 const [i,j]=id.includes('_')?id.split('_').map((n,k)=>Number(n)-[8295,5635][k]):[+id[0],+id[1]]
 let data
 if(i>=-2&&i<=8&&j>=-2&&j<=4){
 const response=await fetch('atlas/'+id+'.gz')
 if(!response.ok)throw Error(response.status)
 data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
 }else data=await WorldTiles.load(i+8295,j+5635)
 const tile=[]
 for(let [k,v,...rings] of data){
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(let a of rings)for(let q=0;q<a.length;q+=2){let u=a[q]+=i*T,f=a[q+1]+=j*T;l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,f);b=Math.max(b,f)}
 tile.push({k,v,rings,l,r,t,b})}
 if(i>=-2&&i<=8&&j>=-2&&j<=4&&typeof location!=='undefined'&&location.protocol!=='file:'){
 fetch('canopy/'+id+'.json').then(r=>r.json()).then(data=>{
 for(let [a,b,height,circ,pine] of data){
 let l=a+i*T,t=b+j*T
 tile.push({k:'tree',l,r:l,t,b:t,height:Math.min(32,height||8),circ,pine})
 }
 if(active)refresh()
 }).catch(()=>{})
 }
 Eye.indexRoads(tile)
 cache.set(id,tile);errors.delete(id)
 if(cache.size>18)cache.delete(cache.keys().next().value)
 }catch(e){errors.set(id,Date.now())}
 finally{pending.delete(id);if(active)refresh()}
}
function pathLength(a){
 let sum=0
 for(let i=2;i<a.length;i+=2)sum+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1])
 return sum
}
function along(a,d){
 for(let i=2;i<a.length;i+=2){
 let u=a[i]-a[i-2],v=a[i+1]-a[i-1],len=Math.hypot(u,v)
 if(!len)continue
 if(d<=len)return {p:[a[i-2]+u*d/len,a[i-1]+v*d/len],dx:u/len,dz:v/len}
 d-=len
 }
 return false
}
function dot(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
function street(g,life){
 for(const {p,dx,dz,state,r} of life.signals){
 g.save();g.translate(...p);g.rotate(Math.atan2(dz,dx));g.scale(1/M,1/M)
 g.fillStyle='#fffae4'
 for(let u=-r+.28;u<r-.44;u+=.85)g.fillRect(-1.35,u,2.7,.46)
 dot(g,-1.65,r+.45,1.05,'#191f22');dot(g,-1.65,r+.45,.73,state.go?'#55eb79':state.amber?'#efa727':'#ff4339')
 g.restore()
 }
 for(let car of life.cars){
 g.save();g.translate(...car.p);g.rotate(Math.atan2(car.dz,car.dx));g.scale(1/M,1/M)
 if(car.kind==='bus'){
 g.fillStyle='#237b76';g.fillRect(-4.3,-1.2,8.6,2.4)
 g.fillStyle='#eee';g.fillRect(-4,-1,7.2,2);g.fillStyle='#254357';g.fillRect(3.2,-1,.8,2)
 g.restore();continue
 }
 if(car.kind==='bike'||car.kind==='motorcycle'){
 g.fillStyle='#263139';g.fillRect(-.95,-.14,1.9,.28);dot(g,0,0,.39,car.kind==='bike'?'#c25735':'#14212a')
 g.restore();continue
 }
 g.fillStyle=['#dde1df','#344959','#923b32','#b6ac98'][car.id%4];g.fillRect(-2,-.9,4.1,1.8)
 g.fillStyle='#304353';g.fillRect(-1.6,-.73,2.6,1.46);g.fillStyle='#bbc4c6';g.fillRect(-1,-.72,1.35,1.44)
 if(car.kind==='taxi'){g.fillStyle='#36af84';g.fillRect(-.32,-.38,.64,.76)}
 for(let y of [-.8,.45]){g.fillStyle=night?'#ffdf86':'#fff';g.fillRect(1.7,y,.4,.35);g.fillStyle=car.v<.2&&car.kind!=='parked'?'#ff1412':'#721c21';g.fillRect(-2,y,.3,.35)}
 g.restore()
 }
 for(let a of life.people){
 dot(g,...a.p,.58/M,['#af5836','#314759','#dca84e','#254b4a'][a.id%4])
 dot(g,a.p[0]+.28*a.dx,a.p[1]+.28*a.dz,.3/M,'#c89469')
 }
}
const seine=[[2.2821,48.8503],[2.289,48.8563],[2.293,48.8608],[2.3008,48.8635],[2.306,48.8639],[2.3137,48.8638],[2.319,48.863],[2.326,48.8611],[2.333,48.8588]].flatMap(a=>project(...a))
function fleet(time){
 const L=pathLength(seine)
 return Array.from({length:10},(_,i)=>along(seine,(time*10+i*L/10)%L))
}
function boats(g,ships){
 for(const ship of ships){
 g.save();g.translate(...ship.p);g.rotate(Math.atan2(ship.dz,ship.dx))
 g.fillStyle='#ffffff90';g.beginPath();g.moveTo(-20,0);g.lineTo(-65,-16);g.lineTo(-65,16);g.fill()
 g.fillStyle='#f8f5e6';g.fillRect(-24,-6,48,12);g.fillStyle='#2b6177';g.fillRect(-17,-4,32,8)
 g.restore()
 }
}
const [ex,ey]=project(2.2945,48.85826)
function jets(g,time,pitch){
 const jet=(x,z,d,h,i)=>{
 for(let j=0;j<18;j++){
 const t=(time*.53+i*.037+j/18)%1,v=z+d*t
 dot(g,ex+(.68*x+.733*v)/M,ey+(.68*v-.733*x-4*h*t*(1-t)*Math.sqrt(1-pitch*pitch)/pitch)/M,.93,'#e8fdffec')
 }}
 for(let i=0;i<20;i++){
 jet(2+i*.99,-501,38,7.6,i)
 jet(i%2?3:19,-421-8*Math.floor(i/2),1.2,4+i*.25,i)
 }
}
function tower(g,pitch){
 g.save();g.translate(ex,ey);g.scale(1/M,1/M)
 let rise=Math.sqrt(1-pitch*pitch)/pitch
 function line(x,y,X,Y,width=1,col='#735037'){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle=col;g.stroke()
 }
 let levels=[[0,88,14],[57,50,9],[115,24,6],[155,15,5],[210,9,4],[276,6,3],[300,3,1]]
 for(let j=0;j<levels.length-1;j++){
 let [a,r,b]=levels[j],[A,R,B]=levels[j+1]
 for(let k of [-1,0,1,2]){
 let dir=k===2?0:k,dep=k===2?1:k===0?-1:0
 function pt(t,s){return [dir*(r+(R-r)*t)+s*(b+t*(B-b)),dep*(r+(R-r)*t)-(a+t*(A-a))*rise]}
 for(let s of [-1,1]){
 line(...pt(0,s),...pt(1,s),1.65)
 for(let i=0;i<8;i++)line(...pt(i/8,s),...pt((i+1)/8,-s),.7,k===2?'#96633c':'#664633')
 }
 }
 if(j===0||j===1||A===276){
 let v=-A*rise,d=R+B
 g.beginPath();g.moveTo(-d,v);g.lineTo(0,v-d);g.lineTo(d,v);g.lineTo(0,v+d);g.closePath();g.fillStyle='#976945';g.fill()
 for(let k of [-1,1]){line(0,v+d,d*k,v,4,'#593f34');line(0,v+d-2,d*k,v-2,1,'#dda767')}
 }
 }
 line(0,-300*rise,0,-330*rise,1.8);dot(g,0,-330*rise,1.4,night?'#ffd87c':'#463226')
 g.restore()
}
function render(ctx,w,h,mx,my,level){
 active=true
 M=.597164/Math.cosh(Math.PI*(1-2*my))
 const x=(mx*16384-8295)*T,y=(my*16384-5635)*T,z=2**(level-18),pitch=tilt?Math.max(.62,1-(level-15)*.12):1
 const rx=eyeMode?Math.min(1400,310/M):w/2/z+15,ry=eyeMode?rx:h/2/z/pitch+290,tiles=[],missing=[]
 if(level<15||(typeof autoFlight!=='undefined'&&autoFlight===flight&&level<17))return false
 for(let i=Math.floor((x-rx)/T);i<=Math.floor((x+rx)/T);i++)
 for(let j=Math.floor((y-ry)/T);j<=Math.floor((y+ry)/T);j++){
 if(j+5635<0||j+5635>=16384)return false
 let id=key(i,j),tile=cache.get(id)
 if(tile){tiles.push(tile);cache.delete(id);cache.set(id,tile)}
 else missing.push(id)
 }
 if(missing.length+tiles.length>18)return false
 if(missing.length){
 if(level<16&&missing.length>6)return false
 missing.forEach(load);return false
 }
 if(!tiles.some(t=>t.length))return false
 const time=motion?performance.now()/1000-paused:stopped
 if(motion&&level>=16&&!document.hidden){clearTimeout(scheduled);scheduled=setTimeout(refresh,75)}
 const c=1,s=0
 const groups={tree:[],l:[],w:[],s:[],r:[],j:[],b:[],n:[]}
 const angle=(fixedSun??(.15+time/480))*2*Math.PI
 const altitude=Math.sin(angle),sx=-Math.cos(angle),sy=.35+.4*altitude
 const dark=Math.min(1,Math.max(0,(.13-altitude)*2.7))
 const warm=Math.max(0,1-Math.abs(altitude-.09)*3.2)
 night=dark>.52
 groups.sun={angle,dark,warm,sx,sy,altitude}
 for(let tile of tiles)for(let f of tile)if(f.l<=x+rx&&f.r>=x-rx&&f.t<=y+ry&&f.b>=y-ry)groups[f.k].push(f)
 groups.ships=groups.w.length?fleet(time):[]
 ParisSites.prepare(project,groups,x,y,M,rx,ry)
 if(!eyeMode&&z>=.25)groups.life=Eye.flow(groups,M,time)
 if(eyeMode){Eye.render(ctx,w,h,x,y,M,groups,time,night,rain,ex,ey);return true}
 let g=ctx
 g.fillStyle='#ded9c9';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.scale(z,z*pitch);g.rotate(A);g.translate(-x,-y)
 function path(f,u=0,v=0){g.beginPath();for(let a of f.rings){g.moveTo(a[0]+u,a[1]+v);for(let q=2;q<a.length;q+=2)g.lineTo(a[q]+u,a[q+1]+v)}}
 function fill(col){g.fillStyle=col;g.fill('evenodd')}
 for(let f of groups.l){
 path(f);fill('#98b582')
 if(z>.43&&f.r-f.l>16&&f.b-f.t>16){
 const grove=new Path2D()
 for(let a of f.rings){grove.moveTo(a[0],a[1]);for(let q=2;q<a.length;q+=2)grove.lineTo(a[q],a[q+1])}
 g.save();g.clip(grove,'evenodd')
 for(let i=Math.ceil(Math.max(f.l,x-rx)/23);i*23<Math.min(f.r,x+rx);i++)
 for(let j=Math.ceil(Math.max(f.t,y-ry)/21);j*21<Math.min(f.b,y+ry);j++){
 let X=i*23+7*Math.sin(j*55+i),Y=j*21+6*Math.cos(i*7+j)
 if(Math.sin(i*44+j*32)>.25)continue
 dot(g,X+4,Y+4,9,'#21392255');dot(g,X,Y,8,'#3a673b');dot(g,X-3,Y-2,6,'#629044');dot(g,X-4,Y-4,3,'#87a954')
 }g.restore()
 }
}
 for(let f of groups.w){path(f);fill('#63a4ad')}
 if(level>=16&&groups.w.length){g.save();g.beginPath();for(let f of groups.w)for(let a of f.rings){g.moveTo(a[0],a[1]);for(let q=2;q<a.length;q+=2)g.lineTo(a[q],a[q+1])}g.clip('evenodd')
 for(let f of groups.b)if(f.v>8){path(f,2*Math.sin(time+f.t),f.v*.6/M);fill('#263f5324')}
 g.fillStyle=warm>.4?'#ffe0a76b':'#e6fbff59'
 for(let i=0;i<650;i++){
 const u=x-rx+(i*193.7+time*3)%(2*rx),v=y-ry+(i*47.1)%(2*ry)
 g.fillRect(u,v,4+3*Math.sin(i+time*2),.65)
 }
 boats(g,groups.ships);g.restore()}
 g.lineJoin='round';g.lineCap='round'
 for(let k of ['s','r','j'])for(let edge of [true,false])for(let f of groups[k]){
 if(f.v===2&&z<.24)continue
 path(f);g.lineWidth=(f.v+(edge?1.6:0))/M;g.strokeStyle=edge?'#c2baaa':k==='r'?'#908c82':f.v<4?'#f9efd6':rain?'#707f88':f.v>8?'#a59f94':'#bdb8ad';g.stroke()
 }
 if(z>=.25&&Math.abs(ex-850-x)<rx+200&&Math.abs(ey-820-y)<ry+200)jets(g,time,pitch)
 if(z>=.25)street(g,groups.life)
 if(z>.38)for(let f of groups.tree){
 const radius=Math.min(14,f.height*.62)
 dot(g,f.l+radius*sx,f.t+radius*sy,radius,'#172e2560')
 const sway=.026*radius*Math.sin(time*1.6+f.l*.14)
 dot(g,f.l+sway,f.t,radius,'#365138');dot(g,f.l+sway-radius*.22,f.t-radius*.28,radius*.8,'#71904a')
 }
 let buildings=groups.b.filter(f=>!(f.v>=58&&f.l>ex-215&&f.r<ex+215&&f.t>ey-215&&f.b<ey+215)&&(f.r-f.l+f.b-f.t)*z>3)
 for(let f of buildings){f.depth=(f.l+f.r)*s+(f.t+f.b)*c;f.height=Math.min(f.v,220)/M*Math.sqrt(1-pitch*pitch)/pitch}
 if(pitch<1){
 buildings.sort((a,b)=>a.depth-b.depth)
 for(let f of buildings){path(f,sx*f.height,sy*f.height);fill('#43362933')}
 }
 for(let f of buildings){
 let u=-s*f.height,v=-c*f.height
 if(pitch<1)for(let a of f.rings)for(let i=2;i<a.length;i+=2){
 let X=a[i-2],Y=a[i-1],U=a[i],V=a[i+1]
 if((U-X)*c-(V-Y)*s>=0)continue
 g.beginPath();g.moveTo(X,Y);g.lineTo(U,V);g.lineTo(U+u,V+v);g.lineTo(X+u,Y+v);g.closePath();fill((V-Y)*c+(U-X)*s>0?'#b59f84':'#eedabc')
 if(z>.65){
 const cols=Math.floor(Math.hypot(U-X,V-Y)/8),rows=Math.min(24,Math.floor(f.v/3))
 for(let j=1;j<=cols;j++)for(let k=1;k<=rows;k++){
 const a=j/(cols+1),b=k/(rows+1)
 g.fillStyle=night&&(j+k+i)%3?'#ffda82':'#485966'
 g.fillRect(X+(U-X)*a+u*b-1.4,Y+(V-Y)*a+v*b-1.7,2.8,3.4)
 }
 }
 }
 path(f,u,v);fill(f.v<8?'#c4bbaa':f.v>35?'#71818b':'#a5adb0')
 if(z>.27){g.strokeStyle='#646c7080';g.lineWidth=.65/z;g.stroke()}
 }
 for(let site of groups.sites)ParisSites.draw(g,site,M,(u,v,h)=>[u,v-h/M*Math.sqrt(1-pitch*pitch)/pitch,-v-h/M],1/z)
 if(Math.abs(ex-x)<rx+240&&Math.abs(ey-y)<ry+1100)tower(g,pitch)
 g.restore()
 g.fillStyle='rgba(246,125,41,'+warm*.19+')';g.fillRect(0,0,w,h)
 g.fillStyle='rgba(7,18,66,'+dark*.58+')';g.fillRect(0,0,w,h)
 let occupied=[]
 g.font='bold 12px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#fffdf6';g.fillStyle='#203a3b'
 for(let f of groups.n){
 let a=f.rings[0],q=2*Math.floor(a.length/4),X=a[q]-x,Y=a[q+1]-y,U=(X*c-Y*s)*z+w/2,V=(X*s+Y*c)*z*pitch+h/2
 if(U<35||V<35||U>w-35||V>h-35||occupied.some(([p,r])=>Math.abs(U-p)<166&&Math.abs(V-r)<73))continue
 if(Math.hypot(f.r-f.l,f.b-f.t)*z<110)continue
 let du=a[q]-a[q-2],dv=a[q+1]-a[q-1],angle=Math.atan2((du*s+dv*c)*pitch,du*c-dv*s)
 occupied.push([U,V]);g.save();g.translate(U,V);g.rotate(Math.abs(angle)>Math.PI/2?angle+Math.PI:angle);g.strokeText(f.v,0,0,155);g.fillText(f.v,0,0,155);g.restore()
 }
 if(level>=16){
 for(let i=0;i<6;i++){
 let X=((time*31+i*113)%(w+60))-30,Y=h*.27+Math.sin(i*38+time*.37)*h*.14
 g.strokeStyle=night?'#eee':'#203342';g.lineWidth=1.3;g.beginPath();g.moveTo(X-5,Y+3*Math.cos(time*6+i));g.lineTo(X,Y+2);g.lineTo(X+5,Y+3*Math.cos(time*6+i));g.stroke()
 }
 if(rain){
 g.fillStyle='#24385444';g.fillRect(0,0,w,h);g.strokeStyle='#d6e6f6aa';g.beginPath()
 for(let i=0;i<260;i++){let X=(i*143.7+time*80)%w,Y=(i*333.3+time*490)%h;g.moveTo(X,Y);g.lineTo(X+2,Y+11)}
 g.stroke()
 }
 }
 return true
}
let paused=0,stopped=0
return {render,prepare(lon,lat){const [x,y]=project(lon,lat);load(key(Math.floor(x/T),Math.floor(y/T)))},stop(){active=false;clearTimeout(scheduled)},settings(mode){
 if(['day','night','sunset','auto'].includes(mode))fixedSun=({day:.23,night:.75,sunset:.485})[mode]??null
 if(mode==='rain'||mode==='clear')rain=mode==='rain'
 if(mode==='pause'&&motion){stopped=performance.now()/1000-paused;motion=false}
 if(mode==='play'&&!motion){paused=performance.now()/1000-stopped;motion=true}
 refresh()
}}
})()
