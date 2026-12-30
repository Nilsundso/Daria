import * as T from 'three'
import { ball, box, cyl, group, ring, rod, moving, batch, shadow } from '../model.js'
const {sin,cos,PI}=Math
// All poses use the same local axes. Separate joint batches keep the elbows, knees
// and head mobile without duplicating character assets for each outfit.
export function avatar(person, style, marker=false) {
  const block=style==='block', mini=style==='zuhause'
  const root=new T.Group()
  const joint=(p,x=0,y=0,z=0)=>moving(group(p,x,y,z))
  const body=joint(root), torso=joint(body)
  const {skin,hair,eyes}=person, suit=person.clothes[person.outfit]
  const {top,pants,shoe,cut}=suit
  const shade=(c,k)=>new T.Color(c).multiplyScalar(k).getHex()
  const rim=shade(top,.68), blush=shade(skin,.77), sole=shade(shoe,.67)
  const round=(p,x,y,z,w,h,d,c)=>block?box(p,x,y,z,w*2,h*2,d*2,c):ball(p,x,y,z,w,h,d,c)
  const soft=(p,x,y,z,w,h,d,c,r=.04)=>box(p,x,y,z,w,h,d,c,block?0:r)
  const leg=.73*person.legs, upper=leg*.51, lower=leg-upper
  const hip=leg+.1, chest=person.build, width=.42*person.shoulder
  const arms=[],legs=[]
  const coat=cut===4, dress=cut===2&&suit.skirt
  body.position.y=hip
  torso.scale.x=chest
  root.scale.setScalar(person.height*(mini?.82:1))
  const head=joint(torso,0,.865,.005)
  head.scale.set((mini?1.32:1)*person.face/chest,mini?1.28:1,mini?1.26:1)
  round(head,0,0,0,.234,.275,.219,skin)
  if(!block)round(head,0,-.093,.022,.209,.181,.192,skin)
  const eyeRow=joint(head,0,-.022,block?.218:.195)
  for(const s of [-1,1]){
    round(head,s*.225,-.041,0,.038,.058*person.ears,.038,skin)
    if(suit.pendant)round(head,s*.235,-.095,.019,.016,.028,.016,0xfac25d)
    const x=s*.091
    round(eyeRow,x,0,.017,.041,.045*person.eye,.017,0xfffcf4)
    round(eyeRow,x,.001,.031,.027,.035*person.eye,.011,eyes)
    round(eyeRow,x,.002,.04,.016,.024,.007,0x211c28)
    round(eyeRow,x+.007,.014,.047,.007,.008,.003,0xffffff)
    soft(head,x,.048,block?.228:.207,.079,.014*person.brow,.017,hair,.006).rotation.z=-s*.12
    if(person.blush)round(head,s*.128,-.078,block?.224:.174,.039,.017,.009,0xe68c7f)
    if(person.freckles)for(let j=0;j<4;j++)round(head,s*(.064+j*.018),-.075+.007*(j%2),block?.226:.212-j*.008,.005,.005,.006,0x85402e)
    if(person.glasses){
      if(block){
        for(const a of [-1,1]){
          soft(head,x,-.016+a*.061,.251,.151,.012,.014,0x38283c)
          soft(head,x+a*.072,-.016,.251,.012,.13,.014,0x38283c)
        }
      } else ring(head,x,-.015,.247,.067,.008,0x38283c).rotation.x=0
      soft(head,s*.209,-.01,.133,.014,.014,.238,0x38283c).rotation.y=-s*.37
    }
  }
  if(person.glasses)soft(head,0,-.01,.25,.056,.014,.012,0x38283c)
  round(head,0,-.076,.22,.025*person.nose,.025,.023*person.nose,blush)
  const smile=joint(head,0,-.136,block?.225:.206)
  for(const s of [-1,1])soft(smile,s*.024,0,0,.054,.013*person.lip,.014,0x8e4243,.006).rotation.z=s*.235
  if(person.beard){
    for(const s of [-1,1])round(head,s*.034,-.112,.21,.044,.014,.013,hair)
    if(person.beard===2)round(head,0,-.209,.096,.17,.082,.102,hair)
  }
  // Layer locks around a continuous swept cap. Silhouettes remain distinct at room scale.
  const h=person.style
  round(head,0,.147,-.023,.252,.173,.231,hair)
  round(head,0,.05,-.126,.236,.214,.137,hair)
  for(const s of [-1,1]){
    round(head,s*.217,.059,-.015,.046,.138,.136,hair)
    if([1,2,4].includes(h)){
      round(head,s*.21,-.117,-.092,.078,h===1?.26:.17,.166,hair)
      if(!block)for(let j=0;j<4;j++)round(head,s*(.21+j*.012),-.142,-.014+j*.03,.039,.23,.08,shade(hair,1+j*.052)).rotation.x=.19
    }
    if(h===4)round(head,s*.245,.167,-.114,.11,.115,.132,hair)
  }
  if(h===3)round(head,0,.302,-.115,.144,.123,.143,hair)
  if(h===5)for(let j=0;j<15;j++){
    const a=2*PI*j/15
    round(head,sin(a)*.214,.157+sin(j*3)*.035,cos(a)*.168,.086,.093,.092,shade(hair,1.08))
  }
  for(let j=0;j<4;j++)round(head,-.097+j*.056,.181+j*.009,.161-j*.002,.123,.061,.067,shade(hair,1+j*.07)).rotation.z=block?0:.46
  round(torso,0,.56,0,.098,.141,.096,skin)
  if(block)soft(torso,0,.296,0,width,.55,.278,top)
  else {
    cyl(torso,0,.28,0,.213,.48,top,width*.52,18).scale.z=.65
    round(torso,0,.48,0,width*.54,.117,.148,top)
    round(torso,0,.078,0,.216,.078,.147,top)
  }
  soft(torso,0,.058,0,.415,.045,.268,rim,.02)
  if(coat){
    soft(torso,0,.532,0,.496,.126,.371,0xe1aa5d,.058)
    soft(torso,-.112,.38,.16,.085,.287,.049,0xd99041)
    for(let i=0;i<3;i++)soft(torso,0,.182+.102*i,0,width+.02,.029,.312,rim)
  } else {
    if(!block)ring(torso,0,.565,0,.119,.021,rim).scale.z=.81
    if(cut===3)for(let i=0;i<3;i++)round(torso,0,.196+.124*i,.143,.015,.015,.014,0xffe6ce)
    if(cut===1)for(let i=0;i<2;i++)soft(torso,0,.343+.075*i,.14,.32,.034,.02,shoe)
    if(suit.pendant){
      for(const s of [-1,1])rod(torso,[s*.088,.57,.091],[0,.395,.158],.006,0xffc460)
      round(torso,0,.389,.166,.027,.033,.009,0xffc460)
    }
  }
  if(suit.skirt){
    if(block)soft(torso,0,-.086,0,.52,.33,.324,pants)
    else cyl(torso,0,-.093,0,.313,dress?.4:.32,pants,.197).scale.z=.66
  }
  for(const s of [-1,1]){
    const a=joint(torso,s*(width*.52+.035),.475,0), fore=joint(a,0,-.27,0)
    const thick=.136*person.muscle
    soft(a,0,-.127,0,thick,.343,.153,coat?top:skin,.066)
    soft(a,0,-.066,0,thick+.041,coat?.32:.212,.193,top,.072)
    soft(fore,0,-.126,0,.123,.29,.135,coat||cut===3?top:skin,.057)
    round(fore,0,-.284,0,.067,.087,.07,skin)
    if(suit.pendant)soft(fore,0,-.204,0,.138,.034,.14,0xd9a343)
    arms.push({a,fore,s})
    const thigh=joint(body,s*.107*chest,0,0), shin=joint(thigh,0,-upper,0)
    soft(thigh,0,-upper*.43,0,.199*chest,upper*1.23,.222,cut===1||suit.skirt?skin:pants,.086)
    if(cut===1)soft(thigh,0,-upper*.34,0,.21*chest,upper*.9,.239,pants,.042)
    soft(shin,0,-lower*.46,0,.161*chest,lower*1.16,.179,cut===1||suit.skirt?skin:pants,.069)
    soft(shin,0,-lower+.012,.044,.183,.137,.292,shoe,.059)
    soft(shin,0,-lower-.054,.044,.19,.049,.299,sole,.019)
    legs.push({thigh,shin,s})
  }
  const halo=joint(root)
  shadow(halo,0,0,1.12,.86,.036)
  const active=joint(halo)
  if(marker){
    ring(active,0,.041,0,.385,.017,0xffcc66)
    ring(active,0,.043,0,.352,.008,0xffffee)
  }
  root.updateMatrixWorld(true)
  batch(root)
  let phase=0, motion=0
  function pose(t,dt,speed,act='idle',progress=0){
    phase+=dt*speed*5.8
    motion=T.MathUtils.lerp(motion,Math.min(speed*.7,1),Math.min(1,dt*14))
    const dance=act==='dance', sit=['sit','read','play','eat','hug'].includes(act)
    const sleep=act==='sleep', wave=act==='wave',reach=['cook','water','wash','pet','drink','brush','eat'].includes(act)
    const swing=sin(phase)*motion*.57
    const blend=act==='idle'?0:Math.min(1,progress*7,(1-progress)*7)
    body.position.y=hip+(dance?.077*Math.abs(sin(t*5)):.034*Math.abs(swing))-(sit?upper*blend:0)
    body.rotation.x=sleep?-PI*.5*blend:0
    torso.rotation.y=dance?sin(t*5)*.49:-swing*.28
    torso.rotation.z=dance?cos(t*6)*.17:0
    torso.rotation.x=['water','pet'].includes(act)?.43*blend:0
    head.rotation.y=.093*sin(t*1.44)
    head.rotation.x=.043*sin(t*2.35)+(sit?.159:0)
    eyeRow.scale.y=sleep?.08:Math.abs(t%4-2)<.073?.09:1
    smile.scale.x=dance||wave?1.34:1
    for(const {a,fore,s} of arms){
      a.rotation.z=s*(dance?1+sin(t*4+s)*.67:wave&&s===1?2.54+.32*sin(t*7):.097)
      a.rotation.x=reach?-.88-.22*sin(t*5+s):sit?-.82:s*swing
      fore.rotation.x=reach?-1+.42*sin(t*4):sit?-.66:-.15-motion*.23
    }
    for(const {thigh,shin,s} of legs){
      thigh.rotation.x=sit?-PI*.5*blend:dance?-.28+.26*sin(t*5+s):-s*swing
      shin.rotation.x=sit?PI*.5*blend:dance?.36:Math.max(0,cos(phase)*s)*motion*.57
    }
  }
  return {root,pose,active,dispose(){
    root.removeFromParent()
    // Batches are owned by this rig. Materials and source primitives are shared.
    root.traverse(m=>{if(m.isMesh)m.geometry.dispose()})
  }}
}
