const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),pin=$('#pin'),input=$('input'),list=$('#results')
const rad=Math.PI/180,paris=places.find(p=>p[0]==='Paris'&&p[1]==='France')
const models=new Map([['Paris, France',[['Districts','districts.html'],['Landmarks','tower.html#city']]]])
let lon=5,lat=26,zoom=1,current=paris,tex,w,h,cx,cy,r,queued=false,flight=0
const surface=document.createElement('canvas'),sc=surface.getContext('2d'),photo=new Image()
photo.onload=()=>{surface.width=2048;surface.height=1024;sc.drawImage(photo,0,0,2048,1024);tex=sc.getImageData(0,0,2048,1024).data;refresh()}
photo.onerror=()=>{$('#kind').textContent='Surface unavailable · Select a view'}
photo.src='earth.jpg'
function refresh(){if(!queued){queued=true;requestAnimationFrame(render)}}
function resize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight;cx=w*(h<521?.71:.5);cy=h*.46;refresh()}
function render(){
 queued=false
 r=Math.min(w*(h<521?.255:.445),h*(h<521?.41:.274))*zoom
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
 current=p;input.value='';list.replaceChildren();input.blur()
 let label=p[0]+', '+p[1],links=models.get(label)||[]
 $('#city').textContent=label;$('#kind').textContent=links.length?'CITY 01 · IN PROGRESS':'WORLD MAP · BASE COVERAGE'
 let nav=$('nav');nav.replaceChildren()
 for(let [title,url] of [...links,['Map','globe.html#place='+places.indexOf(p)]]){
 let a=document.createElement('a');a.href=url;a.textContent=title;nav.append(a)}
 if(!animate)return
 let id=++flight,start=performance.now(),l=lon,m=lat,d=((p[2]-lon)%360+540)%360-180
 function step(t){if(id!==flight)return
 let q=Math.min(1,(t-start)/780),f=q*q*(3-2*q);lon=l+d*f;lat=m+(p[3]-m)*f;zoom=1;refresh();if(q<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)
}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const keys=places.map(p=>norm(p[0]+' '+p[4]+' '+p[1]))
input.oninput=()=>{let q=norm(input.value.trim());list.replaceChildren();if(!q)return
 let found=0
 for(let i=0;i<keys.length&&found<7;i++)if(keys[i].startsWith(q)||norm(places[i][4]).startsWith(q)){
 let b=document.createElement('button');b.textContent=places[i].slice(0,2).join(', ');b.onclick=()=>choose(places[i]);list.append(b);found++}
 if(!found)list.textContent='No match in this place index.'}
input.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click();if(e.key==='Escape')list.replaceChildren()}
function scale(n){zoom=Math.max(.7,Math.min(4,zoom*n));refresh()}
$('#more').onclick=()=>scale(1.35);$('#less').onclick=()=>scale(1/1.35);$('#home').onclick=()=>choose(paris)
const points=new Map()
canvas.onpointerdown=e=>{flight++;list.replaceChildren();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>{points.delete(e.pointerId);refresh()}
canvas.onpointermove=e=>{let o=points.get(e.pointerId);if(!o)return;let other=[...points.values()].find(v=>v!==o)
 if(other){let dist=v=>Math.hypot(v.clientX-other.clientX,v.clientY-other.clientY);scale(dist(e)/Math.max(1,dist(o)))}
 else{lon-=(e.clientX-o.clientX)/r/rad;lat=Math.max(-90,Math.min(90,lat+(e.clientY-o.clientY)/r/rad));refresh()}
 points.set(e.pointerId,e)}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
onresize=resize;resize();choose(paris,false)
