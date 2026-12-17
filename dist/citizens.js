// Close-range pedestrians. Metres, Y up, +Z forward. The animator is also
// used by the lightweight crowd renderer, so both models have the same stride.
import {human} from './pedestrians.js'
export {human}
const tau=2*Math.PI, sin=Math.sin,cos=Math.cos
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const muted=(c,k)=>((c>>16)*k|0)<<16|(((c>>8)&255)*k|0)<<8|((c&255)*k|0)
const norm=([x,y,z])=>{const n=Math.hypot(x,y,z)||1;return [x/n,y/n,z/n]}
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const pale=0xede6d5,ink=0x20232a
export function mesh(id,action,t,speed,fine=true){
 const rig={legs:[],arms:[]},props=[]
 function part(kind,c,x,y,z,w,h,d){
 if(kind==='block'&&(w>.09||d>.065)&&y<1.85)props.push([c,x,y,z,w,h,d])
 if(kind==='rod')props.push([c,x,y,z,2*w,h,2*d])
 }
 human({rig,part,limb(){}},id,action,t,speed,true)
 const {skin,shirt,pant,locks,shoe,hips,sway,lean,clothesWidth:W,head,shoulder,turn,tilt,chat}=rig
 const points=[],faces=[],N=fine?12:8
 const point=p=>points.push(p)-1
 function quad(a,b,c,d,color){
 faces.push([a,b,c,color],[a,c,d,color])
 }
 function join(a,b,color){
 for(let i=0;i<a.length;i++){
 const j=(i+1)%a.length
 quad(a[i],a[j],b[j],b[i],color)
 }}
 function cap(a,col,reverse=false){
 for(let i=1;i<a.length-1;i++)faces.push(reverse?[a[0],a[i+1],a[i],col]:[a[0],a[i],a[i+1],col])
 }
 const identity=p=>p
 // Cross sections are listed from bottom to top with optional material changes.
 function loft(rows,col,n=N,transform=identity){
 let prev
 for(const [x,y,z,rx,rz,paint=col] of rows){
 const next=[]
 for(let j=0;j<n;j++){
 const a=j*tau/n
 next.push(point(transform([x+rx*sin(a),y,z+rz*cos(a)])))
 }
 if(prev)join(prev,next,paint)
 else cap(next,col,true)
 prev=next
 }
 cap(prev,col)
 }
 function oval(c,x,y,z,w,h,d,tr=identity,n=6){
 loft([[x,y-h,z,w*.32,d*.32],[x,y-h*.55,z,w*.84,d*.84],[x,y+h*.34,z,w,d],[x,y+h,z,w*.36,d*.36]],c,n,tr)
 }
 function box(col,x,y,z,w,h,d,tr=identity){
 const ring=s=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>point(tr([x+u*w/2,y+s*h/2,z+v*d/2])))
 const a=ring(-1),b=ring(1);join(a,b,col);cap(a,col,true);cap(b,col)
 }
 function tube(a,b,r,R,col,n=7){
 const axis=norm(b.map((x,i)=>x-a[i]))
 const u=norm(cross(axis,Math.abs(axis[2])>.85?[1,0,0]:[0,0,1])),v=cross(u,axis)
 const ring=(p,w)=>Array.from({length:n},(_,j)=>{
 const s=w*sin(tau*j/n),c=w*cos(tau*j/n)
 return point([p[0]+u[0]*s+v[0]*c,p[1]+u[1]*s+v[1]*c,p[2]+u[2]*s+v[2]*c])
 })
 const p=ring(a,r),q=ring(b,R);join(p,q,col);cap(p,col);cap(q,col,true)
 }
 // Link adjacent sections with shared rings instead of separate capped cylinders.
 function sweep(rows,n=8){
 let prev
 for(let i=0;i<rows.length;i++){
 const [p,r,color]=rows[i],a=rows[Math.max(0,i-1)][0],b=rows[Math.min(rows.length-1,i+1)][0]
 const axis=norm(b.map((x,k)=>x-a[k]))
 const u=norm(cross(axis,Math.abs(axis[0])>.94?[0,0,1]:[1,0,0])),v=cross(u,axis)
 const ring=[]
 for(let j=0;j<n;j++){
 const s=r*sin(tau*j/n),c=r*cos(tau*j/n)
 ring.push(point([p[0]+u[0]*s+v[0]*c,p[1]+u[1]*s+v[1]*c,p[2]+u[2]*s+v[2]*c]))
 }
 if(prev)join(prev,ring,color)
 else cap(ring,color,true)
 prev=ring
 }
 cap(prev,rows.at(-1)[2])
 }
 const waist=[sway,hips,0],denim=muted(pant,.73)
 loft([[sway,hips-.128,0,.147,.107],[sway,hips-.068,0,.182,.133],[sway,hips+.072,0,.164,.118]],pant)
 for(const {side,hip,knee,ankle,lift} of rig.legs){
 // Continuous rings at the knee and upper thigh overlap the pelvis even at full stride.
 const startVertex=points.length
 const thigh=mix(hip,knee,.32),shin=mix(knee,ankle,.37)
 if(rig.seated){
 tube(hip,knee,.1,.084,pant,9)
 oval(pant,...knee,.082,.082,.086)
 loft([[...ankle,.075,.08],[...shin,.078,.081],[...knee,.079,.083]],pant,8)
 }else{
 const cuff=mix(ankle,knee,.09),crease=mix(knee,ankle,.16),top=mix(hip,waist,.18)
 sweep([[ankle,.07,pant],[cuff,.077,denim],[shin,.076,pant],[crease,.066,pant],[knee,.074,pant],[mix(knee,hip,.17),.081,pant],[thigh,.098,pant],[top,.079,pant]],fine?10:7)
 }
 // Tuck only the upper vertices into the pelvis so the moving trouser
 // fabric stays inside the coat, even when a bent knee swings toward us.
 if(!rig.seated)for(let i=startVertex;i<points.length;i++){
 const v=points[i],dy=hips-v[1]
 if(dy>.155)continue
 const x=v[0]-sway,z=v[2]
 const r=Math.hypot(x/(.161*W),z/.12)
 if(r>1){
 const k=1-(1-1/r)*Math.min(1,(.155-dy)/.085)
 v[0]=sway+x*k;v[2]=z*k
 }
 }
 const [x,y,z]=ankle,roll=.5*lift
 const foot=([u,v,w])=>[x+u+side*w*.07,y+v*cos(roll)-w*sin(roll),z+w*cos(roll)+v*sin(roll)]
 loft([[0,-.09,.053,.065,.142],[0,-.065,.053,.068,.143,id%3?pale:denim],[0,-.033,.05,.068,.139],[0,.017,-.008,.062,.084],[0,.044,-.014,.054,.069]],shoe,9,foot)
 if(fine)for(let j=0;j<3;j++)box(id%3?pale:ink,0,.012-.012*j,.078+.019*j,.067,.007,.011,foot)
 }
 const coatDark=muted(shirt,.64),short=id%4===0||action==='run',hood=id%4===1
 const body=([x,y,z])=>[sway+x,hips+y,z+lean*y]
 loft([[0,-.062,0,.196*W,.157],[0,-.037,0,.196*W,.16,coatDark],[0,.077,0,.171*W,.124],[0,.173,.004,.16*W,.119],[0,.318,.006,.199*W,.14],[0,.393,0,.212*W,.112],[0,.443,0,.155*W,.094],[0,.463,0,.072,.072]],shirt,N,body)
 tube([sway,shoulder-.018,lean*.4],[sway,head-.036,lean*.56+.018],.068,.053,skin)
 loft([[0,.435,0,.105,.102],[0,.461,0,.086,.089],[0,.48,0,.078,.079]],hood?coatDark:shirt,N,body)
 if(id%6===0&&!short){
 // Woven shoulder wrap with two contrasting border stripes.
 loft([[0,.094,-.012,.218,.165],[0,.12,-.01,.218,.163,0xe6c283],[0,.143,-.01,.214,.163,coatDark],[0,.162,-.01,.212,.16,0xe6c283],[0,.386,0,.232,.151,shirt],[0,.471,0,.102,.105,coatDark]],shirt,N,body)
 }
 if(fine&&id%3===2&&!short){
 for(const sign of [-1,1]){
 tube(body([sign*.12,.418,.088]),body([sign*.038,.344,.15]),.029,.016,muted(shirt,1.16),6)
 }
 for(let j=0;j<4;j++)oval(0xd9cdb2,0,.148+.056*j,.149,.006,.006,.005,body,5)
 }
 if(hood)oval(coatDark,0,.385,-.119,.151,.119,.101,body,9)
 if(fine){
 if(!short){
 if(action==='commute'||id%4===2){
 for(const sign of [-1,1])tube(body([.097*sign,.416,.088]),body([.007*sign,.251,.139]),.024,.01,coatDark,5)
 }
 for(const [a,b] of [[[0,-.046,.149],[0,.17,.126]],[[0,.17,.126],[0,.32,.15]],[[0,.32,.15],[0,.452,.094]]])tube(body(a),body(b),.005,.005,coatDark,4)
 for(let s of [-1,1])tube(body([.12*s,.132,.084]),body([.072*s,.04,.126]),.008,.006,coatDark,4)
 }else for(let j=0;j<3;j++)box(pale,-.084,.325-.019*j,.138,.053,.009,.01,body)
 if(id%5===2){
 oval(0xa34331,0,.461,0,.135,.069,.134,body,10)
 tube(body([.058,.47,.13]),body([.088,.199,.153]),.04,.035,0xb6573c)
 }
 if(id%3===1){
 box(0x523e33,0,.202,-.163,.284,.348,.16,body)
 box(0x906042,0,.153,-.252,.255,.168,.044,body)
 for(const s of [-1,1])sweep([[body([s*.11,.31,-.16]),.021,ink],[body([s*.109,.45,-.045]),.026,ink],[body([s*.11,.439,.084]),.023,ink],[body([s*.107,.31,.138]),.019,ink],[body([s*.152,.14,.072]),.016,ink]],5)
 }
 }
 for(const {side,start,elbow,hand} of rig.arms){
 start[0]-=side*.014;start[1]-=.029
 const seam=[start[0]-side*.05,start[1]+.024,start[2]]
 oval(shirt,...seam,.089,.053,.086,identity,8)
 const sleeve=mix(start,elbow,.58),wrist=mix(elbow,hand,.83)
 const fabric=short?skin:shirt
 sweep([[start,.072,shirt],[mix(start,sleeve,.44),.08,shirt],[sleeve,.069,shirt],[mix(sleeve,elbow,.09),.063,short?coatDark:shirt],[elbow,.055,fabric],[mix(elbow,hand,.23),.057,fabric],[mix(elbow,hand,.73),.045,fabric],[wrist,.043,short?skin:coatDark],[hand,.031,skin]],fine?9:6)
 const [x,y,z]=hand
 oval(skin,x,y,z,.035,.059,.045)
 if(side===1&&(action==='shop'||action==='commute')){
 for(const sign of [-1,1])tube(hand,[x+.04,y-.11,z+sign*.085],.009,.009,0x503931,5)
 }
 if(fine){
 const grip=action==='photo'||side>0&&['coffee','drink','call','shop','commute'].includes(action)
 const up=action==='wave'&&y>elbow[1]?1:-1
 for(let j=0;j<4;j++){
 const f=z+(j-1.5)*.017
 tube([x,y+up*.023,f],[x-side*(grip?.042:.012),y+up*(grip?.054:.086-.006*Math.abs(j-1)),f+.006],.011,.008,skin,5)
 }
 tube([x-side*.019,y+.019,z+.021],[x-side*.039,y-.016,z+.051],.016,.012,skin,5)
 }
 }
 for(const args of props)box(...args)
 const hz=lean*.56+.022
 const skull=([x,y,z])=>{
 const v=y*cos(tilt)-z*sin(tilt),a=y*sin(tilt)+z*cos(tilt)
 return [sway+x*cos(turn)+a*sin(turn),head+v,hz+a*cos(turn)-x*sin(turn)]
 }
 const jaw=.063+.004*(id%4)
 loft([[0,-.116,.04,.039,.049],[0,-.082,.018,jaw,.081],[0,-.031,.003,.086,.102],[0,.012,0,.09,.1],[0,.075,-.004,.088,.099],[0,.108,-.009,.069,.079],[0,.126,-.012,.03,.04]],skin,N,skull)
 const capStyle=id%6===3,curly=id%4===0
 loft([[0,.061,-.012,.094,.103],[0,.1,-.009,.098,.106],[0,curly?.156:.134,-.008,.069,.083],[0,curly?.167:.146,-.01,.036,.042]],locks,N,skull)
 oval(locks,0,.006,-.069,.091,.102,.062,skull,10)
 if(id%4===2)oval(locks,0,-.082,-.132,.068,.145,.055,skull,9)
 if(capStyle){
 loft([[0,.05,0,.106,.115],[0,.1,-.005,.106,.11],[0,.146,-.013,.061,.077]],shirt,N,skull)
 oval(shirt,0,.054,.115,.103,.01,.092,skull,10)
 }else if(curly&&fine)for(let j=0;j<10;j++)oval(locks,.075*sin(j*tau/10),.093,.084*cos(j*tau/10),.036,.044,.039,skull)
 if(fine){
 if(!capStyle&&id%5===1){
 for(let j=0;j<7;j++){
 const x=(j-3)*.022
 const length=.14+.025*(j%3)
 tube(skull([x,.082,-.08]),skull([x*1.28,-length,-.12+.012*sin(t*3+j)]),.016,.009,locks,6)
 }
 }else if(!capStyle&&id%5===3)oval(locks,0,.145,-.065,.071,.071,.074,skull,9)
 if(id%4===2)for(const side of [-1,1]){
 oval(muted(skin,.92),side*.053,-.032,.077,.028,.019,.011,skull,6)
 oval(0xe6bd72,side*.091,-.041,-.004,.006,.012,.006,skull,6)
 }
 const blink=(t+id*.7)%3.9<.12
 for(const side of [-1,1]){
 const x=side*.035
 oval(skin,.087*side,-.014,-.007,.017,.03,.018,skull)
 oval(locks,side*.08,.038,0,.017,.054,.057,skull)
 oval(locks,x,.024+.005*chat,.094,.025,.005,.006,skull)
 oval(0x634035,x,.004,.095,.021,.009,.006,skull)
 if(!blink){
 oval(0xc5b49b,x,.004,.099,.015,.006,.005,skull)
 oval(ink,x+.002*sin(t*1.2+id),.004,.104,.007,.007,.005,skull)
 oval(pale,x+.003,.007,.109,.002,.002,.002,skull)
 tube(skull([x-.017,.013,.1]),skull([x+.017,.013,.1]),.0018,.0018,locks,4)
 }
 if(id%7===1)box(0x263442,x,.003,.108,.06,.037,.011,skull)
 }
 if(id%7===1)box(ink,0,.011,.112,.036,.005,.005,skull)
 loft([[0,-.038,.099,.016,.011],[0,-.027,.11,.017,.017],[0,.026,.09,.009,.009]],skin,6,skull)
 oval(0x853f35,0,-.064,.102,.023,.004+.003*chat*(1+sin(t*14+id)),.005,skull)
 if(id%5===4)loft([[0,-.122,.045,.04,.052],[0,-.086,.02,.079,.084],[0,-.073,.017,.081,.082]],muted(locks,.85),10,skull)
 }
 return {points,faces,rig}
}

