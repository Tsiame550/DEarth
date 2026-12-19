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
 const t=Math.min(.42,(Math.abs(offset)===1.6?4:1)/M/Math.hypot(a[0]-b[0],a[1]-b[1]))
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
function vehicle(g,pt,poly,p,dx,dz,seed,travel,night,braking=false,kind="car",door=0,localTaxi=false,signal=0){
 const body=kind==="taxi"?(localTaxi?"#e6e3d9":"#24232a"):['#e3e6e8','#45647b','#af4537','#b7b2aa','#394049'][seed%5]
 const glass='#263d4b',dark='#1d242b'
 const right=p[0]*dz-p[1]*dx,forward=p[0]*dx+p[1]*dz
 const P=(x,y,z)=>pt([p[0]+x*dz+z*dx,p[1]-x*dx+z*dz],y)
 function face(col,...points){poly(points.map(a=>P(...a)),col)}
 if(night&&kind!=='parked'&&p[1]>12){
 const d=half({kind})
 face('#fff6a225',[-.7,.02,d],[.7,.02,d],[2,.02,d+6],[-2,.02,d+6])
 }
 if(kind==='bike'||kind==='motorcycle'){
 const motor=kind==='motorcycle',q=pt(p,0)[1]-pt(p,1)[1]
 g.save();g.lineCap='round'
 function bar(a,b,w,col){
 g.strokeStyle=col;g.lineWidth=Math.max(.6,w*q);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
 }
 function wheel(z){
 let prev
 for(let i=0;i<=16;i++){
 const a=i*Math.PI/8,u=P(0,.33+.32*Math.sin(a),z+.32*Math.cos(a))
 if(i)bar(prev,u,motor?.14:.05,dark)
 if(i%4===0)bar(P(0,.33,z),u,.018,'#87919a')
 prev=u
 }}
 wheel(-.63);wheel(.63)
 const hip=P(0,.98,-.23),neck=P(0,1.46,.08),grip=P(0,1,.48)
 for(let z of [-.63,.63]){
 bar(P(0,.33,z),P(0,.37,0),.06,glass)
 bar(P(0,.33,z),hip,motor?.24:.065,'#207c7c')
 }
 bar(P(0,.33,.63),grip,.063,dark);bar(hip,grip,motor?.21:.05,dark)
 bar(hip,neck,.32,motor?dark:'#bc503c')
 bar(neck,P(0,1.65,.12),.16,'#b77859')
 bar(P(0,1.71,.03),P(0,1.71,.2),motor?.25:.14,dark)
 for(let side of [-1,1]){
 const a=motor?0:travel*2+side*Math.PI/2
 const foot=P(side*.15,.35+.15*Math.sin(a),.15*Math.cos(a)),knee=P(side*.14,.66+.09*Math.sin(a),.13)
 bar(hip,knee,.16,glass);bar(knee,foot,.115,glass)
 bar(P(side*.14,1.38,.07),P(side*.22,1,.48),.097,dark)
 }
 g.restore();return
 }
 if(kind==='train'){
 const X=right<0?1.38:-1.38,Z=forward<0?5.94:-5.94
 const band=(l,r,y,h,col)=>face(col,[X,y,l],[X,y,r],[X,y+h,r],[X,y+h,l])
 band(-5.9,5.9,.28,3.35,'#d8e5ed');band(-5.9,5.9,.49,.59,'#30668b')
 for(let i=-5.7;i<5;i+=1.45)band(i,i+1.31,1.51,1.57,night?'#edc67c':glass)
 if(Math.abs(forward)>6){
 face('#345171',[-1.36,.28,Z],[1.36,.28,Z],[1.36,3.62,Z],[-1.36,3.62,Z])
 face('#15293c',[-1.23,1.47,Z],[1.23,1.47,Z],[1.23,3.29,Z],[-1.23,3.29,Z])
 }
 return
 }
 if(kind==='minibus'){
 const X=right<0?1:-1,Z=forward<0?2.5:-2.5
 const strip=(a,b,y,h,color)=>face(color,[X,y,a],[X,y,b],[X,h,b],[X,h,a])
 strip(-2.5,2.5,.28,2.29,'#edece4')
 strip(-2.5,2.5,.86,1.02,'#e5ad22')
 for(let i=0;i<4;i++)strip(-2.4+i*1.22,-1.28+i*1.22,1.13,2.1,glass)
 if(X<0&&door>0){
 strip(.91-1.22*door,.91,.32,2.16,'#141c23')
 strip(.91-1.22*door,.91,.32,.41,'#af9c73')
 strip(-.31-1.22*door,.91-1.22*door,.32,2.17,'#eeeae1')
 strip(-.31-1.22*door,.91-1.22*door,.86,1.02,'#e5ad22')
 strip(-.25-1.22*door,.85-1.22*door,1.13,2.09,glass)
 strip(.56-1.22*door,.76-1.22*door,1.04,1.1,dark)
 }
 for(const z of [-1.57,1.6])for(const r of [.39,.21]){
 const wheel=Array.from({length:16},(_,i)=>P(X,.4+r*Math.sin(i*Math.PI/8),z+r*Math.cos(i*Math.PI/8)))
 poly(wheel,r>.3?dark:'#939b9a')
 }
 face('#e3e3df',[-1,.27,Z],[1,.27,Z],[1,2.29,Z],[-1,2.29,Z])
 face(glass,[-.93,1.08,Z],[.93,1.08,Z],[.93,2.1,Z],[-.93,2.1,Z])
 face('#31363a',[-1,.26,Z],[1,.26,Z],[1,.43,Z],[-1,.43,Z])
 face('#c4a14e',[-.29,.48,Z],[.29,.48,Z],[.29,.61,Z],[-.29,.61,Z])
 if(Z>0)for(let i=0;i<4;i++){
 const y=.69+i*.077
 face('#394048',[-.49,y,Z],[.49,y,Z],[.49,y+.054,Z],[-.49,y+.054,Z])
 }
 for(const a of [-.9,.52])face(Z>0?'#fff4c3':'#c23a29',[a,.51,Z],[a+.38,.51,Z],[a+.38,.8,Z],[a,.8,Z])
 if(signal)face('#ffab14',[.68*signal,.7,Z],[.97*signal,.7,Z],[.97*signal,.84,Z],[.68*signal,.84,Z])
 return
 }
 if(kind==='bus'){
 const X=right<0?1.19:-1.19,Z=forward<0?4.3:-4.3
 const strip=(a,b,y,h,col)=>face(col,[X,y,a],[X,y,b],[X,y+h,b],[X,y+h,a])
 strip(-4.3,4.3,.24,2.88,'#d5dddc');strip(-4.3,4.3,.57,.48,'#207b78')
 for(let z=-4.16;z<4;z+=1.39){
 strip(z,z+1.31,1.21,1.62,glass);strip(z,z+1.31,2.43,.05,'#819299')
 }
 for(let z of [-2.8,2.78])for(let r of [.48,.28]){
 let pts=[]
 for(let i=0;i<16;i++)pts.push(P(X,.48+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)))
 poly(pts,r>.3?dark:'#a7b0b2')
 }
 if(Math.abs(forward)<4.3)return
 const end=(l,r,y,h,col)=>face(col,[l,y,Z],[r,y,Z],[r,y+h,Z],[l,y+h,Z])
 end(-1.19,1.19,.24,2.88,'#ecece6');end(-1.14,1.14,1,1.98,glass)
 end(-1.1,1.1,2.57,.37,dark);end(-.82,.56,2.7,.07,'#ffb045')
 for(let k of [-1,1])end(k*.75,k*1.09,.55,.19,Z>0?'#fffccd':'#d84e39')
 if(signal)end(signal*.85,signal*1.12,.71,.13,'#ffaf12')
 return
 }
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
 if(kind==='taxi'){
 if(localTaxi){
 const x=right<0?.91:-.91
 face('#e5b22b',[x,.68,-1.78],[x,.68,1.72],[x,.82,1.72],[x,.82,-1.78])
 }
 face('#edfff4',[-.35,1.41,0],[.35,1.41,0],[.31,1.62,0],[-.31,1.62,0])
 face('#35b687',[-.29,1.45,0],[.29,1.45,0],[.29,1.55,0],[-.29,1.55,0])
 }
 if(Math.abs(forward)<2.14)return
 function panel(l,r,b,t,col){face(col,[l,b,z],[r,b,z],[r,t,z],[l,t,z])}
 panel(-.89,.89,.23,.89,body)
 panel(-.85,.85,.24,.34,dark)
 if(front)panel(-.49,.49,.42,.76,dark)
 for(let s of [-1,1]){
 panel(s*.51,s*.85,.62,.79,front?(night&&kind!=='parked'?'#ffffa6':'#f6ffff'):braking?'#ff3025':'#bf171b')
 panel(s*.56,s*.84,.65,.69,front?'#e4e6e9':'#ff5942')
 if(s===signal)panel(s*.71,s*.86,.64,.8,"#ffae14")
 panel(s*.59,s*.86,.02,.23,'#12151a')
 }
 panel(-.25,.25,.39,.52,'#f5f1de')
}

