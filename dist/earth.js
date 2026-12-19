const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),pin=$('#pin'),input=$('input'),list=$('#results')
const rad=Math.PI/180,paris=places.find(p=>p[0]==='Paris'&&p[1]==='France')

const maseru=places.find(p=>p[0]==='Maseru'&&p[1]==='Lesotho'),secondPin=$('#secondPin')
// Orthographic projection and its inverse, using the same orientation as earth.jpg.
function globePoint(lng,latitude){
 const a=lat*rad,b=(lng-lon)*rad,p=latitude*rad,k=Math.cos(p)*Math.cos(b)
 return [cx+r*Math.cos(p)*Math.sin(b),cy-r*(Math.sin(p)*Math.cos(a)-k*Math.sin(a)),k*Math.cos(a)+Math.sin(p)*Math.sin(a)]
}
function globeLocation(px,py){
 const u=(px-cx)/r,v=(cy-py)/r,a=lat*rad
 if(u*u+v*v>1)return null
 const d=Math.sqrt(Math.max(0,1-u*u-v*v))
 return [lon+Math.atan2(u,Math.cos(a)*d-Math.sin(a)*v)/rad,Math.asin(Math.min(1,Math.max(-1,Math.cos(a)*v+Math.sin(a)*d)))/rad]
}
let lon=14,lat=11,zoom=1,current=paris,tex,w,h,cx,cy,r,queued=false,flight=0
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
 let size=Math.min(940,Math.ceil(2*r),points.size?(w<650?252:355):940)
 if(surface.width!==size||surface.height!==size)surface.width=surface.height=size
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
 const alternate=current===maseru?paris:maseru
 let first
 for(const [button,place] of [[pin,current],[secondPin,alternate]]){
 const [x,y,depth]=globePoint(place[2],place[3])
 button.hidden=depth<=0||x<0||x>w||y<0||y>h||!!(first&&Math.abs(x-first[0])<92&&Math.abs(y-first[1])<44)
 if(button.hidden)continue
 first=[x,y]
 button.style.left=x+'px';button.style.top=y+'px';button.textContent=place[0]
 button.title=place[0]+', '+place[1]
 for(let radius of [11,5]){ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=radius===5?'white':'#52e8ff88';ctx.fill()}
 }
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
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/[-–]/g,' ').replace(/['’]/g,'')
const keys=places.map(p=>norm(p[0]+' '+p[4]+' '+p[1]))
let maseruNames=[]
if(typeof location!=='undefined'&&location.protocol!=='file:')fetch('maseru/names.json').then(r=>r.json()).then(rows=>{
 maseruNames=rows.map(a=>[...a,norm(a[1])])
 if(input.value)input.oninput()
}).catch(()=>{})
let roads=[],neighborhoods=[]
const cityPoint=(x,y)=>[((8295+x/4096)/16384-.5)*360,Math.atan(Math.sinh(Math.PI*(1-2*(5635+y/4096)/16384)))/rad]
function openLocal([type,name,x,y],walk=false){
 choose(paris,false)
 input.placeholder=name+' · Paris'
 enterMap(...cityPoint(x,y),type==='district'&&!walk?16.6:18.5)
 if(walk)setEye(true)
}
let searchPending=false
function loadParisSearch(){
 if(searchPending||typeof location==='undefined'||location.protocol==='file:')return
 searchPending=true
 Promise.all([fetch('neighborhoods.json').then(r=>r.json()).then(data=>{
 neighborhoods=data.map(a=>[...a,norm(a[1])])
 if(input.value)input.oninput()
 if(/^#paris-\d+$/.test(location.hash))openDistrict()
}),fetch('streets.json').then(r=>r.json()).then(data=>{
 roads=data.map(a=>[...a,norm(a[0])]);if(input.value)input.oninput()
 })]).catch(()=>{searchPending=false})
}
input.onfocus=loadParisSearch
if(typeof location!=='undefined'&&/^#paris-/.test(location.hash))loadParisSearch()
function openDistrict(){
 const n=Number(location.hash.slice(7))
 const district=neighborhoods.find(a=>a[0]==='district'&&parseInt(a[1])===n)
 if(district)openLocal(district)
}
let drive=null,routeId=null
const tripPanel=$('#trip'),playTrip=$('#ride'),seekTrip=$('#seek'),distanceTrip=$('#distance')
function closeTrip(){
 drive=null;routeId=null
 if(tripPanel)tripPanel.hidden=true
}
function roadSample(trip,m){
 const {line,steps,total}=trip
 m=Math.min(total,Math.max(0,m))
 let l=0,r=line.length-1
 while(l+1<r){const k=(l+r)>>1;if(steps[k]<m)l=k;else r=k}
 const t=(m-steps[l])/(steps[r]-steps[l]||1)
 return line[l].map((v,i)=>v+t*(line[r][i]-v))
}
function startTrip(){
 if(!activeRoad||!routeId)return
 const steps=[0],line=activeRoad
 for(let i=1;i<line.length;i++){
 const [x,y]=line[i],prev=line[i-1]
 steps.push(steps.at(-1)+Math.hypot(x-prev[0],y-prev[1])*.597164/Math.cosh(Math.PI*(1-y/33554432)))
 }
 level=18;setEye(true);tripPanel.hidden=false
 drive={line,steps,total:steps.at(-1),m:0,playing:true,ready:false}
 playTrip.textContent='Pause';seekTrip.hidden=distanceTrip.hidden=false
 eyeNotice=0
 refresh()
}
if(playTrip)playTrip.onclick=()=>{
 if(!drive)return startTrip()
 if(drive.m>=drive.total)drive.m=0
 drive.playing=!drive.playing;drive.last=null
 playTrip.textContent=drive.playing?'Pause':'Resume';refresh()
}
if(seekTrip)seekTrip.oninput=()=>{
 if(!drive)return
 drive.m=drive.total*Number(seekTrip.value)/10000
 drive.last=null;drive.ready=false;refresh()
}
function driveFrame(){
 const t=drive,now=performance.now()
 if(t.ready&&t.playing&&t.last&&!document.hidden)t.m=Math.min(t.total,t.m+Math.min(.25,(now-t.last)/1000)*13.9)
 t.last=now
 const [x,y]=roadSample(t,t.m),a=roadSample(t,t.m-4),b=roadSample(t,t.m+9)
 const heading=Math.atan2(b[0]-a[0],a[1]-b[1])
 mx=x/67108864;my=y/67108864
 Eye.follow(x-8295*4096,y-5635*4096,heading,.597164/Math.cosh(Math.PI*(1-2*my)))
 const [u,v]=roadSample(t,t.m+260)
 LivingCity.prefetch(u,v)
 seekTrip.value=Math.round(t.m/t.total*10000)
 distanceTrip.textContent=(t.m/1000).toFixed(1)+' / '+(t.total/1000).toFixed(1)+' km'
 if(t.m===t.total){t.playing=false;playTrip.textContent='Replay'}
}
let activeRoad=null
const destinations={"roma": "Roma", "airport": "Moshoeshoe I International Airport", "morija": "Morija", "teyateyaneng": "Teyateyaneng", "maputsoe": "Maputsoe", "hlotse": "Hlotse", "butha-buthe": "Butha-Buthe", "mafeteng": "Mafeteng", "mohales-hoek": "Mohale’s Hoek", "mokhotlong": "Mokhotlong", "qachas-nek": "Qacha’s Nek", "katse": "Katse Dam", "thaba": "Thaba Bosiu approach", "kome": "Ha Kome", "afriski": "Afriski", "sani": "Sani Pass"}
async function showRoute(id,ride=false){
 choose(maseru,false)
 input.placeholder='Maseru to '+destinations[id]
 const request=++flight
 try{
 const road=await (await fetch('maseru/routes/'+id+'.json')).json()
 if(request!==flight)return

 const xs=road.map(a=>a[0]),ys=road.map(a=>a[1])
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 const z=Math.min(14,18+Math.log2(Math.min(w*.76/(r-l),h*.64/(b-t))))
 enterMap((l+r)/2/67108864*360-180,Math.atan(Math.sinh(Math.PI*(1-(t+b)/67108864)))/rad,z)
 activeRoad=road;routeId=id
 tripPanel.hidden=false;seekTrip.hidden=distanceTrip.hidden=true
 playTrip.textContent='Drive to '+destinations[id]
 if(ride)startTrip()
 else refresh()
 }catch{hint('Route unavailable. Try again in a moment.')}
}
function paintRoute(){
 if(!activeRoad||eyeMode||level>18)return
 const z=2**(level-18),pitch=renderedCity?Math.max(.62,1-(level-15)*.12):1
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
 ctx.beginPath()
 for(const [x,y] of activeRoad)ctx.lineTo(w/2+(x-mx*67108864)*z,h/2+(y-my*67108864)*z*pitch)
 ctx.strokeStyle='#f8fffc';ctx.lineWidth=7;ctx.stroke()
 ctx.strokeStyle='#0876ac';ctx.lineWidth=4;ctx.stroke()
 for(const [x,y] of [activeRoad[0],activeRoad.at(-1)]){
 ctx.beginPath();ctx.arc(w/2+(x-mx*67108864)*z,h/2+(y-my*67108864)*z*pitch,6,0,Math.PI*2)
 ctx.fillStyle='#ffbd54';ctx.fill();ctx.lineWidth=2;ctx.stroke()
 }
 ctx.restore()
}
function visitMarket(place){
 choose(maseru,false);input.placeholder=place.name+(['morija','teyateyaneng','pasture','rondavels','highland-road','stone-house','kome','katse','sani','mohale','thaba','afriski','mokhotlong','qachas-nek','maputsoe','hlotse','semonkong','maletsunyane-falls','mafeteng','mohales-hoek','butha-buthe'].includes(place.id)?' · Lesotho':' · Maseru')
 enterMap(place.lon,place.lat,19);setEye(true)
 if(typeof Highlands!=='undefined')Highlands.start(place.id)
}
input.oninput=()=>{if(input.value&&document.activeElement===input&&!searchPending)loadParisSearch();let q=norm(input.value.trim());list.replaceChildren();if(!q)return
 let found=0
 if(detail&&typeof LivingCity!=='undefined'&&['morning','evening','night','day','sunset','auto','rain','clear','pause','play'].includes(q)){
 let b=document.createElement('button');b.textContent='Scene · '+q
 b.onclick=()=>{LivingCity.settings(q);list.replaceChildren();input.value='';input.blur()};list.append(b);found++
 }
 for(const [name,lng,latitude] of [['Eiffel Tower · Tour Eiffel',2.2945,48.85826],['Trocadéro · Fountains',2.28996,48.86118],['Notre-Dame',2.3499,48.853],['Louvre · Pyramide',2.33586,48.861015],['Tuileries · Jardin',2.3267,48.8635],['Champs-Élysées',2.3042,48.8698],['Montmartre · Sacré-Cœur',2.34303,48.88649],['Arc de Triomphe',2.295,48.8738]]){
 if(q.length>=2&&norm(name).includes(q)){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>{choose(paris,false);enterMap(lng,latitude,name.startsWith('Eiffel')?16.7:18)};list.append(b);found++
 }}

 if(q.length>=3&&typeof StreetMarkets!=='undefined')for(const place of StreetMarkets.places){
 if(!norm(place.name+' street vendors').includes(q)||norm(place.name).startsWith(q+' vendors'))continue
 const b=document.createElement('button');b.textContent=place.name+' · Maseru'
 b.onclick=()=>visitMarket(place);list.append(b);found++
 }
 if(q.length>=3&&q!=='maseru'){
 for(const [id,name] of Object.entries(destinations)){
 const label='Maseru to '+name
 if(q.startsWith('drive')&&norm('drive to '+name).includes(q.replace(/^drive (?!to )/,'drive to '))){
 const b=document.createElement('button');b.textContent='Drive to '+name;b.onclick=()=>showRoute(id,true);list.append(b);found++
 }
 if(q!=='routes'&&!(q.startsWith('maseru to')&&(norm(label).includes(q)||q==='maseru to '+id)))continue
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>showRoute(id);list.append(b);found++
 }
 if(typeof LesothoAreas!=='undefined')for(const place of [...LesothoAreas].sort((a,b)=>Number(norm(b.name)===q)-Number(norm(a.name)===q))){
 if(!norm(place.name).includes(q))continue
 const b=document.createElement('button');b.textContent=place.name+' · Lesotho'
 b.onclick=()=>{if(['katse','mohale','sani','thaba','afriski','kome','mokhotlong','qachas-nek'].includes(place.id)||place.id.startsWith('fuel-')||['thetsane-west','matala-circle','maletsunyane-falls','highland-road','stone-house'].includes(place.id))return visitMarket(place);choose(maseru,false);input.placeholder=b.textContent;enterMap(place.lon,place.lat,18)}
 list.append(b);found++
 }
 if(typeof MaseruTransit!=='undefined')for(const place of MaseruTransit){
 if(!norm(place.name).includes(q))continue
 const button=document.createElement('button')
 button.textContent=place.name+' · Maseru'
 button.onclick=()=>{choose(maseru,false);input.placeholder=button.textContent;enterMap(place.lon,place.lat,18)};list.append(button);found++
 }
 const local=q==='nul'?'national university':q==='maseru east'?q:q.replace(/^maseru /,'').replace(/ road$/,'')
 const modeledNames=new Set(typeof GreaterMaseru==='undefined'?[]:Object.values(GreaterMaseru).map(o=>o.site[7]))
 if(typeof ParisSites!=='undefined')for(const {id,maseruName:name,lon:lng,lat} of ParisSites.sites){
 if(!name||maseruNames.some(a=>a[1]===name)&&!modeledNames.has(name))continue
 const campus=name.startsWith('Limkokwing')
 const company=name.startsWith('Sekhametsi')&&'sekhametsi investment consortium'.includes(local)
 const match=company?'sekhametsi':campus?local.replace(/^luct/,'limkokwing').replace(/ campuses$/,'').replace(/ campus$/,'').replace('limkokwing university','limkokwing'):local
 if(local.length<3||!(campus?norm(name).replace(' university ·',''):norm(name)).includes(match)&&!norm(name).includes(local))continue
 const b=document.createElement('button');b.textContent=name+(name.includes('Roma')?'':' · Maseru')
 b.onclick=()=>{choose(maseru,false);input.placeholder=b.textContent;enterMap(lng,lat,18);if(name.startsWith('Sekhametsi')||typeof GreaterMaseru!=='undefined'&&GreaterMaseru[id]?.view)setEye(true)}
 list.append(b);found++
 }
 if(local.length>=3)for(const [type,name,x,y] of maseruNames.filter(a=>a[0]!=='district'&&a[4].includes(local)&&!modeledNames.has(a[1])&&(typeof LesothoAreas==='undefined'||!LesothoAreas.some(p=>norm(p.name)===a[4]))).sort((a,b)=>a[4].indexOf(local)-b[4].indexOf(local)||a[4].length-b[4].length).slice(0,3)){
 const b=document.createElement('button');b.textContent=name+' · Lesotho'
 b.onclick=()=>{choose(maseru,false);input.placeholder=name+' · Lesotho';enterMap(x,y,type==='area'?16.5:name==='Maseru Mall'?16.6:name==='Pioneer Mall'?17.35:18)}
 list.append(b);found++
 }
 }
 if(q==='lesotho'||q==='maseru'||q==='maseru lesotho'||q==='maseru, lesotho'){
 const b=document.createElement('button');b.textContent='Maseru, Lesotho';b.onclick=()=>choose(maseru)
 list.append(b);return
 }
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
 if(!on&&drive){drive=null;seekTrip.hidden=distanceTrip.hidden=true;playTrip.textContent='Drive to '+destinations[routeId]}
 if(eyeMode!==on)snapshot()
 eyeMode=on;flight++
 if(typeof Highlands!=='undefined')Highlands.start(null)
 if(on&&routeId&&!drive)tripPanel.hidden=true
 if(on){Eye.start();eyeNotice=performance.now()+4400}
 const btn=$('#angle')
 btn.textContent=on?'▧':'◉'
 btn.title=on?'Overhead view':'Street view'
 btn.setAttribute?.('aria-label',btn.title)
 refresh()
}
function travel(meters){
 if(typeof Highlands!=='undefined'&&Highlands.active){Highlands.zoom(meters);refresh();return}
 if(drive){drive.m=Math.min(drive.total,Math.max(0,drive.m+meters));refresh();return}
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
 closeTrip();activeRoad=null
 if(eyeMode)setEye(false)
 transition=null;renderedCity=false;flight++;detail=true;level=z;mx=wrap(lng/360+.5);my=merc(latitude)
 document.body.classList.add('detail');$('#credit').hidden=false
 pin.hidden=secondPin.hidden=true;refresh()
}
function leaveMap(){
 closeTrip();activeRoad=null
 if(eyeMode)setEye(false)
 $('#angle').hidden=true
 if(typeof LivingCity!=='undefined')LivingCity.stop()

 transition=null;renderedCity=false;flight++;detail=false;lon=(mx-.5)*360;lat=Math.atan(Math.sinh(Math.PI*(1-2*my)))/rad;zoom=1.8;focused=false
 document.body.classList.remove('detail');$('#credit').hidden=true;input.placeholder='Search Earth';hint('');refresh()
}
function renderMap(){
 if(typeof Highlands!=='undefined'&&Highlands.active&&Highlands.draw(ctx,w,h,...LivingCity.weather())){
 $('#angle').hidden=false;$('#terrainCredit').hidden=false
 hint(performance.now()<eyeNotice?'Drag to orbit · + to zoom · − for map':'')
 return
 }
 if(drive)driveFrame()
 const terrainCredit=$('#terrainCredit')
 if(terrainCredit)terrainCredit.hidden=!(typeof LivingCity!=='undefined'&&LivingCity.inMaseru?.(mx*16384,my*16384))
 const city=typeof LivingCity!=='undefined'&&LivingCity.render(ctx,w,h,mx,my,level)

 if(drive){
 drive.ready=!!city
 if(drive.playing&&city&&!document.hidden)refresh()
 if(!city){
 const trip=drive
 if(!trip.retry)trip.retry=setTimeout(()=>{trip.retry=null;if(drive===trip)refresh()},1200)
 hint('Loading this stretch of road…')
 return
 }
 }
 $('#angle').hidden=!(eyeMode||city&&level>=16)
 if(city){renderedCity=true;paintRoute();blend();hint(eyeMode&&performance.now()<eyeNotice?'Drag to look · Hold + to walk · − for overhead':'');return}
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
 paintRoute()
 hint(failed?'Some map tiles are unavailable':!visible?'Loading streets…':'')
}
function scale(n,px=w/2,py=h/2){
 if(!Number.isFinite(n)||n<=0)return
 flight++
 if(detail){
 if(eyeMode&&typeof Highlands!=='undefined'&&Highlands.active&&n!==.5){Highlands.zoom(Math.log(n)*24);refresh();return}
 if(eyeMode){if(n<1)setEye(false);else travel(Math.log2(n)*4);return}
 if(level>=20&&n>1&&typeof Eye!=='undefined'&&!$('#angle').hidden){setEye(true);return}
 let next=Math.min(20,level+Math.log2(n))
 if(next<3)return leaveMap()
 const pitch=z=>renderedCity&&z>=15?Math.max(.62,1-(z-15)*.12):1
 const delta=(2**(-level)-2**(-next))/256
 const vertical=(2**(-level)/pitch(level)-2**(-next)/pitch(next))/256
 mx=wrap(mx+(px-w/2)*delta);my=limit(my+(py-h/2)*vertical);level=next
 }else{
 const target=globeLocation(px,py)
 zoom=Math.max(.7,zoom*n)
 r=Math.min(w*.445,h*.39)*zoom
 if(zoom>=2.4){
 enterMap(...(target||[lon,lat]),4)
 if(target){mx=wrap(mx-(px-cx)/4096);my=limit(my-(py-cy)/4096)}
 }else if(target&&n>1){
 // Keep the geographic point beneath the zoom gesture as the sphere grows.
 const u=(px-cx)/r,v=(cy-py)/r,d=Math.sqrt(Math.max(0,1-u*u-v*v))
 const phi=target[1]*rad
 const a=Math.asin(Math.max(-1,Math.min(1,Math.sin(phi)/Math.hypot(v,d))))-Math.atan2(v,d)
 if(Math.abs(a)<=Math.PI/2){
 lat=a/rad
 lon=target[0]-Math.atan2(u,d*Math.cos(a)-v*Math.sin(a))/rad
 }
 }
 }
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
 if(!detail){detail=true;mx=wrap(current[2]/360+.5);my=merc(current[3]);pin.hidden=secondPin.hidden=true
 document.body.classList.add('detail');$('#credit').hidden=false}
 let k=(p-.3)/.7;level=4+(current===maseru?12.65:14.5)*(1-(1-k)**1.65)
 }
 if(p===1)autoFlight=-1;refresh();if(p<1)requestAnimationFrame(approach)
 }
 requestAnimationFrame(approach)
}
pin.onclick=descend
secondPin.onclick=()=>choose(current===maseru?paris:maseru)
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
 if(eyeMode&&typeof Highlands!=='undefined'&&Highlands.active)Highlands.drag(dx,dy)
 else if(eyeMode)Eye.drag(dx,dy)
 else if(detail){let size=256*2**level;mx=wrap(mx-dx/size);my=limit(my-dy/size/(renderedCity?Math.max(.62,1-(level-15)*.12):1));input.placeholder='Search Earth'}
 else{if(dx||dy)focused=false;lon-=dx/r/rad;lat=Math.max(-90,Math.min(90,lat+dy/r/rad))}
 refresh()
 }
 points.set(e.pointerId,e)
}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.002),e.clientX,e.clientY)}
document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)refresh()})
onresize=resize;resize();choose(paris,false)
if(typeof location!=='undefined'){
 function openHash(){
 for(const id of Object.keys(destinations))if(location.hash==='#drive-'+id)showRoute(id,true)
 for(const id of Object.keys(destinations))if(location.hash==='#route-'+id)showRoute(id)
 if(typeof LesothoAreas!=='undefined')for(const place of LesothoAreas)if(location.hash==='#'+place.id)visitMarket(place)
 if(typeof MaseruTransit!=='undefined')for(const place of MaseruTransit)if(location.hash==='#'+place.id)visitMarket(place)
 if(typeof StreetMarkets!=='undefined')for(const place of StreetMarkets.places)if(location.hash==='#'+place.id)visitMarket(place)
 if(/^#paris-\d+$/.test(location.hash)&&neighborhoods.length)openDistrict()
 if(typeof ParisSites!=='undefined')for(const site of ParisSites.sites)if(location.hash==='#'+site.id||site.id==='sekhametsi'&&location.hash==='#sekhametsi-corner'){choose(site.maseruName?maseru:paris,false);input.placeholder=site.maseruName?site.maseruName+(site.id==='nul'?'':' · Maseru'):'Paris, France';enterMap(site.lon,site.lat,site.id==='maseru-mall'?16.6:site.id==='pioneer-mall'?17.35:18);setEye(true)}
 if(location.hash==='#tower-walk'){enterMap(2.2945,48.85826,18);setEye(true)}
 if(location.hash==='#street'){enterMap(paris[2],paris[3],18.5);setEye(true)}
 if(location.hash==='#paris'){choose(paris,false);descend()}
 if(location.hash==='#maseru')choose(maseru)
 if(location.hash==='#kingsway'){choose(maseru,false);input.placeholder='Kingsway · Maseru';enterMap(27.4825168,-29.3140634,18)}
 if(location.hash==='#eiffel')enterMap(2.2945,48.85826,16.7)
 }
 openHash()
 if(typeof window!=='undefined')window.addEventListener('hashchange',openHash)
}
