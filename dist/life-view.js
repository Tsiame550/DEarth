import {fountains} from "./fountains.js"
import * as T from './vendor/three.js'
import {createLife} from './wildlife.js'
import {centre,angle} from './arch.js'
function street(u,y,v){
 const c=Math.cos(angle),s=Math.sin(angle)
 return [centre[0]+u*c+v*s,y,centre[1]+v*c-u*s]
}
export const streetView=['Street life',street(3.5,1.82,25),street(.8,1.37,34.2)]

// While the camera rests, retain both colour and depth. Buildings, trees and
// railings still occlude moving objects, without redrawing Paris each frame.
export function cityLife(renderer,city,mobile){
 const life=createLife(mobile)
 const water=fountains(life.scene,mobile)
 life.scene.fog=city.fog
 const cached=renderer.capabilities?.isWebGL2
 const screen=new T.Scene(),flat=new T.Camera(),pixels=new T.Vector2()
 let target
 if(cached){
  target=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  const copy=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{image:{value:target.texture},zbuf:{value:target.depthTexture}},
   depthFunc:T.AlwaysDepth,
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 st;
    uniform sampler2D image,zbuf;
    void main(){
     gl_FragDepth=texture2D(zbuf,st).r;
     gl_FragColor=texture2D(image,st);
     #include <colorspace_fragment>
    }`
  }))
  copy.frustumCulled=false
  screen.add(copy)
 }
 function render(camera,time,refresh){
  life.update(time,camera)
  water.update(time,camera,renderer.domElement?.height||innerHeight)
  if(renderer.frame)return renderer.frame(city,life.scene,camera,refresh)
  if(cached){
   if(refresh){
    renderer.getDrawingBufferSize(pixels)
    target.setSize(pixels.x,pixels.y)
    renderer.setRenderTarget(target)
    renderer.render(city,camera)
    renderer.setRenderTarget(null)
   }
   renderer.render(screen,flat)
  }else renderer.render(city,camera)
  if(!renderer.capabilities)return
  renderer.autoClear=false
  renderer.render(life.scene,camera)
  renderer.autoClear=true
 }
 return {render,interval:1000/(cached?(mobile?24:30):12)}
}
