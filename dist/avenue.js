import {avenue} from './etoile-data.js'
import {centre} from './arch.js'

const route=[[71.7,-765.6],...avenue]
const lengths=[0]
for(let j=1;j<route.length;j++){
 const p=route[j],q=route[j-1]
 lengths.push(lengths[j-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))
}
export const distance=lengths.at(-1)
export function sample(m){
 m=Math.max(0,Math.min(m,distance))
 let i=1
 while(lengths[i]<m)i++
 const f=(m-lengths[i-1])/(lengths[i]-lengths[i-1])
 return route[i].map((x,j)=>route[i-1][j]*(1-f)+x*f)
}
export function position(m){
 const [x,z]=sample(m)
 const [X,Z]=distance-m<95?centre:sample(m+90)
 return [[x,9,z],[X,distance-m<95?19:11,Z]]
}