// A small reusable depth buffer covers only the pedestrian's screen bounds.
// Every vertex is transformed with the street camera including its own depth.
let scratch,buffer,zbuf
export function drawCitizen(g,p,dx,dz,F,H,w,h,id,t,speed,action,night=false){
 const q=F/p[1],fine=q>65
 const {points,faces}=mesh(id,action,t,speed,fine)
 const height=action==='sit'||action==='coffee'?1:id%13===0?.79:.94+.025*(id%5)
 let left=w,top=h,right=0,bottom=0
 for(const v of points){
 const x=p[0]+height*(v[0]*dz+v[2]*dx),y=height*v[1],z=p[1]+height*(v[2]*dz-v[0]*dx)
 v[0]=x;v[1]=y;v[2]=z
 v[3]=w/2+F*x/z;v[4]=H+F*(1.68-y)/z
 left=Math.min(left,v[3]);right=Math.max(right,v[3]);top=Math.min(top,v[4]);bottom=Math.max(bottom,v[4])
 }
 left=Math.max(0,Math.floor(left)-1);right=Math.min(w,Math.ceil(right)+1)
 top=Math.max(0,Math.floor(top)-1);bottom=Math.min(h,Math.ceil(bottom)+1)
 if(right<=left||bottom<=top)return
 const S=Math.min(w<650?1.35:2,480/Math.max(right-left,bottom-top))
 const width=Math.ceil((right-left)*S),rows=Math.ceil((bottom-top)*S)
 if(!scratch){
 scratch=document.createElement('canvas');scratch.width=scratch.height=480
 buffer=scratch.getContext('2d').createImageData(480,480);zbuf=new Float32Array(480*480)
 }
 const pixels=buffer.data
 zbuf.fill(0,0,480*rows);pixels.fill(0,0,4*480*(rows+1))
 for(const v of points){
 v[3]=(v[3]-left)*S;v[4]=(v[4]-top)*S;v[5]=1/v[2]
 }
 for(const [i,j,k,col] of faces){
 const a=points[i],b=points[j],c=points[k]
 const X=a[3],Y=a[4],U=b[3]-X,V=b[4]-Y,R=c[3]-X,T=c[4]-Y
 const det=U*T-V*R
 if(det<.001)continue
 const l=Math.max(0,Math.floor(Math.min(X,b[3],c[3]))),r=Math.min(width,Math.ceil(Math.max(X,b[3],c[3])))
 const y0=Math.max(0,Math.floor(Math.min(Y,b[4],c[4]))),y1=Math.min(rows,Math.ceil(Math.max(Y,b[4],c[4])))
 if(l>=r||y0>=y1)continue
 const u=b[0]-a[0],v=b[1]-a[1],s=b[2]-a[2],e=c[0]-a[0],f=c[1]-a[1],m=c[2]-a[2]
 const nx=v*m-s*f,ny=s*e-u*m,nz=u*f-v*e
 const diffuse=(-.44*nx+.76*ny-.48*nz)/(Math.hypot(nx,ny,nz)||1)
 const light=(night?.77:1)*(.695+.45*Math.max(-.46,diffuse))
 const red=(col>>16)*light,green=((col>>8)&255)*light,blue=(col&255)*light+4
 const db=(b[5]-a[5])/det,dc=(c[5]-a[5])/det
 for(let y=y0;y<y1;y++){
 let B=(l+.5-X)*T-(y+.5-Y)*R,C=U*(y+.5-Y)-V*(l+.5-X)
 for(let x=l;x<r;x++,B+=T,C-=V){
 if(B<0||C<0||B+C>det)continue
 const z=a[5]+B*db+C*dc,idx=y*480+x
 if(z<=zbuf[idx])continue
 zbuf[idx]=z
 const o=idx*4
 pixels[o]=red;pixels[o+1]=green;pixels[o+2]=blue;pixels[o+3]=255
 }
 }
 }
 scratch.getContext('2d').putImageData(buffer,0,0,0,0,Math.min(480,width+1),Math.min(480,rows+1))
 g.save()
 g.fillStyle='#18203345';g.beginPath();g.ellipse(w/2+F*p[0]/p[1]+q*.11,H+q*1.68,q*.38,Math.max(q*.04,q*.31/p[1]),.07,0,tau);g.fill()
 g.drawImage(scratch,0,0,width,rows,left,top,width/S,rows/S)
 g.restore()
}
