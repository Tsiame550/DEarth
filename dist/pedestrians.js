const TAU=Math.PI*2
const tones=[0xb87550,0xe3ac80,0x8c5239,0x683b29,0xce926b,0xf0c7a0,0x9f6245]
const coats=[0x98382a,0x28645d,0x24344a,0xc79b61,0x46596f,0x7e354b,0xd5d8c6,0x417496,0x353f3b,0xe0ad38]
const bottoms=[0x293c58,0x22282e,0x3e4952,0x736454,0x475870,0x303139]
const hair=[0x251b16,0x43312a,0xb2844b,0x241e1c,0x713b23,0x645955]
const dark=0x1e2328,white=0xe8e2d5
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
const gesture=(t,a,b)=>smooth((t-a)*1.5)*smooth((b-t)*1.7)
const mix=(p,q,f)=>p.map((a,i)=>a+(q[i]-a)*f)
export function human({part,limb,finishLegs,rig},id,action,t,speed,detail){
 const skin=tones[id%tones.length],shirt=action==='work'?0x29526a:action==='commute'?0x303e51:coats[(id*3)%coats.length],pant=bottoms[(id*5)%bottoms.length],locks=hair[(id*7)%hair.length]
 const seated=action==='sit'||action==='coffee'
 const running=action==='run',moving=speed>0
 const duration=(running?.72:1.09)+.024*(id%5-2)
 const phase=(t/duration+id*.137)%1
 const p=TAU*phase
 const breath=Math.sin(t*2.1+id)*.006
 const stride=speed*duration
 const hips=seated?.56:moving?(running?.896:.924)-Math.cos(2*p)*.026:.973
 const sway=moving?Math.sin(p)*.021:Math.sin(t*1.3+id)*.012+(seated?.014:.022)*Math.sin(t*.61+id)
 const lean=(running?.12:moving?.048:seated?.067+.026*Math.sin(t*1.7+id):0)+(moving?.009*Math.sin(p*2):0)
 const clothesWidth=.91+(id%4)*.054
 const shoe=id%3?dark:0xdfd8cc
 const clock=(t+id*.56)%8
 const photo=action==='photo'?gesture(clock,.4,5.6):0
 const call=action==='call'?gesture(clock,.2,7.85):0
 const look=action==='point'?gesture(clock,1.2,5.8):0
 const chat=seated||action==='chat'?gesture(clock,.1,2.1)+gesture(clock,5.3,7.7):0
 const inspect=action==='shop'&&!moving?gesture(clock,1.6,4.9):0
 const wave=action==='wave'?gesture(clock,.5,4.9):0
 const drink=action==='drink'||action==='coffee'?gesture(clock,2.3,5.1):0
 const shoulder=hips+.414+breath
 const head=hips+.602+breath
 const turn=.14*Math.sin(t*.91+id)+chat*.18-inspect*.32+(moving?.052*Math.sin(p):0)
 const tilt=photo*.17-inspect*.21+chat*.079*Math.sin(t*4+id)-look*.20-drink*.14
 if(rig)Object.assign(rig,{skin,shirt,pant,locks,shoe,hips,sway,lean,clothesWidth,shoulder,head,turn,tilt,seated,chat,phase,breath})
 part('shade',0x27262c,-.2,.011,-.18,.44,1,.265,0,-.7)
 // Each planted ankle travels backwards in body coordinates during stance.
 // A two-link solve keeps the knee bent toward the direction of travel.
 for(const side of [-1,1]){
  const step=(phase+(side===1?.5:0))%1
  const stance=running?.36:.57, u=Math.max(0,(step-stance)/(1-stance))
  let fwd=seated?.42:side*.063,lift=0
  if(moving){
   const swing=u-Math.sin(TAU*u)/TAU
   fwd=stride*(stance*.5-step+swing)
   lift=Math.sin(Math.PI*u)*(running?.25:.093)*(1.25-.62*u)
  }
  const ankle=[side*.107,.092+lift,fwd]
  const hip=[sway+side*.094,hips,0]
  const dy=hip[1]-ankle[1],len=Math.hypot(dy,fwd)
  const bend=Math.sqrt(Math.max(.0001,.445**2-len**2/4))
  const knee=seated?[side*.11,.53,.43]:[(hip[0]+ankle[0])/2,(hip[1]+ankle[1])/2+bend*fwd/len,fwd*.5+bend*dy/len]
  if(rig)rig.legs.push({side,hip,knee,ankle,lift})
  limb(hip,knee,.096,pant)
  limb(knee,ankle,.072,pant)
  part('oval',pant,...knee,.075,.078,.079)
  const roll=lift*(running?2.6:2.3)
  part('oval',shoe,ankle[0],.069+lift,fwd+.054,.067,.058,.14,roll)
  if(detail)part('oval',id%2?0x544a40:white,ankle[0],.025+lift,fwd+.056,.069,.021,.141,roll)
 }
 // The street renderer composites both legs under a single trouser waist.
 if(finishLegs)finishLegs(sway,hips,pant)
 else part('oval',pant,sway,hips-.015,0,.175*clothesWidth,.125,.12)
 part('coat',shirt,sway,hips-.047,0,clothesWidth,1,1,lean)
 limb([sway,shoulder,lean*.4],[sway,head-.06,lean*.53],.065,skin)
 const hz=lean*.56+.022
 part('face',skin,sway,head,hz,1,1,1,tilt,turn)
 part('oval',locks,sway,head+.072,hz-.017,.098,.08,.112,tilt,turn)
 part('oval',locks,sway,head+.017,hz-.068,.092,.109,.062,tilt,turn)
 if(id%4===2)part('oval',locks,sway,head-.058,hz-.132,.061,.142,.054,.33)
 if(id%6===3){
  part('oval',shirt,sway,head+.097,hz,.109,.065,.116)
  part('oval',shirt,sway,head+.067,hz+.11,.095,.013,.09)
 }
 if(detail){
  for(const side of [-1,1]){
   part('oval',skin,sway+side*.082,head-.015,hz,.017,.033,.02)
   const x=sway+side*.036+turn*.097
   const blink=(t+id*.7)%3.9<.12
   part('oval',dark,x,head+.004-tilt*.09,hz+.102-side*turn*.036,.012,blink?.0015:.006,.008)
   if(!blink)part('oval',white,x-.004,head+.006-tilt*.09,hz+.11-side*turn*.036,.0025,.0025,.003)
   if(id%7===1)part('oval',0x283444,x,head+.003-tilt*.09,hz+.117-side*turn*.036,.032,.021,.008)
   if(id%4===0)part('oval',locks,sway+side*.064,head+.062,hz+.047,.031,.046,.036)
   part('oval',locks,x,head+.022-tilt*.09,hz+.099-side*turn*.036,.019,.004,.006)
  }
  part('oval',skin,sway+turn*.106,head-.019-tilt*.09,hz+.112,.014,.02,.015)
  part('oval',0x864837,sway+turn*.105,head-.054-tilt*.09,hz+.1,.023,.003+chat*.004,.006)
  if(id%5===2){
   part('oval',0x9c4233,sway,shoulder+.037,lean*.44,.147,.055,.132)
   limb([sway+.065,shoulder+.03,.14+lean*.44],[sway+.092,shoulder-.226,.16+lean*.3],.04,0xbf6044)
  }
  if(id%4===0)for(let k=0;k<4;k++)part('oval',0xe9d2ae,sway,hips+.1+k*.075,.15+lean*.22,.01,.01,.009)
  part('block',dark,sway,hips+.171,.132+lean*.23,.01,.4,.009,lean)
  if(id%3===1){
   part('oval',0x604435,sway,hips+.207,-.15+lean*.23,.168,.235,.105)
   part('block',0x916c47,sway,hips+.122,-.234+lean*.16,.226,.167,.044)
   for(const side of [-1,1])limb([sway+side*.12,hips+.38,.105+lean*.39],[sway+side*.12,hips+.421,-.102+lean*.42],.021,0x3a3733)
  }
 }
 for(const s of [-1,1]){
  const arm=s*(moving?Math.cos(p)*.18:0)
  const start=[sway+s*.19*clothesWidth,shoulder,lean*.39]
  let elbow=[sway+s*.247,shoulder-.294,.005+arm],hand=[sway+s*.222,shoulder-.555,.103+arm*1.64]
  if(running)hand=[sway+s*.216,shoulder-.25+arm,.31+arm]
  function pose(e,h,f){
   elbow=mix(elbow,e,f)
   hand=mix(hand,h,f)
  }
  if(action==='photo'){
   pose([s*.244,shoulder-.139,.222],[s*.074,head-.021,.31],photo)
   if(s>0)part('block',0x242930,hand[0]-.065*photo,hand[1],hand[2]+.02,.142,.076,.014,0,0,(1-photo)*1.57)
  }
  if(s<0){
   pose([-.26,shoulder-.21,.17],[-.17,shoulder-.14,.42],inspect)
   pose([-.27,shoulder-.21,.11],[-.29,shoulder-.19+.06*Math.cos(4*t),.32],chat*.75)
  }
  if(s>0){
   pose([.253,shoulder-.17,.205],[.137,head+.003,.02],call)
   if(action==='call')part('block',dark,hand[0]-.027,hand[1],hand[2],.016,.145,.076,0,0,.1)
   pose([.249,shoulder+.112,.265],[.219,shoulder+.229,.546],look)
   pose([.37,shoulder-.198,.147],[.239,shoulder-.104+Math.sin(5*t)*.084,.33],chat)
   pose([.435,shoulder+.153,.042],[.484+.11*Math.sin(6*t),shoulder+.444,.092],wave)
   if(action==='drink'||action==='coffee'){
    elbow=[.25,shoulder-.237+.135*drink,.178]
    hand=[.17-.135*drink,shoulder-.153+.257*drink,.378-.174*drink]
    part('rod',0x99603c,...hand,.042,.122,.042,-drink*.88)
    part('rod',white,hand[0],hand[1]+.064-.023*drink,hand[2]-.051*drink,.045,.016,.045,-drink*.88)
   }
  }
  if(rig)rig.arms.push({side:s,start,elbow,hand})
  part('oval',shirt,...start,.077,.075,.083)
  limb(start,elbow,.076,shirt)
  part('oval',shirt,...elbow,.067,.066,.067)
  limb(elbow,mix(elbow,hand,.895),.061,shirt)
  if(s===1&&(action==='shop'||action==='commute')){
   const bag=action==='shop'?0xbc8643:0x4a3020
   const [x,y,z]=hand
   for(let i of [-1,1])limb(hand,[x+.04,y-.108,z+i*.084],.008,bag)
   part('block',bag,x+.04,y-.235,z,.14,.269,.316)
   part('block',action==='shop'?0xeadbae:0x8f6442,x+.112,y-.203,z,.006,.035,.25)
  }
  if(s===1&&action==='work'&&detail){
   part('block',white,sway+.088,shoulder-.09,.132+lean*.37,.085,.062,.012)
   part('block',0x346583,sway+.088,shoulder-.083,.145+lean*.37,.066,.013,.009)
  }
  part('oval',skin,...hand,.044,.072,.045)
 }
}
