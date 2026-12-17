import * as T from 'three'
import {scene,box,ball,rod,cyl,ring,group,moving,shadow,glow,random,oak,honey,walnut,milk,ivory,sage,pine,rust,gold,ink,rose,leaf,pi,sin,cos,state,material,ticks} from './model.js'
import {heart,pattern} from './decor.js'

export const seasons=['Frühling','Sommer','Herbst','Winter']
const grass=pattern('#90b768',(c,n)=>{
 for(let i=0;i<5500;i++){c.fillStyle=i%2?'#ffeb9a3a':'#506a3033';c.fillRect(random()*n,random()*n,2+random()*5,3)}
})
const foliage=[0x86b245,0x598a44,0x387448].map(color=>{
 const m=new T.MeshStandardMaterial({color});m.userData.live=true;return m
})
let holiday
const now=new Date(),date=(now.getMonth()+1)*100+now.getDate()
state.season=Math.floor((now.getMonth()+10)%12/3)
export function season(i){
 state.season=i
 if(holiday)holiday.visible=date===818||date===214||i===Math.floor((now.getMonth()+10)%12/3)
 grass.color.set([0xffffc5,0xf3ffde,0xffcb77,0xffffff][i])
 grass.map=i===3?null:grass.userData.map;grass.needsUpdate=true
 foliage.forEach((m,k)=>m.color.set([[0xaccc60,0x739c48,0x458456],[0x86b245,0x598a44,0x387448],[0xe29d36,0xc45c31,0x944336],[0xf0f6fa,0x77a596,0x366857]][i][k]))
}
function animal(p,x,z,hippo,scale,phase){
 const color=hippo?0x9388a3:milk,snout=hippo?0xb59db0:0xf2aca0
 const g=group(p,x,0,z,0,hippo?'hippo':'cow')
 g.scale.setScalar(scale);g.userData.soft=true
 shadow(g,0,0,3.14,1.81)
 const body=group(g,0,.76,0)
 ball(body,0,0,0,.795,.5,.5,color)
 const head=group(body,.62,.18,0)
 ball(head,.21,0,0,.42,.424,.425,color)
 ball(head,.545,-.14,0,.316,.242,hippo?.485:.36,snout)
 for(const s of [-1,1]){
 ball(head,.781,-.061,s*.165,.048,.045,.042,walnut)
 ball(head,.111,.251,s*.365,.084,.162,.126,color).rotation.x=.74*s
 ball(head,.164,.27,s*.389,.044,.116,.085,rose).rotation.x=.74*s
 if(hippo){
 ball(head,.349,.221,s*.24,.151,.147,.13,color)
 ball(head,.637,-.33,s*.241,.053,.085,.064,milk)
 }else{
 cyl(head,.082,.384,s*.211,.068,.216,ivory,.012).rotation.x=.43*s
 ball(body,-.314,.094,.405*s,.27,.273,.098,ink)
 ball(body,.226,-.096,.45*s,.153,.177,.061,ink)
 ball(head,.38,.111,-.245,.164,.199,.166,ink)
 }
 const y=hippo?.246:.095
 ball(head,.481,y,s*.244,.064,.076,.061,ink)
 ball(head,.532,y+.021,s*.266,.021,.022,.021,milk)
 }
 if(!hippo){
 ball(body,-.071,.411,.043,.32,.115,.301,ink)
 cyl(body,.583,.11,0,.361,.134,rust).rotation.z=1.28
 ball(body,.613,-.245,.012,.09,.11,.088,gold)
 rod(body,[-.69,.105,0],[-.929,-.348,0],.035,ivory)
 ball(body,-.93,-.358,0,.079,.119,.068,ink)
 for(const a of [-1,1])for(const b of [-1,1]){
 const leg=group(body,.46*a,-.178,.268*b)
 cyl(leg,0,-.262,0,.102,.496,color,.154,12)
 ball(leg,0,-.506,0,.126,.089,.111,ink)
 moving(leg,t=>leg.rotation.z=a*b*.33*sin(5*t+phase)*Math.abs(cos(t*.42+phase)))
 }
 }
 moving(head,t=>{
 head.rotation.z=hippo?.087*sin(t+phase):-.48+.55*cos(.84*t+2*phase)
 head.rotation.y=-.146+.13*sin(t+phase)
 })
 moving(g,t=>{
 const a=t*(hippo?.39:.42)+phase
 g.position.x=x+(hippo?.97:1.04)*sin(a)
 g.position.z=z+(hippo?.53:.434)*cos(a)
 g.rotation.y=Math.atan2(sin(a)*.41,cos(a))
 body.position.y=hippo?.223+.074*sin(t*2+phase):.783+.041*sin(t*5+phase)
 })
}
function tree(p,x,z,s){
 const g=moving(group(p,x,0,z));g.scale.setScalar(s)
 shadow(g,0,0,3.8,3.8)
 cyl(g,0,1.08,0,.22,2.16,walnut,.125,10)
 for(let i=0;i<7;i++){
 const a=i*2.4,r=i===6?0:.73,h=i===6?3.29:2.26+random()*.64
 rod(g,[0,1.13,0],[r*sin(a),h,r*cos(a)],.098,oak)
 ball(g,r*sin(a),h,r*cos(a),.875,.997,.816,foliage[i%3])
 }
 for(let i=0;i<15;i++)ball(g,1.51*sin(i*2.4),2.18+random(),1.51*cos(i*2.4),.088,.096,.088,i%2?rose:gold)
}
function flowers(p,x,z){
 const g=group(p,x,0,z)
 for(let i=0;i<5;i++){
 const a=i*2.4
 ball(g,.21*sin(a),.166,.21*cos(a),.241,.224,.233,foliage[i%3])
 }
 for(let i=0;i<7;i++){
 const u=.328*sin(i*2.4),v=.328*cos(i*2.4)
 ball(g,u,.352+random()*.08,v,.096,.099,.098,[milk,rose,gold,rust][i%4])
 }
}
export function garden(){
 const p=moving(group(scene,0,0,0,0,7))
 grass.userData.live=true;grass.userData.map=grass.map;season(state.season)
 box(p,0,-.677,.9,20,.75,17.42,0x92674c,.35)
 box(p,0,-.265,.9,20.07,.5,17.47,grass,.233)
 for(const s of [-1,1]){
 for(let i=0;i<14;i++){
 const z=4+i*.377
 box(p,s*9.65,.443,z,.119,.94,.18,milk,.045)
 }
 for(const y of [.21,.66])box(p,s*9.67,y,6.51,.1,.098,5.25,honey)
 for(let i=0;i<6;i++)flowers(p,s*(8.92+.19*sin(i)),4.36+i*.836)
 for(let i=0;i<6;i++)flowers(p,s*(1.68+i*1.229),8.987+.2*sin(i))
 tree(p,8.52*s,5.27,1.14);tree(p,s*9,-6.82,.81)
 for(let i=0;i<7;i++)flowers(p,s*9.49,-5.7+i*1.39)
 }
 for(let i=0;i<8;i++){
 const m=cyl(p,.381*sin(i*.88),.013,4.4+i*.651,.489,.071,i%2?ivory:0xe6c698,.472,8)
 m.scale.x*=1.46;m.scale.z*=.614;m.rotation.y=.18*sin(i)
 }
 const pond=group(p,4.76,.04,6.7,0,'hippo')
 const water=new T.MeshStandardMaterial({color:0x50afbb,roughness:.27});water.userData.live=true
 ball(pond,0,0,0,2.971,.078,1.906,water)
 for(let i=0;i<37;i++){
 const a=pi*2*i/37
 ball(pond,2.949*sin(a),.041,1.881*cos(a),.245+random()*.111,.127+random()*.13,.258,[0xb2aa90,0x938b7c,0xddcdb3][i%3])
 }
 for(let i=0;i<6;i++){
 const u=2.41*sin(i*1.9),v=1.51*cos(i*1.9)
 cyl(pond,u,.098,v,.235,.036,leaf)
 ball(pond,u,.16,v,.099,.095,.1,rose)
 const ripple=ring(pond,u*.754,.091,v*.71,.36,.013,glow(0xa6e5db))
 moving(ripple,t=>ripple.scale.setScalar(.79+.31*sin(i+t*2)))
 }
 animal(p,-4.07,6.53,false,1,0);animal(p,-5.72,7.71,false,.674,1)
 animal(p,4.86,6.77,true,1,.41);animal(p,4.86,6.77,true,.69,3.55)
 const bench=group(p,-5.32,0,4.759,.06,'date')
 for(const s of [-1,1])for(const j of [-1,1])cyl(bench,s*.97,.268,j*.28,.062,.56,pine)
 for(let i=0;i<4;i++){box(bench,0,.553,-.27+i*.185,2.54,.089,.165,honey,.03);box(bench,0,.718+i*.178,-.375,2.54,.153,.078,oak,.03)}
 for(const s of [-1,1])box(bench,s*.97,.923,-.449,.081,.781,.081,pine)
 heart(bench,0,.981,-.287,.167)
 for(let i=0;i<7;i++){
 const b=group(p),wings=[]
 for(const s of [-1,1]){
 const w=group(b)
 ball(w,s*.081,0,0,.095,.019,.106,i%2?gold:rose)
 ball(w,s*.061,0,.096,.067,.017,.068,milk);wings.push(w)
 }
 moving(b,t=>{
 b.position.set(-7+i*2.29+.79*sin(t*.71+i),.96+.331*sin(t*1.2+i),6.891+1.605*cos(t*.541+i))
 wings[0].rotation.z=.913*sin(t*15+i);wings[1].rotation.z=-wings[0].rotation.z
 })
 }
 const fireflies=group(p)
 const gleam=glow(0xffed86)
 for(let i=0;i<61;i++)ball(fireflies,random()*17-8.5,random()*1.749,4.591+random()*4,.031,.031,.031,gleam)
 moving(fireflies,t=>{fireflies.visible=state.night>.28;fireflies.position.set(.387*cos(t),.27+.233*sin(t*1.6),.422*sin(t*.8))})
 const special=moving(group(p,-1.422,0,4.797));holiday=special
 if(date===818||date===214)heart(special,0,1,0,.65,'letter')
 else if(date>=1201){
 cyl(special,0,.45,0,.11,.91,oak)
 for(let i=0;i<3;i++)cyl(special,0,1+i*.492,0,.79-i*.129,1.25,pine,.018)
 for(let i=0;i<18;i++)ball(special,(.755-i*.023)*sin(i*2.4),.59+i*.093,(.755-i*.023)*cos(i*2.4),.077,.077,.077,i%2?gold:rust)
 heart(special,0,2.61,0)
 }else if(date>=1001&&date<=1031){for(let i=0;i<9;i++)ball(special,.276*sin(i*.698),.35,.276*cos(i*.698),.21,.38,.21,0xf68734);cyl(special,0,.72,0,.062,.24,pine)}
 else flowers(special,0,0)
}