let camera=null,aim=0
let wallFrame='',wallPixels=0,visibleWalls=new WeakMap()
const panels=new Map()
// Identify junctions from shared surface-road vertices, excluding bridges.
// A crossing is set back from the junction so a stopped vehicle clears the stripes.
function indexRoads(tile){
 // The Arc's one-way ring is split at its radial streets. Follow exact
 // endpoints and only replace segments when the chain closes.
 const stops=tile.filter(f=>f.type==='bus')
 if(stops.length)for(const f of tile)if(f.left&&f.k==='s'&&f.v>=6){
 f.pickups=stops.filter(p=>p.l>=f.l-26&&p.l<=f.r+26&&p.t>=f.t-26&&p.t<=f.b+26)
 }
 const ring=tile.filter(f=>{
 if(f.k!=='s'||f.v!==10||f.rings.length!==1)return false
 const a=f.rings[0]
 for(let i=0;i<a.length;i+=2){
 const r=Math.hypot(a[i]-5936.6,a[i+1]-1526.93)
 if(r<166||r>185)return false
 }
 return a.length>=4
 })
 if(ring.length>2){
 const first=ring[0],a=first.rings[0].slice(),rest=new Set(ring.slice(1))
 while(rest.size){
 const next=[...rest].find(f=>f.rings[0][0]===a.at(-2)&&f.rings[0][1]===a.at(-1))
 if(!next)break
 a.push(...next.rings[0].slice(2));rest.delete(next)
 }
 if(!rest.size&&a[0]===a.at(-2)&&a[1]===a.at(-1)){
 first.rings=[a];first.circle=true
 first.l=Math.min(...ring.map(f=>f.l));first.r=Math.max(...ring.map(f=>f.r))
 first.t=Math.min(...ring.map(f=>f.t));first.b=Math.max(...ring.map(f=>f.b))
 for(const f of ring.slice(1))tile.splice(tile.indexOf(f),1)
 }
 }
 for(const f of tile)if(f.left&&f.k==='s'&&f.v>=6&&f.rings.length===1){
 const a=f.rings[0],W=f.r-f.l,H=f.b-f.t
 if(a.length<14||W<22||W>150||H/W<.79||H/W>1.25||a[0]!==a.at(-2)||a[1]!==a.at(-1))continue
 let area=0,round=true
 for(let i=2;i<a.length;i+=2){
 area+=a[i-2]*a[i+1]-a[i]*a[i-1]
 if(Math.abs(Math.hypot((2*a[i]-f.l-f.r)/W,(2*a[i+1]-f.t-f.b)/H)-1)>.22)round=false
 }
 if(!round)continue
 f.circle=true
 if(area<0)for(let i=0,j=a.length-2;i<j;i+=2,j-=2){
 const X=a[i],Y=a[i+1];a[i]=a[j];a[i+1]=a[j+1];a[j]=X;a[j+1]=Y
 }
 }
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

 // Join compatible outgoing lines, excluding U-turns and duplicate segments.
 for(const {f,i} of list){
 const a=f.rings[0]
 if(f.circle||i!==a.length-2)continue
 const dx=a[i]-a[i-2],dy=a[i+1]-a[i-1]
 let score=Infinity
 for(const {f:g,i:j} of list){
 if(g.circle||f===g||j!==0)continue
 const b=g.rings[0],u=b[2]-b[0],v=b[3]-b[1]
 const cos=(u*dx+v*dy)/(Math.hypot(dx,dy)*Math.hypot(u,v))
 if(cos<-.5||!Number.isFinite(cos))continue
 const cost=Math.abs(cos-.35)+.05*Math.abs(f.v-g.v)
 if(cost<score){score=cost;f.next=g}
 }
 }
 if(ways<3)continue
 const width=Math.max(...list.map(o=>o.f.v))
 for(let {f,i} of list)if(i&&!f.circle)(f.junctions??=[]).push([i,width])
 }
}
const identity=(x,y)=>[x,y]
function phase(t,axis){
 const clock=t%44
 const u=clock-axis*15
 return {go:u>=0&&u<10,amber:u>=10&&u<12,walk:clock>=30&&clock<42,progress:Math.max(0,Math.min(1,(clock-30)/12))}
}
function plan(f,M){
 const seed=Math.abs(Math.round(f.l*7+f.t*13))
 let a=f.rings[0],joints=[...(f.junctions||[])]
 const connected=f.next?.rings[0]
 if(connected){
 const base=a.length-2
 a=a.concat(connected.slice(2))
 for(let [i,w] of f.next.junctions||[])joints.push([i+base,w])
 }
 const lane=laneFor(a,f.left?-1.6:1.6,M)
 if(!lane||lane.length*M<18)return null
 const length=lane.length*M,stops=[]
 let cumulative=0,prev=0
 for(let [i,width] of joints.sort((a,b)=>a[0]-b[0])){
 for(let j=prev+2;j<=i;j+=2)cumulative+=Math.hypot(a[j]-a[j-2],a[j+1]-a[j-1])*M
 prev=i
 const d=Math.min(cumulative,length)-width/2-2
 if(d<7||d-(stops.at(-1)?.d??-100)<20)continue
 const axis=+(Math.abs(a[i]-a[i-2])<Math.abs(a[i+1]-a[i-1]))
 stops.push({d,axis,stamp:Math.abs(Math.round(a[i]*5+a[i+1]*11))%44})
 }
 const n=f.circle?(f.left?Math.max(1,Math.floor(length/21)):15):Math.min(7,Math.ceil(length/(connected?110:65)))
 const cars=Array.from({length:n},(_,i)=>({d:((seed%31)/31+i)*length/n,v:0,id:seed+i,kind:f.left&&f.v>=6&&(seed+i)%4===0?'minibus':vehicleType(seed+i,f.v,length)}))
 const merge=stops.map(stop=>stop.d)
 // Offset curves can fold inward on a tight turn. Merge before the bend.
 for(let i=1;i<lane.samples.length-1;i++){
 const a=lane.samples[i-1],b=lane.samples[i],c=lane.samples[i+1]
 const cosine=((b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y))/((b.d-a.d)*(c.d-b.d))
 if(cosine<.999)merge.push(b.d*M)
 }
 // Snap to the left kerb on this direction of travel, away from junctions.
 let pickup=null,best=13
 for(const stop of [...(f.pickups||[]),...(f.next?.pickups||[])]){
 for(let j=1;j<lane.samples.length;j++){
 const a=lane.samples[j-1],b=lane.samples[j],L=b.d-a.d
 const X=(b.x-a.x)/L,Y=(b.y-a.y)/L,u=stop.l-a.x,v=stop.t-a.y
 const t=Math.max(0,Math.min(L,u*X+v*Y)),d=(a.d+t)*M
 const gap=Math.hypot(u-t*X,v-t*Y)*M
 if(gap>=best||u*Y-v*X<0||d<15||length-d<15||merge.some(x=>Math.abs(x-d)<15))continue
 pickup=d;best=gap
 }
 }
 if(pickup!==null&&f.left&&!f.circle&&cars.length&& !cars.some(car=>car.kind==='minibus'))cars[0].kind='minibus'
 return {cars,stops,lane,length,seed,merge,pickup,left:f.left,last:null,mid:laneFor(a,0,M),wide:!f.circle&&f.v>=10&&(!connected||f.next.v>=10)}
}
function vehicleType(id,width,length){
 if(width>=8&&length>70&&id%9===2)return 'bus'
 if(id%7===3)return 'bike'
 if(id%8===4)return 'motorcycle'
 if(id%5===1)return 'taxi'
 return 'car'
}
function half(car){return car.kind==='minibus'?2.5:car.kind==='train'?6:car.kind==='bus'?4.3:car.kind==='bike'||car.kind==='motorcycle'?1:2}
function position(route,car){
 const {lane,length}=route
 const sample=d=>{
 const t=pose(lane,d/lane.M,identity)
 if(!route.wide||car.kind==='bus')return t
 // Move into the outer lane gradually on long, clear stretches.
 let room=Math.min(d,length-d)
 for(const u of route.merge)room=Math.min(room,Math.abs(u-d))
 const f=Math.max(0,Math.min(1,(room-12)/22))
 const shift=(route.left?-1:1)*(route.left?(car.kind==='bike'?2.4:car.kind==='minibus'?2.2:0):car.kind==='bike'?2.1:car.id%2?1.92:0)*f*f*(3-2*f)/lane.M
 t.p[0]-=shift*t.dz;t.p[1]+=shift*t.dx
 return t
 }
 const t=sample(car.d)
 if(route.wide){
 const a=sample(car.d-.2).p,b=sample(car.d+.2).p
 const l=Math.hypot(b[0]-a[0],b[1]-a[1])
 if(l>0){t.dx=(b[0]-a[0])/l;t.dz=(b[1]-a[1])/l}
 }
 if(car.v>1&&car.d+10<length){
 const next=sample(car.d+10),cross=t.dx*next.dz-t.dz*next.dx
 if(Math.abs(cross)>.25)t.turn=Math.sign(cross)
 }
 return t
}
function advance(route,time,obstacles){
 const {cars,stops,lane,length}=route
 const dt=route.last===null?0:Math.max(0,Math.min(.3,time-route.last))
 route.last=time
 cars.sort((a,b)=>b.d-a.d)
 for(let i=0;i<cars.length;i++){
 const car=cars[i]
 let room=Infinity
 // On a wide, straight left-driving road the inner lane may pass a
 // slower curb vehicle. Require clearance through the whole maneuver.
 for(let k=1;k<cars.length;k++){
 const lead=cars[(i-k+cars.length)%cars.length]
 const gap=(lead.d-car.d+length)%length
 const pass=route.left&&route.wide&&gap<35&&car.kind!=='bike'&&car.kind!=='minibus'&&
 (lead.kind==='bike'||lead.kind==='minibus'&&lead.v<1)&&car.d>34&&lead.d>car.d&&lead.d+48<length&&
 !route.merge.some(d=>d>car.d-34&&d<lead.d+48)
 if(pass)continue
 room=gap-2-half(car)-half(lead);break
 }
 // Pull over briefly at a clear curb section, away from stop lines and bends.
 if(route.left&&car.kind==='minibus'&&(route.pickup!=null||route.wide&&length>120)){
 const bay=route.pickup??length*.5
 if(route.pickup!=null||!route.merge.some(d=>Math.abs(bay-d)<42)){
 if(car.d<bay-1)car.depart=null
 if(car.d>=bay-.05&&car.d<=bay+.05&&car.depart==null)car.depart=time+4
 if(car.d<=bay&&(!car.depart||time<car.depart))room=Math.min(room,bay-car.d)
 }
 }
 for(const stop of stops){
 const gap=stop.d-2-half(car)-car.d
 const light=phase(time+stop.stamp,stop.axis)
 if(gap>=-.001&&!light.go)room=Math.min(room,Math.max(0,gap))
 }
 const {p,dx,dz}=position(route,car)
 const bx=Math.floor(p[0]*lane.M/12),by=Math.floor(p[1]*lane.M/12)
 for(let b=bx-1;b<=bx+1;b++)for(let c=by-1;c<=by+1;c++){
 const others=obstacles.get(b+','+c)
 if(!others)continue
 for(let other of others){
 if(other.car===car)continue
 const u=(other.p[0]-p[0])*lane.M,v=(other.p[1]-p[1])*lane.M
 const ahead=u*dx+v*dz,side=Math.abs(u*dz-v*dx)
 if(ahead>0&&ahead<12&&side<(other.car?1.95:1.25))room=Math.min(room,ahead-half(car)-(other.car?half(other.car)+1.5:1.6))
 }}
 const speed=Math.min(car.kind==="bike"?4:car.kind==="bus"?6:6.5+car.id%3,Math.sqrt(6*Math.max(0,room)))
 car.v=Math.min(speed,car.v+2.3*dt)
 car.d+=Math.min(Math.max(room,0),car.v*dt)
 }
 for(let car of cars)car.d%=length
}
// Through services run on a common clock so they continue beyond the visible tiles.
function through(groups,M,time){
 const out=[]
 for(const route of groups.lines||[]){
 const [kind,path,wait]=route,rail=kind==='train'
 if(!route.track){
 const lane=laneFor(path,0,.393)
 if(!lane)continue
 const speed=(rail?12:7)/.393
 const stops=wait.map((d,i)=>({d,t:d/speed+i*7}))
 route.track={lane,speed,stops,duration:lane.length/speed+stops.length*7+4}
 }
 const {lane,speed,stops,duration}=route.track
 const count=rail?1:Math.ceil(duration/65)
 for(let i=0;i<count;i++){
 let t=(time+duration*2*i/count+route.index*29)%(duration*2)
 const sign=t>=duration?-1:1
 if(sign<0)t=2*duration-t
 let d=t*speed,v=speed*.393
 for(let j=0;j<stops.length;j++){
 const stop=stops[j]
 if(t<=stop.t)break
 if(t<=stop.t+7){d=stop.d;v=0;break}
 d-=7*speed
 }
 if(d>=lane.length||d<=0)continue
 for(let j=0;j<(rail?4:1);j++){
 const u=d-sign*j*12/.393
 if(u<0||u>lane.length)continue
 const at=pose(lane,u,identity),dx=sign*at.dx,dz=sign*at.dz
 const p=[at.p[0]-dz*(rail?0:1.55/M),at.p[1]+dx*(rail?0:1.55/M)]
 if(Math.abs(p[0]-groups.x)>groups.rx+32||Math.abs(p[1]-groups.y)>groups.ry+32)continue
 out.push({p,dx,dz,v,kind,id:route.index*100+i,d:u*.393})
 }
 }
 }
 return out
}
function routine(hour,id,kind){
 const commute=hour>=7&&hour<9.5||hour>=16.5&&hour<19
 const lunch=hour>=11.5&&hour<14
 const late=hour<6||hour>=22
 const amount=late?.14:commute?1:lunch?.9:.67
 if((id*137%101)/101>amount)return 'home'
 if(commute&&id%3===0)return 'commute'
 if(kind==='park'&&hour<11&&id%4===0||id%9===0&&!late)return 'run'
 if(lunch&&id%3===1)return 'shop'
 if(hour>=9.5&&hour<17&&id%5===0)return 'work'
 if(id%7===0)return 'call'
 return 'walk'
}
// Match a nearby destination to a pavement, keeping people off the roadway.
const destinations=new WeakMap()
function visit(lane,place,M){
 let best=Infinity,d=0,facing=1
 const a=lane.samples
 for(let i=1;i<a.length;i++){
 const b=a[i-1],c=a[i],u=c.x-b.x,v=c.y-b.y
 const t=Math.max(0,Math.min(1,((place.l-b.x)*u+(place.t-b.y)*v)/(u*u+v*v)))
 const dx=place.l-b.x-t*u,dy=place.t-b.y-t*v
 const r=dx*dx+dy*dy
 if(r<best){best=r;d=b.d+t*(c.d-b.d);facing=Math.sign(u*dy-v*dx)||1}
 }
 return {d,facing,distance:Math.sqrt(best)*M}
}
function localVisits(groups,M,time,hour,person){
 if(hour<6||hour>=22)return
 const types={shop:'shop',grocery:'shop',office:'work',cafe:'coffee',bus:'commute',metro:'commute'}
 for(const place of groups.poi||[]){
 const action=types[place.type],id=Math.abs(place.l+place.t*13)
 if(!action||id%4!==0&&action!=='commute')continue
 if(action==='work'&&(hour<8||hour>18)||action==='shop'&&(hour<9||hour>20))continue
 if(action==='commute'&&!(hour<10||hour>=16&&hour<20))continue
 let dest=destinations.get(place)
 if(!dest){
 let min=18
 for(const road of groups.s){
 const r=road.v/2+.85
 if(road.v<4||road.v>10||road.rings.length!==1||place.l<road.l-(r+min)/M||place.l>road.r+(r+min)/M||place.t<road.t-(r+min)/M||place.t>road.b+(r+min)/M)continue
 for(const sign of [-1,1]){
 const lane=laneFor(road.rings[0],sign*r,M)
 if(!lane||lane.length*M<18)continue
 const candidate=visit(lane,place,M)
 if(candidate.distance>=min)continue
 dest={...candidate,lane};min=candidate.distance
 }
 }
 if(!dest)continue
 destinations.set(place,dest)
 }
 const {lane,d,facing}=dest,dir=id%2?1:-1
 const speed=1.14/lane.M,walkTime=lane.length/speed,stay=action==='work'?15:7
 const t=(time+id*.71)%(walkTime+stay),arrive=(dir===1?d:lane.length-d)/speed
 const waiting=t>=arrive&&t<arrive+stay
 const offset=waiting?d:(dir===1?0:lane.length)+dir*speed*(t-(t>arrive?stay:0))
 const {p,dx,dz}=pose(lane,offset,identity)
 const gesture=action==='coffee'?'drink':action==='work'?'call':action==='commute'?'idle':'shop'
 person(p,waiting?-dz*facing:dx*dir,waiting?dx*facing:dz*dir,id,waiting?0:1.14,waiting?gesture:action==='coffee'?'walk':action)
 }
}
function flow(groups,M,time){
 const hour=groups.hour??12,late=hour<6||hour>=22
 const result={cars:[],people:[],signals:[],furniture:[]},cells=new Map(),routes=[],seenStops=new Set()
 function register(person){
 const key=Math.floor(person.p[0]*M/12)+','+Math.floor(person.p[1]*M/12)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(person)
 }
 for(const car of through(groups,M,time)){
 result.cars.push(car)
 if(car.kind==='bus')register({car,p:car.p})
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
 for(let car of route.cars)register({car,p:position(route,car).p})
 for(let stop of route.stops){
 const {p,dx,dz}=pose(route.mid,stop.d/route.mid.M,identity),state=phase(time+stop.stamp,stop.axis)
 const key=Math.round(p[0]*M)+','+Math.round(p[1]*M)
 if(seenStops.has(key))continue
 seenStops.add(key)
 result.signals.push({p,dx,dz,r,state})
 for(let j=0;j<2;j++){
 let dir=(j?1:-1)*(Math.floor((time+stop.stamp)/44)%2?-1:1),progress=state.progress
 let u=(progress*2-1)*(r+.7)*dir
 let pos=[p[0]-(dz*u+dx*j*.9)/M,p[1]+(dx*u-dz*j*.9)/M]
 person(pos,-dz*dir,dx*dir,seed+j,state.walk?(r+.7)/6:0,state.walk?'walk':'idle')
 }
 }
 }}
 const n=groups.rural?Math.floor(Math.min(2,L/175)):Math.min(20,Math.max(1,Math.floor(L/14)))
 for(let j=0;j<n;j++){
 const id=seed+j,dir=j%2?-1:1,offset=f.v<4?.36*dir:dir*(r+.8)
 const lane=laneFor(a,offset,M)
 if(!lane)continue
 const action=routine(hour,id,f.v<=2?'park':'street')
 if(action==='home')continue
 const speed=action==='run'?2.35:1.03+(seed%5)*.11
 const d=(time*speed/lane.M+seed+j*lane.length/n)%lane.length
 const {p,dx,dz}=pose(lane,dir>0?d:lane.length-d,identity)
 person(p,dx*dir,dz*dir,id,speed,action)
 }
 if(f.circle||groups.rural)continue
 if(f.v>=9&&L>32&&f.k==='s'){
 const curb=laneFor(a,(f.left?-1:1)*(-r+1.1),M)
 if(curb)for(let d=14;d<L-12;d+=32){
 if(f.plan?.stops.some(o=>Math.abs(o.d-d)<12))continue
 const at=pose(curb,d/L*curb.length,identity)
 // A short parallel parking maneuver in alternate clear curb bays.
 if(f.left&&d+10<L&&f.v>=10&&(seed+d)%3===0&&!f.plan?.merge.some(x=>Math.abs(x-d)<15)){
 const clock=(time+seed+d)%42
 const t=Math.min(1,Math.max(0,(Math.min(clock,42-clock)-2)/5)),ease=t*t*(3-2*t)
 const angle=.23*Math.sin(t*Math.PI),c=Math.cos(angle),s=Math.sin(angle)
 const back=(1-ease)*6,side=(1-ease)*1.1
 const {dx,dz}=at
 at.p[0]+=(dx*back+dz*side)/M;at.p[1]+=(dz*back-dx*side)/M
 at.dx=c*dx+s*dz;at.dz=c*dz-s*dx
 }
 result.cars.push({...at,dx:-at.dx,dz:-at.dz,id:seed+Math.floor(d),d,v:0,kind:'parked'})
 }
 }
 if(f.v>=6&&L>38&&f.k==='s'){
 for(let d=16;d<L-10;d+=48){
 if(f.plan?.stops.some(o=>Math.abs(o.d-d)<10))continue
 const lane=laneFor(a,r+1.18,M)
 if(!lane)continue
 const {p,dx,dz}=pose(lane,d/L*lane.length,identity)
 if(groups.stalls?.some(f=>(f.x-p[0])**2+(f.y-p[1])**2<(6/M)**2))continue
 const id=seed+Math.floor(d/48),cafe=id%3===0
 result.furniture.push({p,dx,dz,cafe})
 const shift=t=>[p[0]+t*dx/M,p[1]+t*dz/M]
 if(late||cafe&&hour<8)continue
 if(cafe){
 person(shift(-.85),dx,dz,id,0,'sit')
 person(shift(.85),-dx,-dz,id+1,0,'coffee')
 }else{
 person(p,dz,-dx,id,0,'sit')
 person(shift(1.75),dz,-dx,id+1,0,'photo')
 if(id%2){
 const a=shift(-2.5),b=shift(-3.85)
 person(a,-dx,-dz,id+2,0,'chat');person(b,dx,dz,id+3,0,id%5?'chat':'wave')
 }
 }
 }
 }
 }
 localVisits(groups,M,time,hour,person)
 for(const f of groups.poi||[]){
 if(late||!['bus','metro'].includes(f.type))continue
 const n=hour>=7&&hour<9.5||hour>=16.5&&hour<19?4:1
 for(let i=0;i<n;i++)person([f.l+(i-.5*n)*.85/M,f.t+1/M],0,-1,Math.abs(f.l+i),0,i%2?'call':'idle')
 }
 for(let route of routes){
 advance(route,time,cells)
 for(let car of route.cars)result.cars.push({...position(route,car),...car})
 }
 return result
}

