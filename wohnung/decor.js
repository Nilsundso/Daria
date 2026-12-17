import * as T from 'three'
import {box,ball,rod,cyl,ring,group,moving,shadow,canvas,glow,lights,random,oak,honey,walnut,milk,ivory,sage,pine,rust,gold,ink,rose,leaf,pi,sin,cos,state} from './model.js'

export function pattern(color,draw){
 const map=canvas((c,n)=>{c.fillStyle=color;c.fillRect(0,0,n,n);draw(c,n)},512)
 return new T.MeshStandardMaterial({map})
}
export function floor(color,tile=false){
 return pattern(color,(c,n)=>{
 for(let j=0;j<20;j++){
 const h=tile?64:26
 for(let x=tile?0:-(j%3)*49;x<n;x+=tile?64:148){
 const w=tile?64:148
 c.fillStyle='rgba(102,45,19,'+random()*.13+')';c.fillRect(x,j*h,w,h)
 c.strokeStyle='#55331139';c.lineWidth=1.5;c.strokeRect(x,j*h,w,h)
 if(tile)continue
 for(let k=0;k<30;k++){c.fillStyle=random()>.5?'#fff5cd28':'#72330c15';c.fillRect(x+random()*95,j*h+random()*h,random()*53,1)}
 }
 }
 })
}
export function rug(p,x,z,w,d,color,trim='#fff1cd'){
 const mat=pattern(color,(c,n)=>{
 c.strokeStyle=trim;c.lineWidth=5
 for(const i of [13,23,50])c.strokeRect(i,i,n-2*i,n-2*i)
 for(let i=0;i<9;i++)for(let j=0;j<9;j++){
 c.save();c.translate(36+i*55,36+j*55);c.rotate(pi/4);c.globalAlpha=(i*j)%2?.65:.28;c.strokeRect(-8,-8,16,16);c.restore()
 }
 for(let i=0;i<6000;i++){c.fillStyle='#fffded44';c.fillRect(random()*n,random()*n,3,2)}
 })
 box(p,x,.022,z,w,.032,d,mat)
 for(const a of [-1,1])for(let i=1;i<40;i++)box(p,x+a*(w/2+.05),.022,z+d*(i/40-.5),.11,.02,.025,ivory)
}
export function plant(p,x,z,s=1,y=0,pot=milk){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 cyl(g,0,.225,0,.215,.45,pot,.29);ring(g,0,.43,0,.28,.028,pot);cyl(g,0,.446,0,.265,.01,walnut)
 const leaves=group(g,0,.44,0)
 if(s>.83)moving(leaves,t=>leaves.rotation.z=.035*sin(t+x))
 for(let i=0;i<11;i++){
 const a=i*2.4,h=.46+random()*.55,r=.17+random()*.23
 const u=group(leaves,0,0,0,a)
 rod(u,[0,0,0],[r,h,0],.014,pine)
 ball(u,r,h,0,.134,.33,.06,[leaf,0x83a953,0x356345][i%3]).rotation.z=-.42-r*.9
 }
 shadow(g,0,0,1,1)
}
export function lamp(p,x,z,y=0,tall=false){
 const l={on:true,value:1},g=group(p,x,y,z,0,l),h=tall?1.77:.62
 cyl(g,0,.036,0,.21,.07,gold);cyl(g,0,h/2,0,.026,h,gold)
 if(!tall)ball(g,0,.22,0,.16,.2,.16,sage)
 const shade=glow(0xffe6a3)
 cyl(g,0,h,0,.32,.4,shade,.19);ring(g,0,h-.19,0,.32,.018,honey)
 ball(g,0,h+.2,0,.046,.048,.046,gold)
 const light=new T.PointLight(0xffb358,3,4.6,1.7)
 g.add(light);light.position.y=h-.18;lights.push(l)
 moving(new T.Group(),(t,dt)=>{
 l.value+=(Number(l.on)-l.value)*Math.min(1,dt*6)
 light.intensity=l.value*(1.9+state.night*5)
 shade.color.set(0xa18668).lerp(new T.Color(0xffecaf),l.value)
 })
}
export function table(p,x,z,w,d,h=.8,c=honey){
 const g=group(p,x,0,z)
 shadow(g,0,0,w*1.35,d*1.75,.045)
 box(g,0,h-.065,0,w,.13,d,c,.06)
 for(const a of [-1,1])for(const b of [-1,1])rod(g,[a*(w*.5-.12),.04,b*(d*.5-.11)],[a*(w*.5-.19),h-.1,b*(d*.5-.17)],.055,walnut)
 return g
}
export function chair(p,x,z,a=0,c=sage,game=false){
 const g=group(p,x,0,z,a)
 shadow(g,0,0,1.35,1.2,.045)
 if(game){
 cyl(g,0,.25,0,.075,.45,ink)
 for(let i=0;i<5;i++){const f=group(g,0,0,0,i*1.257);rod(f,[0,.15,0],[.35,.08,0],.04,ink);ball(f,.35,.08,0,.07,.07,.07,ink)}
 }else for(const i of [-1,1])for(const j of [-1,1])rod(g,[i*.31,0,j*.3],[i*.24,.48,j*.21],.036,oak)
 box(g,0,.52,0,.74,.18,.72,c,.083)
 box(g,0,game?1.05:.79,.31,.76,game?1.14:.68,.2,c,.098).rotation.x=.12
 if(game){box(g,0,1.38,.18,.51,.22,.15,0x846daf,.07);for(const i of [-1,1])box(g,i*.38,.7,0,.1,.25,.49,ink,.05)}
}
export function shelf(p,x,z,w=1.38){
 const g=group(p,x,0,z)
 box(g,0,1,0,w,2,.1,walnut)
 for(const a of [-1,1])box(g,a*(w/2-.04),1,.16,.08,2,.4,oak)
 for(let j=0;j<5;j++){
 box(g,0,.08+.48*j,.16,w,.075,.43,honey)
 if(j===4)break
 for(let i=0;i<Math.floor((w-.18)/.12);i++){
 const h=.21+random()*.18,xx=.16-w/2+i*.12
 box(g,xx,.12+.48*j+h/2,.22,.108,h,.22,[sage,ivory,rust,0x5c7581,rose,gold][Math.floor(random()*6)])
 box(g,xx,.19+.48*j,.335,.094,.018,.01,ivory)
 }
 }
 plant(g,.21,.16,.46,2.045)
}
export function cup(p,x,y,z){
 cyl(p,x,y+.095,z,.088,.19,milk,.11);cyl(p,x,y+.19,z,.092,.008,walnut);ring(p,x+.1,y+.1,z,.05,.016,milk).rotation.x=0
}
export function heart(p,x,y,z,s=.21,id='secret'){
 const g=group(p,x,y,z,0,id);g.scale.setScalar(s)
 for(const a of [-1,1])ball(g,a*.34,0,0,.54,.85,.31,0xdf4154).rotation.z=-a*.68
 return g
}
export function picture(p,x,y,z,w,h,c){
 box(p,x,y,z,w,h,.07,walnut,.03);box(p,x,y,z+.04,w-.07,h-.07,.023,milk)
 box(p,x,y,z+.055,w*.8,h*.8,.012,c)
}
