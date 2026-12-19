// Coordinates are in 4096-unit zoom-14 tiles. The shared world origin is arbitrary. Scale varies with latitude.
const LivingCity=(()=>{
let M=.393
const T=4096,A=0,cache=new Map(),pending=new Set(),errors=new Map()
let fixedSun=null,scheduled,night=false,rain=false,motion=true,tilt=true,active=false
const project=(lon,lat)=>[((lon+180)/360*16384-8295)*T,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-5635)*T]
function key(i,j){return i>=0&&i<5&&j>=0&&j<3?''+i+j:(i+8295)+'_'+(j+5635)}
// Mapzen Terrarium z12, 512 x 512 samples at pixel centres, metres above sea level.
const localTiles=new Set(["9430_9614","9430_9615","9430_9616","9431_9614","9431_9615","9431_9616","9431_9617","9431_9618","9432_9613","9432_9614","9432_9615","9432_9616","9432_9618","9432_9619","9432_9620","9432_9621","9433_9612","9433_9613","9433_9621","9433_9622","9434_9612","9434_9622","9435_9611","9435_9612","9435_9622","9435_9623","9435_9624","9436_9610","9436_9611","9436_9623","9436_9624","9436_9625","9437_9610","9437_9624","9437_9625","9437_9626","9438_9609","9438_9610","9438_9626","9438_9627","9439_9609","9439_9610","9439_9626","9439_9627","9439_9628","9439_9634","9439_9635","9440_9586","9440_9587","9440_9588","9440_9589","9440_9590","9440_9607","9440_9608","9440_9609","9440_9627","9440_9628","9440_9629","9440_9632","9440_9633","9440_9634","9440_9635","9440_9636","9440_9637","9441_9586","9441_9587","9441_9588","9441_9589","9441_9590","9441_9605","9441_9606","9441_9607","9441_9629","9441_9630","9441_9631","9441_9632","9441_9633","9441_9637","9441_9638","9441_9639","9442_9586","9442_9587","9442_9588","9442_9589","9442_9590","9442_9604","9442_9605","9442_9630","9442_9631","9442_9632","9442_9633","9442_9639","9442_9640","9443_9583","9443_9584","9443_9585","9443_9586","9443_9587","9443_9588","9443_9589","9443_9590","9443_9591","9443_9592","9443_9599","9443_9600","9443_9601","9443_9602","9443_9603","9443_9604","9443_9605","9443_9631","9443_9632","9443_9633","9443_9639","9443_9640","9444_9583","9444_9584","9444_9585","9444_9586","9444_9587","9444_9588","9444_9589","9444_9590","9444_9591","9444_9592","9444_9593","9444_9594","9444_9595","9444_9596","9444_9597","9444_9598","9444_9599","9444_9600","9444_9604","9444_9605","9444_9639","9444_9640","9444_9641","9444_9642","9445_9583","9445_9584","9445_9585","9445_9586","9445_9587","9445_9588","9445_9589","9445_9590","9445_9591","9445_9592","9445_9593","9445_9594","9445_9595","9445_9596","9445_9597","9445_9598","9445_9600","9445_9601","9445_9602","9445_9603","9445_9604","9445_9641","9445_9642","9445_9643","9446_9583","9446_9584","9446_9585","9446_9586","9446_9587","9446_9588","9446_9589","9446_9590","9446_9591","9446_9592","9446_9593","9446_9594","9446_9595","9446_9596","9446_9597","9446_9598","9446_9599","9446_9600","9446_9601","9446_9602","9446_9603","9446_9604","9446_9643","9446_9644","9447_9582","9447_9583","9447_9584","9447_9585","9447_9586","9447_9588","9447_9589","9447_9590","9447_9591","9447_9592","9447_9593","9447_9594","9447_9595","9447_9596","9447_9597","9447_9598","9447_9644","9448_9581","9448_9582","9448_9583","9448_9584","9448_9585","9448_9586","9448_9587","9448_9588","9448_9590","9448_9591","9448_9593","9448_9595","9448_9596","9448_9597","9448_9598","9448_9644","9449_9580","9449_9581","9449_9582","9449_9583","9449_9584","9449_9585","9449_9586","9449_9587","9449_9590","9449_9591","9449_9592","9449_9593","9449_9594","9449_9644","9449_9645","9450_9579","9450_9580","9450_9581","9450_9582","9450_9583","9450_9584","9450_9585","9450_9586","9450_9587","9450_9589","9450_9590","9450_9591","9450_9593","9450_9594","9450_9645","9451_9579","9451_9580","9451_9581","9451_9582","9451_9583","9451_9584","9451_9585","9451_9586","9451_9589","9451_9590","9451_9591","9451_9593","9451_9594","9451_9595","9451_9645","9452_9579","9452_9580","9452_9581","9452_9582","9452_9583","9452_9584","9452_9585","9452_9586","9452_9589","9452_9590","9452_9591","9452_9593","9452_9594","9452_9595","9452_9643","9452_9644","9452_9645","9453_9578","9453_9579","9453_9580","9453_9581","9453_9582","9453_9583","9453_9585","9453_9588","9453_9589","9453_9593","9453_9594","9453_9595","9453_9596","9453_9638","9453_9639","9453_9641","9453_9642","9453_9643","9453_9644","9454_9572","9454_9573","9454_9574","9454_9575","9454_9576","9454_9577","9454_9578","9454_9579","9454_9580","9454_9581","9454_9582","9454_9583","9454_9585","9454_9588","9454_9589","9454_9593","9454_9594","9454_9595","9454_9638","9454_9639","9454_9640","9454_9641","9454_9642","9454_9643","9455_9570","9455_9571","9455_9572","9455_9576","9455_9577","9455_9578","9455_9579","9455_9580","9455_9581","9455_9582","9455_9585","9455_9587","9455_9588","9455_9592","9455_9593","9455_9639","9456_9569","9456_9570","9456_9580","9456_9581","9456_9585","9456_9587","9456_9588","9456_9592","9456_9593","9456_9639","9457_9569","9457_9570","9457_9581","9457_9582","9457_9585","9457_9586","9457_9587","9457_9592","9457_9593","9457_9639","9457_9640","9458_9568","9458_9569","9458_9582","9458_9583","9458_9592","9458_9593","9458_9594","9458_9639","9459_9568","9459_9582","9459_9583","9459_9584","9459_9585","9459_9593","9459_9594","9459_9638","9459_9639","9460_9565","9460_9566","9460_9567","9460_9568","9460_9583","9460_9584","9460_9585","9460_9593","9460_9594","9460_9636","9460_9637","9460_9638","9460_9639","9461_9565","9461_9566","9461_9567","9461_9568","9461_9583","9461_9584","9461_9585","9461_9593","9461_9594","9461_9635","9461_9636","9461_9637","9461_9638","9462_9565","9462_9566","9462_9567","9462_9593","9462_9594","9462_9635","9462_9636","9463_9566","9463_9567","9463_9593","9463_9594","9463_9635","9464_9566","9464_9594","9464_9595","9464_9634","9464_9635","9465_9566","9465_9594","9465_9595","9465_9596","9465_9633","9465_9634","9466_9566","9466_9595","9466_9596","9466_9597","9466_9633","9467_9564","9467_9565","9467_9566","9467_9596","9467_9597","9467_9614","9467_9615","9467_9616","9467_9617","9467_9618","9467_9633","9467_9634","9468_9564","9468_9565","9468_9566","9468_9595","9468_9596","9468_9597","9468_9598","9468_9614","9468_9615","9468_9616","9468_9617","9468_9618","9468_9633","9468_9634","9469_9562","9469_9563","9469_9564","9469_9565","9469_9566","9469_9594","9469_9595","9469_9596","9469_9597","9469_9598","9469_9614","9469_9615","9469_9616","9469_9617","9469_9618","9469_9634","9470_9561","9470_9562","9470_9565","9470_9566","9470_9594","9470_9595","9470_9596","9470_9597","9470_9598","9470_9634","9471_9561","9471_9565","9471_9566","9471_9567","9471_9568","9471_9594","9471_9595","9471_9596","9471_9597","9471_9598","9471_9634","9472_9561","9472_9567","9472_9568","9472_9595","9472_9596","9472_9597","9472_9598","9472_9634","9473_9561","9473_9562","9473_9568","9473_9569","9473_9634","9474_9561","9474_9562","9474_9568","9474_9569","9474_9570","9474_9571","9474_9633","9474_9634","9475_9561","9475_9562","9475_9571","9475_9572","9475_9632","9475_9633","9475_9634","9476_9558","9476_9559","9476_9560","9476_9561","9476_9572","9476_9573","9476_9631","9476_9632","9476_9633","9477_9558","9477_9559","9477_9560","9477_9573","9477_9574","9477_9630","9477_9631","9478_9558","9478_9559","9478_9560","9478_9573","9478_9574","9478_9627","9478_9628","9478_9629","9478_9630","9479_9558","9479_9559","9479_9573","9479_9574","9479_9626","9479_9627","9480_9556","9480_9557","9480_9558","9480_9573","9480_9574","9480_9625","9480_9626","9480_9627","9481_9556","9481_9557","9481_9574","9481_9575","9481_9625","9481_9626","9482_9556","9482_9574","9482_9575","9482_9626","9482_9627","9483_9556","9483_9557","9483_9558","9483_9575","9483_9626","9483_9627","9483_9628","9484_9557","9484_9558","9484_9575","9484_9627","9484_9628","9485_9558","9485_9575","9485_9576","9485_9577","9485_9627","9485_9628","9486_9558","9486_9559","9486_9577","9486_9578","9486_9627","9486_9628","9487_9558","9487_9559","9487_9577","9487_9578","9487_9580","9487_9581","9487_9627","9487_9628","9488_9559","9488_9577","9488_9578","9488_9579","9488_9580","9488_9581","9488_9582","9488_9588","9488_9589","9488_9590","9488_9626","9488_9627","9489_9559","9489_9560","9489_9581","9489_9582","9489_9583","9489_9588","9489_9589","9489_9590","9489_9626","9489_9627","9490_9559","9490_9582","9490_9583","9490_9584","9490_9587","9490_9588","9490_9589","9490_9590","9490_9627","9490_9628","9491_9559","9491_9583","9491_9584","9491_9585","9491_9586","9491_9587","9491_9588","9491_9627","9491_9628","9492_9559","9492_9560","9492_9628","9493_9558","9493_9559","9493_9627","9493_9628","9494_9558","9494_9559","9494_9560","9494_9627","9494_9628","9495_9559","9495_9560","9495_9628","9495_9629","9496_9559","9496_9560","9496_9629","9496_9630","9496_9631","9497_9560","9497_9561","9497_9562","9497_9629","9497_9630","9497_9631","9498_9561","9498_9562","9498_9563","9498_9629","9498_9630","9498_9631","9499_9561","9499_9562","9499_9563","9500_9561","9500_9562","9500_9563","9500_9564","9501_9563","9501_9564","9501_9565","9502_9565","9502_9566","9502_9567","9503_9566","9503_9567","9503_9568","9503_9569","9504_9568","9504_9569","9504_9570","9504_9571","9504_9572","9504_9573","9504_9574","9504_9575","9504_9576","9505_9570","9505_9571","9505_9572","9505_9573","9505_9574","9505_9575","9505_9576","9505_9577","9505_9578","9505_9579","9505_9580","9505_9581","9505_9582","9505_9583","9506_9578","9506_9579","9506_9580","9506_9581","9506_9582","9506_9583","9507_9583","9507_9584","9507_9585","9507_9586","9508_9585","9508_9586","9509_9586","9509_9587","9510_9586","9510_9587","9511_9586","9511_9587","9512_9587","9512_9588","9512_9589","9513_9586","9513_9587","9513_9588","9513_9589","9513_9590","9514_9586","9514_9587","9514_9588","9514_9589","9514_9590","9514_9591","9515_9586","9515_9587","9515_9588","9515_9590","9515_9591","9515_9592","9515_9593","9516_9593","9517_9593","9517_9594","9517_9595","9518_9594","9518_9595","9518_9596","9519_9596","9519_9597","9519_9598","9520_9598","9520_9599","9521_9599","9521_9600","9522_9600","9522_9601","9523_9601","9523_9602","9523_9603","9524_9601","9524_9602","9524_9603","9525_9601","9525_9602","9525_9603"])
const inMaseru=(x,y)=>localTiles.has(Math.floor(x)+'_'+Math.floor(y))
const reliefX=(9440-8295)*T,reliefY=(9584-5635)*T
let dem,shading,terrainPending=false
async function compressed(url){
 const response=await fetch(url)
 if(!response.ok)throw Error('Missing local tile')
 return new Response(response.body.pipeThrough(new DecompressionStream('gzip')))
}
async function loadHeights(){
 if(terrainPending||dem)return
 terrainPending=true
 try{
 const arr=new Uint16Array(await (await compressed('maseru/relief.gz')).arrayBuffer())
 if(arr.length!==512*512)return
 dem=arr;terrainVersion++
 shading=document.createElement('canvas');shading.width=shading.height=512
 const g=shading.getContext('2d'),im=g.createImageData(512,512)
 for(let y=1;y<511;y++)for(let x=1;x<511;x++){
 const i=y*512+x
 const d=Math.min(1,Math.max(-1,(arr[i+1]-arr[i-1]+arr[i+512]-arr[i-512])/26))
 im.data.set(d>0?[255,248,207,d*110]:[48,47,36,-d*124],i*4)
 }
 g.putImageData(im,0,0)
 if(active)refresh()
 }catch{}finally{terrainPending=false}
}
let terrainVersion=0,ridgeKey='',ridgeLayers=[],slopes=[]
const terrain=new Map(),reliefTiles=new Map()
function reliefTile(id,data){
 const cv=document.createElement('canvas');cv.width=cv.height=256
 const ctx=cv.getContext('2d'),im=ctx.createImageData(256,256)
 for(let j=1;j<255;j++)for(let i=1;i<255;i++){
 const n=j*256+i,d=data[n+1]-data[n-1]+data[n+256]-data[n-256]
 im.data.set(d>0?[255,248,212,Math.min(115,d*3)]:[49,39,34,Math.min(132,-d*3)],4*n)
 }
 ctx.putImageData(im,0,0);reliefTiles.set(id,cv)
}
const regionalGrids=new Set(["2357_2403","2357_2404","2358_2402","2358_2403","2358_2404","2358_2405","2358_2406","2359_2402","2359_2405","2359_2406","2359_2407","2359_2408","2360_2395","2360_2398","2360_2399","2360_2400","2360_2401","2360_2402","2360_2406","2360_2407","2360_2408","2360_2409","2360_2410","2361_2395","2361_2398","2361_2399","2361_2400","2361_2401","2361_2409","2361_2410","2361_2411","2362_2394","2362_2395","2362_2396","2362_2397","2362_2398","2362_2399","2362_2411","2363_2392","2363_2393","2363_2394","2363_2395","2363_2396","2363_2397","2363_2398","2363_2399","2363_2409","2363_2410","2363_2411","2364_2392","2364_2395","2364_2396","2364_2397","2364_2398","2364_2409","2364_2410","2365_2391","2365_2392","2365_2395","2365_2396","2365_2398","2365_2408","2365_2409","2366_2391","2366_2398","2366_2399","2366_2403","2366_2404","2366_2408","2367_2390","2367_2391","2367_2392","2367_2398","2367_2399","2367_2403","2367_2404","2367_2408","2368_2390","2368_2391","2368_2392","2368_2393","2368_2398","2368_2399","2368_2408","2369_2389","2369_2390","2369_2393","2369_2406","2369_2407","2369_2408","2370_2389","2370_2393","2370_2406","2370_2407","2371_2389","2371_2393","2371_2394","2371_2395","2371_2406","2371_2407","2372_2389","2372_2390","2372_2394","2372_2395","2372_2396","2372_2397","2372_2406","2372_2407","2373_2389","2373_2390","2373_2406","2373_2407","2374_2389","2374_2390","2374_2407","2375_2390","2375_2391","2375_2392","2376_2392","2376_2393","2376_2394","2376_2395","2376_2396","2377_2396","2378_2396","2378_2397","2378_2398","2379_2398","2379_2399","2380_2399","2380_2400","2381_2400"])
async function loadRegion(i,j){
 const x=Math.floor(i/4),y=Math.floor(j/4)
 // Request the local elevation grid before the surrounding horizon.
 for(const [du,dv] of [[0,0],[-1,0],[1,0],[0,1],[0,-1],[-1,1],[1,1],[-1,-1],[1,-1]]){
 const u=x+du,v=y+dv
 const id=u+'_'+v
 if(!regionalGrids.has(id)||terrain.has(id))continue
 terrain.set(id,null)
 try{
 const data=new Uint16Array(await (await compressed('maseru/dem'+id+'.gz')).arrayBuffer())
 if(data.length===65536){terrain.set(id,data)
 if(terrain.size>24){
 const oldest=terrain.keys().next().value
 terrain.delete(oldest);reliefTiles.delete(oldest)
 }
 terrainVersion++;reliefTile(id,data)}else terrain.delete(id)
 if(active)refresh()
 }catch{terrain.delete(id)}
 }
}
function elevation(x,y){
 const u=(x+8295*T)/64-.5,v=(y+5635*T)/64-.5
 const a=Math.floor(u),b=Math.floor(v),dx=u-a,dy=v-b
 function sample(i,j){
 if(i>=2360*256&&i<2362*256&&j>=2396*256&&j<2398*256)
 return dem?.[(j-2396*256)*512+i-2360*256]
 return terrain.get((i>>8)+'_'+(j>>8))?.[(j&255)*256+(i&255)]
 }
 const l=sample(a,b),r=sample(a+1,b),L=sample(a,b+1),R=sample(a+1,b+1)
 if(!(Math.min(l,r,L,R)>0&&Math.max(l,r,L,R)<9000))return null
 const z=(1-dy)*((1-dx)*l+dx*r)+dy*((1-dx)*L+dx*R)
 return Number.isFinite(z)&&z>0&&z<9000?z:null
}
// Keep a single continuous line of sight. Never restart a ray beyond missing data.
// Distances are camera depths in metres, with no vertical exaggeration.
function terrainRay(sample,base){
 const bands=[0,0,0]
 if(!Number.isFinite(base))return bands
 let previous=0
 for(let d=32;d<14500;d+=Math.max(25,d*.019)){
 const z=sample(d)
 if(!Number.isFinite(z))break
 const slope=(z-base-1.68)/d
 // Require adjacent positive samples. A lone high cell cannot form a peak.
 const band=d<1050?0:d<2800?1:2
 if(d>=250)bands[band]=Math.max(bands[band],Math.min(previous,slope))
 previous=slope
 }
 return bands
}
function ridges(g,camera,F,H,w,night,warm=0,rain=false){
 const base=elevation(camera.x,camera.y)
 if(base===null)return
 const key=[terrainVersion,camera.x,camera.y,camera.a,F,w,camera.M].join('/')
 if(key!==ridgeKey){
 ridgeKey=key;ridgeLayers=[];slopes=[]
 const s=Math.sin(camera.a),c=Math.cos(camera.a)
 ridgeLayers=[['#798369','#182733'],['#879592','#1e303e'],['#98a5ac','#243342']].map(([day,dark])=>({profile:[],day,dark}))
 for(let u=0;u<=w+4;u+=4){
 const k=(u-w/2)/F,dx=(s+c*k)/camera.M,dy=(-c+s*k)/camera.M
 const bands=terrainRay(d=>elevation(camera.x+d*dx,camera.y+d*dy),base)
 for(let i=0;i<3;i++)ridgeLayers[i].profile.push([u,F*bands[i]])
 }
 ridgeLayers.reverse()
 // In the highlands render near slopes as a depth-sorted elevation mesh.
 // Cache projected vertices and shading while the observer is stationary.
 if(camera.x>(9465-8295)*T&&camera.y>(9612-5635)*T){
 const s=Math.sin(camera.a),c=Math.cos(camera.a)
 let prior
 for(let d=1500;d>145;d*=.895){
 const row=[]
 for(let u=0;u<=w+16;u+=16){
 const k=(u-w/2)/F
 const z=elevation(camera.x+d*(s+c*k)/camera.M,camera.y+d*(-c+s*k)/camera.M)
 row.push(z===null?null:[u,F*(base+1.68-z)/d,z])
 }
 if(prior)for(let j=1;j<row.length;j++){
 const pts=[prior[j-1],prior[j],row[j],row[j-1]]
 if(pts.some(p=>!p)||pts.every(p=>p[1]>0))continue
 const slope=(pts[1][2]-pts[0][2])*F/(16*d)
 const steep=Math.abs(pts[2][2]-pts[1][2])/(d*.117)
 const l=Math.round(Math.min(57,Math.max(24,39+12*slope+d*.006)))
 slopes.push([pts,steep>.48?'hsl(31,19%,'+l+'%)':'hsl(74,20%,'+l+'%)'])
 }
 prior=row
 }
 }
 }
 for(const {profile,day,dark} of ridgeLayers){
 if(!profile.some(p=>p[1]>.5))continue
 const color=night?dark:day
 const fade=g.createLinearGradient(0,H-F*.17,0,H+1)
 fade.addColorStop(0,color)
 fade.addColorStop(1,night?'#324059':rain?'#919eab':warm>.35?'#caa38a':'#bbc0af')
 g.beginPath();g.moveTo(0,H)
 for(const [u,y] of profile)g.lineTo(u,H-y)
 g.lineTo(w+4,H+1);g.closePath();g.fillStyle=fade;g.fill()
 }
 if(slopes.length){
 g.save();g.beginPath();g.rect(0,0,w,H+1);g.clip()
 for(const [pts,color] of slopes){
 g.beginPath();for(const [u,v] of pts)g.lineTo(u,H+v)
 g.closePath();g.fillStyle=g.strokeStyle=night?'#202b32':color;g.lineWidth=.7;g.fill();g.stroke()
 }
 g.restore()
 }
}
let corridors
function supplement(tile,features){
 tile.push(...features)
 tile.grid=null
 if(active)refresh()
}
// Query 128-unit cells for the camera rectangle instead of scanning the city each frame.
function collect(tile,g,x,y,rx,ry){
 if(!tile.grid){
 const cells=new Map(),large=[]
 for(const f of tile){
 const l=f.l>>7,r=f.r>>7,t=f.t>>7,b=f.b>>7
 if((r-l+1)*(b-t+1)>30){large.push(f);continue}
 for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
 const k=i*1048576+j
 if(!cells.has(k))cells.set(k,[])
 cells.get(k).push(f)
 }
 }
 tile.grid={cells,large}
 }
 // Reuse only immutable feature references, never a mutable scene or camera.
 const prior=tile.grid.query
 if(prior&&prior.x===x&&prior.y===y&&prior.rx===rx&&prior.ry===ry){
 for(const f of prior.hits)g[f.k].push(f)
 return
 }
 const hits=[],seen=new Set()
 tile.grid.query={x,y,rx,ry,hits}
 function add(f){
 if(!seen.has(f)&&f.l<=x+rx&&f.r>=x-rx&&f.t<=y+ry&&f.b>=y-ry){
 seen.add(f);hits.push(f);g[f.k].push(f)
 }
 }
 for(const f of tile.grid.large)add(f)
 for(let i=(x-rx)>>7;i<=(x+rx)>>7;i++)for(let j=(y-ry)>>7;j<=(y+ry)>>7;j++){
 const list=tile.grid.cells.get(i*1048576+j)
 if(list)for(const f of list)add(f)
 }
}
async function load(id){
 if(cache.has(id)||pending.has(id)||pending.size>=4||Date.now()-(errors.get(id)||0)<15000)return
 pending.add(id)
 try{
 const [i,j]=id.includes('_')?id.split('_').map((n,k)=>Number(n)-[8295,5635][k]):[+id[0],+id[1]]
 let data,points=[],tags
 const local=inMaseru(i+8295,j+5635)&&typeof location!=='undefined'&&location.protocol!=='file:'
 if(local){

 try{
 const payload=await (await compressed('maseru/'+id+'.gz')).json()
 data=payload[0];points=payload[1];tags=payload[2]
 if(Math.abs(i+8295-9444)<=8&&Math.abs(j+5635-9588)<=8)loadHeights()
 loadRegion(i+8295,j+5635)
 }catch{data=await WorldTiles.load(i+8295,j+5635)}
 }else if(i>=-2&&i<=8&&j>=-2&&j<=4){
 const response=await fetch('atlas/'+id+'.gz')
 if(!response.ok)throw Error(response.status)
 data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
 }else data=await WorldTiles.load(i+8295,j+5635)
 const tile=[]
 for(let [k,v,...rings] of data){
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(let a of rings)for(let q=0;q<a.length;q+=2){let u=a[q]+=i*T,f=a[q+1]+=j*T;l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,f);b=Math.max(b,f)}
 tile.push({k,v,rings,l,r,t,b,left:local,use:tags?.[tile.length]})}
 if(local){
 for(const [I,J,a,b] of [[9441,9587,1270,2485],[9441,9587,3431,3297],[9441,9587,3551,3315],[9441,9587,3544,3308],[9441,9587,3459,3311],[9441,9587,4064,3698],[9441,9589,3269,3451],[9442,9587,292,4006],[9442,9587,424,3420],[9442,9589,850,3043],[9442,9589,885,3000],[9442,9589,1481,330],[9442,9589,1249,27],[9443,9587,3282,2199],[9443,9588,897,2526],[9443,9588,156,2400],[9443,9588,150,2440],[9443,9588,1348,1151],[9443,9589,2226,3010],]){
 if(i+8295===I&&j+5635===J)if(!points.some(([kind,,x,y])=>kind==='bus'&&Math.hypot(x-a,y-b)<12))points.push(['bus','Bus stop',a,b])
 }
 // Herd anchors have a computed polygon clearance of seven metres in the tile builder.
 const fields=tile.filter(f=>f.k==='l'&&f.v==='farmland')
 for(const a of tile)if(a.k==='herd'&&a.v%3===1)a.farm=fields.some(f=>{
 if(a.l<f.l||a.l>f.r||a.t<f.t||a.t>f.b)return false
 let inside=false
 for(const r of f.rings)for(let i=2;i<r.length;i+=2){
 const x=r[i-2],y=r[i-1],u=r[i],v=r[i+1]
 if((y>a.t)!==(v>a.t)&&a.l<x+(u-x)*(a.t-y)/(v-y))inside=!inside
 }
 return inside
 })
 // Scatter crowns only inside mapped woods. Cache positions with the tile.
 for(const f of tile)if(f.k==='l'&&f.v==='wood'){
 const random=ParisArt.rng(Math.floor(f.l+f.t))
 for(let n=0;n<Math.min(150,(f.r-f.l)*(f.b-f.t)/610);n++){
 const l=Math.round(f.l+random()*(f.r-f.l)),t=Math.round(f.t+random()*(f.b-f.t))
 let inside=false
 for(const ring of f.rings)for(let k=2;k<ring.length;k+=2){
 const [x,y,u,v]=ring.slice(k-2,k+2)
 if((y>t)!==(v>t)&&l<x+(u-x)*(t-y)/(v-y))inside=!inside
 }
 if(inside)tile.push({k:'tree',l,r:l,t,b:t,height:5+random()*8,circ:75,pine:random()<.15})
 }
 }
 }
 for(const [type,name,a,b] of points){
 const l=a+i*T,t=b+j*T
 tile.push({k:'poi',type,name,l,r:l,t,b:t})
 }
 if(i>=-2&&i<=8&&j>=-2&&j<=4&&typeof location!=='undefined'&&location.protocol!=='file:'){
 if(!corridors){
 corridors=[]
 fetch('corridors.json').then(r=>r.json()).then(data=>{
 corridors=data.map((a,index)=>{
 const X=[],Y=[]
 for(let i=0;i<a[1].length;i+=2){X.push(a[1][i]);Y.push(a[1][i+1])}
 return Object.assign(a,{index,l:Math.min(...X),r:Math.max(...X),t:Math.min(...Y),b:Math.max(...Y)})
 })
 if(active)refresh()
 }).catch(()=>{corridors=null})
 }
 fetch('local/'+id+'.json').then(r=>r.json()).then(rows=>supplement(tile,rows.map(([type,name,l,t])=>({k:'poi',type,name,l,r:l,t,b:t})))).catch(()=>{})
 fetch('canopy/'+id+'.json').then(r=>r.json()).then(data=>{
 for(let [a,b,height,circ,pine] of data){
 let l=a+i*T,t=b+j*T
 tile.push({k:'tree',l,r:l,t,b:t,height:Math.min(32,height||8),circ,pine})
 }
 tile.grid=null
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
 if(car.kind==='train'){
 g.fillStyle='#285277';g.fillRect(-5.92,-1.42,11.84,2.84);g.fillStyle='#d7e3e9';g.fillRect(-5.63,-1.1,11.26,2.2)
 for(let j=-4;j<=4;j+=4){g.fillStyle='#657682';g.fillRect(j-.66,-.64,1.32,1.28)}
 g.restore();continue
 }
 if(car.kind==='minibus'){
 g.fillStyle='#d8a926';g.fillRect(-2.5,-1,5,2)
 g.fillStyle='#f6f5ef';g.fillRect(-2.45,-.91,4.9,1.82)
 g.fillStyle='#213745';g.fillRect(1.63,-.86,.56,1.72)
 g.restore();continue
 }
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
 const center=key(Math.floor(x/T),Math.floor(y/T))
 if(missing.includes(center))load(center)
 missing.forEach(load)
 if(!cache.has(center))return false
 }
 if(!tiles.some(t=>t.length))return false
 if(level>=17&&!pending.size&&x>=-8192&&x<36864&&y>=-8192&&y<20480){
 const i=Math.floor(x/T),j=Math.floor(y/T)
 const dx=x-i*T,dy=y-j*T
 for(const [u,v] of [[dx<700?-1:dx>T-700?1:0,0],[0,dy<700?-1:dy>T-700?1:0]]){
 if((u||v)&&i+u>=-2&&i+u<=8&&j+v>=-2&&j+v<=4)load(key(i+u,j+v))
 }
 }
 const time=motion?performance.now()/1000-paused:stopped
 if(motion&&level>=16&&!document.hidden){clearTimeout(scheduled);scheduled=setTimeout(refresh,eyeMode&&w<650?42:75)}
 const c=1,s=0
 const maseru=inMaseru(mx*16384,my*16384)
 const groups={maseru,elevation:maseru?elevation:null,ridges:maseru?ridges:null,hut:[],herd:[],brook:[],air:[],yard:[],border:[],x,y,rx,ry,poi:[],tree:[],l:[],w:[],s:[],r:[],j:[],b:[],n:[]}
 const angle=(fixedSun??(.15+time/480))*2*Math.PI
 const altitude=Math.sin(angle),sx=-Math.cos(angle),sy=.35+.4*altitude
 const dark=Math.min(1,Math.max(0,(.13-altitude)*2.7))
 const warm=Math.max(0,1-Math.abs(altitude-.09)*3.2)
 night=dark>.52
 groups.sun={angle,dark,warm,sx,sy,altitude}
 groups.hour=(6+angle*12/Math.PI)%24
 groups.lines=(corridors||[]).filter(f=>f.l<x+rx&&f.r>x-rx&&f.t<y+ry&&f.b>y-ry)
 for(let tile of tiles)collect(tile,groups,x,y,rx,ry)
 if(maseru){
 const [hx,hy]=project(28.07195663,-29.87476438)
 groups.highlandRoad=Math.hypot(x-hx,y-hy)*M<5
 const [u,v]=project(28.046566844,-29.876671503)
 if(Math.hypot(x-u,y-v)*M<500){
 groups.falls=[u,v]
 // Mapped east and northeast lookout points, separate from the drop.
 groups.lookouts=[project(28.05107832,-29.87643428),project(28.04925978,-29.87475042)]
 groups.poi.push({l:u,t:v,r:u,b:v,type:'landmark',name:'Maletsunyane Falls'})
 }
 }
 if(maseru&&typeof LesothoAreas!=='undefined')for(const place of LesothoAreas)if(place.id==='kome'){
 const [l,t]=project(place.lon,place.lat)
 if(Math.hypot(x-l,y-t)*M<55)groups.kome=[l,t]
 }else if(place.id.startsWith('fuel-')){
 const [l,t]=project(place.lon,place.lat)
 if(Math.abs(l-x)*M<110&&Math.abs(t-y)*M<110)groups.poi.push({l,t,r:l,b:t,type:'fuel',name:place.name})
 }
 if(maseru&&typeof MaseruTransit!=='undefined')for(const stop of MaseruTransit){
 const [l,t]=project(stop.lon,stop.lat)
 if(Math.abs(l-x)>rx||Math.abs(t-y)>ry)continue
 groups.poi=groups.poi.filter(f=>Math.hypot(f.l-l,f.t-t)>2)
 groups.poi.push({l,t,r:l,b:t,type:stop.id==='maseru-bridge'?'landmark':'bus',name:stop.name,transit:stop.id})
 }
 groups.ships=groups.w.length&&!maseru?fleet(time):[]
 if(maseru&&level>=17&&typeof StreetMarkets!=='undefined')groups.stalls=StreetMarkets.near(x,y,rx,ry)
 ParisSites.prepare(project,groups,x,y,M,rx,ry)
 if(!eyeMode&&z>=.25){groups.rural=maseru&&groups.b.length<12;groups.life=Eye.flow(groups,M,time)}
 if(eyeMode){Eye.render(ctx,w,h,x,y,M,groups,time,night,rain,ex,ey);return true}
 let g=ctx
 g.fillStyle=maseru?'#d6c6ab':'#ded9c9';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.scale(z,z*pitch);g.rotate(A);g.translate(-x,-y)
 function path(f,u=0,v=0){g.beginPath();for(let a of f.rings){g.moveTo(a[0]+u,a[1]+v);for(let q=2;q<a.length;q+=2)g.lineTo(a[q]+u,a[q+1]+v)}}
 function fill(col){g.fillStyle=col;g.fill('evenodd')}
 for(let f of groups.l){
 path(f);fill(maseru?({rock:'#aa977d',wood:'#829359',grass:'#acb578',farmland:'#c4b67e',wetland:'#8ea58a',scrub:'#abb37c'}[f.v]||'#b5b489'):'#98b582')
 if(maseru&&f.v!=='wood')continue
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
 if(maseru)for(const [id,cv] of reliefTiles){
 const [i,j]=id.split('_').map(Number),u=(i*4-8295)*T,v=(j*4-5635)*T
 if(u<x+rx&&u+4*T>x-rx&&v<y+ry&&v+4*T>y-ry)g.drawImage(cv,u,v,T*4,T*4)
 }
 if(maseru&&shading)g.drawImage(shading,reliefX,reliefY,T*8,T*8)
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
 for(const f of groups.brook){
 path(f);g.lineWidth=f.v/M;g.strokeStyle='#638f9d';g.stroke()
 }
 for(const f of groups.hut){
 const X=(f.l+f.r)*.5,Y=(f.t+f.b)*.5,R=(f.r-f.l+f.b-f.t)*.25
 dot(g,X,Y,R,'#9c7752');dot(g,X,Y-R*.22,R,'#c19b63');dot(g,X,Y-R*.22,R*.32,'#94683f')
 }
 for(const f of groups.air){
 path(f);if(f.v==='apron'){fill('#a4a49f');continue}
 g.lineWidth=(f.v==='runway'?42:16)/M;g.strokeStyle='#616566';g.stroke()
 if(f.v==='runway'){
 g.save();g.setLineDash([25/M,18/M]);g.lineWidth=1/M;g.strokeStyle='#eee';g.stroke();g.restore()
 }
 }
 if(z>.24)for(const f of groups.yard){
 const [a,b,c,d,x,y,u,v]=f.rings[0]
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=3/M;g.strokeStyle='#b7a488';g.stroke()
 g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineWidth=.4/M;g.strokeStyle='#8c684f';g.stroke()
 dot(g,a,b,2.4,'#6a843c');dot(g,c,d,2,'#778642')
 }
 for(let k of ['s','r','j'])for(let edge of [true,false])for(let f of groups[k]){
 if(f.v===2&&z<.24)continue
 path(f);g.lineWidth=(f.v+(edge?1.6:0))/M;g.strokeStyle=edge?'#c2baaa':k==='r'?'#908c82':f.v<4?'#f9efd6':rain?'#707f88':f.v>8?'#a59f94':'#bdb8ad';g.stroke()
 }
 if(groups.border.length){
 g.save();g.setLineDash([7/z,5/z]);g.lineWidth=1.6/z;g.strokeStyle='#785181'
 for(const f of groups.border){path(f);g.stroke()}
 g.restore()
 }
 if(z>=.25&&Math.abs(ex-850-x)<rx+200&&Math.abs(ey-820-y)<ry+200)jets(g,time,pitch)
 if(z>=.25)street(g,groups.life)
 for(const stall of groups.stalls||[]){
 const u=stall.x,v=stall.y-2.3/M*Math.sqrt(1-pitch*pitch)/pitch
 dot(g,u+1,stall.y,2.6,'#4e3d3b59')
 dot(g,u,v,2.38,stall.color)
 if(z>1)dot(g,u-.45,v-.5,.85,'#fff2d590')
 }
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
 path(f,u,v);fill(maseru&&f.v<14?['#9a9890','#ad846f','#b4b1a4','#869093','#ae8b72'][Math.abs(Math.round(f.l+f.t))%5]:f.v<8?'#c4bbaa':f.v>35?'#71818b':'#a5adb0')
 if(z>.27){g.strokeStyle='#646c7080';g.lineWidth=.65/z;g.stroke()}
 }
 for(let site of groups.sites)ParisSites.draw(g,site,M,(u,v,h)=>[u,v-h/M*Math.sqrt(1-pitch*pitch)/pitch,-v-h/M],1/z)
 if(Math.abs(ex-x)<rx+240&&Math.abs(ey-y)<ry+1100)tower(g,pitch)
 g.restore()
 g.fillStyle='rgba(246,125,41,'+warm*.19+')';g.fillRect(0,0,w,h)
 g.fillStyle='rgba(7,18,66,'+dark*.58+')';g.fillRect(0,0,w,h)
 let occupied=[]
 g.font='bold 12px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#fffdf6';g.fillStyle='#203a3b'
 const rank={district:0,landmark:1,station:1,hospital:2,park:3,area:4,school:5,library:6,metro:7,bus:8,cafe:9,shop:10,grocery:11,restaurant:12}
 const labels=groups.poi.filter(f=>!(f.name==='Lesotho High School (Saole)'&&groups.sites.some(site=>site.id==='lesotho-high'))&&rank[f.type]<=(level<16?4:level<17?6:level<18?8:12))
 for(const site of groups.sites)if(site.maseruName&&!labels.some(f=>f.name===site.maseruName))labels.push({type:'landmark',name:site.maseruName,l:site.x,t:site.y})
 labels.sort((a,b)=>rank[a.type]-rank[b.type]||Math.abs(a.l-x)+Math.abs(a.t-y)-Math.abs(b.l-x)-Math.abs(b.t-y))
 for(const f of labels){
 const u=(f.l-x)*z+w/2,v=(f.t-y)*z*pitch+h/2
 if(u<36||u>w-36||v<90||v>h-70||occupied.some(([a,b])=>Math.abs(u-a)<155&&Math.abs(v-b)<54))continue
 const district=f.type==='district',station=f.type==='station'||f.type==='metro'
 g.save();g.translate(u,v)
 if(!district){
 dot(g,0,0,8,'#fff')
 dot(g,0,0,7,station?'#235986':f.type==='hospital'?'#ad3841':f.type==='park'?'#38764a':'#2c5858')
 g.fillStyle='white';g.font='bold 10px system-ui'
 g.fillText(station?'M':f.type==='bus'?'B':f.type==='hospital'?'H':f.type==='school'?'E':'•',0,3.5)
 }
 g.font=district?'bold 16px system-ui':'bold 11px system-ui'
 g.strokeStyle=night?'#15253a':'#fffaf0';g.fillStyle=night?'#ffe7be':'#213d46'
 const title=f.name||'Métro'
 g.strokeText(title,0,district?0:-12,148);g.fillText(title,0,district?0:-12,148)
 occupied.push([u,v]);g.restore()
 }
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
return {render,inMaseru,prefetch(x,y){
 const i=Math.floor(x/T),j=Math.floor(y/T)
 if(inMaseru(i,j))load(key(i-8295,j-5635))
},weather(){return [fixedSun===null?night:fixedSun>.55,rain]},prepare(lon,lat){const [x,y]=project(lon,lat);load(key(Math.floor(x/T),Math.floor(y/T)))},stop(){active=false;clearTimeout(scheduled)},settings(mode){
 if(['morning','day','evening','night','sunset','auto'].includes(mode))fixedSun=({morning:.09,day:.23,evening:.46,night:.75,sunset:.485})[mode]??null
 if(mode==='rain'||mode==='clear')rain=mode==='rain'
 if(mode==='pause'&&motion){stopped=performance.now()/1000-paused;motion=false}
 if(mode==='play'&&!motion){paused=performance.now()/1000-stopped;motion=true}
 refresh()
}}
})()
