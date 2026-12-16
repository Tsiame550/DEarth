const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),pin=$('#pin'),input=$('input'),list=$('#results')
const rad=Math.PI/180,paris=places.find(p=>p[0]==='Paris'&&p[1]==='France')

let lon=5,lat=26,zoom=1,current=paris,tex,w,h,cx,cy,r,queued=false,flight=0
const surface=document.createElement('canvas'),sc=surface.getContext('2d'),photo=new Image()
photo.onload=()=>{surface.width=2048;surface.height=1024;sc.drawImage(photo,0,0,2048,1024);tex=sc.getImageData(0,0,2048,1024).data;refresh()}
photo.onerror=()=>{hint('Surface unavailable · Search for a city')}
photo.src='earth.jpg'
function refresh(){if(!queued){queued=true;requestAnimationFrame(render)}}
function resize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight;cx=w*.5;cy=h*.5;refresh()}
function render(){
 queued=false
 r=Math.min(w*.445,h*.39)*zoom
 if(detail)return renderMap()
 ctx.clearRect(0,0,w,h)
 for(let i=1;i<310;i++){ctx.fillStyle='rgba(200,230,255,'+(.13+.4*(i%7)/7)+')';ctx.fillRect((i*1931.39)%w,(i*i*19.71)%h,1.25,1.25)}
 let halo=ctx.createRadialGradient(cx,cy,r*.98,cx,cy,r*1.22)
 halo.addColorStop(0,'#56bdffe0');halo.addColorStop(.13,'#348cff40');halo.addColorStop(1,'#042d6500');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h)
 let a=lat*rad,S=Math.sin(a),C=Math.cos(a)
 if(tex){
 let size=Math.min(940,Math.ceil(2*r),points.size?355:940)
 surface.width=surface.height=size
 let img=sc.createImageData(size,size),d=img.data
 for(let j=0;j<size;j++){
 let Y=1-2*(j+.5)/size
 for(let i=0;i<size;i++){
 let X=2*(i+.5)/size-1,Z2=1-X*X-Y*Y
 if(Z2<0)continue
 let Z=Math.sqrt(Z2),u=(Math.floor((lon/360+.5+Math.atan2(X,C*Z-S*Y)/(2*Math.PI))*2048)&2047),v=Math.min(1023,Math.floor((.5-Math.asin(C*Y+S*Z)/Math.PI)*1024))
 let k=(v*2048+u)*4,t=(j*size+i)*4,L=.29+.91*Math.max(0,.86*Z-.45*X+.28*Y),air=(1-Z)**3
 d[t]=tex[k]*L+51*air;d[t+1]=tex[k+1]*L+142*air;d[t+2]=tex[k+2]*L+210*air;d[t+3]=255
 }}
 sc.putImageData(img,0,0);ctx.drawImage(surface,cx-r,cy-r,2*r,2*r)
 }
 let p=current[3]*rad,b=(current[2]-lon)*rad,z=Math.cos(p)*Math.cos(b),x=cx+r*Math.cos(p)*Math.sin(b),y=cy-r*(Math.sin(p)*C-z*S)
 pin.hidden=z*C+Math.sin(p)*S<=0||x<0||x>w||y<0||y>h
 if(!pin.hidden){pin.style.left=x+'px';pin.style.top=y+'px';pin.textContent=current[0]
 for(let radius of [11,5]){ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=radius===5?'white':'#52e8ff88';ctx.fill()}}
}
function choose(p,animate=true){
 if(detail)leaveMap();focused=true;current=p;input.value='';list.replaceChildren();input.blur()
 input.placeholder=animate?p[0]+', '+p[1]:'Search Earth'
 if(!animate)return
 let id=++flight,start=performance.now(),l=lon,m=lat,d=((p[2]-lon)%360+540)%360-180
 function step(t){if(id!==flight)return
 let q=Math.min(1,(t-start)/780),f=q*q*(3-2*q);lon=l+d*f;lat=m+(p[3]-m)*f;zoom=1;refresh();if(q<1)requestAnimationFrame(step);else descend()}
 requestAnimationFrame(step)
}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/[-–]/g,' ')
const keys=places.map(p=>norm(p[0]+' '+p[4]+' '+p[1]))
let roads=[],neighborhoods=[]
const cityPoint=(x,y)=>[((8295+x/4096)/16384-.5)*360,Math.atan(Math.sinh(Math.PI*(1-2*(5635+y/4096)/16384)))/rad]
function openLocal([type,name,x,y],walk=false){
 choose(paris,false)
 input.placeholder=name+' · Paris'
 enterMap(...cityPoint(x,y),type==='district'&&!walk?16.6:18.5)
 if(walk)setEye(true)
}
if(typeof location!=='undefined'&&location.protocol!=='file:')fetch('neighborhoods.json').then(r=>r.json()).then(data=>{
 neighborhoods=data.map(a=>[...a,norm(a[1])])
 if(input.value)input.oninput()
 if(/^#paris-\d+$/.test(location.hash))openDistrict()
}).catch(()=>{})
function openDistrict(){
 const n=Number(location.hash.slice(7))
 const district=neighborhoods.find(a=>a[0]==='district'&&parseInt(a[1])===n)
 if(district)openLocal(district)
}
if(typeof location!=='undefined'&&location.protocol!=='file:')fetch('streets.json').then(r=>r.json()).then(data=>{roads=data.map(a=>[...a,norm(a[0])]);if(input.value)input.oninput()}).catch(()=>{})
input.oninput=()=>{let q=norm(input.value.trim());list.replaceChildren();if(!q)return
 let found=0
 if(detail&&typeof LivingCity!=='undefined'&&['morning','evening','night','day','sunset','auto','rain','clear','pause','play'].includes(q)){
 let b=document.createElement('button');b.textContent='Scene · '+q
 b.onclick=()=>{LivingCity.settings(q);list.replaceChildren();input.value='';input.blur()};list.append(b);found++
 }
 for(const [name,lng,latitude] of [['Eiffel Tower · Tour Eiffel',2.2945,48.85826],['Trocadéro · Fountains',2.28996,48.86118],['Notre-Dame',2.3499,48.853],['Louvre · Pyramide',2.33586,48.861015],['Tuileries · Jardin',2.3267,48.8635],['Champs-Élysées',2.3042,48.8698],['Montmartre · Sacré-Cœur',2.34303,48.88649],['Arc de Triomphe',2.295,48.8738]]){
 if(q.length>=2&&norm(name).includes(q)){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>{choose(paris,false);enterMap(lng,latitude,name.startsWith('Eiffel')?16.7:18)};list.append(b);found++
 }}

 const district=q.match(/^(?:paris |district |arrondissement )?(\d{1,2})(?:e|er|th|st|nd|rd)?(?: arrondissement)?$/)
 if(district||q.length>=3&&q!=='paris'){
 const matches=[]
 for(const row of neighborhoods){
 const [type,name,x,y,key]=row
 if(district?type!=='district'||parseInt(name)!==+district[1]:!key.includes(q))continue
 matches.push(row)
 }
 matches.sort((a,b)=>a[4].indexOf(q)-b[4].indexOf(q)||a[4].length-b[4].length)
 for(const row of matches.slice(0,5)){
 const b=document.createElement('button')
 b.textContent=row[1]+' · Paris'+(row[0]==='district'?'':' · '+row[0])
 b.onclick=()=>openLocal(row);list.append(b);found++
 }
 }
 for(let i=0;i<keys.length&&found<7;i++)if(keys[i].startsWith(q)||norm(places[i][4]).startsWith(q)){
 let b=document.createElement('button');b.textContent=places[i].slice(0,2).join(', ');b.onclick=()=>choose(places[i]);list.append(b);found++}
 if(q.length>=3)for(let [name,lng,latitude,key] of roads){
 if(found>=10)break
 if(!key.includes(q))continue
 let b=document.createElement('button');b.textContent=name+' · Paris area'
 b.onclick=()=>{choose(paris,false);enterMap(lng,latitude,18)}
 list.append(b);found++
 }
 if(!found)list.textContent='No match in this place index.'}
input.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click();if(e.key==='Escape')list.replaceChildren()}
let eyeMode=false,eyeNotice=0,gesture=null,transition=null,renderedCity=false
function snapshot(){
 if(!renderedCity||!canvas.width||w*h>3000000)return
 const old=document.createElement('canvas')
 old.width=w;old.height=h;old.getContext('2d').drawImage(canvas,0,0)
 transition={old,start:null}
}
function blend(){
 if(!transition)return
 const now=performance.now()
 transition.start??=now
 const t=Math.min(1,(now-transition.start)/350)
 if(t>=1){transition=null;return}
 const zoom=1+(eyeMode?.14:-.08)*t
 ctx.save();ctx.globalAlpha=1-t*t*(3-2*t)
 ctx.drawImage(transition.old,w*(1-zoom)/2,h*(1-zoom)/2,w*zoom,h*zoom)
 ctx.restore();refresh()
}
function setEye(on){
 if(on&&(!detail||level<16))return
 if(eyeMode!==on)snapshot()
 eyeMode=on;flight++
 if(on){Eye.start();eyeNotice=performance.now()+4400}
 const btn=$('#angle')
 btn.textContent=on?'▧':'◉'
 btn.title=on?'Overhead view':'Street view'
 btn.setAttribute?.('aria-label',btn.title)
 refresh()
}
function travel(meters){
 const pos=Eye.move(meters)
 if(pos){mx=wrap((8295+pos[0]/4096)/16384);my=limit((5635+pos[1]/4096)/16384)}
 refresh()
}
$('#angle').onclick=()=>setEye(!eyeMode)
let autoFlight=-1,detail=false,focused=true,level=4,mx=0,my=0
const tiles=new Map(),points=new Map()
const wrap=u=>u-Math.floor(u),limit=v=>Math.max(0,Math.min(1,v))
const merc=degrees=>limit(.5-Math.asinh(Math.tan(Math.min(85.0511,Math.max(-85.0511,degrees))*rad))/(2*Math.PI))
function hint(text){$('#hint').textContent=text;$('#hint').hidden=!text}
function enterMap(lng,latitude,z){
 if(eyeMode)setEye(false)
 transition=null;renderedCity=false;flight++;detail=true;level=z;mx=wrap(lng/360+.5);my=merc(latitude)
 document.body.classList.add('detail');$('#credit').hidden=false
 pin.hidden=true;refresh()
}
function leaveMap(){
 if(eyeMode)setEye(false)
 $('#angle').hidden=true
 if(typeof LivingCity!=='undefined')LivingCity.stop()

 transition=null;renderedCity=false;flight++;detail=false;lon=(mx-.5)*360;lat=Math.atan(Math.sinh(Math.PI*(1-2*my)))/rad;zoom=1.8;focused=false
 document.body.classList.remove('detail');$('#credit').hidden=true;input.placeholder='Search Earth';hint('');refresh()
}
function renderMap(){
 const city=typeof LivingCity!=='undefined'&&LivingCity.render(ctx,w,h,mx,my,level)

 $('#angle').hidden=!(eyeMode||city&&level>=16)
 if(city){renderedCity=true;blend();hint(eyeMode&&performance.now()<eyeNotice?'Drag to look · Hold + to walk · − for overhead':'');return}
 renderedCity=false
 const flying=autoFlight===flight
 const z=flying?(level<10?4:level<15?10:16):Math.min(19,Math.floor(level))
 let count=2**z,size=256*2**(level-z),X=mx*count,Y=my*count
 let visible=0,failed=false

 for(let j=Math.max(0,Math.floor(Y-h/2/size));j<Math.min(count,Y+h/2/size);j++){
 for(let i=Math.floor(X-w/2/size);i<X+w/2/size;i++){
 let col=(i%count+count)%count,key=z+'/'+col+'/'+j
 let tile=tiles.get(key)
 if(!tile){
 tile=new Image();tile.onload=refresh;tile.onerror=()=>{tile.failed=true;refresh()}
 tile.src='https://tile.openstreetmap.org/'+key+'.png'
 }else tiles.delete(key)
 tiles.set(key,tile)
 if(tiles.size>100)tiles.delete(tiles.keys().next().value)
 let x=w/2+(i-X)*size,y=h/2+(j-Y)*size
 if(tile.failed)failed=true
 for(let k=0;k<=z;k++){
 let f=2**k,img=k?tiles.get((z-k)+'/'+Math.floor(col/f)+'/'+Math.floor(j/f)):tile
 if(img?.naturalWidth){
 if(!visible){ctx.fillStyle="#13283c";ctx.fillRect(0,0,w,h)}
 let sw=img.naturalWidth/f
 ctx.drawImage(img,col%f*sw,j%f*sw,sw,sw,x,y,size+.6,size+.6)
 visible++;break
 }}
 }}
 hint(failed?'Some map tiles are unavailable':!visible?'Loading streets…':'')
}
function scale(n,px=w/2,py=h/2){
 if(!Number.isFinite(n)||n<=0)return
 flight++
 if(detail){
 if(eyeMode){if(n<1)setEye(false);else travel(Math.log2(n)*4);return}
 if(level>=20&&n>1&&typeof Eye!=='undefined'&&!$('#angle').hidden){setEye(true);return}
 let next=Math.min(20,level+Math.log2(n))
 if(next<3)return leaveMap()
 let delta=(2**(-level)-2**(-next))/256
 mx=wrap(mx+(px-w/2)*delta);my=limit(my+(py-h/2)*delta);level=next
 }else{
 zoom=Math.max(.7,zoom*n)
 if(zoom>=2.4){
 const u=(px-cx)/r,v=(cy-py)/r
 if(Math.hypot(u,v)<1&&(px!==w/2||py!==h/2)){
 const a=lat*rad,d=Math.sqrt(1-u*u-v*v)
 enterMap(lon+Math.atan2(u,Math.cos(a)*d-Math.sin(a)*v)/rad,Math.asin(Math.cos(a)*v+Math.sin(a)*d)/rad,4)
 }else if(focused)enterMap(current[2],current[3],4)
 else enterMap(lon,lat,4)
 }}
 refresh()
}
function descend(){
 input.placeholder=current[0]+', '+current[1]
 if(typeof LivingCity!=='undefined')LivingCity.prepare(current[2],current[3])
 const start=performance.now(), id=++flight
 autoFlight=id
 const l=lon,m=lat,d=((current[2]-lon)%360+540)%360-180
 const initial=zoom
 function approach(t){
 if(id!==flight)return
 let p=Math.max(0,Math.min(1,(t-start)/2700))
 if(p<.3){
 const k=p/.3;lon=l+d*k;lat=m+(current[3]-m)*k;zoom=initial+(3-initial)*k
 }else{
 if(!detail){detail=true;mx=wrap(current[2]/360+.5);my=merc(current[3]);pin.hidden=true
 document.body.classList.add('detail');$('#credit').hidden=false}
 let k=(p-.3)/.7;level=4+14.5*(1-(1-k)**1.65)
 }
 if(p===1)autoFlight=-1;refresh();if(p<1)requestAnimationFrame(approach)
 }
 requestAnimationFrame(approach)
}
pin.onclick=descend
let held=null,walked=false
const more=$('#more')
more.onpointerdown=e=>{
 walked=false
 if(!eyeMode)return
 more.setPointerCapture?.(e.pointerId)
 const start=performance.now()
 held=e.pointerId
 let prev=start+240
 function stride(now){
 if(!eyeMode||held!==e.pointerId)return
 if(now>prev){travel(Math.min(.5,(now-prev)*.0027));prev=now;walked=true}
 requestAnimationFrame(stride)
 }
 requestAnimationFrame(stride)
}
more.onlostpointercapture=more.onpointerup=more.onpointercancel=()=>{held=null}
more.onclick=()=>{if(!walked)scale(detail?2:1.55);walked=false}
$('#less').onclick=()=>scale(detail?.5:1/1.55)
canvas.ondblclick=e=>scale(2,e.clientX,e.clientY)
document.onkeydown=e=>{
 if(e.target===input)return
 if(e.key==='+'||e.key==='=')scale(2)
 if(e.key==='-')scale(.5)
 if(e.key==='Escape'&&detail)eyeMode?setEye(false):leaveMap()
 if(e.key==='v')setEye(!eyeMode)
 if(eyeMode){
 if(e.key==='ArrowUp'||e.key==='w')travel(2)
 if(e.key==='ArrowDown'||e.key==='s')travel(-2)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')Eye.drag(e.key==='ArrowLeft'?45:-45,0)
 refresh()
 }
}
canvas.onpointerdown=e=>{flight++;list.replaceChildren();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)
 if(points.size===2){
 const [a,b]=points.values();gesture={y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),lock:false}
 }}
