import {rays} from './etoile-data.js'
import {centre} from './arch.js'
const [a,b,c]=rays.find(([w,line])=>w===27&&line[0][1]>centre[1])[1]
const first=Math.hypot(b[0]-a[0],b[1]-a[1])
export const end=550
export function boulevard(m,offset=0){
 const [p,q]=m<=first?[a,b]:[b,c]
 const angle=Math.atan2(q[0]-p[0],q[1]-p[1])
 const s=Math.sin(angle),d=Math.cos(angle),t=m<=first?m:m-first
 return [p[0]+s*t+d*offset,p[1]+d*t-s*offset,angle]
}
export function prospect(m){
 const [x,z]=boulevard(m)
 return [[x,7.8,z],[centre[0],21,centre[1]]]
}
export const crossings=[125,292,405,510]
export const junction=m=>[104,292,405,426,537].some(s=>Math.abs(s-m)<14)

// Cumulative local metres, with a rising camera above the obelisk and arch.
const route=[centre,a,b,c,[1917.4,887],[2199.6,1804.5],[2288.2,2016.6]]
const marks=[0]
for(let i=1;i<route.length;i++)marks.push(marks[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]))
export const finish=Math.round(marks.at(-1))
export function tour(m){
 function at(d,h){
  let i=1
  while(i<marks.length-1&&d>marks[i])i++
  const t=(Math.min(d,marks.at(-1))-marks[i-1])/(marks[i]-marks[i-1])
  const [x,z]=route[i].map((a,j)=>a*t+route[i-1][j]*(1-t))
  return [x,h,z]
 }
 const s=m*(finish-85)/finish
 const hill=(x,w)=>Math.exp(-(((s-x)/w)**2))
 const height=18+53*hill(0,155)+58*hill(marks[4],200)+44*hill(2700,470)
 return [at(s,height),at(s+150,9+9*hill(marks[4]-145,140))]
}
