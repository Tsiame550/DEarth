const cities = [{name:'Paris', district:'Eiffel Tower', center:[2.2945,48.85826]}]
const el=id=>document.getElementById(id)
const world={center:[-44,27],zoom:innerWidth<600?0:0.85,pitch:0,bearing:0}
const map=new maplibregl.Map({container:'map',style:'style.json',...world,maxPitch:75})
map.addControl(new maplibregl.NavigationControl({visualizePitch:true}))
map.on('error',()=>el('status').textContent='Some map data could not load. Check your connection.')
map.on('load',()=>{
  el('status').textContent=''
  map.setProjection({type:'globe'})
  import('./map-life.js').then(({mapLife})=>{
    const origin=maplibregl.MercatorCoordinate.fromLngLat(cities[0].center)
    map.addLayer(mapLife(map,origin))
  }).catch(()=>{el('status').textContent='Open Explore 3D to see animated streets.'})
  map.setPaintProperty('building-3d','fill-extrusion-opacity',1)
  map.setPaintProperty('building-3d','fill-extrusion-color',['interpolate',['linear'],['coalesce',['get','render_height'],0],0,'#f4ebd8',100,'#8dc4cc',300,'#357d96'])
})
function panel(label,title,info){
  el('label').textContent=label
  el('title').textContent=title
  el('info').textContent=info
  el('actions').replaceChildren()
}
function button(text,action,secondary=false){
  const b=document.createElement('button')
  b.textContent=text
  b.onclick=action
  if(secondary)b.className='secondary'
  el('actions').append(b,' ')
}
function globe(){
  panel('WORLD VIEW','Explore Earth','Select a city to fly to street level, or drag and zoom to explore on your own.')
  cities.forEach(city=>button(city.name+' ↗',()=>visit(city)))
}
function back(){button('Globe',()=>{globe();map.flyTo({...world,duration:2400})},true)}
const east=[
 {view:'concorde',district:'Concorde',center:[2.32113,48.86563]},
 {view:'tuileries',district:'Tuileries',center:[2.3265,48.8635]},
 {view:'louvre',district:'Louvre',center:[2.33586,48.86061]}
]
const champs={name:'Paris',district:'Champs-Élysées',center:[2.30036,48.87208]}
const etoile={name:'Paris',district:'Arc de Triomphe',center:[2.295,48.87377]}
const square={name:'Paris',district:'Place du Trocadéro',center:[2.2872,48.8630]}
function visit(city){
  panel('PARIS  /  01',city.district,'Zoom in to follow traffic and pedestrians, or explore the streets in 3D.')
  button('Explore 3D',()=>location.href='tower.html#'+(city.view?city.view:city===champs?'champs':city===etoile?'arc':city===square?'square':'city'))
  for(const place of [cities[0],square,etoile,champs,...east])if(place!==city)button(place===square?'Trocadéro':place.district,()=>visit(place),true)
  back()
  map.flyTo({center:city.center,zoom:17.65,pitch:57,bearing:-27,duration:3200})
}
map.on('click','building-3d',event=>{
  const data=event.features[0].properties
  const {lat,lng}=event.lngLat.wrap()
  panel('BUILDING',data.name||'Selected building', (data.render_height ? 'Estimated model height '+data.render_height+' m · ':'')+lat.toFixed(5)+', '+lng.toFixed(5))
  const link=document.createElement('a')
  link.href='https://www.google.com/maps/search/?api=1&query='+lat+','+lng
  link.target='_blank'
  link.rel='noopener'
  link.className='reference'
  link.textContent='Google Maps ↗'
  el('actions').append(link,' ')
  back()
})
globe()
if(location.hash==='#paris')map.once('load',()=>visit(cities[0]))

if(location.hash==='#arc')map.once('load',()=>visit(etoile))
if(location.hash==='#trocadero')map.once('load',()=>visit(square))

if(location.hash==='#champs')map.once('load',()=>visit(champs))

for(const site of east)if(location.hash==='#'+site.view)map.once('load',()=>visit(site))
const target=location.hash.match(/^#place=(\d+)$/)
if(target&&places[target[1]]){
 const [name,country,lon,lat]=places[target[1]]
 panel('WORLD MAP',name+', '+country,'Drag to explore. Zoom in to inspect mapped buildings.')
 button('Earth',()=>location.href='index.html')
 if(name==='Paris'&&country==='France')button('Districts',()=>location.href='districts.html')
 map.once('load',()=>map.flyTo({center:[lon,lat],zoom:15.6,pitch:52,duration:2800}))
}
