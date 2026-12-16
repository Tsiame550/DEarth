// A horizontal perspective camera. Local distances are metres, headings run
// clockwise from north. Street placement uses the same lines as the overhead view.
const Eye=(()=>{
let camera=null,aim=0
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
 camera={x:ex+117/M,y:ey+120/M,a:-.773,M};aim=.26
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
 const sky=g.createLinearGradient(0,0,0,H)
 sky.addColorStop(0,night?'#0c162b':'#72b5e4');sky.addColorStop(1,night?'#40516a':'#fff1d7')
 g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle=night?'#26323b':'#c8bfac';g.fillRect(0,H,w,h-H)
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
 poly(clip(ring).map(p=>pt(p)),k==='l'?'#819752':'#5798ae')
 }
 const queue=[]
 function add(p,paint){
 if(p[1]>.6&&p[1]<260&&Math.abs(p[0])*F<w*p[1]*.55+F*5)queue.push([p[1],paint])
 }
 function pedestrian(p,seed){
 if(p[1]<2.2)return
 add(p,()=>{
 let [u,v]=pt(p),q=F/p[1],step=Math.sin(time*6+seed)*.19
 g.save();g.translate(u,v);g.scale(q,q);g.lineCap='round'
 for(let d of [-1,1]){
 line([d*.09,-.79],[d*(.1+step),-.05],'#283644',.14)
 line([d*.19,-1.29],[d*(.26-step*.5),-.78],'#ab7659',.1)
 }
 line([0,-1.26],[0,-.9],['#d25838','#385977','#e8ae4c','#37655f'][seed%4],.42)
 disc(0,-1.56,.15,'#bc8967');disc(-.01,-1.64,.125,'#372d29')
 g.restore()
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
 poly(clip([side(A,r),side(B,r),side(B,-r),side(A,-r)]).map(p=>pt(p)),edge?'#d5cbbb':f.v<4?'#e0ceac':night?'#283040':'#7e8386')
 if(edge)continue
 if(f.v>=6)for(let j=(8-base%8)%8;j<len;j+=8){
 const p=mix(A,B,j/len),q=mix(A,B,Math.min(1,(j+3)/len))
 if(Math.min(p[1],q[1])>1)line(pt(p),pt(q),'#f2ead7',Math.max(.5,F*.09/p[1]))
 }
 for(let j=0;j<Math.min(12,Math.ceil(length/19));j++){
 let d=(time*1.25+seed+j*19)%length-base
 if(d>=0&&d<len)pedestrian(side(mix(A,B,d/len),f.v<4?0:(j%2?-1:1)*(r+.75)),seed+j)
 }
 if(f.v>=6&&length>16){
 let d=(time*6+seed)%length-base
 if(d>=0&&d<len){
 let p=side(mix(A,B,d/len),1.6)
 if(p[1]>2)add(p,()=>{
 const [u,v]=pt(p),q=F/p[1]
 g.save();g.translate(u,v);g.scale(q,q);g.fillStyle='#222';g.fillRect(-.86,-.47,1.72,.47)
 g.fillStyle=['#dde1df','#344959','#923b32','#b6ac98'][seed%4]
 g.fillRect(-.93,-.96,1.86,.76);g.fillRect(-.7,-1.42,1.4,.65)
 g.fillStyle='#273c48';g.fillRect(-.61,-1.32,1.22,.4)
 for(let k of [-1,1]){g.fillStyle='#f65f42';g.fillRect(k*.7-.15,-.76,.3,.14)}
 g.fillStyle='#fdf5da';g.fillRect(-.26,-.56,.52,.15);g.restore()
 })
 }}
 }}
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
 if(tower[1]>65&&tower[1]<550)queue.push([tower[1],()=>{
 const p=(d,y)=>pt([tower[0]+d,tower[1]],y),levels=[[0,68],[57,40],[115,21],[180,10],[276,5],[300,3],[330,.4]]
 for(let i=1;i<levels.length;i++){
 let [y,r]=levels[i-1],[Y,R]=levels[i]
 for(let d of [-1,1]){
 let point=(t,k)=>p(d*(r+t*(R-r))*(1+k*.16),y+t*(Y-y))
 for(let k of [-1,1]){
 line(point(0,k),point(1,k),'#5c4232',2)
 for(let j=0;j<10;j++)line(point(j/10,k),point((j+1)/10,-k),'#79533c',1.2)
 }}
 if([57,115,276].includes(Y))line(p(-R*1.24,Y),p(R*1.24,Y),'#412f28',F*5/tower[1])
 }
 }])
 queue.sort((a,b)=>b[0]-a[0])
 for(let [,paint] of queue)paint()
 if(rain){g.strokeStyle='#fff8';for(let i=0;i<180;i++){let u=(i*131+time*50)%w,v=(i*245+time*320)%h;line([u,v],[u+2,v+11],'#eee9',1)}}
}
return {start,drag,move,render}
})()