canvas.onlostpointercapture=e=>{points.delete(e.pointerId);gesture=null;refresh()}
canvas.onpointermove=e=>{
 let o=points.get(e.pointerId);if(!o)return
 let other=[...points.values()].find(v=>v!==o)
 if(other){
 let dist=v=>Math.hypot(v.clientX-other.clientX,v.clientY-other.clientY)
 if(gesture&&detail&&level>=16){
 let dy=(e.clientY+other.clientY)/2-gesture.y
 if(!gesture.lock&&Math.abs(dy)>36&&Math.abs(dist(e)-gesture.d)<30&&((dy<0&&!eyeMode)||(dy>0&&eyeMode))){
 gesture.lock=true;setEye(dy<0)
 }
 if(gesture.lock||Math.abs(dist(e)-gesture.d)<20){points.set(e.pointerId,e);return}
 }
 scale(dist(e)/Math.max(1,dist(o)),(e.clientX+other.clientX)/2,(e.clientY+other.clientY)/2)
 }else{
 let dx=e.clientX-o.clientX,dy=e.clientY-o.clientY
 if(eyeMode)Eye.drag(dx,dy)
 else if(detail){let size=256*2**level;mx=wrap(mx-dx/size);my=limit(my-dy/size);input.placeholder='Search Earth'}
 else{if(dx||dy)focused=false;lon-=dx/r/rad;lat=Math.max(-90,Math.min(90,lat+dy/r/rad))}
 refresh()
 }
 points.set(e.pointerId,e)
}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.002),e.clientX,e.clientY)}
onresize=resize;resize();choose(paris,false)
if(typeof location!=='undefined'){
 function openHash(){
 if(/^#paris-\d+$/.test(location.hash)&&neighborhoods.length)openDistrict()
 if(typeof ParisSites!=='undefined')for(const site of ParisSites.sites)if(location.hash==='#'+site.id){enterMap(site.lon,site.lat,18);setEye(true)}
 if(location.hash==='#tower-walk'){enterMap(2.2945,48.85826,18);setEye(true)}
 if(location.hash==='#street'){enterMap(paris[2],paris[3],18.5);setEye(true)}
 if(location.hash==='#paris')descend()
 if(location.hash==='#eiffel')enterMap(2.2945,48.85826,16.7)
 }
 openHash()
 if(typeof window!=='undefined')window.addEventListener('hashchange',openHash)
}