// Maletsunyane. Cross sections are estimates from the supplied overlook
// photograph, in metres relative to the lip. The fall is 192 m high.
let gorgeCache
function canyonBed(y){
 const t=Math.max(0,y-192)
 return 4+Math.sin(t*.043)*12+Math.sin(t*.019)*12+t*t*.0012
}
function riverRadius(y){
 const t=Math.max(0,y-192)
 return 6+.046*t+33*Math.exp(-t*t/390)+17*Math.exp(-((t-267)**2)/640)
}
function gorge(g,w,h,F,H,p,time,dark,rain,observer,lookouts){
 const origin=lookouts.find(([x,y])=>Math.hypot(x-observer.x,y-observer.y)*observer.M<14)
 const dx=(observer.x-origin[0])*observer.M,dy=(observer.y-origin[1])*observer.M
 const advance=dx*Math.sin(observer.a)-dy*Math.cos(observer.a)
 const lateral=dx*Math.cos(observer.a)+dy*Math.sin(observer.a)
 const X=w/2+F*p[0]/p[1],Y=H+F*1.68/p[1],q=F/p[1]
 // Each river section approaches the observer as the gorge winds downstream.
 // Its perspective scale relative to the plunge pool gives the parallax.
 const shift=y=>Math.max(0,y/192-1)
 const projected=y=>y*p[1]/(p[1]-shift(y)*advance)
 const across=y=>shift(y)*lateral*projected(y)/(y||1)
 if(!gorgeCache){
 const img=new Image()
 img.onload=()=>refresh()
 img.src='maseru/gorge.webp'
 gorgeCache=img
 }
 const cv=gorgeCache,scale=cv.naturalWidth/1440,span=720,bottom=750
 g.save();g.translate(X,Y);g.scale(q,q)
 if(cv.naturalWidth&&!advance&&!lateral){
 g.drawImage(cv,-span,-150,span*2,bottom+150)
 }else if(cv.naturalWidth){
 for(let y=-150;y<bottom;){
 const end=y<192?192:Math.min(bottom,y+8)
 const factor=y<192?1:projected(y)/y
 g.drawImage(cv,0,(y+150)*scale,cv.width,(end-y)*scale,-span*factor-across(y),projected(y),2*span*factor,projected(end)-projected(y)+.5/q)
 y=end
 }
 }else{
 // Keep the river moving while the detailed material is in transit.
 const gradient=ParisArt.gradient(g,0,-65,0,240,'#686358','#26364b','#354f4c')
 g.beginPath();g.moveTo(-720,-85);g.lineTo(-115,-70);g.lineTo(-9,0);g.lineTo(10,0)
 g.lineTo(135,-82);g.lineTo(720,-80);g.lineTo(720,bottom);g.lineTo(-720,bottom)
 g.fillStyle=gradient;g.fill()
 for(let y=192;y<bottom;y+=2){
 g.fillStyle='#597179';g.fillRect(canyonBed(y)-riverRadius(y),y,riverRadius(y)*2,3)
 }
 }
 const rng=ParisArt.rng(302)
 function streak(x,y,u,v,width,color){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function cloud(x,y,r,ratio,opacity){
 g.save();g.translate(x,y);g.scale(1,ratio)
 const mist=g.createRadialGradient(0,0,0,0,0,r)
 mist.addColorStop(0,'rgba(221,236,255,'+opacity+')');mist.addColorStop(1,'#cfe4ff00')
 g.fillStyle=mist;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 // Streamlines accelerate under gravity. Wind and breakup grow with distance.
 for(let i=0;i<94;i++){
 const start=rng(),x=i<78?start*13-8:9+start*3
 const t=(time/6.26+rng())%1
 const z=192*t*t,drift=(rng()-.5)*z*.085+Math.sin(time*1.7+i)*t
 streak(x,0,x+drift,192,1.12,'#d7eaff27')
 streak(x+drift*t,z,x+drift*t-.3*t,Math.min(193,z+1+t*12),.4+rng(),i<78?'#eef7ff60':'#a9d2ff44')
 streak(x,-2-rng()*3,x-.8,1+rng()*4,.72,'#fffefa70')
 }
 for(let i=0;i<52;i++){
 const t=(rng()+time*.29)%1
 cloud((rng()-.5)*(31+t*68)+4*t,193-22*t*rng(),8+t*23,.46+rng()*.44,.24*(1-t))
 }
 cloud(0,195,71,.18,.32)
 for(let i=0;i<240;i++){
 const y=213+(time*10+rng()*395)%395
 const x=canyonBed(y)+(rng()-.5)*riverRadius(y)*1.67
 streak(x*projected(y)/y-across(y),projected(y),(x+canyonBed(y+1)-canyonBed(y))*projected(y)/y-across(y),projected(y+.4+rng()*1.6),1+rng()*2,'#ecf5ff9c')
 }
 g.restore()
 if(dark||rain){g.fillStyle='rgba(12,24,48,'+Math.min(.74,dark*.68+(rain?.14:0))+')';g.fillRect(0,0,w,h)}
}

// Only a selection on the drop itself opens the east overlook. The
// nearby road passes within 36 m of the drop and must retain its camera.
function overlook(groups,x,y,M){
 if(!groups.falls||!groups.lookouts)return null
 const [u,v]=groups.falls
 const close=([a,b])=>Math.hypot(x-a,y-b)*M<8
 const spot=close(groups.falls)?groups.lookouts[0]:groups.lookouts.find(close)
 if(!spot)return null
 return {x:spot[0],y:spot[1],a:Math.atan2(u-spot[0],spot[1]-v),M}
}
function fallsVisible(groups,cam,p,w,F){
 if(!groups.lookouts||p[1]<=0||Math.abs(p[0])*F>p[1]*w/2+8*F)return false
 return groups.lookouts.some(([u,v])=>Math.hypot(cam.x-u,cam.y-v)*cam.M<14)
}
let lookOffset=0
function follow(x,y,a,M){
 camera={x:x-1.45*Math.cos(a)/M,y:y-1.45*Math.sin(a)/M,a:a+lookOffset,M}
}
function start(){camera=null;aim=0;lookOffset=0}
function drag(dx,dy){
 if(!camera)return
 camera.a-=dx*.005;lookOffset-=dx*.005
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
 let roads=groups.s.concat(groups.j)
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
 for(let site of [...groups.sites].sort((a,b)=>Math.hypot(x-b.x,y-b.y)-Math.hypot(x-a.x,y-a.y)))if(Math.hypot(x-site.x,y-site.y)*M<(site.id==='sekhametsi'?5:site.id==='basotho-hat'?19:45)){
 const focus=GreaterMaseru[site.id]?.view
 if(focus){
 const [cx,cy,tx,ty,pitch]=focus
 const [X,Y]=ParisSites.local(site,cx,cy,M)
 const [u,v]=ParisSites.local(site,tx,ty,M)
 camera={x:X,y:Y,a:Math.atan2(u-X,Y-v),M}
 aim=pitch
 continue
 }
 if(site.id==='sekhametsi'&&typeof location!=='undefined'&&location.hash==='#sekhametsi-corner'){
 const [X,Y]=ParisSites.local(site,49,21,M)
 const [u,v]=ParisSites.local(site,17,0,M)
 camera={x:X,y:Y,a:Math.atan2(u-X,Y-v),M};aim=.11;continue
 }
 const factor=site.clearance?1-(site.id==='standard-bank'?4:site.id==='parliament'?13:16)/Math.hypot(site.offset,site.d):1
 const [X,Y]=ParisSites.local(site,site.offset*factor,site.d*factor,M)
 const [tx,ty]=site.id==='limkokwing'?ParisSites.local(site,-15,-4,M):site.id==='limkokwing-mp'?ParisSites.local(site,13,24,M):site.id==='pioneer-mall'?ParisSites.local(site,30,-72,M):site.id==='maseru-mall'?ParisSites.local(site,-2.5,17,M):[site.x,site.y]
 camera={x:X,y:Y,a:Math.atan2(tx-X,Y-ty),M}
 aim=site.id==='sekhametsi'?.146:site.clearance?Math.min(.17,GreaterMaseru[site.id].n*.025+.018):site.id==='limkokwing'?.012:site.id==='limkokwing-mp'?.055:site.id==='maseru-mall'?.075:site.id==='louvre'?.04:site.id==='basotho-hat'?.12:site.id==='maseru-cathedral'?.14:site.id==='setsoto'?.015:.105
 }
 if(groups.stalls)for(const t of StreetMarkets.places){
 if(Math.hypot(x-t.x,y-t.y)*M>5)continue
 const U=t.x+(-t.a*5+t.nx*2.65)/M,V=t.y+(-t.b*5+t.ny*2.65)/M
 camera={x:U,y:V,a:Math.atan2(t.x-U+t.a*1.8/M,V-t.y-t.b*1.8/M),M}
 aim=-.018
 }
 // Start neighborhood links looking across the street toward a mapped home.
 if(groups.maseru&&typeof LesothoAreas!=='undefined'){
 for(const features of [groups.herd,groups.hut])for(const f of features||[]){
 const u=(f.l+f.r)/2,v=(f.t+f.b)/2
 if(Math.hypot(x-u,y-v)*M<.3){camera={x:u,y:v+(features===groups.herd?10:14)/M,a:0,M};aim=.02}
 }
 const nearArea=LesothoAreas.some(({lon,lat,id})=>{
 if(id.startsWith('fuel-')||id==='matala-circle'||['rondavels','pasture','highland-road','stone-house','maputsoe','hlotse','semonkong','mafeteng','mohales-hoek','butha-buthe','maletsunyane-falls'].includes(id))return false
 const u=((lon+180)/360*16384-8295)*4096,v=((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-5635)*4096
 return Math.hypot(x-u,y-v)*M<5
 })
 if(nearArea){
 let best=Infinity
 for(const f of groups.yard){
 const [a,b,c,d,u,v,U,V]=f.rings[0],L=Math.hypot(U-u,V-v)
 const dx=(U-u)/L,dz=(V-v)/L
 const side=(f.v%2?1:-1)*(4+f.v%10)
 const X=U+(5*dx-side*dz)/M,Y=V+(5*dz+side*dx)/M
 const score=Math.hypot(X-x,Y-y)*M+Math.abs(L*M-12)
 if(score<best){best=score;camera={x:X,y:Y,a:Math.atan2(u-X,Y-v),M};aim=.018}
 }
 }
 }
 for(const f of groups.poi)if(f.type==='fuel'&&Math.hypot(x-f.l,y-f.t)*M<4){
 camera={x:f.l+4/M,y:f.t+17/M,a:-.23,M};aim=.095
 }
 for(const f of groups.poi)if(f.transit&&Math.hypot(x-f.l,y-f.t)*M<4){
 const bridge=f.transit==='maseru-bridge'
 camera=bridge?{x:f.l+31/M,y:f.t+26/M,a:-.938,M}:{x:f.l+4.8/M,y:f.t+.55/M,a:-1.03,M}
 aim=.015
 }
 if(groups.highlandRoad){
 camera.a+=Math.PI
 }
 if(groups.kome){
 const [u,v]=groups.kome
 if(Math.hypot(x-u,y-v)*M<3){camera={x:u+2/M,y:v+14/M,a:-.14,M};aim=.08}
 }
 const lookout=overlook(groups,x,y,M)
 if(lookout){camera=lookout;aim=-.26;camera.a+=Math.atan(.18*w/Math.max(w*.68,Math.min(w*1.3,h*.74)))}
 if(Math.hypot(x-ex,y-ey)*M<70){
 camera={x:ex+154/M,y:ey+143/M,a:-.822,M};aim=.32
 }
 }
 const s=Math.sin(camera.a),c=Math.cos(camera.a),F=Math.min(w*.86,h*.72),H=h*(.54+aim),eye=1.68
 const view=(u,v)=>{u=(u-camera.x)*M;v=(v-camera.y)*M;return [u*c+v*s,u*s-v*c]}
 // Keep roads just outside the view for queues and approaching traffic.
 function visible(f,range,margin){
 const p=view((f.l+f.r)/2,(f.t+f.b)/2)
 const radius=Math.hypot(f.r-f.l,f.b-f.t)*M*.5+margin
 return p[1]+radius>0&&p[1]-radius<range&&Math.abs(p[0])<radius+(p[1]+radius)*w/(2*F)
 }
 roads=roads.filter(f=>visible(f,260,10))
 const rural=groups.maseru&&groups.b.length<12
 groups.life=flow({x,y,rural,stalls:groups.stalls,rx:groups.rx,ry:groups.ry,lines:groups.lines,poi:groups.poi.filter(f=>visible(f,90,10)),hour:groups.hour,s:roads.filter(f=>visible(f,f.v>=6?210:110,25)),j:[]},M,time)
 groups.b=groups.b.filter(f=>visible(f,460,6))
 // Fit one local plane to the DEM so feet, wheels and road markings share a grade.
 let grade=0
 if(groups.elevation){
 const sample=d=>groups.elevation(camera.x+s*d/M,camera.y-c*d/M)
 const a=sample(-38),b=sample(38)
 if(a!=null&&b!=null)grade=Math.max(-.07,Math.min(.07,(b-a)/76))
 }
 const horizon=H-F*grade
 function pt(p,z=0){return [w*.5+F*p[0]/p[1],horizon+F*(eye-z)/p[1]]}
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
 if(!rain&&Math.cos(bearing)>.22&&altitude>0){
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
 const ww=H*3.15,shift=((-camera.a*F+time*(rain?4:1.7))%ww+ww)%ww
 g.globalAlpha=(1-warm*.55)*(1-dark)
 for(let a=shift-ww;a<w;a+=ww)g.drawImage(clouds,a,0,ww,H)
 g.globalAlpha=1
 }
 if(rain){g.fillStyle=ParisArt.gradient(g,0,0,0,H,'#324460c9','#9aa9b599');g.fillRect(0,0,w,H)}
 if(rural){
 g.fillStyle=night?'#293031':'#a19b65';g.fillRect(0,H,w,h-H)
 }
 if(groups.ridges)groups.ridges(g,camera,F,H,w,night,warm,rain)
 if(groups.maseru&&dark>.18&&!rain){
 const skySeed=ParisArt.rng(145)
 for(let n=0;n<95;n++){
 const u=((skySeed()*w-camera.a*F)%w+w)%w,v=skySeed()*H*.63
 disc(u,v,.38+skySeed()*.64,'rgba(255,250,234,'+(dark*.69)+')')
 }
 }
 const drop=groups.falls&&view(...groups.falls)
 const focal=Math.max(w*.68,Math.min(w*1.3,h*.74))
 if(drop&&fallsVisible(groups,camera,drop,w,focal)){
 gorge(g,w,h,focal,H,drop,time,dark,rain,camera,groups.lookouts)
 return
 }
 if(grade>0){g.fillStyle=night?'#26323b':rural?'#a19b65':'#c8bfac';g.fillRect(0,horizon,w,H-horizon+1)}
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
 poly(water,k==='l'?(groups.maseru?f.v==='wood'?'#7b8c4f':'#b0a463':'#819752'):ParisArt.gradient(g,0,H,0,h,night?'#445267':warm>.5?'#d9906b':'#86b3c3','#305b67','#173d48'))
 if(k==='l'){
 g.save();g.clip()
 if(groups.maseru&&f.v==='farmland'){
 // Align the furrows to the longest field edge and clip to the mapped boundary.
 let angle=0,longest=0
 for(let i=2;i<a.length;i+=2){
 const dx=a[i]-a[i-2],dy=a[i-1]-a[i],len=Math.hypot(dx,dy)
 if(len>longest){angle=Math.atan2(dy,dx);longest=len}
 }
 const u=Math.cos(angle),v=Math.sin(angle),offset=((camera.x-a[0])*v+(camera.y-a[1])*u)*M
 const field=(d,t)=>[(u*t-v*d)*c-(v*t+u*d)*s,(u*t-v*d)*s+(v*t+u*d)*c]
 for(let i=-42;i<=42;i++){
 const d=i*1.8+offset%1.8
 poly(clip([field(d,-100),field(d,100),field(d+.6,100),field(d+.6,-100)]).map(p=>pt(p)),night?'#34392942':'#70512b45')
 }
 }
 const lawn=ParisArt.texture('lawn',160,160,cg=>{
 const rand=ParisArt.rng(313)
 for(let i=0;i<4800;i++){
 cg.fillStyle=rand()<.5?'#30473246':'#dce88654'
 cg.fillRect(rand()*160,rand()*160,rand()*2,rand()*3)
 }
 })
 g.fillStyle=g.createPattern(lawn,'repeat');g.fillRect(0,H,w,h-H)
 g.restore()
 }
 if(k==='w'){
 if(groups.maseru){
 for(let i=1;i<ring.length;i++){
 const a=ring[i-1],b=ring[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])
 for(let j=0;j<L;j+=3){
 const p=mix(a,b,j/L)
 if(p[1]<2||p[1]>100||Math.abs(p[0])>p[1])continue
 const q=F/p[1]*(.35+.2*Math.cos(j+i)),[x,y]=pt(p)
 poly([[x-q,y],[x-q*.58,y-.75*q],[x+.2*q,y-q],[x+q,y]],'#796d5e')
 poly([[x-q,y],[x+.2*q,y-q],[x+q,y]],'#a2947b')
 }
 }
 g.beginPath();for(const [u,v] of water)g.lineTo(u,v);g.closePath()
 }
 g.save();g.clip()
 for(let i=0;i<240;i++){
 const v=(i*47.7)%(h-H),u=(i*71.9+time*(3+v*.04))%(w+35)-35
 g.fillStyle=i%3?'#f7f7db45':'#162c454d'
 g.fillRect(u,H+v,3+(1+Math.sin(time*2+i))*v*.06,.6+v*.004)
 }
 g.restore()
 }
 }
 if(!night&&!rain)for(const site of groups.sites)if(site.clearance||GreaterMaseru[site.id]?.view){
 const spec=GreaterMaseru[site.id]
 for(const [i,ring] of spec.rings.entries()){
 const h=(i?2:spec.n)*3.55
 const shadow=clip(ring.map(([u,v])=>view(...ParisSites.local(site,u+h*sx,v+h*sy,M))))
 if(shadow.length>=3)poly(shadow.map(p=>pt(p)),'#26303a40')
 }
 }
 const queue=[]
 function add(p,paint,wall){
 if(p[1]>.6&&p[1]<260&&Math.abs(p[0])*F<w*p[1]*.55+F*5)queue.push([p[1],paint,wall])
 }
 function pedestrian(p,seed,dx,dz,speed,action){
 if(p[1]<.92||Math.abs(p[0])>p[1]*w/(2*F)+.82)return
 if(p[1]>(w<650?35:46)){
 add(p,()=>{
 const [u,v]=pt(p),q=F/p[1]
 g.fillStyle='#3c4550';g.fillRect(u-.16*q,v-.86*q,.32*q,.86*q)
 g.fillStyle=['#7e3a30','#485564','#436557','#c9925a'][seed%4];g.fillRect(u-.21*q,v-1.43*q,.42*q,.65*q)
 disc(u,v-1.56*q,.14*q,'#9f755a')
 })
 return
 }
 add(p,()=>{
 let [u,v]=pt(p),q=F/p[1]
 if(p[1]<13&&q>=23&&StreetHuman.drawCitizen){StreetHuman.drawCitizen(g,p,dx,dz,F,horizon,w,h,seed,time,speed,action,night);return}
 // Turn the body relative to the ray through its feet, including at the edges.
 const r=Math.hypot(...p)
 walker(g,u,v,q,seed,time,(dx*p[1]-dz*p[0])/r,(dx*p[0]+dz*p[1])/r,r/p[1],speed,action)
 })
 }
 if(groups.kome){
 const [u,v]=groups.kome
 const ground=(x,z)=>view(u+x/M,v+z/M)
 const point=(x,y,z)=>pt(ground(x,z),y)
 const face=(col,...verts)=>{
 if(verts.every(([x,y,z])=>ground(x,z)[1]>.5))poly(verts.map(a=>point(...a)),col)
 }
 const rand=ParisArt.rng(2415)
 add(ground(0,-2),()=>{
 face('#392c26',[-14,0,-3],[14,0,-3],[14,8,-3],[-14,8,-3])
 for(let i=-14;i<14;i++){
 for(let j=0;j<6;j++){
 const h=3.2+.35*Math.cos(i*.43)+j*.9+.17*Math.sin(i+j),z=3.2-j*.48
 face(['#74553d','#765a43','#644933','#533e2e'][(j+(rand()*1.5|0))%4],[i,h,z],[i+1,h-.25*rand(),z],[i+1,h+1.4,z-.5],[i,h+1.3,z-.5])
 if(!j)face(i%3?'#352820':'#43352c',[i,h,z],[i+1,h-.25,z],[i+1,3,-3],[i,3,-3])
 }
 }
 })
 for(let i=-2;i<=2;i++){
 const x=i*3.55,z=-.22*i*i
 add(ground(x,z),()=>{
 for(let n=0;n<18;n++){
 const shell=(j,y,r)=>[x+Math.cos(j*Math.PI/18)*r,y,z+Math.sin(j*Math.PI/18)*r]
 const value=Math.round(126-29*Math.cos(n*.175)+5*Math.sin(n*2))
 const clay='rgb('+value+','+(value-13)+','+(value-31)+')'
 face(clay,shell(n,0,1.86),shell(n+1,0,1.86),shell(n+1,1.85,1.7),shell(n,1.85,1.7))
 face(clay,shell(n,1.85,1.7),shell(n+1,1.85,1.7),shell(n+1,3.46,1.14),shell(n,3.46,1.14))
 }
 for(const r of [.76,.615]){
 const points=[[x-r,0,z+1.88],[x+r,0,z+1.88]]
 for(let j=0;j<=16;j++)points.push([x+r*Math.cos(j*Math.PI/16),.8+r*Math.sin(j*Math.PI/16),z+1.88])
 face(r>.7?'#c7703e':'#211914',...points)
 }
 })
 }
 for(const side of [-1,1]){
 add(ground(3*side,4),()=>{
 for(let j=0;j<120;j++){
 const x=(2.2+j*.057)*side
 face(j%3?'#aa7547':'#815432',[x,0,4],[x+.07,0,4],[x+.07,.98+rand()*.14,4],[x,1,4])
 }
 for(const y of [.25,.77])face('#60422b',[2.2*side,y,4],[9*side,y,4],[9*side,y+.06,4],[2.2*side,y+.06,4])
 })
 }
 }
 // Stream centerlines carry moving highlights independent of the camera.
 for(const f of groups.brook||[]){
 const a=f.rings[0]
 for(let i=2;i<a.length;i+=2){
 const A=view(a[i-2],a[i-1]),B=view(a[i],a[i+1]),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)
 if(L<.1||Math.max(A[1],B[1])<.5||Math.min(A[1],B[1])>250)continue
 const side=(p,d)=>[p[0]+dy*d/L,p[1]-dx*d/L]
 for(const r of [f.v*.5+.6,f.v*.5])poly(clip([side(A,-r),side(A,r),side(B,r),side(B,-r)]).map(p=>pt(p)),r>f.v*.5?'#81765c':night?'#213b49':'#598396')
 for(let j=(time*1.4+i)%4;j<L;j+=4){
 const p=mix(A,B,j/L)
 if(p[1]>1&&p[1]<85)line(pt(p),pt(side(p,f.v*.28)),'#ecfffaaa',.85)
 }
 }
 }
 for(const hut of groups.hut||[]){
 const p=view((hut.l+hut.r)/2,(hut.t+hut.b)/2),r=(hut.r-hut.l+hut.b-hut.t)*M/4
 if(p[1]<r+.6||p[1]>190)continue
 const N=p[1]>65?12:28
 const rim=(i,k,y)=>pt([p[0]+k*Math.sin(i*2*Math.PI/N),p[1]+k*Math.cos(i*2*Math.PI/N)],y)
 add(p,()=>{
 const top=pt(p,2.55+r*.77)
 for(const roof of [false,true])for(let i=0;i<N;i++){
 const a=i*2*Math.PI/N
 if(!roof){
 if(Math.cos(a+Math.PI/N)>0)continue
 const col=Math.sin(a)<-.35?'#bd9169':Math.sin(a)>.3?'#926749':'#dcba86'
 const panel=(lo,hi,color)=>poly([rim(i,r,lo),rim(i+1,r,lo),rim(i+1,r,hi),rim(i,r,hi)],color)
 panel(0,2.55,col);panel(0,.36,'#804b3e')
 if(hut.t>(9613-5635)*4096&&hut.l>(9465-8295)*4096&&p[1]<50){
 panel(0,2.55,'#b6a798')
 for(let j=0;j<8;j++){
 const h=j*.31,w=.05*Math.sin(i+j)
 poly([rim(i,r,h+.04),rim(i+1,r,h+.05+w),rim(i+1,r,h+.26),rim(i,r,h+.28+w)],['#796659','#877970','#685c59','#71554d'][(j*7+i)%4])
 }
 }
 if(i===N/2||i===N/2-1)panel(0,1.94,'#342f29')
 if(i===N/2+3||i===N/2-4){
 panel(.83,1.84,'#efe2bb');panel(.91,1.77,night?'#f9cf80':'#384246');panel(1.4,1.45,'#e6d6b6')
 }
 }else{
 const A=rim(i,r+.38,2.38),B=rim(i+1,r+.38,2.38)
 poly([A,B,top],Math.cos(a)<0?'#c19860':'#9b7949')
 line(A,B,'#654b31',Math.max(1,F*.14/p[1]))
 if(p[1]<48)for(let j=0;j<4;j++)line(mix(A,B,j/4),top,j%2?'#714b264d':'#fae7a542',.8)
 }
 }
 })
 }
 // Grazing animals move within the field clearance checked at tile build time.
 for(const f of groups.herd||[]){
 const p=view(f.l,f.t)
 if(p[1]<2||p[1]>95)continue
 if(f.farm){
 if(!night){
 // Shuttle a harvested crate along a short clear row.
 const phase=(time+f.v)%20,dir=phase<10?1:-1
 const offset=Math.max(-4,Math.min(4,(phase<10?phase:20-phase)-5))
 const pos=view(f.l+offset/M,f.t),d=[dir*c,dir*s],walking=Math.abs(offset)<4
 pedestrian(pos,401+f.v,...d,walking?1:0,walking?'walk':'shop')
 const box=[pos[0]+d[0]*.34,pos[1]+d[1]*.34]
 if(box[1]>1)add([box[0],box[1]-.06],()=>{
 const [x,y]=pt(box,.89+(walking?.035*Math.sin(10*time):-.24)),r=F/box[1]
 g.fillStyle='#694727';g.fillRect(x-r*.28,y-r*.14,r*.56,r*.28)
 for(let i=0;i<5;i++)disc(x+r*(i*.1-.2),y-r*.14,.054*r,i%2?'#99a750':'#bbc75f')
 g.fillStyle='#ae7541'
 for(let i=-1;i<=1;i++)g.fillRect(x-r*.28,y+r*(i*.1-.034),r*.56,r*.07)
 })
 }
 continue
 }
 if(!night)pedestrian(view(f.l-4/M,f.t-3/M),401+f.v,0,-1,0,'idle')
 for(let i=0;i<3;i++){
 const t=time*.53+f.v+i*5,dir=i===1?-1:1
 const pos=[p[0]+3*(i-1)+Math.sin(t*.23),p[1]+Math.sin(i*3+f.v)*2]
 if(pos[1]<1.8)continue
 add(pos,()=>{
 const [x,y]=pt(pos),q=F/pos[1]*(i===2?.71:1)
 const wool=f.v%2===0,col=wool?'#e4ddc7':i===0?'#673f2d':'#a76643'
 g.save();g.translate(x,y);g.scale(dir*q,q)
 const oval=(a,b,r,h,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(a,b,r,h,0,0,Math.PI*2);g.fill()}
 oval(0,0,.97,.085,'#21180f55')
 for(let j=0;j<4;j++){
 const X=[-.52,-.4,.43,.52][j],d=.08*Math.sin(t+j*2)
 line([X,-.8],[X+d,-.34],'#58443a',.105);line([X+d,-.34],[X+.06,0],'#352820',.072)
 }
 oval(0,-.87,.77,.39,col)
 oval(-.08,-.69,.57,.15,'#23191127')
 if(!wool&&i===0){
 const head=1.32+.39*Math.sin(t*.42)
 line([.44,-1],[.79,-head],col,.35)
 line([.29,-1.13],[.69,-head-.09],'#35251c',.12)
 line([.8,-head],[1.15,-head+.26],col,.23)
 oval(1.15,-head+.26,.13,.1,'#34271e')
 oval(.9,-head,.032,.03,'#171313')
 oval(.76,-head-.16,.048,.12,col)
 line([-.67,-1],[-.89+.1*Math.sin(t),-.13],'#32231b',.108)
 g.restore();return
 }
 const nod=.5+.5*Math.sin(t)
 line([.48,-.93],[.89,-.29-.65*nod],col,.31)
 oval(.96,-.26-.65*nod,.19,.24,wool?'#514335':col)
 oval(1.07,-.14-.65*nod,.12,.09,'#322924')
 oval(1.01,-.31-.65*nod,.025,.026,'#1c1412')
 oval(.83,-.44-.65*nod,.11,.047,'#493227')
 line([-.65,-.93],[-.8+.07*Math.sin(4*t),-.35],'#45312a',.035)
 g.restore()
 })
 }
 }
 // Keep the apron and runway separate from the road graph.
 for(const f of groups.air||[]){
 const a=f.rings[0],r=f.v==='runway'?21:8
 if(f.v==='apron'){
 const points=[]
 for(let i=0;i<a.length;i+=2)points.push(view(a[i],a[i+1]))
 poly(clip(points).map(p=>pt(p)),'#a4a49f')
 continue
 }
 for(let i=2;i<a.length;i+=2){
 const A=view(a[i-2],a[i-1]),B=view(a[i],a[i+1]),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1
 const strip=(p,t)=>[p[0]+dy*t/L,p[1]-dx*t/L]
 poly(clip([strip(A,r),strip(B,r),strip(B,-r),strip(A,-r)]).map(p=>pt(p)),'#656768')
 }
 }
 for(const yard of groups.yard||[]){
 if(!visible(yard,88,5))continue
 const [a,b,d,e,x,y,u,v]=yard.rings[0]
 const A=view(a,b),B=view(d,e),C=view(x,y),D=view(u,v)
 const cross=(p,k)=>[p[0]+k*(B[0]-A[0]),p[1]+k*(B[1]-A[1])]
 const bed=(l,r,col)=>poly(clip([cross(C,l),cross(D,l),cross(D,r),cross(C,r)]).map(p=>pt(p)),col)
 bed(-.42,.42,night?'#2d3427':'#94975b')
 bed(-.155,.155,night?'#3c4044':'#bdaa8d')
 for(const t of [-.105,.105])bed(t-.018,t+.018,'#62544544')
 for(const k of [.1,.9]){
 const p=mix(mix(A,B,k),C,.21)
 if(p[1]<1.8)continue
 const [U,V]=pt(p),q=F/p[1]*(k===.1?2.8+yard.v%3:1.45)
 add(p,()=>g.drawImage(ParisArt.crown(yard.v%6,false,night),U-q*.42,V-q,q*.84,q))
 }
 const wall=(l,r,h,col)=>{
 const L=mix(A,B,l),R=mix(A,B,r)
 if(Math.min(L[1],R[1])<.45)return
 add(mix(L,R,.5),()=>{
 poly([pt(L),pt(R),pt(R,h),pt(L,h)],col)
 line(pt(L,h),pt(R,h),'#dfc6a4',Math.max(1,.08*F/L[1]))
 })
 }
 const color=night?'#393e40':['#b48565','#977365','#cec1a6','#ae7956'][yard.v%4]
 wall(0,.34,1.32,color);wall(.66,1,1.32,color)
 for(const k of [0,.32,.66,.98])wall(k,k+.02,1.6,color)
 const gate=mix(A,B,.5),distance=Math.hypot(C[0]-gate[0],C[1]-gate[1])
 if(gate[1]>38||distance<5){wall(.34,.66,1.43,'#414b48');continue}
 if(!night&&yard.v%7===2&&distance>9&&gate[1]<28){
 // Short passes in the open strip on the house side of the fence.
 const t=(time+yard.v)%4,progress=t<2?t/2:2-t/2
 const left=mix(mix(A,B,.2),C,.24),right=mix(mix(A,B,.8),C,.24)
 const ball=mix(left,right,.1+.8*progress)
 const dy=right[1]-left[1],dx=right[0]-left[0],len=Math.hypot(dx,dy)
 if(ball[1]>1)add(ball,()=>disc(...pt(ball,.14+.27*Math.abs(Math.sin(t*Math.PI))),.13*F/ball[1],'#efe5be'))
 for(const [i,p] of [left,right].entries())if(p[1]>1){
 const sign=i?-1:1
 add(p,()=>{
 const [u,v]=pt(p)
 walker(g,u,v,.73*F/p[1],yard.v%200+i,time,sign*dx/len,sign*dy/len,1,.8,'walk')
 })
 }
 }
 const active=!night&&yard.v%3===0
 const clock=(time+yard.v)%26
 const open=active?Math.max(0,Math.min(1,(clock-3)/1.5,(18-clock)/1.5)):0
 const start=.34-.31*open
 // Slide the grille alongside the inside of the boundary wall.
 for(let i=0;i<14;i++)wall(start+i*.022,start+i*.022+.009,1.43,'#333f3d')
 for(const h of [.19,1.22]){
 const p=mix(A,B,start),q=mix(A,B,start+.31)
 if(Math.min(p[1],q[1])>1)add(gate,()=>line(pt(p,h),pt(q,h),'#424b49',Math.max(1,F*.06/gate[1])))
 }
 if(active){
 const u=(C[0]-gate[0])/distance,v=(C[1]-gate[1])/distance
 const length=Math.max(.8,Math.min(5,distance-4))
 const t=Math.max(0,Math.min(1,(clock-4)/6,(17-clock)/6))
 const out=clock>=11?-1:1
 const pos=[gate[0]+u*(t*(length+1.1)-1.1),gate[1]+v*(t*(length+1.1)-1.1)]
 pedestrian(pos,yard.v%175+60,u*out,v*out,t>0&&t<1?(length+1.1)/6:0,t===0?'call':'shop')
 }
 if(!night&&yard.v%5===1&&gate[1]<26){
 // A small dog stays inside the yard.
 const t=(time*.73+yard.v)%6,x=t<3?t:6-t
 const p=mix(mix(A,B,.25+x/6),C,.28)
 if(p[1]>1.2)add(p,()=>{
 const [u,v]=pt(p),q=F/p[1],dir=(t<3?1:-1)*Math.sign(B[0]-A[0])
 const point=(x,y)=>[u+q*x*dir,v-q*y]
 for(const k of [-1,1])for(const m of [-1,1])line(point(k*.21,.32),point(k*.21+m*.085*Math.sin(time*7),.01),'#573c2a',q*.073)
 line(point(-.24,.38),point(.22,.4),'#895532',q*.26)
 line(point(-.23,.39),point(-.42,.58+.05*Math.cos(time*9)),'#895532',q*.058)
 disc(...point(.28,.55),q*.145,'#97603a');disc(...point(.41,.54),q*.058,'#302b28')
 disc(...point(.21,.54),q*.079,'#483326')
 })
 }
 }
 for(const f of roads)if(f.left&&f.circle){
 const a=f.rings[0],island=[]
 for(let i=0;i<a.length;i+=2)island.push(view(a[i],a[i+1]))
 poly(clip(island).map(p=>pt(p)),'#849154')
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
 if(A[0]*B[0]>0&&Math.min(Math.abs(A[0]),Math.abs(B[0]))>Math.max(A[1],B[1])*w/(2*F)+8)continue
 const side=(p,r)=>[p[0]+r*dz/len,p[1]-r*dx/len],r=f.v/2+(edge?1.65:0)
 poly(clip([side(A,r),side(B,r),side(B,-r),side(A,-r)]).map(p=>pt(p)),edge?'#d5cbbb':f.v<4?'#e0ceac':rain?(night?'#1a2736':'#536374'):night?'#283040':'#777775')
 if(edge||Math.min(A[1],B[1])>100)continue
 if(f.left&&f.k==='s'&&f.v>=4&&f.v<=8&&len>6){
 for(let j=3+seed%8;j<len-1;j+=21){
 const p=side(mix(A,B,j/len),((seed+j)%2?1:-1)*r*.56)
 if(p[1]<1||p[1]>48)continue
 for(let k of [1,.78]){
 const pts=Array.from({length:10},(_,i)=>{
 const a=i*Math.PI/5,t=(.24+.065*Math.cos(3*a+seed))*k
 return pt([p[0]+Math.cos(a)*t,p[1]+Math.sin(a)*t*1.65])
 })
 poly(pts,k===1?'#a7a199':rain?'#97afbf':'#514f49')
 }
 }
 }
 const east=a[i]-(9442-8295)*4096,south=a[i+1]-(9588-5635)*4096
 const kingsway=f.left&&east>=3098&&east<=4096&&Math.abs(south-1835-(east-3191)*.19)<65&&Math.abs(a[i]-a[i-2])>Math.abs(a[i+1]-a[i-1])
 if(f.left&&f.k==='s'&&f.v>=6&&!f.circle&&!kingsway){
 let previous
 for(let j=(38-base%38)%38;j<len;j+=38){
 const p=side(mix(A,B,j/len),r+1.5)
 if(p[1]<1||p[1]>135){previous=null;continue}
 const last=previous
 previous=p
 add(p,()=>{
 const tip=pt(p,7.4),q=F/p[1]
 line(pt(p),tip,'#5a493c',Math.max(1,.17*q))
 line([tip[0]-q,tip[1]+.28*q],[tip[0]+q,tip[1]+.28*q],'#45372d',Math.max(1,q*.12))
 if(last)for(const u of [-.72,.72]){
 g.beginPath()
 for(let k=0;k<=10;k++){
 const t=k/10,a=mix(last,p,t),b=pt(a,7.22-2.9*t*(1-t))
 g.lineTo(b[0]+u*F/a[1],b[1])
 }
 g.strokeStyle='#20272aaf';g.lineWidth=.82;g.stroke()
 }
 })
 }
 }
 if(rain&&f.v>=6&&Math.min(A[1],B[1])<36){
 for(let j=(7-base%7)%7;j<len;j+=7){
 const p=side(mix(A,B,j/len),(r-.85)*(Math.floor((base+j)/7)%2?-1:1))
 if(p[1]<2||p[1]>38||Math.abs(p[0])*F>w*p[1])continue
 const rim=[]
 for(let k=0;k<20;k++){
 const t=k*Math.PI/10,R=.89+.13*Math.cos(t*5+seed)
 rim.push(pt([p[0]+Math.cos(t)*.65*R,p[1]+Math.sin(t)*1.42*R]))
 }
 poly(rim,night?'#c8b58b52':'#c8dcee77')
 g.save();g.clip()
 for(let k=0;k<4;k++){
 const [u,v]=pt([p[0]+Math.sin(k*38+seed)*.36,p[1]+Math.cos(k+seed)*.75])
 const q=F/p[1],t=(time*1.85+k*.27+j)%1
 g.strokeStyle='rgba(227,241,253,'+(.7-t*.7)+')';g.lineWidth=.8
 g.beginPath();g.ellipse(u,v,q*.24*t,q*.24*t*eye/p[1],0,0,6.29);g.stroke()
 }
 g.restore()
 }
 }
 if(f.v>=6){
 for(let sign of [-1,1]){
 let rim=clip([side(A,sign*r),side(B,sign*r),side(B,sign*(r+.18)),side(A,sign*(r+.18))])
 poly(rim.map(p=>pt(p)),'#49423d90')
 if(f.left&&f.v>=8)poly(clip([side(A,sign*(r-.26)),side(B,sign*(r-.26)),side(B,sign*(r-.13)),side(A,sign*(r-.13))]).map(p=>pt(p)),'#f5d275')
 if(f.left&&f.k==='j')for(let j=0;j<len;j+=2.5){
 const a=side(mix(A,B,j/len),sign*(r+1)),b=side(mix(A,B,Math.min(1,(j+2.5)/len)),sign*(r+1))
 if(Math.min(a[1],b[1])<.5)continue
 add(a,()=>{
 line(pt(a),pt(a,1.18),'#50575a',Math.max(1,.12*F/a[1]))
 for(const y of [.45,1.13])line(pt(a,y),pt(b,y),'#8b9290',Math.max(1,.095*F/a[1]))
 })
 }
 if(!rural&&Math.min(A[1],B[1])<45)for(let j=(2-base%2)%2;j<len;j+=2){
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
 if(rural){
 g.fillStyle='#eee7d2';g.fillRect(-.07,-1.1,.14,1.1)
 g.fillStyle='#992e24';g.fillRect(-.07,-1,.14,.18)
 g.restore();return
 }
 if(night){
 const glow=g.createRadialGradient(0,-4.9,0,0,-4.9,1.8)
 glow.addColorStop(0,'#ffd887cb');glow.addColorStop(1,'#ffd88700')
 g.fillStyle=glow;g.fillRect(-1.8,-6.7,3.6,3.6)
 }
 if(kingsway){
 g.restore()
 const p=post,tip=pt(p,7.4)
 const R=(d,h)=>pt(side(p,-sign*d),h)
 line(pt(p),tip,'#555c60',Math.max(1,.135*q))
 line(pt(p),R(0,.7),'#393e41',.23*q)
 let prev=tip
 for(let n=1;n<=8;n++){
 const theta=n*Math.PI/16,next=R(1.72*(1-Math.cos(theta)),7.4+1.52*Math.sin(theta))
 line(prev,next,'#65686a',Math.max(1,.11*q))
 prev=next
 }
 line(prev,R(3,9.06),'#676a70',Math.max(1,.105*q))
 line(R(2.56,9),R(3.42,9.08),'#414850',Math.max(1,.24*q))
 line(R(2.64,8.94),R(3.4,9.02),night?'#fff1ac':'#c5c8c4',Math.max(1,.12*q))
 return
 }
 if(groups.maseru){
 g.fillStyle='#52585b';g.fillRect(-.06,-6.9,.12,6.9)
 line([0,-6.85],[-sign*1.1,-7.22],'#52585b',.075)
 g.fillStyle=night?'#ffe7a7':'#394043';g.fillRect(-sign*1.1-.32,-7.24,.64,.125)
 g.restore();return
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
 // Cull before queuing geometry. Only nearby stalls get produce and shoppers.
 for(const f of groups.stalls||[]){
 const p=view(f.x,f.y),D=p[1]
 if(D<1.4||D>64||Math.abs(p[0])*F>w*D*.5+F*1.8)continue
 const {seed,color}=f,[ax,az]=normal({dx:f.a,dz:f.b}),[nx,nz]=normal({dx:f.nx,dz:f.ny})
 const pos=(u,v)=>[p[0]+u*ax+v*nx,D+u*az+v*nz]
 const P=(u,v,h)=>pt(pos(u,v),h),q=F/D
 if(!night&&D<38){
 pedestrian(pos(-.32,-.44),310+seed,nx,nz,0,Math.sin(time*.8+seed)>.48?'chat':'idle')
 if(D<20&&seed%3===1){
 const phase=(time+seed*1.7)%12
 const approach=phase<3?3-phase:phase>9?phase-9:0
 const facing=phase>9?1:-1
 if(phase>6&&phase<11.9){
 const bag=pos(.81,1.43+approach*.36)
 add(bag,()=>{
 const [u,v]=pt(bag,.77+.045*Math.sin(phase*8)),r=F/bag[1]
 line([u-r*.08,v],[u,v-.13*r],'#835827',.024*r)
 line([u+r*.08,v],[u,v-.13*r],'#835827',.024*r)
 g.fillStyle='#d2a254';g.fillRect(u-r*.12,v,.24*r,.25*r)
 })
 }
 pedestrian(pos(.54,1.43+approach*.36),410+seed,nx*facing,nz*facing,approach?.36:0,phase>=6?'shop':approach?'walk':'chat')
 if(phase>=4&&phase<=6){
 const t=(phase-4)/2,point=pos(-.22+.68*t,.12+t)
 add(point,()=>{
 const [u,v]=pt(point,1.12+.22*Math.sin(t*Math.PI)),r=F/point[1]
 g.fillStyle='#d2a254';g.fillRect(u-.11*r,v-.08*r,.22*r,.23*r)
 })
 }
 }
 }
 const [u,v]=pt(p)
 g.fillStyle='#31232146';g.beginPath();g.ellipse(u,v,1.32*q,.22*q,0,0,Math.PI*2);g.fill()
 const counter=pos(0,.43)
 add(counter,()=>{
 const a=P(-.93,.78,.82),b=P(.93,.78,.82)
 poly([a,b,P(.93,.78,.1),P(-.93,.78,.1)],seed%2?'#84523a':'#55674c')
 poly([a,b,P(.93,.09,.82),P(-.93,.09,.82)],'#c49c69')
 for(const k of [-.93,.93])poly([P(k,.09,.1),P(k,.09,.82),P(k,.78,.82),P(k,.78,.1)],'#684732')
 if(D<18){
 for(const y of [.16,.38,.6,.81]){
 line(P(-.93,.79,y),P(.93,.79,y),'#34261898',q*.025)
 for(const k of [-.93,.93])line(P(k,.09,y),P(k,.78,y),'#39251e',.022*q)
 }
 for(const k of [-.89,.89])line(P(k,.79,0),P(k,.79,.82),'#a3835b',q*.065)
 }
 if(night||D>24)return
 for(let j=-1;j<=1;j++){
 const x=j*.59
 poly([P(x-.28,.74,.78),P(x+.28,.74,.78),P(x+.28,.74,.97),P(x-.28,.74,.97)],'#b38d58')
 line(P(x-.28,.75,.89),P(x+.28,.75,.89),'#6a4934',q*.029)
 const col=['#c94624','#8bae42','#e9a330','#598342','#a64d63'][(seed+j+1)%5]
 for(let i=0;i<8;i++){
 const point=P(x+(i%4-1.5)*.124,.34+Math.floor(i/4)*.18,.955+.035*Math.sin(i))
 disc(...point,.068*q,col)
 if(D<12)disc(point[0]-.02*q,point[1]-.025*q,.021*q,'#ffebada6')
 }
 }
 })
 add(p,()=>{
 const h=2.17+.045*(seed%4)
 line(P(.14,-.16,0),P(.14,-.16,h+.35),'#5c5040',Math.max(1,q*.034))
 const rim=i=>P(1.24*Math.cos(i*Math.PI/4),1.24*Math.sin(i*Math.PI/4),h)
 const apex=P(0,0,h+.42)
 for(let i=0;i<8;i++){
 const a=rim(i),b=rim(i+1)
 poly([a,b,apex],night?'#514847':i%2&&seed%4===0?'#f1ddba':color)
 if(i%2)poly([a,b,apex],'#29161736')
 if(D<26)line(a,b,'#74372e',Math.max(.6,q*.023))
 }
 })
 }
 for(const f of groups.r){
 if(!visible(f,170,4))continue
 for(const a of f.rings)for(let i=2;i<a.length;i+=2){
 const A=view(a[i-2],a[i-1]),B=view(a[i],a[i+1])
 const l=Math.hypot(A[0]-B[0],A[1]-B[1])
 if(l<.1||Math.max(A[1],B[1])<1)continue
 const at=(a,d)=>[a[0]+(B[1]-A[1])*d/l,a[1]-(B[0]-A[0])*d/l]
 for(let u of [-.72,.72]){
 const pts=clip([at(A,u-.065),at(A,u+.065),at(B,u+.065),at(B,u-.065)])
 poly(pts.map(p=>pt(p,.05)),'#544f47')
 }
 }
 }
 if(groups.maseru)for(const f of groups.n){
 const a=f.rings[0],l=a[0],t=a[1],u=a[2]-l,v=a[3]-t,L=Math.hypot(u,v)
 if(!L||!f.v)continue
 const p=view(l-v/L*6/M,t+u/L*6/M)
 if(p[1]<2||p[1]>55)continue
 add(p,()=>{
 const [x,y]=pt(p,2.6),q=F/p[1]
 line(pt(p),[x,y],'#78766b',Math.max(1,q*.065))
 g.fillStyle='#185946';g.fillRect(x-q*1.42,y-q*.29,q*2.84,q*.54)
 g.strokeStyle='#f4efd7';g.lineWidth=.8;g.strokeRect(x-q*1.4,y-q*.27,q*2.8,q*.5)
 g.textAlign='center';g.font='bold '+q*.26+'px sans-serif';g.fillStyle='#fff';g.fillText(f.v,x,y+.06*q,q*2.62)
 })
 }
 for(const f of groups.poi){
 if(f.type==='fuel'){
 const p=view(f.l,f.t)
 if(p[1]<3||p[1]>105)continue
 const P=(x,z,h)=>pt(view(f.l+x/M,f.t+z/M),h)
 const rect=(x,X,z,h,H,col)=>poly([P(x,z,h),P(X,z,h),P(X,z,H),P(x,z,H)],col)
 const forecourt=clip([[-7,-3],[7,-3],[7,6],[-7,6]].map(([x,y])=>view(f.l+x/M,f.t+y/M)))
 poly(forecourt.map(a=>pt(a)),night?'#444440':'#a49f95')
 add(p,()=>{
 for(const x of [-3.1,3.1]){
 rect(x-.18,x+.18,0,0,4.3,'#d4d4cc')
 rect(x-.6,x+.6,.48,0,1.65,'#e5e4d8')
 rect(x-.52,x+.52,.51,.14,.86,'#28704b')
 rect(x-.4,x+.4,.52,1.03,1.46,'#27363b')
 for(const k of [-1,1]){
 line(P(x+k*.56,.6,1.44),P(x+k*.78,.6,.45),'#252d2b',F*.048/p[1])
 line(P(x+k*.78,.6,.45),P(x+k*.52,.6,.3),'#252d2b',F*.048/p[1])
 }
 }
 if(p[1]<7)return
 poly([P(-5,-2,4.2),P(5,-2,4.2),P(5,2,4.2),P(-5,2,4.2)],night?'#fff5ce':'#aaa898')
 rect(-5,5,2,4.18,5,'#e0dfd8')
 rect(-5,5,2,4.12,4.28,'#13724e')
 rect(-5,5,2,4.87,5.05,'#bf3a32')
 const [x,y]=P(0,2,4.39)
 g.fillStyle='#ae3028';g.textAlign='center';g.font='bold '+(.55*F/p[1])+'px sans-serif';g.fillText('PUMA',x,y)
 })
 continue
 }
 const metro=f.type==='metro',bus=f.type==='bus'
 if(!metro&&!bus)continue
 const p=view(f.l,f.t)
 if(f.transit&&f.transit!=='maseru-bridge'&&p[1]>4&&p[1]<65){
 // Ease into a bay, hold while passengers walk up, then leave.
 const clock=time%28
 const ease=t=>t*t*(3-2*t)
 const travel=clock<6?-11*(1-ease(clock/6)):clock>20?11*ease((clock-20)/8):0
 const bus=view(f.l+(-5+.25*travel)/M,f.t+(-5+.968*travel)/M)
 if(bus[1]>3)add(bus,()=>vehicle(g,pt,poly,bus,...normal({dx:.25,dz:.968}),0,travel,night,clock>=6&&clock<=20,'minibus',ease(Math.max(0,Math.min(1,(clock-6)*1.6,(20-clock)*1.6)))))
 for(let j=0;j<3;j++){
 const t=Math.max(0,(clock-10-j*1.7)/4.8)
 if(t>=1)continue
 const x=-3+j*.77,z=1.4,dx=-3.85-x,dz=-4.36-z,L=Math.hypot(dx,dz)
 pedestrian(view(f.l+(x+t*dx)/M,f.t+(z+t*dz)/M),390+j,...normal({dx:dx/L,dz:dz/L}),t?L/4.8:0,t?'commute':'idle')
 }
 for(let j=0;j<2;j++){
 const t=(clock-6.65-j*1.5)/7
 if(t<0||t>1)continue
 const dx=2.6+j*1.4,dz=-5.8,L=Math.hypot(dx,dz)
 pedestrian(view(f.l+(-3.85+t*dx)/M,f.t+(-4.36+t*dz)/M),415+j,...normal({dx:dx/L,dz:dz/L}),L/7,'shop')
 }
 for(let i=1;i<3;i++){
 const q=view(f.l+(-i*3.5-5)/M,f.t-5/M)
 if(q[1]>3)add(q,()=>vehicle(g,pt,poly,q,...normal({dx:.25,dz:.968}),i,0,night,false,'minibus'))
 }
 for(let i=3;i<5;i++)pedestrian(view(f.l+(i*.87-3)/M,f.t+.8/M),350+i,...normal({dx:0,dz:-1}),0,i===3?'call':'idle')
 }
 if(p[1]<1.8||p[1]>100)continue
 add(p,()=>{
 const [u,v]=pt(p),q=F/p[1]
 g.save();g.translate(u,v);g.scale(q,q)
 g.fillStyle=metro?'#235343':'#394856';g.fillRect(-.047,-3.27,.094,3.27)
 if(metro){
 for(const side of [-1,1]){
 g.fillRect(side*1.1-.04,-1,.08,1)
 g.fillRect(side*1.1-.32,-.99,.64,.06)
 }
 disc(0,-3.19,.39,'#1a3734');disc(0,-3.19,.345,'#ffd149')
 g.fillStyle='#16323d';g.textAlign='center';g.font='bold 0.48px sans-serif';g.fillText('M',0,-3.02)
 }else{
 g.fillStyle='#e9f1ed';g.fillRect(-.43,-2.57,.86,1.03)
 g.fillStyle='#186260';g.fillRect(-.43,-2.57,.86,.27)
 for(let i=0;i<5;i++)g.fillRect(-.34,-2.12+i*.105,.6,.026)
 disc(0,-3,.36,'#23568b');g.fillStyle='white';g.textAlign='center';g.font='bold 0.24px sans-serif';g.fillText(f.name?.toLowerCase().includes('taxi')?'TAXI':'BUS',0,-2.92)
 }
 if(p[1]<23&&f.name){
 g.fillStyle='#143b3c';g.fillRect(-1.15,-2.72,2.3,.29)
 g.fillStyle='white';g.font='bold 0.19px sans-serif';g.textAlign='center';g.fillText(f.name,0,-2.51,2.14)
 }
 g.restore()
 })
 }
 for(const ship of groups.ships){
 const p=view(...ship.p),[dx,dz]=normal(ship)
 if(p[1]<15||p[1]>300||Math.abs(p[0])*F>w*p[1]/2+F*13)continue
 queue.push([p[1],()=>{
 const P=(t,u,h)=>pt([p[0]+dx*t+dz*u,p[1]+dz*t-dx*u],h)
 const bob=.07*Math.sin(time*2+p[1])
 const side=p[0]*dz-p[1]*dx<0?2.25:-2.25
 for(let s of [-1,1])poly([P(-8,0,0),P(-21,s*(4+.35*Math.sin(time*4)),0),P(-10,s*2,0)],'#e4fafbb0')
 poly([P(-9,side,0),P(8,side,0),P(10,side,1.1+bob),P(-10,side,1.1+bob)],'#293e50')
 poly([P(-8,side,1),P(7,side,1),P(7,side,3+bob),P(-8,side,3+bob)],'#fff4de')
 for(let i=-8;i<7;i++)poly([P(i,side,1.4),P(i+.88,side,1.4),P(i+.88,side,2.7+bob),P(i,side,2.7+bob)],night?'#ffd57e':'#376378')
 const end=p[0]*dx+p[1]*dz<0?7:-8
 poly([P(end,-2.25,0),P(end,2.25,0),P(end,2.25,3+bob),P(end,-2.25,3+bob)],'#e8dcc9')
 }])
 }
 for(const site of groups.sites){
 // Forecourts follow each street wall. Distances are estimates in metres.
 const apron={
 'standard-bank':[.13,-11.1,-1,17,12],
 'library':[.27,-16,-1,21,17],
 'book-centre':[.14,-10,-1,19,5],
 'postbank':[.074,9.3,1,23,4.8],
 'ministry-kingsway':[.36,15,1,19,3.5],
 'nedbank':[.15,-10,-1,16,4]
 }[site.id]
 if(apron&&Math.hypot(site.x-camera.x,site.y-camera.y)*M<119){
 const [angle,start,dir,width,D]=apron,C=Math.cos(angle),S=Math.sin(angle)
 const place=(x,d)=>view(...ParisSites.local(site,C*x-S*(start+dir*d),S*x+C*(start+dir*d),M))
 const patch=(x,u,d,v,color)=>{
 const pts=clip([place(x,d),place(u,d),place(u,v),place(x,v)])
 if(pts.length>2)poly(pts.map(p=>pt(p)),color)
 }
 const lawn=site.id==='library',parking=site.id==='standard-bank'||site.id==='postbank'
 patch(-width,width,0,D,night?'#494544':'#c6b8a5')
 for(let x=-width;x<width;x+=2)patch(x,x+.035,0,D,'#64595666')
 if(lawn)for(const side of [-1,1]){
 patch(side*2,side*20,2,15,night?'#303a28':'#838c4c')
 patch(side*2,side*20,14.6,15,'#465629')
 }
 if(parking){
 const d=site.id==='postbank'?D+1:D-3
 patch(-width,width,d-2.7,d+2.7,night?'#36393c':'#88847e')
 for(let i=-4;i<=4;i++){
 const x=i*3.55
 const pts=clip([place(x-1,d-2.45),place(x+1,d+2.45),place(x+1.1,d+2.45),place(x-.9,d-2.45)])
 if(pts.length>2)poly(pts.map(p=>pt(p)),'#ede6d6')
 if(i===0||i===-1||i===2||i===4)continue
 const p=place(x+1.8,d)
 if(p[1]<3)continue
 const [dx,dz]=normal({dx:dir*S-.38*C,dz:-dir*C-.38*S})
 add(p,()=>vehicle(g,pt,poly,p,dx/1.07,dz/1.07,61+i,0,night,false,'parked'))
 }
 }
 if(!night)for(let j=0;j<5;j++){
 const t=(time*1.15+j*9)%(width*4),sign=t<2*width?1:-1
 pedestrian(place(sign>0?t-width:3*width-t,1.2+j%2*.66),230+j,...normal({dx:C*sign,dz:S*sign}),1.15,'walk')
 }
 if(lawn||parking||site.id==='ministry-kingsway')for(const x of [-width+1,width-1,...(lawn?[9,-8]:[])]){
 const p=place(x,lawn?10:3)
 if(p[1]<1)continue
 const [u,v]=pt(p),q=(lawn?5.6:7.4)*F/p[1]
 add(p,()=>{g.drawImage(ParisArt.crown(Math.abs(x)%6,false,night),u-q*.39,v-q,q*.78,q)})
 }
 }
 if(site.id==='sekhametsi'){
 const place=(x,z)=>view(...ParisSites.local(site,x,z,M))
  for(let z=0;z<15;z+=1.25){
 const band=clip([place(-34,z),place(34,z),place(34,z+1.25),place(-34,z+1.25)])
 poly(band.map(p=>pt(p)),night?'#3d414a':z<2?'#948f93':'#ddc6b5')
 if(band.length>2){
 g.strokeStyle='#806e6344';g.lineWidth=.7;g.stroke()
 }
 }
 for(let i=-20;i<=20;i++){
 const a=place(i*1.25,0),b=place(i*1.25,15)
 if(Math.min(a[1],b[1])>.6)line(pt(a),pt(b),'#75554d33',.62)
 }
 for(let x=-30;x<=30;x+=3){
 const p=place(x,12)
 if(Math.abs(x)<2||p[1]<.6)continue
 add(p,()=>{line(pt(p),pt(p,.92),'#b28938',Math.max(1,F*.1/p[1]));disc(...pt(p,.92),F*.055/p[1],'#fbe5a4')})
 }
 const totem=place(15,8)
 if(totem[1]>1)add(totem,()=>{
 const [x,y]=pt(totem),q=F/totem[1]
 g.fillStyle='#444451';g.fillRect(x-q,y-.24*q,2*q,.24*q)
 g.fillStyle=ParisArt.gradient(g,x,y,x,y-7*q,'#172544','#02679b')
 g.fillRect(x-q,y-7*q,2*q,6.76*q)
 disc(x,y-5.93*q,.58*q,'#153951');disc(x,y-5.93*q,.43*q,'#ad6242')
 })
 for(const x of [-2.4,2.4]){
 const p=place(x,5.5)
 add(p,()=>{line(pt(p),pt(p,10.4),'#8b939f',F*.09/p[1]);line(pt(p),pt(p,1.2),'#686976',F*.15/p[1]);disc(...pt(p,10.4),F*.065/p[1],'#d9dedb')})
 }
 if(!night)for(let i=0;i<7;i++){
 const t=(time*1.16+i*9)%68,dir=t<34?1:-1
 pedestrian(place((dir>0?t:68-t)-17,6.8+i%3),420+i,...normal({dx:dir*site.c,dz:dir*site.s}),1.16,i%2?'shop':'walk')
 }
 continue
 }
 if(site.id==='maseru-cathedral'){
 // Low masonry fence flanking the gate, as seen across the street.
 for(const side of [-1,1])for(let j=0;j<6;j++){
 const at=(x,y)=>pt(view(...ParisSites.local(site,side*(3+j*2.15+x),34,M)),y)
 const p=view(...ParisSites.local(site,side*(3+j*2.15),34,M))
 if(p[1]<3||p[1]>100)continue
 add(p,()=>{
 line(at(0,.2),at(2.15,.2),'#aa8c62',F*.4/p[1])
 for(let k=1;k<10;k++)line(at(k*.215,.38),at(k*.215,1.44),'#4d483e',Math.max(.6,F*.04/p[1]))
 for(const y of [.51,1.27])line(at(0,y),at(2.15,y),'#433f35',F*.066/p[1])
 line(at(0,0),at(0,1.68),'#c6aa78',F*.34/p[1])
 line(at(-.22,1.67),at(.22,1.67),'#ecdbb8',F*.14/p[1])
 })
 }
 }
 if(site.clearance){
 const R=Math.hypot(site.offset,site.d),ux=site.offset/R,uz=site.d/R
 const place=(along,across)=>view(...ParisSites.local(site,ux*(R-along)+uz*across,uz*(R-along)-ux*across,M))
 if(['sefika','central-bank','parliament','avani-lesotho','avani-maseru'].includes(site.id)){
 const slab=(a,b,x,X,col)=>{
 const outline=clip([place(a,x),place(a,X),place(b,X),place(b,x)])
 if(outline.length>2)poly(outline.map(p=>pt(p)),col)
 }
 const retail=site.id==='sefika'
 if(retail){
 slab(18,42,-15,17,night?'#35363b':'#83817c')
 for(let i=-4;i<=4;i++){
 const x=i*3.3
 slab(23,28,x,x+.12,'#f2eada')
 if(i<-1||i>0&&i<4){
 const p=place(25.5,x+1.65)
 if(p[1]>3)add(p,()=>vehicle(g,pt,poly,p,...normal({dx:1,dz:0}),31+i,0,night,false,'parked'))
 }
 }
 for(let i=0;i<10;i++)slab(19+1.45*i,19.73+1.45*i,-2,2,'#f2e9d9')
 }
 const begin=retail?34:18,end=retail?46:site.id==='central-bank'?48:39
 slab(begin,end,-3,3,night?'#65514d':'#cba389')
 for(let n=begin;n<end;n+=1.1)slab(n,n+.033,-3,3,'#79564388')
 for(const sign of [-1,1]){
 if(!retail){
 slab(begin+1,end-1,sign*3.2,sign*10,night?'#263225':'#7c884b')
 for(let i=begin+2;i<end-1;i+=1.25){
 const p=place(i,sign*(5+.3*Math.sin(i*7)))
 if(p[1]<1||p[1]>55)continue
 const [u,v]=pt(p),q=F/p[1]
 add(p,()=>{
 const leaf=ParisArt.crown(Math.floor(i)%6,false,night)
 const size=q*(1.38+.18*Math.sin(i*13))
 g.drawImage(leaf,0,0,leaf.width,leaf.height*.74,u-size*.5,v-size*.68,size,size*.71)
 })
 }
 }
 slab(begin,end,sign*3,sign*3.2,'#e2d2ad')
 for(let j=begin+1;j<end;j+=3){
 const p=place(j,sign*3.1)
 if(p[1]>1)add(p,()=>{
 line(pt(p),pt(p,.76),'#3d4141',.14*F/p[1])
 line(pt(p,.57),pt(p,.68),night?'#fff1ab':'#beba9e',.15*F/p[1])
 })
 }
 }
 }
 for(let i=site.id==='sefika'?4:0;i<6;i++){
 const p=place(23+Math.floor(i/2)*7,(i%2?1:-1)*(9+i*.8))
 if(p[1]<1||p[1]>105)continue
 const [u,v]=pt(p),q=(5+i%3)*F/p[1]
 g.beginPath();g.ellipse(u,v,q*.31,q*.054,0,0,Math.PI*2);g.fillStyle='#27362732';g.fill()
 add(p,()=>g.drawImage(ParisArt.crown(i,false,night),u-q*.39,v-q,q*.78,q))
 }
 const seed=Math.abs(Math.round(site.x+site.y))
 if(site.id==='airport'||site.id==='qmmh'){
 const airport=site.id==='airport',dist=airport?46:42
 const p=place(dist,0),P=(u,h,d=0)=>pt(place(dist+d,u),h)
 if(p[1]>5&&Math.abs(p[0])<p[1]+8)add(p,()=>{
 for(const u of [-7,-4,4,7])line(P(u,0),P(u,3.7),'#878587',F*.39/p[1])
 poly([P(-8,3.7),P(8,3.7),P(8,3.7,7),P(-8,3.7,7)],'#716d68')
 poly([P(-8,3.65),P(8,3.65),P(8,4.8),P(-8,4.8)],airport?'#22465c':'#f6f5ea')
 const [u,v]=P(0,4)
 g.fillStyle=airport?'white':'#216257';g.textAlign='center';g.font='bold '+Math.max(5,.64*F/p[1])+'px sans-serif'
 g.fillText(airport?'MOSHOESHOE I   •   MASERU':'QUEEN MAMOHATO MEMORIAL HOSPITAL',u,v,15*F/p[1])
 })
 }
 const college=['lce','lerotholi','lesotho-high','nul'].includes(site.id)
 if(college){
 const G=(x,y)=>pt(place(29,x),y)
 const post=place(29,0)
 if(post[1]>4&&Math.abs(post[0])<post[1]+5)add(post,()=>{
 for(const x of [-3.3,3.3])line(G(x,0),G(x,3.8),'#ab8158',F*.48/post[1])
 poly([G(-3.9,3.5),G(3.9,3.5),G(3.9,4.3),G(-3.9,4.3)],'#ece0bc')
 if(site.id==='nul')poly([G(-4.2,4.3),G(4.2,4.3),G(0,6.8)],'#b8754f')
 const [u,v]=G(0,3.78)
 g.fillStyle='#203741';g.textAlign='center';g.font='bold '+Math.max(5,.46*F/post[1])+'px sans-serif'
 g.fillText(site.maseruName.split(' ·')[0].toUpperCase(),u,v,7*F/post[1])
 })
 if(!night)for(let j=0;j<4;j++){
 const phase=(time*1.16+j*8)%32,dir=phase<16?1:-1
 pedestrian(place(23+(dir>0?phase:32-phase),j-1.5),460+j,...normal({dx:-dir*ux,dz:-dir*uz}),1.16,'commute')
 }
 }
 if(!night)for(let j=0;j<(college?9:4+seed%3);j++){
 const speed=.88+(seed+j)%5*.12,phase=(time*speed+j*6.3+seed)%32,dir=phase<16?1:-1
 const p=place(site.id==='sefika'?32+j*1.45:22+j*2.35,(dir>0?phase:32-phase)-8)
 pedestrian(p,seed%250+j,...normal({dx:dir*uz,dz:-dir*ux}),speed,'walk')
 }
 if(!night){
 const side=seed%2?1:-1
 for(let i=0;i<2;i++){
 const p=place(site.id==='sefika'?37:27,side*(3+i*1.24)),dir=side*(i?-1:1)
 pedestrian(p,seed%180+i+50,...normal({dx:dir*uz,dz:-dir*ux}),0,i?'idle':college?'call':'shop')
 }
 }
 continue
 }
 if(site.id.startsWith('limkokwing')){
 const mp=site.id==='limkokwing-mp'
 for(const [x,z,height] of mp?[[3,22,4],[23,22,4.5],[3,9,5],[23,9,4]]:[[-17,-.7,1.3],[-12,0,.95]]){
 const p=view(...ParisSites.local(site,x,z,M))
 if(p[1]<1||p[1]>100)continue
 const [u,v]=pt(p),q=height*F/p[1]
 add(p,()=>g.drawImage(ParisArt.crown(Math.abs(x)%6,false,night),u-q*.36,v-q,q*.72,q))
 }
 if(!night)for(let j=0;j<(mp?6:3);j++){
 const t=(time*.96+j*3.8)%20,dir=t<10?1:-1
 const d=dir===1?t:20-t
 const p=view(...ParisSites.local(site,mp?8+d:-20+d,mp?26+j%3:2.1+j%2*.46,M))
 pedestrian(p,180+j,...normal({dx:dir*site.c,dz:dir*site.s}),.96,'walk')
 }
 continue
 }
 const mall=site.id.endsWith('-mall')
 if(site.id==='arc'||site.maseruName&&!mall)continue
 const z=mall?(site.id==='pioneer-mall'?-86:15):site.id==='louvre'?35:site.id==='montmartre'?51:88
 const visitor=(u,v,id,speed,action,dx,dz)=>{
 const p=view(...ParisSites.local(site,u,v,M))
 pedestrian(p,id,...normal({dx:dx*site.c-dz*site.s,dz:dx*site.s+dz*site.c}),speed,action)
 }
 for(let j=0;j<(night?3:groups.hour<9?10:22);j++){
 const dir=j%2?1:-1,speed=1.06+j%5*.09
 const u=dir*((j*11.7+time*speed)%48-24)
 visitor(u+(site.id==='pioneer-mall'?30:0),z+(j*7)%(site.id==='maseru-mall'?6:mall?10:16),134+j,speed,'walk',dir,0)
 }
 if(mall){
 const pioneer=site.id==='pioneer-mall'
 // Walk to an entrance, spend time inside, then leave along the opposite side.
 if(!night)for(let k=0;k<4;k++){
 const t=(time+k*8)%32
 if(t>=12&&t<20)continue
 const entering=t<12,d=entering?12-t:t-20
 visitor((pioneer?30:-2.5)+(entering?-.68:.68),pioneer?-75.3-d:11.6+d,528+k,1,entering?'commute':'shop',0,(pioneer?1:-1)*(entering?1:-1))
 }
 // Parking bays and covered walkway on the entrance side of each footprint.
 const slab=(u,v,U,V,color)=>{
 const corners=[[u,v],[U,v],[U,V],[u,V]].map(([a,b])=>view(...ParisSites.local(site,(pioneer?30:-2.5)+a,pioneer?-72-b:10+b,M)))
 if(corners.every(p=>p[1]>.5&&p[1]<150))poly(corners.map(p=>pt(p)),color)
 }
 if(!pioneer){
 // Draw brick courses in perspective for the forecourt.
 const rand=ParisArt.rng(82)
 for(let i=0;i<22;i++)slab(-19,i,19,i+1,'#b28e78')
 for(let j=0;j<26;j++){
 const v=10+j*.44
 slab(-14,v,14,v+.023,'#75584d88')
 for(let i=-9;i<9;i++){
 const u=i*.76+(j%2)*.38
 slab(u,v,u+.74,v+.42,rand()>.5?'#d5ad9144':'#734e4122')
 }
 }
 slab(-9,0,9,11,'#382d2966')
 for(const [l,r] of [[-14,1.5],[4.4,14]]){
 slab(l,12,r,13.25,'#784c3d')
 slab(l,12.12,r,13.12,'#5d5341')
 for(let i=l+.1;i<r;i+=.31){
 const p=view(...ParisSites.local(site,i-2.5,22.8,M))
 if(p[1]<1||p[1]>55)continue
 const [u,v]=pt(p),q=F/p[1],h=.12+rand()*.29
 for(let k=-3;k<=3;k++)line([u,v],[u+q*k*.07,v-q*h*(1-.06*k*k)],k%2?'#979352':'#66692e',Math.max(1,q*.036))
 }
 }
 for(const [i,u] of [-12,-8,-4,-1.8,4.7,8.2,12].entries()){
 const p=view(...ParisSites.local(site,u-2.5,21.9-i%2*2,M))
 if(p[1]<1||p[1]>110)continue
 const [a,b]=pt(p),q=F/p[1],h=3.4+i%3*.27
 add(p,()=>g.drawImage(ParisArt.crown(i,false,night),a-1.36*q,b-h*q,2.72*q,h*q))
 }
 continue
 }
 slab(-23,0,23,21,'#716c654d')
 slab(-15,0,15,4,'#25273255')
 for(let k of [-1,1])for(let j=2;j<=6;j++){
 const u=3.2*k*(j-.5),v=15.5
 slab(u,v,u+.13,v+5,'#fffbe2d9')
 }
 for(let i of [-5,-4,-3,3,4,5]){
 const p=view(...ParisSites.local(site,30+i*3.2,-90,M))
 if(p[1]<4||p[1]>100)continue
 const [dx,dz]=normal({dx:-site.s,dz:site.c})
 add(p,()=>vehicle(g,pt,poly,p,dx,dz,55+i,0,night,false,'parked'))
 }
 continue
 }
 if(night)continue
 visitor(6,z+13,71,0,'photo',0,-1)
 visitor(-8,z+6,76,0,'chat',1,0)
 visitor(-6.8,z+6,80,0,'wave',-1,0)
 }
 for(const actor of groups.life.people){
 const p=view(...actor.p)
 if(p[1]<2||p[1]>110||Math.abs(p[0])>p[1]*w/(2*F)+.8)continue
 pedestrian(p,actor.id,...normal(actor),actor.speed,actor.action)
 }
 for(const car of groups.life.cars){
 const p=view(...car.p)
 if(p[1]>half(car)+.6&&Math.abs(p[0])<p[1]*w/(2*F)+half(car)+1)add(p,()=>vehicle(g,pt,poly,p,...normal(car),car.id,car.d,night,car.v<.2&&car.kind!=="parked",car.kind,car.kind==='minibus'&&car.depart>time&&car.v<.15?Math.min(1,(car.depart-time)*2,(4+time-car.depart)*2):0,groups.maseru,car.turn&&Math.floor(time*2.4)%2?car.turn:0))
 }
 for(const light of groups.life.signals){
 const p=view(...light.p),[dx,dz]=normal(light),r=light.r
 const at=(u,v)=>[p[0]+dx*u+dz*v,p[1]+dz*u-dx*v]
 if(p[1]<-10||p[1]>120)continue
 for(let v=-r+.28;v<r-.44;v+=.85){
 const stripe=clip([at(-1.35,v),at(1.35,v),at(1.35,v+.46),at(-1.35,v+.46)])
 poly(stripe.map(a=>pt(a)),night?'#959da4':'#eee8d8')
 }
 if(groups.maseru){
 for(const sign of [-1,1]){
 const x=sign*2.45
 const stripe=clip([at(x,.15*sign),at(x,sign*(r-.2)),at(x+sign*.35,sign*(r-.2)),at(x+sign*.35,.15*sign)])
 poly(stripe.map(p=>pt(p)),night?'#878885':'#f3eddb')
 const kerb=sign*(r+.26)
 const pad=clip([at(-1,kerb),at(1,kerb),at(1,kerb+sign*.78),at(-1,kerb+sign*.78)])
 poly(pad.map(p=>pt(p)),night?'#81715a':'#d6a454')
 }
 }
 const pole=at(-1.65,(groups.maseru?-1:1)*(r+.45))
 if(pole[1]<1)continue
 add(pole,()=>{
 const [u,v]=pt(pole),q=F/pole[1]
 g.save();g.translate(u,v);g.scale(q,q);g.fillStyle='#262a2c'
 g.fillRect(-.042,-2.9,.084,2.9);g.fillRect(-.18,-3.25,.36,.92)
 if(groups.maseru){
 g.fillStyle='#dfac26';g.fillRect(-.05,-2.3,.1,2.3)
 g.fillStyle='#383836';for(let i=0;i<3;i++)g.fillRect(-.054,-.24-i*.34,.108,.16)
 }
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
 if(groups.maseru&&groups.sites.some(site=>site.id==='lesotho-high'&&Math.hypot(tree.l-site.x,tree.t-site.y)*M<48))continue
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
 // Reuse projected façades only while stationary. Preserve depth order with people and cars.
 const frame=[camera.x,camera.y,camera.a,aim,w,h,night,M,horizon,groups.b.length].join('/')
 const stationary=frame===wallFrame
 if(!stationary){wallFrame=frame;panels.clear();wallPixels=0;visibleWalls=new WeakMap()}
 const cover=new Float32Array(Math.ceil(w)).fill(Infinity)
 for(let f of groups.b){
 if(f.v>=58&&f.l>ex-215&&f.r<ex+215&&f.t>ey-215&&f.b<ey+215)continue
 const height=Math.max(2,f.v),seed=Math.abs(Math.floor(f.l+f.t))
 const face=groups.maseru?['#c58c66','#d7b286','#ddd5ba','#a67554','#decda8'][seed%5]:['#e9d6b9','#d3bfa7','#dfd7c7','#bba990','#d5c8b8'][seed%5]
 for(let a of f.rings)for(let i=2;i<a.length;i+=2){
 const known=visibleWalls.get(a)
 if(stationary&&known&&!known.has(i))continue
 if(!known)visibleWalls.set(a,new Set())
 let A=view(a[i-2],a[i-1]),B=view(a[i],a[i+1])
 if(Math.max(A[1],B[1])<.4||Math.min(A[1],B[1])>260)continue
 if(A[0]*B[0]>0&&Math.min(Math.abs(A[0]),Math.abs(B[0]))>Math.max(A[1],B[1])*w/(2*F)+8)continue
 let n=Math.max(1,Math.ceil(Math.hypot(A[0]-B[0],A[1]-B[1])/3.5))
 for(let j=0;j<n;j++){
 let L=mix(A,B,j/n),R=mix(A,B,(j+1)/n)
 if(Math.max(L[1],R[1])<=.4)continue
 if(L[1]<.4)L=mix(L,R,(.4-L[1])/(R[1]-L[1]))
 if(R[1]<.4)R=mix(R,L,(.4-R[1])/(L[1]-R[1]))
 let p=mix(L,R,.5)
 const x1=pt(L)[0],x2=pt(R)[0]
 if(Math.min(x1,x2)>=w||Math.max(x1,x2)<=0)continue
 const wall={a,i,lo:Math.max(0,Math.floor(Math.min(x1,x2))),hi:Math.min(cover.length-1,Math.floor(Math.max(x1,x2))),top:Math.min(pt(L,height)[1],pt(R,height)[1]),edge:Math.max(pt(L,height)[1],pt(R,height)[1])}
 const variant=(seed%4)*3+j%3
 if((variant%4===3||groups.maseru&&j===0&&i===2)&&p[1]<42)visibleWalls.get(a).add(i)
 wall.variant=variant
 wall.bottom=Math.max(pt(L)[1],pt(R)[1]);wall.roof=Math.min(pt(L,height+1.6)[1],pt(R,height+1.6)[1])
 // Coordinate the door opening and a short approach from the pavement.
 let door=0
 if(f.use?.[0]!=='industrial'&&(paris&&variant%4===3||groups.maseru&&j===0&&i===2)&&height>=5&&p[1]>3&&p[1]<42&&Math.abs(p[0])<p[1]*w/F){
 const dx=R[0]-L[0],dz=R[1]-L[1],len=Math.hypot(dx,dz)
 if(len>2.2){
 const k=night?23:(time+(seed+i*3+j*7)%24)%24
 door=Math.max(0,Math.min(1,2-Math.min(Math.abs(k-2),Math.abs(k-13))))
 if(k<2||k>=13&&k<15){
 const out=k>=13?1:-1,d=.15+Math.abs(k-(out>0?13:2))*.92
 const sign=Math.sign(dx*p[1]-dz*p[0]),u=sign*dz/len,v=-sign*dx/len
 pedestrian([p[0]+u*d,p[1]+v*d],seed+j,u*out,v*out,.92,'walk')
 }
 }
 }
 wall.dynamic=door>0
 add(p,()=>{
 function panel(u,v,lo,hi,col){
 let l=mix(L,R,u),r=mix(L,R,v)
 poly([pt(l,lo),pt(r,lo),pt(r,hi),pt(l,hi)],col)
 }
 if(paris&&height>=5&&p[1]<145){
 let floors=Math.min(9,Math.max(2,Math.round(height/3.3)))
 const cv=ParisArt.bay(variant,floors,night)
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
 if(door>0){
 panel(.49-door*.23,.51+door*.23,0,height/floors*.61,night?'#bb8448':'#211f1c')
 panel(.48-door*.2,.5-door*.18,0,height/floors*.59,'#e1ab70')
 }
 if(floors>3&&j%3===0){
 panel(.4,.75,height,height+1.18,'#8f8173');panel(.36,.8,height+1.18,height+1.4,'#5b4b40')
 }
 return
 }
 if(f.use?.[0]==='industrial'){
 panel(0,1,0,height,night?'#38424c':'#aaa9a2')
 panel(0,1,0,.85,night?'#29313b':'#8d6854')
 panel(0,1,height-.4,height+.08,'#456474')
 panel(.02,.06,0,height,'#6a7275')
 if(p[1]<80){
 if(j%6===2){
 const top=Math.min(height-.48,3.8)
 panel(.09,.92,0,top,'#374855')
 for(let y=.2;y<top;y+=.25)panel(.1,.91,y-.06,y,'#7d8a90')
 }else{
 panel(.14,.91,height-1.55,height-.68,night?'#ecca92':'#394d54')
 for(const k of [.33,.52,.71])panel(k,k+.028,height-1.55,height-.68,'#bac3bf')
 }
 }
 return
 }
 if(groups.maseru&&height<=6&&f.r-f.l<60&&f.b-f.t<60){
 const C=view((f.l+f.r)/2,(f.t+f.b)/2)
 if(C[1]>.6){
 const roof=['#944b36','#728189','#b8ada2','#555f69'][seed%4]
 const peak=pt(C,height+.64+seed%4*.4)
 poly([pt(L,height-.42),pt(R,height-.42),peak],roof)
 if(i%4)poly([pt(L,height-.42),pt(R,height-.42),peak],'#1b20273d')
 if(p[1]<32)for(let k=0;k<14;k++)line(pt(mix(L,R,k/14),height-.42),peak,'#ffffff24',.6)
 }
 }
 panel(-.006,1.006,0,height,night?'#414854':face)
 panel(0,1,height-.7,height+.25,groups.maseru?['#984e3d','#718081','#a09c8e','#526678'][seed%4]:'#52606b')
 if(groups.maseru&&p[1]<50){
 if(height<=6){
 panel(0,1,height-.83,height-.71,'#493c3288')
 panel(.035,.06,.32,height-.69,'#b3b3a9')
 panel(.025,.074,.29,.48,'#757c78')
 panel(.02,.08,height-.98,height-.84,'#747872')
 }
 for(let h=.6;h<height-.7;h+=.22)panel(0,1,h,h+.012,'#69362142')
 }
 panel(0,1,0,.55,'#928a7f')
 if(p[1]<95)for(let floor=0;floor<Math.min(24,Math.floor(height/3));floor++){
 let y=floor*3
 panel(0,1,y+2.88,y+3,'#ac9e88')
 panel(.21,.79,y+.49,y+2.6,'#f8f0db')
 panel(.25,.75,y+.63,y+2.49,night&&(floor+seed+j)%3?'#ffda87':'#415662')
 panel(.49,.51,y+.63,y+2.49,'#d7d4c8')
 if(groups.maseru&&p[1]<48){
 panel(.24,.76,y+1.98,y+2.04,'#d9d8c9')
 panel(.19,.81,y+.42,y+.52,'#756452')
 panel(.19,.81,y+.52,y+.59,'#e9dbba')
 if(seed%3===1)for(let n=0;n<5;n++)panel(.27+n*.11,.28+n*.11,y+.62,y+2.49,'#25282b')
 if(!floor&&seed%3===0){
 panel(0,1,2.46,2.75,'#574b41')
 panel(0,1,2.72,2.86,'#b98461')
 panel(.02,.05,0,2.5,'#685e51')
 }
 }
 if(floor===0&&j%3===0){panel(.17,.83,0,2.5,'#201f1a');panel(.17,.83-door*.64,0,2.5,'#29473f');panel(.05,.95,2.3,2.7,'#914836')}
 }
 if(f.use&&p[1]<65){
 const [type,name]=f.use
 if(type==='church'){
 panel(.32,.68,.8,2.6,'#e4d3ac')
 panel(.35,.65,.9,2.57,'#41546b')
 panel(.48,.52,.91,2.58,'#e4d3ac')
 panel(.32,.68,1.97,2.04,'#e4d3ac')
 if(j===Math.floor(n/2)){
 panel(.465,.535,height-.2,height+1.32,'#56463c')
 panel(.35,.65,height+.8,height+.99,'#56463c')
 }
 }else if(type==='school'){
 panel(0,1,0,.52,'#325957')
 panel(.12,.88,.96,2.32,'#304452')
 for(let k=0;k<=5;k++)panel(.12+k*.15,.14+k*.15,.96,2.32,'#dedac6')
 panel(.12,.88,1.91,1.96,'#dedac6')
 }else{
 panel(.05,.95,.14,2.25,night?'#edb666':'#3a535c')
 for(let k=0;k<=3;k++)panel(.045+k*.3,.066+k*.3,.14,2.25,'#c5c7b9')
 for(let k=0;k<9;k++)panel(k/9,(k+1)/9,2.24,2.62,k%2?'#e9dcc4':'#a54330')
 }
 if(name&&j===Math.floor(n/2)&&p[1]<40){
 const [x1,y1]=pt(L,2.9),[x2,y2]=pt(R,2.9),width=Math.abs(x2-x1)
 if(width>32){
 panel(.01,.99,2.64,3.18,'#234448')
 g.save();g.translate((x1+x2)/2,(y1+y2)/2);g.rotate(Math.atan((y2-y1)/(x2-x1)))
 g.fillStyle='#fff7de';g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+Math.max(5,F*.29/p[1])+'px sans-serif'
 g.fillText(name.toUpperCase(),0,0,width*.92);g.restore()
 }
 }
 }
 },wall)
 }
 }}
 const tower=view(ex,ey)
 if(paris&&tower[1]>65&&tower[1]<550)queue.push([tower[1],()=>ironwork(g,view,pt,line,poly,ex,ey,M,F,night,time)])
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
 for(const site of groups.sites){
 const center=view(site.x,site.y)
 if(center[1]<-site.r||center[1]>490)continue
 if(site.maseruName&&Math.abs(center[0])>site.r*1.5+(center[1]+site.r*1.5)*w/(2*F))continue
 const front=GreaterMaseru[site.id]?.view?.slice(2,4)??(site.id==='sekhametsi'?[0,0]:site.id==='limkokwing'?[-15,-.7]:site.id==='limkokwing-mp'?[13,24]:site.id==='pioneer-mall'?[30,-75]:site.id==='maseru-mall'?[-2,10]:null)
 const depth=site.id==='maseru-cathedral'?view(...ParisSites.local(site,0,20,M))[1]:site.id==='sefika'?view(...ParisSites.local(site,-7,0,M))[1]:site.clearance&&['qmmh','airport','nul','lesotho-high'].includes(site.id)?center[1]-Math.max(1,Math.hypot(site.offset,site.d)-51):front?view(...ParisSites.local(site,...front,M))[1]:center[1]-site.r*.6
 queue.push([depth,()=>ParisSites.draw(g,site,M,(x,y,h)=>{
 const p=view(x,y)
 return p[1]>.5?[...pt(p,h),p[1]]:null
 },1,(x,y)=>view(x,y)[1],night,site.maseruName?{key:[camera.x,camera.y,camera.a,F,horizon,w,h,M].join(),w,h}:null)])
 }
 queue.sort((a,b)=>b[0]-a[0])
 // Walk front to back to exclude completely occluded wall spans.
 for(let i=queue.length-1;i>=0;i--){
 const wall=queue[i][2]
 if(!wall)continue
 let visible=false
 for(let k=wall.lo;k<=wall.hi;k++)if(cover[k]>wall.top){visible=true;break}
 if(!visible){queue[i][1]=null;continue}
 visibleWalls.get(wall.a).add(wall.i)
 for(let k=wall.lo+1;k<wall.hi;k++)cover[k]=Math.min(cover[k],wall.edge)
 }
 for(let [,paint,wall] of queue){
 if(!paint)continue
 if(!stationary||!wall||wall.dynamic){paint();continue}
 const key=[wall.lo,wall.hi,wall.top,wall.bottom,wall.variant].join('/')
 const entry=panels.get(key)
 if(entry){g.drawImage(entry.cv,entry.x,entry.y);continue}
 const x=Math.max(0,wall.lo-3),y=Math.max(0,Math.floor(wall.roof)-3)
 const width=Math.min(w,wall.hi+5)-x,height=Math.min(h,Math.ceil(wall.bottom)+3)-y
 if(width<5||height<3||wallPixels+width*height>1600000||panels.size>=300){paint();continue}
 const cv=document.createElement('canvas');cv.width=width;cv.height=height
 const screen=g
 g=cv.getContext('2d');g.translate(-x,-y)
 paint()
 g=screen;g.drawImage(cv,x,y)
 panels.set(key,{cv,x,y});wallPixels+=width*height
 }
 if(!night){
 const haze=g.createRadialGradient(w*.52,H,0,w*.52,H,w*.4)
 haze.addColorStop(0,'#ffefd435');haze.addColorStop(1,'#fff0da00')
 g.fillStyle=haze;g.fillRect(0,0,w,h)
 }
 g.fillStyle='rgba(251,124,49,'+warm*.14+')';g.fillRect(0,0,w,h)
 g.fillStyle='rgba(5,17,46,'+dark*.38+')';g.fillRect(0,H,w,h-H)
 if(rain&&groups.maseru){
 // Close splashes spread out on the ground plane before fading.
 for(let i=0;i<42;i++){
 const t=(time*2.3+i*.613)%1
 const y=h*.85+h*.15*(.23+.76*((i*79)%43)/43)
 const x=(i*213.7+Math.floor(time*2.3+i*.613)*61)%w
 const r=(y-horizon)/eye*.038*t
 if(r<.6||y<0)continue
 g.beginPath();g.ellipse(x,y,r,r*.24,0,0,Math.PI*2)
 g.strokeStyle='rgba(218,235,246,'+(.44*(1-t))+')';g.lineWidth=.82;g.stroke()
 }
 }
 if(rain){g.fillStyle='#1729423d';g.fillRect(0,0,w,h);g.strokeStyle='#fff8';for(let i=0;i<180;i++){const speed=.55+(i*7%23)/22,u=(i*i*13.75+time*50*speed)%w,v=(i*247.327+time*320*speed)%h;line([u,v],[u+2*speed,v+10*speed],'#eee7',.72)}}
}
return {start,drag,move,render,flow,indexRoads,follow}
})()
