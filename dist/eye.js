// A horizontal perspective camera. Local distances are metres, headings run
// clockwise from north. Street placement uses the same lines as the overhead view.
const Eye=(()=>{
// Build a continuous offset path before sampling distance. Offsetting each
// straight segment independently would teleport the actor at each corner.
const lanes=new WeakMap()
function laneFor(a,offset,M){
 let entries=lanes.get(a)
 if(!entries){entries=new Map();lanes.set(a,entries)}
 if(entries.has(offset))return entries.get(offset)
 const points=[],segments=[]
 for(let i=0;i<a.length;i+=2){
 const prev=points.at(-1),x=a[i],y=a[i+1]
 if(prev){
 const u=x-prev.x,v=y-prev.y,len=Math.hypot(u,v)
 if(len<.01)continue
 segments.push([u/len,v/len])
 }
 points.push({x,y})
 }
 if(!segments.length)return null
 const path=points.map(({x,y},i)=>{
 const [u,v]=segments[i-1]||segments[0],[U,V]=segments[i]||segments.at(-1)
 const scale=offset/M/Math.max(.8,1+u*U+v*V)
 return [x-(v+V)*scale,y+(u+U)*scale]
 })
 const samples=[]
 let length=0
 function push([x,y]){
 const p=samples.at(-1)
 if(p){
 const d=Math.hypot(x-p.x,y-p.y)
 if(d<.001)return
 length+=d
 }
 samples.push({x,y,d:length})
 }
 function toward(a,b){
 const t=Math.min(.42,(offset===1.6?4:1)/M/Math.hypot(a[0]-b[0],a[1]-b[1]))
 return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
 }
 push(path[0])
 for(let i=1;i<path.length-1;i++){
 const P=path[i],A=toward(P,path[i-1]),B=toward(P,path[i+1])
 for(let j=0;j<=6;j++){
 const t=j/6,s=1-t
 push([s*s*A[0]+2*s*t*P[0]+t*t*B[0],s*s*A[1]+2*s*t*P[1]+t*t*B[1]])
 }
 }
 push(path.at(-1))
 if(!length)return null
 const lane={samples,length,M};entries.set(offset,lane);return lane
}
function pose(lane,d,view){
 const {samples,length,M}=lane
 function at(u){
 u=Math.max(0,Math.min(length,u))
 let lo=0,hi=samples.length-1
 while(hi-lo>1){const mid=(lo+hi)>>1;if(samples[mid].d<u)lo=mid;else hi=mid}
 const a=samples[lo],b=samples[hi],t=(u-a.d)/(b.d-a.d)
 return view(a.x+t*(b.x-a.x),a.y+t*(b.y-a.y))
 }
 const A=at(d-.25/M),B=at(d+.25/M),dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz)||1
 return {p:at(d),dx:dx/len,dz:dz/len}
}
// Vehicle coordinates are right, height, forward. Project every corner
// using the road tangent and the position of the camera.
function vehicle(g,pt,poly,p,dx,dz,seed,travel,night,braking=false){
 const body=['#e3e6e8','#45647b','#af4537','#b7b2aa','#394049'][seed%5]
 const glass='#263d4b',dark='#1d242b'
 const right=p[0]*dz-p[1]*dx,forward=p[0]*dx+p[1]*dz
 const P=(x,y,z)=>pt([p[0]+x*dz+z*dx,p[1]-x*dx+z*dz],y)
 function face(col,...points){poly(points.map(a=>P(...a)),col)}
 face('#16172055',[-1,0,-2.1],[1,0,-2.1],[1.25,0,2.24],[-.9,0,2.24])
 if(Math.abs(right)>.9){
 const s=right<0?1:-1,X=s*.9
 function side(col,...points){face(col,...points.map(([z,y])=>[X,y,z]))}
 side(body,[-2,.22],[2.14,.22],[2.14,.72],[1.75,.87],[1.06,.93],[.31,1.41],[-.99,1.41],[-1.68,.96],[-2,.9])
 side('#0002',[-2,.23],[2.14,.23],[2.14,.38],[-2,.38])
 side(glass,[-1.52,.94],[-.94,1.34],[-.47,1.34],[-.47,.94])
 side(glass,[-.38,.94],[-.38,1.34],[.25,1.34],[.89,.94])
 side('#fff5',[-1.65,.89],[1.05,.89],[1.05,.925],[-1.65,.925])
 for(let z of [-1.25,-.27])side(dark,[z,.76],[z+.17,.76],[z+.17,.79],[z,.79])
 for(let z of [-1.29,1.33]){
 function wheel(radius,col){
 const pts=[]
 for(let i=0;i<16;i++){
 const a=i*Math.PI/8
 pts.push([z+radius*Math.cos(a),.327+radius*Math.sin(a)])
 }
 side(col,...pts)
 }
 wheel(.33,'#15171b');wheel(.208,'#9aa2a6')
 for(let k=0;k<5;k++){
 let a=k*Math.PI*.4-travel/.327
 side('#42494e',[z,.327],[z+.18*Math.cos(a),.327+.18*Math.sin(a)],[z+.18*Math.cos(a+.68),.327+.18*Math.sin(a+.68)])
 }
 }
 }
 const front=forward<0,z=front?2.14:-2,base=front?1.06:-1.68,top=front?.31:-.99
 face(body,[-.9,.85,base],[.9,.85,base],[.9,1.41,top],[-.9,1.41,top])
 face(glass,[-.83,.96,base],[.83,.96,base],[.78,1.35,top],[-.78,1.35,top])
 face(body,[-.9,.89,z],[.9,.89,z],[.9,.94,base],[-.9,.94,base])
 face('#ffffff40',[-.9,1.41,-.99],[.9,1.41,-.99],[.9,1.41,.31],[-.9,1.41,.31])
 face(body,[-.9,1.413,-.99],[.9,1.413,-.99],[.9,1.413,.31],[-.9,1.413,.31])
 if(Math.abs(forward)<2.14)return
 function panel(l,r,b,t,col){face(col,[l,b,z],[r,b,z],[r,t,z],[l,t,z])}
 panel(-.89,.89,.23,.89,body)
 panel(-.85,.85,.24,.34,dark)
 if(front)panel(-.49,.49,.42,.76,dark)
 for(let s of [-1,1]){
 panel(s*.51,s*.85,.62,.79,front?(night?'#ffffa6':'#f6ffff'):braking?'#ff3025':'#bf171b')
 panel(s*.56,s*.84,.65,.69,front?'#e4e6e9':'#ff5942')
 panel(s*.59,s*.86,.02,.23,'#12151a')
 }
 panel(-.25,.25,.39,.52,'#f5f1de')
}

let camera=null,aim=0
// Identify junctions from shared surface-road vertices, excluding bridges.
// A crossing is set back from the junction so a stopped vehicle clears the stripes.
function indexRoads(tile){
 const joints=new Map()
 for(const f of tile){
 if(f.k!=='s'||f.v<6||f.rings.length!==1)continue
 const a=f.rings[0]
 for(let i=0;i<a.length;i+=2){
 const id=a[i]+','+a[i+1]
 if(!joints.has(id))joints.set(id,[])
 joints.get(id).push({f,i})
 }
 }
 for(const list of joints.values()){
 if(list.length<2)continue
 let ways=0
 for(let {f,i} of list)ways+=i&&i<f.rings[0].length-2?2:1
 if(ways<3)continue
 const width=Math.max(...list.map(o=>o.f.v))
 for(let {f,i} of list)if(i)(f.junctions??=[]).push([i,width])
 }
}
const identity=(x,y)=>[x,y]
function phase(t,axis){
 const clock=t%44
 const u=clock-axis*15
 return {go:u>=0&&u<10,amber:u>=10&&u<12,walk:clock>=30&&clock<42,progress:Math.max(0,Math.min(1,(clock-30)/12))}
}
function plan(f,M){
 const a=f.rings[0],seed=Math.abs(Math.round(f.l*7+f.t*13)),lane=laneFor(a,1.6,M)
 if(!lane||lane.length*M<18)return null
 const length=lane.length*M,stops=[]
 let cumulative=0,prev=0
 for(let [i,width] of (f.junctions||[]).slice().sort((a,b)=>a[0]-b[0])){
 for(let j=prev+2;j<=i;j+=2)cumulative+=Math.hypot(a[j]-a[j-2],a[j+1]-a[j-1])*M
 prev=i
 const d=Math.min(cumulative,length)-width/2-2
 if(d<7||d-(stops.at(-1)?.d??-100)<20)continue
 const axis=+(Math.abs(a[i]-a[i-2])<Math.abs(a[i+1]-a[i-1]))
 stops.push({d,axis,stamp:Math.abs(Math.round(a[i]*5+a[i+1]*11))%44})
 }
 const n=Math.min(7,Math.ceil(length/65))
 const cars=Array.from({length:n},(_,i)=>({d:((seed%31)/31+i)*length/n,v:0,id:seed+i}))
 return {cars,stops,lane,length,seed,last:null}
}
function advance(route,time,obstacles){
 const {cars,stops,lane,length}=route
 const dt=route.last===null?0:Math.max(0,Math.min(.3,time-route.last))
 route.last=time
 cars.sort((a,b)=>b.d-a.d)
 for(let i=0;i<cars.length;i++){
 const car=cars[i]
 let room=cars.length===1?Infinity:(i?cars[i-1].d:cars.at(-1).d+length)-car.d-6
 for(const stop of stops){
 const gap=stop.d-4-car.d
 const light=phase(time+stop.stamp,stop.axis)
 if(gap>=-.001&&!light.go)room=Math.min(room,Math.max(0,gap))
 }
 const {p,dx,dz}=pose(lane,car.d/lane.M,identity)
 const bx=Math.floor(p[0]*lane.M/12),by=Math.floor(p[1]*lane.M/12)
 for(let b=bx-1;b<=bx+1;b++)for(let c=by-1;c<=by+1;c++){
 const others=obstacles.get(b+','+c)
 if(!others)continue
 for(let other of others){
 if(other.car===car)continue
 const u=(other.p[0]-p[0])*lane.M,v=(other.p[1]-p[1])*lane.M
 const ahead=u*dx+v*dz,side=Math.abs(u*dz-v*dx)
 if(ahead>0&&ahead<12&&side<(other.car?1.95:1.25))room=Math.min(room,ahead-(other.car?5.5:3.6))
 }}
 const speed=Math.min(6.5+car.id%3,Math.sqrt(6*Math.max(0,room)))
 car.v=Math.min(speed,car.v+2.3*dt)
 car.d+=Math.min(Math.max(room,0),car.v*dt)
 }
 for(let car of cars)car.d%=length
}
function flow(groups,M,time){
 const result={cars:[],people:[],signals:[],furniture:[]},cells=new Map(),routes=[]
 function register(person){
 const key=Math.floor(person.p[0]*M/12)+','+Math.floor(person.p[1]*M/12)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(person)
 }
 function person(p,dx,dz,id,speed,action='walk'){
 const actor={p,dx,dz,id,speed,action}
 result.people.push(actor);register(actor)
 }
 for(let f of [...groups.s,...groups.j]){
 if(f.rings.length!==1||f.v>10&&f.k!=='j')continue
 const a=f.rings[0],seed=Math.abs(Math.round(f.l+f.t)),r=f.v/2
 const mid=laneFor(a,0,M)
 if(!mid||mid.length*M<4)continue
 const L=mid.length*M
 if(f.v>=6){
 if(!('plan' in f))f.plan=plan(f,M)
 const route=f.plan
 if(route){
 routes.push(route)
 for(let car of route.cars)register({car,p:pose(route.lane,car.d/route.lane.M,identity).p})
 for(let stop of route.stops){
 const {p,dx,dz}=pose(mid,stop.d/mid.M,identity),state=phase(time+stop.stamp,stop.axis)
 result.signals.push({p,dx,dz,r,state})
 for(let j=0;j<2;j++){
 let dir=(j?1:-1)*(Math.floor((time+stop.stamp)/44)%2?-1:1),progress=state.progress
 let u=(progress*2-1)*(r+.7)*dir
 let pos=[p[0]-(dz*u+dx*j*.9)/M,p[1]+(dx*u-dz*j*.9)/M]
 person(pos,-dz*dir,dx*dir,seed+j,state.walk?(r+.7)/6:0,state.walk?'walk':'idle')
 }
 }
 }}
 const n=Math.min(20,Math.max(1,Math.floor(L/14)))
 for(let j=0;j<n;j++){
 const id=seed+j,dir=j%2?-1:1,offset=f.v<4?.36*dir:dir*(r+.8)
 const lane=laneFor(a,offset,M)
 if(!lane)continue
 const speed=id%9===0?2.35:1.03+(seed%5)*.11
 const d=(time*speed/lane.M+seed+j*lane.length/n)%lane.length
 const {p,dx,dz}=pose(lane,dir>0?d:lane.length-d,identity)
 person(p,dx*dir,dz*dir,id,speed,id%9===0?'run':id%7===0?'call':'walk')
 }
 if(f.v>=6&&L>38&&f.k==='s'){
 for(let d=16;d<L-10;d+=48){
 if(f.plan?.stops.some(o=>Math.abs(o.d-d)<10))continue
 const lane=laneFor(a,r+1.18,M)
 if(!lane)continue
 const {p,dx,dz}=pose(lane,d/L*lane.length,identity)
 const id=seed+Math.floor(d/48),cafe=id%3===0
 result.furniture.push({p,dx,dz,cafe})
 const shift=t=>[p[0]+t*dx/M,p[1]+t*dz/M]
 if(cafe){
 person(shift(-.85),dx,dz,id,0,'sit')
 person(shift(.85),-dx,-dz,id+1,0,'sit')
 }else{
 person(p,dz,-dx,id,0,'sit')
 person(shift(1.75),dz,-dx,id+1,0,'photo')
 }
 }
 }
 }
 for(let route of routes){
 advance(route,time,cells)
 for(let car of route.cars)result.cars.push({...pose(route.lane,car.d/route.lane.M,identity),...car})
 }
 return result
}

function start(){camera=null;aim=0}
function drag(dx,dy){
 if(!camera)return
 camera.a-=dx*.005
 aim=Math.max(-.38,Math.min(.38,aim+dy*.002))
}
function move(meters){
 if(!camera)return
 camera.x+=Math.sin(camera.a)*meters/camera.M
 camera.y-=Math.cos(camera.a)*meters/camera.M
 return [camera.x,camera.y]
}
function render(g,w,h,x,y,M,groups,time,night,rain,ex,ey){
 const paris=x>=-8192&&x<36864&&y>=-8192&&y<20480
 const roads=groups.s.concat(groups.j)
 if(!camera){
 let best=Infinity
 const walls=[]
 for(let f of groups.b){
 if(f.l>x+140/M||f.r<x-140/M||f.t>y+140/M||f.b<y-140/M)continue
 for(let a of f.rings)for(let i=2;i<a.length;i+=2)walls.push([a[i-2],a[i-1],a[i]-a[i-2],a[i+1]-a[i-1]])
 }
 function range(X,Y,u,v){
 let far=65
 for(const [a,b,du,dv] of walls){
 let det=u*dv-v*du
 if(Math.abs(det)<.000001)continue
 let q=((a-X)*v-(b-Y)*u)/det
 if(q<0||q>1)continue
 let r=M*((a-X)*dv-(b-Y)*du)/det
 if(r>=0&&r<far)far=r
 }
 return far
 }
 camera={x,y,a:0,M}
 for(const road of roads){
 if(road.rings.length>1)continue
 const p=road.rings[0]
 for(let i=2;i<p.length;i+=2){
 let u=p[i-2],v=p[i-1],dx=p[i]-u,dy=p[i+1]-v,L=Math.hypot(dx,dy)
 if(L*M<2)continue
 let t=Math.max(.04,Math.min(.96,((x-u)*dx+(y-v)*dy)/(L*L)))
 let X=u+dx*t,Y=v+dy*t,d=Math.hypot(x-X,y-Y)*M+(road.v<6?16:0)+Math.max(0,13-L*M)
 if(d>=best||d>160)continue
 for(let sign of [1,-1]){
 let clear=range(X,Y,sign*dx/L,sign*dy/L)
 let score=d+Math.max(0,55-clear)*1.25+(clear<12?90:0)
 if(score<best){best=score;camera={x:X,y:Y,a:Math.atan2(dx*sign,-dy*sign),M}}
 }
 }}
 if(Math.hypot(x-ex,y-ey)*M<70){
 camera={x:ex+154/M,y:ey+143/M,a:-.822,M};aim=.32
 }
 }
 const s=Math.sin(camera.a),c=Math.cos(camera.a),F=Math.min(w*.86,h*.72),H=h*(.54+aim),eye=1.68
 const view=(u,v)=>{u=(u-camera.x)*M;v=(v-camera.y)*M;return [u*c+v*s,u*s-v*c]}
 function pt(p,z=0){return [w*.5+F*p[0]/p[1],H+F*(eye-z)/p[1]]}
 function poly(points,color){
 g.beginPath();for(let [u,v] of points)g.lineTo(u,v);g.closePath();g.fillStyle=color;g.fill()
 }
 function line(a,b,col,width){
 g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
 }
 function disc(u,v,r,col){g.fillStyle=col;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill()}
 const {dark,warm,sx,sy,altitude,angle}=groups.sun
 const tone=(day,dusk,n)=>'rgb('+day.map((v,i)=>Math.round((v+(dusk[i]-v)*warm)*(1-dark)+n[i]*dark)).join(',')+')'
 const sky=g.createLinearGradient(0,0,0,H)
 sky.addColorStop(0,tone([97,152,198],[104,106,162],[12,22,43]));sky.addColorStop(1,tone([255,239,211],[255,159,85],[64,81,106]))
 g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle=night?'#26323b':'#c8bfac';g.fillRect(0,H,w,h-H)
 if(!night){
 const bearing=angle+Math.PI*.5-camera.a
 if(Math.cos(bearing)>.22&&altitude>0){
 const u=w/2+F*Math.tan(bearing),v=H-F*altitude/Math.cos(bearing)
 const glow=g.createRadialGradient(u,v,2,u,v,F*.48)
 glow.addColorStop(0,'#fff9c8ef');glow.addColorStop(1,'#ffc07100')
 g.fillStyle=glow;g.fillRect(0,0,w,H);disc(u,v,8,'#fffcd7')
 }
 const clouds=ParisArt.texture('sky',1200,380,(cg)=>{
 const rand=ParisArt.rng(936)
 for(let i=0;i<23;i++){
 const X=130+rand()*940,Y=rand()*300+45
 for(let j=0;j<55;j++){
 const u=X+(rand()-.5)*180,v=Y+(rand()-.5)*26,r=rand()*27+9
 const halo=cg.createRadialGradient(u,v,0,u,v,r)
 halo.addColorStop(0,'#fffef82b');halo.addColorStop(1,'#fffef800')
 cg.fillStyle=halo;cg.fillRect(u-r,v-r,r*2,r*2)
 }
 }
 })
 const ww=H*3.15,shift=((-camera.a*F+time*.55)%ww+ww)%ww
 g.globalAlpha=(1-warm*.55)*(1-dark)
 for(let a=shift-ww;a<w;a+=ww)g.drawImage(clouds,a,0,ww,H)
 g.globalAlpha=1
 }
 if(paris)for(let f of groups.b){
 const p=view((f.l+f.r)/2,(f.t+f.b)/2)
 if(p[1]<260||p[1]>460||f.v>56)continue
 const [u,v]=pt(p,Math.min(55,f.v)),width=Math.max(2,Math.min(35,(f.r-f.l)*M*F/p[1]))
 g.fillStyle=night?'#222c3a':p[1]>340?'#bdb7ac':'#aaa79f'
 g.fillRect(u-width/2,v,width,H-v+2)
 g.fillStyle=night?'#151e30':'#94979a'
 g.fillRect(u-width/2,v,width,2)
 }
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 function clip(list){
 let a=list.at(-1),out=[]
 for(let b of list){
 if((a[1]>.4)!==(b[1]>.4))out.push(mix(a,b,(.4-a[1])/(b[1]-a[1])))
 if(b[1]>.4)out.push(b)
 a=b
 }
 return out
 }
 for(let k of ['l','w'])for(let f of groups[k]){
 let a=f.rings[0],ring=[]
 for(let i=0;i<a.length;i+=2)ring.push(view(a[i],a[i+1]))
 const water=clip(ring).map(p=>pt(p))
 if(water.length<3)continue
 poly(water,k==='l'?'#819752':ParisArt.gradient(g,0,H,0,h,night?'#445267':warm>.5?'#d9906b':'#86b3c3','#305b67','#173d48'))
 if(k==='w'){
 g.save();g.clip()
 for(let i=0;i<240;i++){
 const v=(i*47.7)%(h-H),u=(i*71.9+time*(3+v*.04))%(w+35)-35
 g.fillStyle=i%3?'#f7f7db45':'#162c454d'
 g.fillRect(u,H+v,3+(1+Math.sin(time*2+i))*v*.06,.6+v*.004)
 }
 g.restore()
 }
 }
 const queue=[]
 function add(p,paint){
 if(p[1]>.6&&p[1]<260&&Math.abs(p[0])*F<w*p[1]*.55+F*5)queue.push([p[1],paint])
 }
 function pedestrian(p,seed,dx,dz,speed,action){
 if(p[1]<2.2)return
 add(p,()=>{
 let [u,v]=pt(p),q=F/p[1]
 // Turn the body relative to the ray through its feet, including at the edges.
 const r=Math.hypot(...p)
 walker(g,u,v,q,seed,time,(dx*p[1]-dz*p[0])/r,(dx*p[0]+dz*p[1])/r,r/p[1],speed,action)
 })
 }
 for(let edge of [true,false])for(let f of roads){
 let a=f.rings[0],offset=0
 if(f.rings.length>1)continue
 let length=0
 for(let i=2;i<a.length;i+=2)length+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1])*M
 const seed=Math.abs(Math.round(f.l+f.t))
 for(let i=2;i<a.length;i+=2){
 let A=view(a[i-2],a[i-1]),B=view(a[i],a[i+1]),dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz)
 if(len<.01)continue
 let base=offset;offset+=len
 if(Math.max(A[1],B[1])<.4||Math.min(A[1],B[1])>260)continue
 const side=(p,r)=>[p[0]+r*dz/len,p[1]-r*dx/len],r=f.v/2+(edge?1.65:0)
 poly(clip([side(A,r),side(B,r),side(B,-r),side(A,-r)]).map(p=>pt(p)),edge?'#d5cbbb':f.v<4?'#e0ceac':night?'#283040':'#777775')
 if(edge)continue
 if(f.v>=6){
 for(let sign of [-1,1]){
 let rim=clip([side(A,sign*r),side(B,sign*r),side(B,sign*(r+.18)),side(A,sign*(r+.18))])
 poly(rim.map(p=>pt(p)),'#49423d90')
 if(Math.min(A[1],B[1])<45)for(let j=(2-base%2)%2;j<len;j+=2){
 const P=mix(A,B,j/len)
 if(P[1]<1||P[1]>45||Math.abs(P[0])>P[1]*w/F+r+2)continue
 const slab=(u,v,d,L,color)=>{
 const Q=mix(A,B,(j+d)/len),R=mix(A,B,(j+d+L)/len)
 poly(clip([side(Q,sign*(r+u)),side(Q,sign*(r+v)),side(R,sign*(r+v)),side(R,sign*(r+u))]).map(point=>pt(point)),color)
 }
 slab(.18,1.65,0,.018,'#493c304d')
 slab(.16,.19,0,Math.min(2,len-j),'#fff9e4a6')
 if(Math.round(base+j)%18===0&&j+.65<len){
 slab(-.38,-.02,0,.64,'#373b3b')
 for(let k=1;k<=7;k++)slab(-.36,-.04,.08*k,.032,'#89918c')
 }
 }
 for(let j=(22-base%22)%22;j<len;j+=22){
 const post=side(mix(A,B,j/len),sign*(r+.47))
 if(post[1]<3||post[1]>85||Math.abs(post[0])<1.8||base+j<4||base+j>length-4)continue
 add(post,()=>{
 let [u,v]=pt(post),q=F/post[1]
 g.save();g.translate(u,v);g.scale(q,q)
 if(night){
 const glow=g.createRadialGradient(0,-4.9,0,0,-4.9,1.8)
 glow.addColorStop(0,'#ffd887cb');glow.addColorStop(1,'#ffd88700')
 g.fillStyle=glow;g.fillRect(-1.8,-6.7,3.6,3.6)
 }
 g.fillStyle='#202a27';g.fillRect(-.055,-4.65,.11,4.65);g.fillRect(-.13,-.71,.26,.71)
 for(let y of [-.72,-4.1,-4.5])g.fillRect(-.13,y,.26,.075)
 poly([[-.15,-4.6],[.15,-4.6],[.26,-5.2],[-.26,-5.2]],'#26332f')
 poly([[-.1,-4.68],[.1,-4.68],[.2,-5.14],[-.2,-5.14]],night?'#ffda82':'#e7dfc9')
 poly([[-.34,-5.2],[.34,-5.2],[0,-5.47]],'#1f322e');disc(0,-5.5,.05,'#151d1e')
 g.restore()
 })
 }
 }
 }
 if(f.v>=6)for(let j=(8-base%8)%8;j<len;j+=8){
 const p=mix(A,B,j/len),q=mix(A,B,Math.min(1,(j+3)/len))
 if(Math.min(p[1],q[1])>.5)poly([pt(side(p,-.055)),pt(side(p,.055)),pt(side(q,.055)),pt(side(q,-.055))],'#ece6d3')
 }
 }
 }
 // Render vehicles, crossing pedestrians and roadside furniture in one depth queue.
 const normal=({dx,dz})=>[dx*c+dz*s,dx*s-dz*c]
 for(const actor of groups.life.people){
 const p=view(...actor.p)
 if(p[1]<2||p[1]>110)continue
 pedestrian(p,actor.id,...normal(actor),actor.speed,actor.action)
 }
 for(const car of groups.life.cars){
 const p=view(...car.p)
 if(p[1]>2.6)add(p,()=>vehicle(g,pt,poly,p,...normal(car),car.id,car.d,night,car.v<.2))
 }
 for(const light of groups.life.signals){
 const p=view(...light.p),[dx,dz]=normal(light),r=light.r
 const at=(u,v)=>[p[0]+dx*u+dz*v,p[1]+dz*u-dx*v]
 if(p[1]<-10||p[1]>120)continue
 for(let v=-r+.28;v<r-.44;v+=.85){
 const stripe=clip([at(-1.35,v),at(1.35,v),at(1.35,v+.46),at(-1.35,v+.46)])
 poly(stripe.map(a=>pt(a)),night?'#959da4':'#eee8d8')
 }
 const pole=at(-1.65,r+.45)
 if(pole[1]<1)continue
 add(pole,()=>{
 const [u,v]=pt(pole),q=F/pole[1]
 g.save();g.translate(u,v);g.scale(q,q);g.fillStyle='#262a2c'
 g.fillRect(-.042,-2.9,.084,2.9);g.fillRect(-.18,-3.25,.36,.92)
 const {go,amber,walk}=light.state
 for(let i=0;i<3;i++)disc(0,-3.07+i*.28,.106,[(go||amber)?'#501d24':'#ff3425',amber?'#ffa613':'#524329',go?'#2cff91':'#143e32'][i])
 g.fillRect(-.32,-1.7,.32,.4);disc(-.16,-1.5,.1,walk?'#74ffab':'#ed4d38')
 g.restore()
 })
 }
 for(const item of groups.life.furniture){
 const p=view(...item.p),[dx,dz]=normal(item)
 if(p[1]<3||p[1]>75)continue
 const P=(a,b,y)=>pt([p[0]+dx*a+dz*b,p[1]+dz*a-dx*b],y)
 const plank=(a,b,y,r,d,col)=>poly([P(a-r,b-d,y),P(a+r,b-d,y),P(a+r,b+d,y),P(a-r,b+d,y)],col)
 const post=(a,b,y,col,r=.05)=>line(P(a,b,0),P(a,b,y),col,Math.max(.5,r*F/p[1]))
 queue.push([p[1]+.1,()=>{
 if(item.cafe){
 for(const a of [-.85,.85]){
 plank(a,0,.45,.24,.24,'#884b30')
 for(let k of [-.18,.18])post(a+k,0,.45,'#343739')
 }
 post(0,0,2.48,'#504636')
 plank(0,0,.76,.4,.4,'#fcf0d6')
 for(let j=0;j<12;j++){
 const rim=k=>P(1.44*Math.cos(k*Math.PI/6),1.44*Math.sin(k*Math.PI/6),2.13)
 poly([rim(j),rim(j+1),P(0,0,2.55)],j%2?'#a53b32':'#fff3cb')
 }
 }else{
 for(let k of [-.75,.75]){post(k,0,.48,'#24281e',.09);post(k,.23,.92,'#24281e')}
 plank(0,0,.46,1,.25,'#864d2c')
 for(let y of [.66,.83])line(P(-1,.23,y),P(1,.23,y),'#835134',.14*F/p[1])
 }
 }])
 }
 for(let tree of groups.tree){
 const p=view(tree.l,tree.t)
 if(p[1]<1.3||p[1]>155||Math.abs(p[0])*F>w*p[1]/2+F*9)continue
 const width=Math.min(tree.height*.85,Math.max(3,tree.height*.52+(tree.circ||60)/90))
 const [u,v]=pt(p),q=F/p[1]
 g.fillStyle='#17292035';g.beginPath();g.ellipse(u+(sx*c+sy*s)*q*width*.69,v,q*width*.58,q*width*.5*eye/p[1],0,0,6.29);g.fill()
 queue.push([p[1],()=>{
 let cv=ParisArt.crown(tree.l%6,tree.pine,night)
 const wind=(rain?.032:.013)*Math.sin(time*1.55+tree.l*.14)+.005*Math.sin(time*3+tree.t)
 g.save();g.translate(u,v);g.transform(1,0,wind,1,0,0)
 g.drawImage(cv,-width*q/2,-tree.height*q,width*q,tree.height*q);g.restore()
 }])
 }
 for(let f of groups.b){
 if(f.v>=58&&f.l>ex-215&&f.r<ex+215&&f.t>ey-215&&f.b<ey+215)continue
 const height=Math.max(2,f.v),seed=Math.abs(Math.floor(f.l+f.t))
 const face=['#e9d6b9','#d3bfa7','#dfd7c7','#bba990','#d5c8b8'][seed%5]
 for(let a of f.rings)for(let i=2;i<a.length;i+=2){
 let A=view(a[i-2],a[i-1]),B=view(a[i],a[i+1])
 if(Math.max(A[1],B[1])<.4||Math.min(A[1],B[1])>260)continue
 let n=Math.max(1,Math.ceil(Math.hypot(A[0]-B[0],A[1]-B[1])/3.5))
 for(let j=0;j<n;j++){
 let L=mix(A,B,j/n),R=mix(A,B,(j+1)/n)
 if(Math.max(L[1],R[1])<=.4)continue
 if(L[1]<.4)L=mix(L,R,(.4-L[1])/(R[1]-L[1]))
 if(R[1]<.4)R=mix(R,L,(.4-R[1])/(L[1]-R[1]))
 let p=mix(L,R,.5)
 add(p,()=>{
 function panel(u,v,lo,hi,col){
 let l=mix(L,R,u),r=mix(L,R,v)
 poly([pt(l,lo),pt(r,lo),pt(r,hi),pt(l,hi)],col)
 }
 if(paris&&height>=5&&p[1]<145){
 let floors=Math.min(9,Math.max(2,Math.round(height/3.3)))
 const cv=ParisArt.bay((seed%4)*3+j%3,floors,night)
 const X=pt(L)[0],Y=pt(R)[0],span=Y-X
 if(Math.abs(span)<.15)return
 const slices=Math.max(1,Math.min(48,Math.ceil(Math.abs(span)/5)))
 for(let sl=0;sl<slices;sl++){
 const l=sl/slices,r=(sl+1)/slices
 const lz=L[1]+(R[1]-L[1])*l,rz=L[1]+(R[1]-L[1])*r
 const xl=X+span*l*R[1]/lz,xr=X+span*r*R[1]/rz
 if(Math.min(xl,xr)>w||Math.max(xl,xr)<0)continue
 const step=Math.abs(xr-xl),sx=xl<xr?l:1-r
 const dl=xl<xr?lz:rz,dr=xl<xr?rz:lz
 const sections=step>1.8&&p[1]<40?floors:1
 for(let k=0;k<sections;k++){
 const top=height*(1-k/sections),bottom=height*(1-(k+1)/sections)
 const mid=(top+bottom)*.5,scale=F*.5*(1/dl+1/dr)
 const shear=(eye-mid)*F*(1/dr-1/dl)/step
 let startY=H+(eye-mid)*F/dl-(top-mid)*scale
 if(startY>h+18||startY+(top-bottom)*scale< -18)continue
 g.save();g.transform(1,shear,0,1,Math.min(xl,xr),startY)
 g.drawImage(cv,sx*cv.width,k*cv.height/sections,cv.width/slices,cv.height/sections,0,0,step+.65,(top-bottom)*scale+.65)
 g.restore()
 }
 }
 if((a[i]-a[i-2])*.55+(a[i+1]-a[i-1])*.83<0)panel(0,1,0,height,'#18284442')
 if(p[1]>42)panel(0,1,0,height,(night?'rgba(45,56,74,':'rgba(207,214,217,')+Math.min(.68,(p[1]-42)/157)+')')
 if(floors>3&&j%3===0){
 panel(.4,.75,height,height+1.18,'#8f8173');panel(.36,.8,height+1.18,height+1.4,'#5b4b40')
 }
 return
 }
 panel(-.006,1.006,0,height,night?'#414854':face)
 panel(0,1,height-.7,height+.25,'#52606b')
 panel(0,1,0,.55,'#928a7f')
 if(p[1]<130)for(let floor=0;floor<Math.min(24,Math.floor(height/3));floor++){
 let y=floor*3
 panel(0,1,y+2.88,y+3,'#ac9e88')
 panel(.21,.79,y+.49,y+2.6,'#f8f0db')
 panel(.25,.75,y+.63,y+2.49,night&&(floor+seed+j)%3?'#ffda87':'#415662')
 panel(.49,.51,y+.63,y+2.49,'#d7d4c8')
 if(floor===0&&j%3===0){panel(.17,.83,0,2.5,'#29473f');panel(.05,.95,2.3,2.7,'#914836')}
 }
 })
 }
 }}
 const tower=view(ex,ey)
 if(tower[1]>65&&tower[1]<550)queue.push([tower[1],()=>ironwork(g,view,pt,line,poly,ex,ey,M,F,night,time)])
 const grain=ParisArt.texture('asphalt',160,160,cg=>{
 const rand=ParisArt.rng(81)
 for(let j=0;j<13500;j++){
 cg.fillStyle=rand()<.5?'#fff2':'#16171a23'
 cg.fillRect(rand()*160,rand()*160,rand()*1.8,rand()*1.5)
 }})
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,H,w,h-H)
 const light=ParisArt.gradient(g,0,H,0,h,'#e6dbbf44','#eed9b411','#10243d47')
 g.fillStyle=light;g.fillRect(0,H,w,h-H)
 if(!night){
 const shade=ParisArt.gradient(g,0,H,w,H,'#10203440','#13223629','#21304000','#162d3b08')
 g.fillStyle=shade;g.fillRect(0,H,w,h-H)
 }
 queue.sort((a,b)=>b[0]-a[0])
 for(let [,paint] of queue)paint()
 if(!night){
 const haze=g.createRadialGradient(w*.52,H,0,w*.52,H,w*.4)
 haze.addColorStop(0,'#ffefd435');haze.addColorStop(1,'#fff0da00')
 g.fillStyle=haze;g.fillRect(0,0,w,h)
 }
 g.fillStyle='rgba(251,124,49,'+warm*.14+')';g.fillRect(0,0,w,h)
 g.fillStyle='rgba(5,17,46,'+dark*.38+')';g.fillRect(0,H,w,h-H)
 if(rain){g.strokeStyle='#fff8';for(let i=0;i<180;i++){let u=(i*131+time*50)%w,v=(i*245+time*320)%h;line([u,v],[u+2,v+11],'#eee9',1)}}
}
return {start,drag,move,render,flow,indexRoads}
})()
