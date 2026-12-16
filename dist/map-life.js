import * as T from './vendor/three.js'
import {createLife} from './wildlife.js'

// Project the local Paris axes onto Web Mercator. Local +X points northeast,
// +Y is altitude and +Z follows the Champ de Mars to the southeast.
export function localToMap(origin){
 const scale=origin.meterInMercatorCoordinateUnits()
 const east=.68*scale,north=.733*scale
 return new T.Matrix4().set(east,0,north,origin.x,
  -north,0,east,origin.y,0,scale,0,origin.z,0,0,0,1)
}
export function mapLife(map,origin){
 const transform=localToMap(origin)
 const camera=new T.Camera(),eye=new T.Vector4()
 // The supplied matrix already contains the view transform. Use the eye
 // position only to select model detail and leave the view matrix at identity.
 camera.matrixAutoUpdate=false
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
 const life=createLife(mobile,true)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let renderer,timer,last=0,time=0
 return {
  id:'paris-motion',type:'custom',renderingMode:'3d',minzoom:15.5,
  onAdd(host,gl){
   renderer=new T.WebGLRenderer({canvas:host.getCanvas(),context:gl})
   renderer.autoClear=false
  },
  render(gl,args){
   const {lng,lat}=map.getCenter()
   if(map.getZoom()<15.5||Math.abs(lng-2.2945)>.06||Math.abs(lat-48.866)>.03)return
   camera.projectionMatrix.fromArray(args.defaultProjectionData.mainMatrix).multiply(transform)
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   eye.set(0,0,1,0).applyMatrix4(camera.projectionMatrixInverse)
   if(!eye.w)return
   camera.position.set(eye.x/eye.w,eye.y/eye.w,eye.z/eye.w)
   const now=performance.now()
   if(!motion.matches&&!document.hidden){
    if(last)time+=Math.min(.2,(now-last)/1000)
    if(!timer)timer=setTimeout(()=>{timer=null;map.triggerRepaint()},mobile?48:33)
   }
   last=now
   life.update(time,camera)
   renderer.resetState()
   renderer.render(life.scene,camera)
  },
  onRemove(){
   clearTimeout(timer)
   for(const mesh of Object.values(life.batch.pools)){
    mesh.dispose()
    mesh.geometry.dispose()
    mesh.material.dispose()
   }
   renderer.dispose()
  }
 }
}
