import fs from 'node:fs'
import assert from 'node:assert/strict'
const noop=()=>{},selectors={}
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>{globalThis.img=img.data.slice()}},{get:(o,k)=>o[k]||noop})
const el=()=>({style:{},clientHeight:740,clientWidth:390,events:{},addEventListener(k,f){const prev=this.events[k];this.events[k]=e=>{prev?.(e);f(e)}},removeEventListener:noop,setPointerCapture:noop,releasePointerCapture:noop,getContext:()=>ctx,setAttribute:noop})
const buttons=[...fs.readFileSync('dist/index.html','utf8').matchAll(/data-(view|zoom)="([^"]+)"/g)].map(([,k,name])=>({dataset:{[k]:name},setAttribute(){}}))
let raf
const classes=new Set(['starting'])
Object.assign(globalThis,{location:{hash:'#jets',search:'?lite=1'},window:{addEventListener:noop},innerWidth:390,innerHeight:740,devicePixelRatio:1,matchMedia:()=>({matches:false}),document:{body:{append:c=>globalThis.canvas=c,classList:{remove:k=>classes.delete(k),add:k=>classes.add(k),contains:k=>classes.has(k)}},createElement:el,querySelector:s=>selectors[s]??=el(),querySelectorAll:s=>buttons.filter(btn=>s.includes(Object.keys(btn.dataset)[0]))},requestAnimationFrame:f=>raf=f,galleryOnly:noop})
await import('./dist/paris-live.js')
raf(0);raf(16)
assert(classes.has('live'))
const start=img
raf(180)
assert.notDeepEqual(img,start)
const beforeZoom=img
buttons.find(b=>b.dataset.zoom).onclick()
assert.notDeepEqual(img,beforeZoom)
const beforeDrag=img
for(const [type,pageX] of [['pointerdown',195],['pointermove',265],['pointerup',265]])canvas.events[type]({pointerId:1,pointerType:'touch',pageX,pageY:300,preventDefault:noop})
raf(230)
assert.notDeepEqual(img,beforeDrag)
for(const id of ['jets','city','louvre','arc','concorde']){
 const t=performance.now()
 buttons.find(b=>b.dataset.view===id).onclick()
 if(process.env.FRAMES)fs.writeFileSync('/tmp/'+id+'.rgba',img)
 console.log(id,performance.now()-t)
}
