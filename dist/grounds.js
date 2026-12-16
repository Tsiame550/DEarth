import * as T from './vendor/three.js'
import {pondRings, pavilions, plinthRings} from './garden-data.js'
export {pondRings, plinthRings}
export const pavilionRings = pavilions.map(([,ring])=>ring)

function edges(ring, visit){
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1], [X,Z]=ring[i]
    const length=Math.hypot(X-x,Z-z)
    if(length>.001) visit(x,z,X,Z,length)
  }
}

// Soft shade at the banks, ripples on the open water. Local UVs preserve
// metre scale without a separate high-resolution texture for every pond.
function pond(scene,ring,random){
  const bank=new T.Shape(ring.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ShapeGeometry(bank)
  const uv=geo.attributes.uv
  const cx=ring[0][0]>0 ? 85 : -83
  for(let i=0;i<uv.count;i++) uv.setXY(i,(uv.getX(i)-cx+36)/72,(uv.getY(i)+36)/72)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const pen=canvas.getContext('2d')
  pen.scale(512/72,512/72)
  pen.translate(36-cx,36)
  pen.fillStyle='#547c7e'
  pen.fillRect(cx-36,-36,72,72)
  for(let k=0;k<90;k++){
    const x=cx+random()*72-36,z=random()*72-36,r=4+random()*10
    const shade=pen.createRadialGradient(x,z,0,x,z,r)
    shade.addColorStop(0,k%3?'#1c463d70':'#c4d5c480')
    shade.addColorStop(1,'#3c633b00')
    pen.fillStyle=shade
    pen.fillRect(x-r,z-r,2*r,2*r)
  }
  pen.beginPath()
  for(const [x,z] of ring)pen.lineTo(x,z)
  pen.closePath()
  pen.lineJoin='round'
  for(const width of [13,9,6,4,2,1]){
    pen.lineWidth=width
    pen.strokeStyle='#1e352733'
    pen.stroke()
  }
  for(let k=0;k<9500;k++){
    pen.fillStyle=k%2?'#ffffff44':'#122b3466'
    pen.fillRect(cx+random()*72-36,random()*72-36,.25+random()*.9,.09)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const water=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.39}))
  water.rotation.x=-Math.PI/2
  water.position.y=.16
  water.receiveShadow=true
  scene.add(water)
}

export function grounds({scene,box,v,random}){
  // Walls, slabs and roof caps share a single draw call; their heights are
  // from the tiles. The finishes, windows, rooflights and planting are illustrative.
  const positions=[],colors=[]
  function triangle(a,b,c,color){
    positions.push(...a,...b,...c)
    for(let i=0;i<3;i++) colors.push(color.r,color.g,color.b)
  }
  function solid(ring,holes,h,plinth=false){
    const contour=r=>r.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))
    const paths=[ring,...holes].map(contour)
    const vertices=paths.flat().map(p=>[p.x,h,-p.y])
    const top=new T.Color(plinth?0x9e9280:0x746e65)
    const sides=new T.Color(plinth?0xb0a18b:0xb3aa98)
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(paths[0],paths.slice(1))){
      triangle(vertices[a],vertices[b],vertices[c],top)
    }
    for(const boundary of [ring,...holes])edges(boundary,(x,z,X,Z,length)=>{
      const a=[x,0,z],b=[X,0,Z],c=[X,h,Z],d=[x,h,z]
      triangle(a,b,c,sides)
      triangle(a,c,d,sides)
      const angle=-Math.atan2(Z-z,X-x)
      const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),angle)
      const trim=(t,y,w,height,depth,col)=>box(v(x+(X-x)*t,y,z+(Z-z)*t),w,height,depth,col,q)
      trim(.5,h-.1,length+.07,.2,.24,plinth?0xc1b19e:0x493126)
      if(plinth){
        for(let y=.55;y<h-.25;y+=.58)trim(.5,y,length,.033,.018,0x746e65)
      }else if(length>2){
        const n=Math.max(1,Math.floor(length/2.1))
        for(let i=0;i<n;i++){
          const t=(i+.5)/n, w=length/n-.24
          trim(t,h*.53,w,h-.99,.06,0x37424a)
          trim(t,h*.53,.065,h-.94,.09,0x493126)
          trim(t,h-.95,w,.075,.11,0x493126)
        }
      }
    })
  }
  for(const ring of plinthRings)solid(ring,[],4,true)
  for(const [h,ring,holes] of pavilions)solid(ring,holes,h)

  // Roof bays aligned with the long, skewed structure beside the southwest pond.
  const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),-.037)
  for(let i=0;i<17;i++){
    const x=-110+2.74*i, z=45.85+.037*(x+87)
    box(v(x,5.06,z),2.63,.11,10.2,0x805c47,q)
    box(v(x,5.15,z),2.26,.12,5.1,0x37424a,q)
    for(let j=-2;j<=2;j++)box(v(x-j*.037,5.24,z+j),2.32,.075,.085,0x746e65,q)
  }

  // Ground the waterline and scatter a narrow strip of rocks and reeds.
  const stones=[],slate=new T.Color(0x625d4c)
  for(const ring of pondRings){
    pond(scene,ring,random)
    edges(ring,(x,z,X,Z,length)=>{
      triangle([x,0,z],[X,0,Z],[X,.16,Z],slate)
      triangle([x,0,z],[X,.16,Z],[x,.16,z],slate)
      for(let d=0;d<length;d+=.44){
        const u=x+d*(X-x)/length,w=z+d*(Z-z)/length
        stones.push([u,w,.21+random()*.29])
        if(random()>.16)continue
        for(let k=0;k<13;k++){
          const a=random()*Math.PI*2,h=.25+random()*.55
          const dx= Math.cos(a),dz=Math.sin(a),r=.45*random()
          const px=u+dx*r,pz=w+dz*r
          triangle([px-.045*dz,.1,pz+.045*dx],[px+.045*dz,.1,pz-.045*dx],
            [px+dx*h*.42,h+.18,pz+dz*h*.42],new T.Color(k%3?0x627142:0x879250))
        }
      }
    })
  }
  const rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),stones.length)
  const dummy=new T.Object3D()
  stones.forEach(([x,z,r],i)=>{
    dummy.position.set(x,.085,z)
    dummy.scale.set(r*1.36,r*.71,r)
    dummy.rotation.set(.25*random(),Math.PI*random(),.2*random())
    dummy.updateMatrix()
    rocks.setMatrixAt(i,dummy.matrix)
    rocks.setColorAt(i,slate.clone().multiplyScalar(.57+random()))
  })
  rocks.receiveShadow=true
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const structures=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  structures.castShadow=structures.receiveShadow=true
  scene.add(rocks,structures)
}
