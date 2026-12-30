import * as T from 'three'
import { box, ball, cyl, rod, ring, shadow, group, canvas, scene, rooms, walls, milk, gold, pine, walnut, ivory, state, moving, glow } from '../model.js'
import { plant, cup, picture, pattern } from '../decor.js'
import { local } from './save.js'
import { furnish } from './furnish.js'

const brass=0xcb9957, inlay=0xf2ce93, jade=0x275f5d, linen=0xe6bb83, cherry=0xac513e
const tau=2*Math.PI
function parquet(){
  const map=canvas((c,n)=>{
    c.fillStyle='#755240';c.fillRect(0,0,n,n)
    for(let i=0;i<24;i++){
      const y=i*n/24
      for(let j=-1;j<5;j++){
        const x=(j+i%3*.333)*n/4
        c.fillStyle=['#cf9b6b','#d8a576','#dda978','#dba375','#e4b487'][Math.abs(3*j+7*i)%5]
        c.fillRect(x+.8,y+.7,n/4-1.6,n/24-1.4)
        for(let l=0;l<24;l++){
          c.beginPath()
          const k=l*1.6
          for(let a=1;a<256;a+=5)c.lineTo(x+a,y+2+k+Math.sin(.034*a+i+l*.2)*1.3)
          c.strokeStyle=l%2?'#773e231b':'#ffe6b72b';c.stroke()
        }
      }
    }
  },1024)
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0018,roughness:.72})
}
function fabric(color){
  const map=canvas((c,n)=>{
    c.fillStyle='#ffffff';c.fillRect(0,0,n,n)
    for(let i=0;i<n;i+=3){
      c.fillStyle=i%2?'#633b291c':'#2e344425'
      c.fillRect(i,0,1,n);c.fillRect(0,i,n,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(2,2)
  return new T.MeshStandardMaterial({color,map,roughness:.92,bumpMap:map,bumpScale:.001})
}
function porcelain(){
  return pattern('#f6e8cd',(c,n)=>{
    for(let x=0;x<=n;x+=64)for(let y=0;y<=n;y+=64){
      c.strokeStyle='#bdab98';c.strokeRect(x,y,64,64)
      c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle='#527b71';c.fillRect(-7,-7,14,14);c.restore()
      for(let k=0;k<4;k++){
        c.beginPath();c.arc(x+32,y+32,8,k*1.57,k*1.57+1.1);c.stroke()
      }
    }
  })
}
function medallion(){
  return pattern('#bd5743',(c,n)=>{
    c.translate(n/2,n/2)
    for(let i=0;i<7;i++){
      c.lineWidth=i%2?7:2;c.strokeStyle=i%2?'#edad64':'#ffe5ac'
      c.strokeRect(-250+i*5,-250+i*5,500-10*i,500-10*i)
    }
    for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
      c.save();c.translate(x*58,y*58);c.rotate(Math.PI/4)
      c.fillStyle=(x+y)%2?'#733746':'#224855';c.fillRect(-17,-17,34,34)
      c.fillStyle='#f9c473';c.fillRect(-8,-8,16,16);c.restore()
    }
    c.scale(1,.7);c.rotate(Math.PI/4)
    for(const [j,color] of ['#ffda88','#994451','#204e54','#eb9d54','#fff1cd','#a83c37'].entries()){
      const d=108-j*16
      c.fillStyle=color;c.fillRect(-d,-d,2*d,2*d)
    }
  })
}
export function createDream(){
  const boards=parquet(),tile=porcelain(),woven=fabric(jade),blanket=fabric(0xc15f47)
  const plaster=new T.MeshStandardMaterial({color:0x326060,roughness:.95})
  plaster.userData.live=true
  function finishes(){
    boards.color.set([0xffffff,0xbc967b,0xffd7a4,0xb6bacb][local.floor])
    plaster.color.set([0x326060,0xa15743,0x41456b,0x698452][local.wallpaper])
    state.shadows=true
  }
  finishes()
  const design={
    floor:id=>[0,6].includes(id)?tile:boards,
    wall(g,axis,line,from,to,openings,inside){
      if(openings.length||to-from<1.6)return
      const w=to-from
      const tint=axis==='x'&&line===-6||axis==='z'&&line===-6?plaster:0xe6c8a9
      for(const s of [-1,1]){
        box(g,0,1.58,s*.092,w,3.01,.012,tint)
        for(const y of [.23,.96,2.98])box(g,0,y,s*.117,w,.047,.046,ivory)
        const n=Math.max(2,Math.round(w/.75))
        for(let i=1;i<n;i++)box(g,-w/2+i*w/n,.59,s*.12,.028,.7,.036,ivory)
        if(inside)box(g,0,1.035,s*.109,w,.015,.037,brass)
      }
      if(axis==='x'&&line===-6&&from===0){
        for(let i=0;i<37;i++)box(g,.24+i*.091,1.628,.134,.043,2.83,.065,i%4?walnut:0x9d6947,.008)
        box(g,1.92,1.78,.175,2.77,1.722,.065,glow(0xfac77b),.028)
        box(g,1.92,1.78,.218,2.72,1.658,.05,jade,.022)
      }
    },
    sofa(g){
      shadow(g,0,0,4.84,2.49,.044)
      box(g,0,.248,0,3.8,.18,1.235,walnut,.06)
      box(g,0,.33,0,3.82,.028,1.24,brass,.012)
      for(const s of [-1,1])for(const a of [-1,1])cyl(g,s*1.64,.088,.48*a,.053,.18,brass,.079)
      box(g,0,.424,0,3.88,.289,1.37,woven,.115)
      for(let i=-1;i<=1;i++){
        box(g,i*1.093,.695,-.157,1.08,.285,1.076,woven,.14)
        box(g,i*1.093,1.145,.393,1.095,1.086,.362,woven,.177).rotation.x=.104
        for(let j=-2;j<=2;j++)box(g,i*1.093+j*.191,1.21,.56,.18,.98,.21,woven,.089).rotation.x=.09
        for(const j of [-.26,.26])ball(g,i*1.093+j,1.278,.202,.028,.028,.016,brass)
        box(g,i*1.093,.716,-.693,1.017,.014,.013,0x98b1a0)
      }
      for(const s of [-1,1]){
        box(g,s*1.78,.773,0,.344,.89,1.39,woven,.158)
        const pillow=group(g,s*1.21,1.102,-.019,s*.32)
        pillow.rotation.z=s*.197
        box(pillow,0,0,0,.651,.646,.307,s>0?blanket:linen,.153)
        box(pillow,0,0,-.157,.279,.279,.019,ivory,.009).rotation.z=.785
        box(pillow,0,0,-.17,.179,.179,.018,s>0?cherry:jade).rotation.z=.785
      }
      for(let i=0;i<10;i++){
        const x=-1.52+i*.075
        box(g,x,.863,-.306,.083,.061,.814,i%4?blanket:ivory,.024)
        box(g,x,.601,-.721,.082,.55,.068,i%4?blanket:ivory,.026)
        for(const a of [-1,1])rod(g,[x+a*.019,.33,-.722],[x+a*.024,.245,-.738],.008,ivory)
      }
    },
    bedding(g){
      for(let j=-6;j<=6;j++){
        box(g,j*.222,1.25,1.078,.237,.103,.89,j%5?blanket:ivory,.048)
        box(g,j*.222,.94,1.532,.231,.659,.073,j%5?blanket:ivory,.039)
      }
      for(const s of [-1,1])box(g,s*.678,1.25,-.927,.823,.377,.495,woven,.166).rotation.x=.174
    },
  }
  function build(){
    const room=rooms[1].furniture
    box(room,-4,.06,2.24,2.57,.026,3.7,medallion())
    for(const s of [-1,1]){
      const x=.723+s*.54
      for(const z of [5.53,6.15]){
        cyl(room,x,.984,z,.203,.021,jade)
        cyl(room,x,1.003,z,.173,.02,milk)
        ring(room,x,1.015,z,.136,.009,gold)
        rod(room,[x+.235,.996,z-.107],[x+.235,.996,z+.12],.013,ivory)
        cup(room,x-.227,.978,z+.086)
      }
    }
    const food=group(rooms[0].furniture,5.69,1.147,5.37,0,'cooking')
    cyl(food,0,.14,0,.206,.28,cherry,.25)
    for(const s of [-1,1])box(food,s*.29,.201,0,.14,.037,.083,walnut,.017)
    cyl(food,0,.295,0,.251,.049,ivory,.215)
    ball(food,0,.353,0,.056,.046,.054,walnut)
    for(let j=0;j<4;j++){
      const puff=ball(food,.088*Math.sin(j),.489,.083*Math.cos(j),.04,.074,.04,
        new T.MeshBasicMaterial({transparent:true,opacity:.2,color:0xfff0ce,depthWrite:false}))
      moving(puff,t=>{const f=(t*.55+j/4)%1;puff.position.y=.35+f*.79;puff.material.opacity=.26*(1-f)})
    }
    const kitchen=rooms[0].furniture
    for(let j=0;j<7;j++){
      const z=4.172+j*.342
      cyl(kitchen,5.972,1.24,z,.095,.312,j%2?pine:ivory,.106)
      cyl(kitchen,5.972,1.411,z,.103,.052,walnut)
    }
    for(let j=0;j<3;j++)plant(room,-1.03-j*.397,7.36,.41+.16*j,0,j===1?ivory:cherry)
    const p=group(scene,0,0,0,0,7)
    for(const s of [-1,1]){
      const x=s>0?1.62:-5.62
      box(p,x,3.18,9.24,.15,.17,3.34,walnut,.034)
      for(let i=0;i<12;i++){
        const a=i/11
        rod(p,[x,3.15,7.81+a*2.85],[x+s*.21,2.73-.282*Math.cos(i),7.81+a*2.85],.027,pine)
        for(let j=0;j<4;j++)ball(p,x+s*.16,3.12-j*.126,7.69+a*2.85,.108,.103,.132,(i+j)%3?pine:0x78a645)
      }
    }
    for(let j=0;j<12;j++)box(p,-5.64+j*.657,3.31,9.37,.078,.099,3.07,0x9c6c47,.018)
    // Art on the wall facing the lounge.
    const art=pattern('#ffdeb1',(c,n)=>{
      c.fillStyle='#d06047';c.beginPath();c.arc(229,212,139,0,tau);c.fill()
      for(let j=0;j<6;j++){
        c.fillStyle=['#fab561','#ce7147','#976265','#456367','#335256','#243450'][j]
        c.beginPath();c.moveTo(0,n)
        for(let i=0;i<=n;i++)c.lineTo(i,270+j*37+Math.cos(i/63+j)*28)
        c.lineTo(n,n);c.fill()
      }
    })
    for(const {g,axis,z,x} of walls){
      if(axis==='z'&&z===0&&x===-3)picture(g,0,2.03,.187,1.63,1.39,art)
    }
  }
  const mode={design,build, mount(ctx){furnish(ctx,finishes)}}
  return mode
}
