// Interactive terrain viewer. Every sample is indexed to the same Mercator grid
// as the street tiles. The five local grids are fetched only on selection.
const Highlands=(()=>{
 const views={katse:[1080,-.33,2061,255],mohale:[1250,-1.24,2011,310],sani:[1130,-2.6,2680,420],thaba:[1150,1.98,1690,425],afriski:[565,.4,3027,180]}
 let scene=null
 function start(id){
 scene=null
 if(!views[id])return
 const [radius,angle,base,height]=views[id]
 const state=scene={id,radius,angle,base,height,zoom:1,tilt:0}
 fetch('maseru/views/'+id+'.gz').then(r=>{
 if(!r.ok)throw Error('terrain')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }).then(data=>{
 if(state!==scene)return
 if(data.byteLength!==74498+384*384)throw Error('grid')
 state.dem=new Uint16Array(data,0,37249);state.mask=new Uint8Array(data,74498);refresh()
 }).catch(()=>{if(scene===state){scene=null;refresh()}})
 }
 function drag(dx,dy){
 scene.angle-=dx*.005
 scene.tilt=Math.max(-.24,Math.min(.26,scene.tilt+dy*.0015))
 }
 function zoom(m){scene.zoom=Math.min(3.2,Math.max(.78,scene.zoom*Math.exp(m*.038)))}
 const palette=[[125,136,74],[48,104,119],[91,142,148],[190,164,123],[65,96,53],[157,147,85],[178,173,158],[113,107,96],[188,193,189],[95,87,73]]
 function draw(g,w,h,night,rain){
 if(!scene?.dem)return false
 const {id,radius,angle,base,height,zoom,tilt,mask,dem}=scene
 const key=[w,h,angle,zoom,tilt,night,rain].join()
 if(scene.key===key){g.drawImage(scene.cv,0,0,w,h);return true}
 const cv=document.createElement('canvas'),W=cv.width=Math.min(w,850),H=cv.height=Math.round(h*W/w)
 const ctx=cv.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,H*.38)
 sky.addColorStop(0,night?'#11253c':rain?'#698398':'#5e9aca')
 sky.addColorStop(1,night?'#394355':'#e6e2cc')
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H)
 const im=ctx.getImageData(0,0,W,H),pixels=im.data
 const F=Math.min(W*1.03,H*1.12),dx=Math.sin(angle),dz=-Math.cos(angle),D=radius*.61/zoom
 const eye=base+height/zoom,H0=H*(.55+tilt)-F*height/(radius*.61)
 const unit=radius/192
 const katse=id==='katse',mohale=id==='mohale'
 for(let i=0;i<W;i++){
 const k=(i-W/2)/F,a=dx-k*dz,b=dz+k*dx
 let last=H
 for(let d=Math.max(4,D*.08);d<radius*2.3;d+=Math.max(unit*.34,d*.002)){
 const x=a*d-D*dx,z=b*d-D*dz,u=192+x/unit,v=192+z/unit
 if(u<1||v<1||u>=382||v>=382)continue
 const X=u>>1,Y=v>>1,m=X+Y*193,s=u*.5-X,t=v*.5-Y
 if(!dem[m]||!dem[m+1]||!dem[m+193]||!dem[m+194])continue
 const lo=dem[m]*(1-s)+dem[m+1]*s,hi=dem[m+193]*(1-s)+dem[m+194]*s
 let y=(lo*(1-t)+hi*t)*.25
 let kind=mask[(v|0)*384+(u|0)],shade=1
 const slopeX=(dem[m+1]-dem[m])/(unit*8),slopeZ=(hi-lo)/(8*unit)
 const slope=Math.hypot(slopeX,slopeZ)
 if(kind>6){y+=kind-6;kind=8}

 const local=katse?.36:1.21
 if(katse||mohale){
 // Crest aligned with the mapped impoundment edge. Positive V is downstream.
 const U=x*Math.cos(local)-z*Math.sin(local),V=z*Math.cos(local)+x*Math.sin(local)
 if(kind===1){
 if(V<(katse?.0021*U*U-9:0)&&y>base-55)y=base-5
 else if(katse&&Math.abs(U)<210)y=Math.min(y,base-151)
 else if(mohale&&Math.abs(U)<292)y=Math.min(y,base-105)
 }
 if(katse&&Math.abs(U)<203){
 const edge=.0021*U*U-9
 if(Math.abs(V-edge)<6){y=base+2;kind=6}
 else if(V>edge&&V<edge+32){
 y=Math.max(Math.min(y,base-10),base-(V-edge-6)*6);kind=6;shade=.75+.1*Math.sin(U*.66)
 }
 }else if(mohale&&Math.abs(U)<292&&V>-6&&V<270){
 const fill=base+5-Math.max(0,V-8)*.51
 if(fill>y||kind===1||Math.abs(U)<145&&V<218){y=fill;kind=V<7?3:Math.abs(U-212)<11?8:7;shade=V%54<4?1.34:1}
 }
 }
 if(!kind&&slope>.54)kind=9
 if(id==='afriski'&&!kind&&slope<.56)kind=8
 const top=Math.max(0,Math.floor(H0+(eye-y)*F/d))
 if(top>=last)continue
 const tint=palette[kind]||palette[0]
 if(kind!==1&&kind!==2&&kind!==6)shade*=Math.max(.46,Math.min(1.24,(1+slopeX*.58-slopeZ*.55)/Math.sqrt(1+slope*slope)))
 const noise=((Math.imul((u|0)+913*(v|0),2654435761)>>>24)/255-.5)
 shade*=1+noise*(kind===1?.056:.15)
 const fog=Math.min(.64,(d/radius)**2*(rain?.4:.215)),light=night?.29:rain?.79:1
 const r=(tint[0]*shade*(1-fog)+fog*189)*light
 const green=(tint[1]*shade*(1-fog)+fog*204)*light
 const blue=(tint[2]*shade*(1-fog)+fog*215)*light+(night?18:0)
 while(last>top){
 const j=(--last*W+i)*4
 pixels[j]=r;pixels[j+1]=green;pixels[j+2]=blue
 }
 if(!last)break
 }
 }
 ctx.putImageData(im,0,0);scene.cv=cv;scene.key=key
 g.drawImage(cv,0,0,w,h)
 return true
 }
 return {start,draw,drag,zoom,get active(){return !!scene}}
})()
