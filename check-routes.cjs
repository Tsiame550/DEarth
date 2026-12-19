const fs=require('node:fs'),assert=require('node:assert/strict'),gzip=require('node:zlib').gunzipSync
const root='dist/maseru/',tiles=new Set(require('./lesotho-coverage.json'))
let count=0
const pending=new Set(),key=([x,y],[u,v])=>x>u||x===u&&y>v?[u,v,x,y].join():[x,y,u,v].join()
for(const name of fs.readdirSync(root+'routes')){
 const line=JSON.parse(fs.readFileSync(root+'routes/'+name))
 assert(line.length>10)
 assert.deepEqual(line[0],[38677623,39274283])
 for(let i=1;i<line.length;i++){
 const [x,y]=line[i-1],[u,v]=line[i]
 pending.add(key(line[i-1],line[i]));count++
 const n=Math.ceil(Math.hypot(u-x,v-y)/8)
 for(let j=0;j<=n;j++){
 const tile=Math.floor((x+(u-x)*j/n)/4096)+'_'+Math.floor((y+(v-y)*j/n)/4096)
 assert(tiles.has(tile),name+' leaves coverage at '+tile)
 }
 }
}
for(const tile of tiles){
 const [x,y]=tile.split('_').map(n=>n*4096)
 const [rows]=JSON.parse(gzip(fs.readFileSync(root+tile+'.gz')))
 for(const [k,w,r] of rows)if(['s','j'].includes(k)&&w>=4){
 for(let i=2;i<r.length;i+=2)pending.delete(key([x+r[i-2],y+r[i-1]],[x+r[i],y+r[i+1]]))
 }
}
for(const pair of pending){
 const [x,y,u,v]=pair.split(',').map(Number)
 assert(Math.hypot(u-x,v-y)===1&&(x===u&&x%4096===0||y===v&&y%4096===0),pair)
}
for(const name of ['katse','mohale','sani','afriski','thaba']){
 const raw=gzip(fs.readFileSync(root+'views/'+name+'.gz'))
 assert.equal(raw.length,193*193*2+384*384)
 assert(raw.readUInt16LE((193*96+96)*2)>0)
}
console.log(count,'segments checked including',pending.size,'distinct sub-metre seams')
