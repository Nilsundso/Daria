import * as T from 'three'
import {scene,rooms,box,ball,rod,cyl,ring,group,moving,shadow,glow,walls,random,oak,honey,walnut,milk,ivory,sage,pine,rust,gold,ink,rose,pi,sin,cos,state} from './model.js'
import {floor,plant,lamp,rug,table,chair,shelf,cup,heart,picture,pattern} from './decor.js'

const wood=floor('#e1b380'), tile=floor('#c8d6ca',true)
const wallpaper=pattern('#3a3b6b',(c,n)=>{
 for(let i=0;i<97;i++){c.fillStyle='#ffe1ca';c.fillRect(random()*n,random()*n,3,5)}
 c.beginPath();c.arc(317,231,96,0,2*pi);c.fillStyle='#efadc4';c.fill()
 for(let j=0;j<3;j++){
 c.beginPath();c.moveTo(0,n)
 for(let i=0;i<=n;i++)c.lineTo(i,322+j*64+sin(i/78+j*2)*52)
 c.lineTo(n,n);c.fillStyle=['#a783c4','#645ca2','#29253d'][j];c.fill()
 }
})
const art=pattern('#ffdeb0',(c,n)=>{
 c.fillStyle='#ed8054';c.beginPath();c.arc(310,169,94,0,2*pi);c.fill()
 for(let j=0;j<3;j++){
 c.fillStyle=['#a7ac83','#618377','#325658'][j];c.beginPath();c.moveTo(0,n)
 for(let i=0;i<=n;i++)c.lineTo(i,260+j*76+sin(i/90+j*2)*49)
 c.lineTo(n,n);c.fill()
 }
})
function wall(x,z,length,a,color,kind,opening=false,window=false){
 const base=group(scene,x,0,z,a),g=moving(group(base))
 walls.push({g,x,z,kind})
 function panel(u,w){
 box(g,u,1.44,0,w,2.88,.16,color)
 box(g,u,2.89,0,w+.02,.08,.2,milk)
 box(base,u,.085,0,w,.17,.21,honey)
 box(g,u,.92,0,w,.058,.2,ivory)
 }
 if(window){
 const w=length*.68
 for(const sign of [-1,1])panel(sign*(length+w)/4,(length-w)/2)
 box(g,0,.32,0,w,.64,.16,color)
 box(g,0,2.76,0,w,.26,.16,color)
 const glass=glow(0xd0ece5)
 box(g,0,1.62,0,w,2,.038,glass)
 const sky=new T.Color(0xd0ece5),dusk=new T.Color(0x415575)
 moving(new T.Group(),()=>glass.color.copy(sky).lerp(dusk,state.night))
 for(let i=-2;i<=2;i++)box(g,w*i/4,1.63,0,.072,2.1,.15,milk)
 for(const y of [.64,2.1,2.63])box(g,0,y,0,w,.08,.16,milk)
 box(g,0,.61,0,w+.25,.1,.42,honey)
 rod(g,[-w*.65,2.72,.24],[w*.65,2.72,.24],.035,gold)
 for(const s of [-1,1]){
 const drape=group(g,s*w*.5,2.7,.26)
 moving(drape,t=>drape.rotation.x=.025*sin(t+x+s))
 for(let i=-2;i<=2;i++)cyl(drape,.115*i,-1.26,.037*(i%2),.107,2.53,i%2?milk:ivory,.076,10)
 }
 }else if(opening){
 const shift=opening==='left'?-2.25:opening==='right'?2.25:0
 const w=(length-1.18)/2
 for(const s of [-1,1]){panel(shift+s*(w-s*shift)/2+s*.59,w-s*shift);box(g,shift+s*.59,1.19,0,.105,2.38,.22,oak)}
 box(g,shift,2.62,0,1.2,.53,.16,color);box(g,shift,2.34,0,1.3,.12,.23,oak)
 const door={door:true,on:false},d=group(g,shift-.54,0,0,0,door)
 moving(d,(t,dt)=>{
 const diff=(door.on?(shift?1.5:-1.5):0)-d.rotation.y
 if(Math.abs(diff)>.002){
 d.rotation.y+=diff*Math.min(1,dt*6)
 if(Math.abs(diff)<.03||dt>=1/6)state.shadows=true
 }
 })
 box(d,.53,1.14,0,1.056,2.27,.09,honey,.025)
 for(const s of [-1,1]){
 for(const y of [.56,1.66])box(d,.53,y,.049*s,.83,.88,.03,oak,.014)
 ball(d,.91,1,.112*s,.072,.072,.072,gold)
 }
 }else panel(0,length)
 return g
}
function couch(p,x,z,count=3,angle=0,c=ivory){
 const g=group(p,x,0,z,angle),w=count*.97
 shadow(g,0,0,w*1.6,2.1,.05)
 for(const i of [-1,1])for(const j of [-1,1])cyl(g,i*w*.46,.14,j*.37,.075,.28,walnut)
 box(g,0,.32,0,w+.43,.33,1.19,c,.12)
 box(g,0,.81,.46,w+.38,1.04,.32,c,.15)
 for(let i=0;i<count;i++){
 const u=(i-(count-1)/2)*.97
 box(g,u,.58,-.12,.97,.31,1,milk,.14)
 box(g,u,1,.267,.96,.78,.29,c,.14).rotation.x=.17
 }
 for(const s of [-1,1]){
 box(g,s*(w/2+.102),.66,0,.26,.76,1.2,c,.125)
 const pillow=box(g,s*(w/2-.31),1,-.068,.64,.67,.29,s<0?rust:sage,.14)
 pillow.rotation.set(-.28,-s*.45,s*.28)
 }
 if(count>1){
 const x=w*.18
 box(g,x,.753,-.25,.78,.055,.82,0xdb9562,.026)
 box(g,x,.49,-.65,.78,.55,.067,0xdb9562,.031)
 for(let i=0;i<9;i++)box(g,x-.32+i*.08,.21,-.65,.026,.13,.025,ivory)
 for(let i=0;i<3;i++)box(g,x,.29+i*.055,-.688,.78,.02,.01,ivory)
 }
}
function living(p){
 rug(p,0,.35,4.14,3.8,'#94aa90')
 couch(p,0,1.74);plant(p,2.4,1.94,1.23,0,rust);lamp(p,-2.36,1.85,0,true)
 const tv=group(p,-.64,0,-2.43,0,'tv')
 box(tv,0,.38,0,3.05,.61,.64,oak,.066)
 for(let i=-1;i<=1;i++){box(tv,i,.39,.33,.94,.46,.035,honey);box(tv,i,.47,.36,.19,.034,.04,gold)}
 box(tv,0,.73,0,.75,.08,.35,ink,.036)
 box(tv,0,1.49,0,2.67,1.46,.14,ink,.066)
 const screen=box(tv,0,1.49,.077,2.54,1.33,.012,art)
 moving(screen,()=>screen.visible=state.tv)
 const fire=group(p,1.87,0,-2.48,0,'fire')
 box(fire,0,.78,0,1.59,1.54,.67,ivory,.07)
 box(fire,0,1.55,0,1.79,.15,.86,walnut,.04)
 box(fire,0,.59,.35,1.16,.96,.07,ink,.032)
 for(let i=-2;i<=2;i++)rod(fire,[i*.2,.2,.39],[i*.2+.18,.26,.58],.085,walnut)
 const flames=group(fire,0,.24,.46)
 for(let i=-3;i<=3;i++){
 const f=ball(flames,i*.122,.19,0,.114,.34,.074,glow(i%2?0xff8440:0xffdd59))
 moving(f,t=>{f.scale.y=.25+.11*sin(t*7+i*2);f.rotation.z=.21*sin(i+t*5)})
 }
 const light=new T.PointLight(0xff7629,4,3.3);fire.add(light);light.position.set(0,.62,.9)
 moving(flames,t=>{flames.visible=state.fire;light.intensity=state.fire?4+sin(t*9):0})
 plant(fire,.38,.01,.5,1.63);heart(fire,-.28,1.84,.12)
 shelf(group(p,-2.84,0,-1.16,pi/2),0,0,1.28)
 const table=group(p,0,0,.04)
 shadow(table,0,0,2.6,1.65,.05)
 cyl(table,0,.28,0,.41,.49,oak,.33)
 cyl(table,0,.575,0,.78,.116,honey).scale.x=1.04
 for(let i=0;i<2;i++)box(table,-.32,.68+i*.079,0,.54,.07,.45,i?pine:rust,.024).rotation.y=.24*i
 cup(table,.37,.635,.21);plant(table,.28,-.25,.38,.635)
 table.userData.action='games'
}
function bedroom(p){
 rug(p,0,.28,4.54,4.6,'#cf9381')
 const bed=group(p,0,0,-.27,0,'anniversary')
 shadow(bed,0,0,4.7,5.1,.05)
 box(bed,0,.34,0,3,.54,3.89,walnut,.11)
 for(let i=-3;i<=3;i++)box(bed,i*.45,.94,-1.9,.45,1.59,.31,rose,.146)
 box(bed,0,.72,0,2.96,.49,3.69,milk,.21)
 for(const s of [-1,1]){
 box(bed,s*.697,1.093,-1.24,1.28,.362,.76,milk,.176).rotation.x=.27
 box(bed,s*.51,1.235,-.89,.8,.39,.48,s>0?sage:ivory,.18).rotation.y=s*.15
 const t=table(bed,s*2.08,-1.62,.93,.86,.75)
 box(t,0,.53,0,.89,.23,.78,oak,.055);ball(t,0,.55,.41,.057,.057,.05,gold)
 lamp(t,0,-.084,.75)
 }
 box(bed,0,.966,.56,3.09,.425,2.75,0x88a994,.21)
 box(bed,0,1.162,-.56,3.08,.208,.51,ivory,.102)
 for(let i=-5;i<=5;i++)box(bed,.257*i,1.166,.62,.245,.051,1.96,0x97b19b,.025)
 box(bed,0,1.215,1.28,3.16,.1,.77,0xc97358,.05)
 for(const s of [-1,1])box(bed,0,1.268,1.28+s*.266,3.15,.016,.04,ivory)
 plant(p,2.34,1.9,1.14)
 const album=group(bed,-.5,1.212,.19,.25,'album')
 box(album,0,.05,0,.74,.1,.89,walnut,.04);box(album,0,.11,0,.55,.02,.63,milk)
 heart(album,0,.14,0,.15,'album').rotation.x=-pi/2
 const note=group(bed,.62,1.23,.2,-.25,'letter')
 box(note,0,0,0,.59,.04,.41,milk);heart(note,0,.03,0,.087,'letter').rotation.x=-pi/2
}
function kitchen(p,back){
 for(let i=0;i<4;i++){
 const x=-1.29+i*.81
 box(p,x,.5,-2.39,.8,.94,1,sage,.034)
 for(let k=0;k<2;k++){
 box(p,x,.31+k*.43,-1.87,.75,.376,.05,pine,.025)
 box(p,x,.396+k*.43,-1.824,.28,.036,.055,gold)
 }
 }
 box(p,-.08,1.04,-2.39,3.32,.126,1.11,milk,.05)
 const fridge=group(p,-2.3,0,-2.35,0,'date')
 box(fridge,0,1.21,0,1.06,2.42,1.02,0xc5ddcb,.14)
 for(const [h,y] of [[.72,.41],[1.51,1.57]]){
 box(fridge,0,y,.5,1.04,h,.2,0xd4e7cd,.09);box(fridge,.32,y,.62,.055,h*.5,.06,gold,.025)
 }
 heart(fridge,-.1,1.72,.625,.138)
 box(p,.04,1.12,-2.38,1.07,.05,.79,ink)
 for(const s of [-1,1])for(const i of [-1,1])ring(p,.04+s*.24,1.15,-2.38+i*.19,.14,.012,ivory)
 const machine=group(p,-1.18,1.11,-2.4,0,'coffee')
 box(machine,0,.37,0,.64,.73,.46,rust,.09);box(machine,0,.54,.24,.55,.25,.25,ink,.05)
 for(const a of [-1,1])ball(machine,a*.13,.55,.362,.05,.05,.04,gold)
 cup(machine,0,.024,.35)
 plant(p,1.15,-2.5,.75,1.1,rust)
 picture(back,.17,2.19,.17,1.28,.84,art)
 const island=group(p,-.58,0,-.38)
 box(island,0,.54,0,3.32,1,1.05,oak,.054)
 for(let i=-12;i<=12;i++)box(island,i*.13,.54,.53,.075,.93,.06,honey)
 box(island,0,1.09,0,3.62,.145,1.32,milk,.07)
 cyl(island,0,1.27,0,.21,.21,sage,.39)
 for(let i=0;i<6;i++)ball(island,.21*sin(i),1.42,.21*cos(i),.117,.12,.12,i%2?gold:rust)
 cup(island,1.14,1.16,.15)
 const dining=group(p,.46,0,1.8,0,'date')
 cyl(dining,0,.43,0,.37,.86,oak,.22)
 cyl(dining,0,.89,0,.94,.12,honey).scale.x=1.24
 for(const a of [-1,1]){
 chair(dining,a*1.26,0,a*pi/2,ivory)
 cyl(dining,a*.68,.97,0,.24,.04,milk)
 }
 plant(dining,0,0,.48,.96,rust);lamp(p,-2.38,1.94,0,true)
}
function music(p,back){
 rug(p,0,.41,3.29,3.05,'#c38b63')
 const deck=group(p,0,0,-1.71,0,'music')
 table(deck,0,0,2.09,.97,.94)
 for(const s of [-1,1]){
 box(deck,s*1.49,.74,0,.71,1.45,.68,walnut,.07)
 for(const [r,y] of [[.255,.49],[.147,1.105]]){
 cyl(deck,s*1.49,y,.351,r,.066,ink).rotation.x=pi/2
 ring(deck,s*1.49,y,.392,r*.84,.018,honey).rotation.x=0
 ball(deck,s*1.49,y,.404,r*.39,r*.39,.051,0x454150)
 }
 }
 box(deck,0,1,0,1.39,.17,.89,walnut,.06)
 const vinyl=group(deck,-.15,1.107,0)
 cyl(vinyl,0,0,0,.394,.037,ink);cyl(vinyl,0,.022,0,.124,.01,rust);ball(vinyl,.064,.033,0,.024,.013,.024,milk)
 for(let i=0;i<4;i++)ring(vinyl,0,.019,0,.19+i*.052,.006,0x484555)
 moving(vinyl,(t,dt)=>{if(state.music)vinyl.rotation.y-=dt*3.49})
 rod(deck,[.45,1.17,-.28],[.15,1.17,.155],.031,gold)
 const records=group(back,0,1.98,.2,0,'spotify')
 for(let i=-1;i<=1;i++){
 cyl(records,i*.88,0,0,.396,.061,ink).rotation.x=pi/2
 cyl(records,i*.88,0,.039,.127,.02,[rust,gold,sage][i+1]).rotation.x=pi/2
 }
 couch(p,-.62,1.33,2,.09,sage);lamp(p,-1.83,.21,0,true);plant(p,1.64,.94,1)
}
function gaming(p){
 rug(p,0,.2,3.73,3.16,'#797998')
 const g=group(p,0,0,-1.56,0,'pc')
 table(g,0,0,3.86,1.27,.88,walnut)
 box(g,0,.81,.64,3.82,.047,.03,glow(0xbca7ff))
 const violet=new T.PointLight(0x9463ff,4.2,3.2);g.add(violet);violet.position.set(0,1.56,-.56)
 for(const s of [-1,1]){
 const m=group(g,s*.68,0,-.306,-s*.13)
 cyl(m,0,1.14,0,.061,.55,ink);box(m,0,1.595,0,1.34,.83,.115,ink,.048)
 box(m,0,1.595,.066,1.25,.73,.018,wallpaper)
 box(g,s*.57,.927,.18,.81,.069,.29,ink,.027)
 for(let j=0;j<10;j++)box(g,s*.57-.34+j*.076,.965,.18,.056,.015,.19,0xb7accf)
 chair(p,s*.79,-.08,s*.16,0x3c3b55,true)
 }
 box(g,1.65,1.41,-.112,.48,1.043,.75,ink,.07)
 for(const y of [1.207,1.626])ring(g,1.65,y,.27,.15,.026,glow(0x97f2ea)).rotation.x=0
 const ps=group(g,-1.65,.9,0,0,'ps5')
 box(ps,0,.45,0,.218,.89,.55,ink,.04)
 for(const s of [-1,1])box(ps,s*.133,.49,0,.076,1,.596,milk,.035).rotation.z=-s*.067
 const bench=table(p,0,1.65,3,.8,.64);bench.userData.action='games'
 for(const s of [-1,1]){
 const sw=group(bench,s*.911,.917,0,0,s===1?'switch2':'switch')
 sw.rotation.x=-.3;box(sw,0,0,0,.83,.47,.099,ink,.047)
 box(sw,0,0,.056,.736,.39,.018,s>0?wallpaper:art)
 for(const a of [-1,1]){
 box(sw,a*.479,0,0,.165,.47,.117,s>0?ink:a>0?rust:0x36b8c5,.054)
 ball(sw,a*.48,.08*a,.071,.044,.044,.032,s>0?a>0?rust:0x36b8c5:ink)
 ball(bench,a*.122,.756,0,.106,.08,.17,ivory).rotation.y=-a*.4
 ball(bench,a*.122,.825,0,.04,.03,.04,ink)
 }
 }
 box(bench,0,.75,0,.26,.13,.15,milk,.048)
}
function office(p,back){
 rug(p,0,.56,3.39,2.64,'#b89868')
 const desk=table(p,.52,-1.36,2.92,1.29,.89)
 shelf(p,-1.52,-2.22,1.136);lamp(desk,1,-.17,.9)
 chair(p,.48,-.17,.25,sage)
 const cal=group(back,.21,1.95,.21,0,'calendar')
 box(cal,0,0,0,1.37,1.48,.078,walnut,.037)
 const paper=pattern('#fff5dc',(c,n)=>{
 c.fillStyle='#cb6652';c.fillRect(0,0,n,108);c.fillStyle='white';c.font='bold 56px Georgia';c.textAlign='center'
 c.fillText(new Date().toLocaleString('de',{month:'long'}),256,74)
 c.fillStyle='#354f46';c.font='bold 270px Georgia';c.fillText(new Date().getDate(),256,366)
 c.font='52px Georgia';c.fillText('♥',256,462)
 })
 box(cal,0,0,.045,1.29,1.39,.02,paper)
 for(const s of [-1,1])ring(cal,s*.41,.704,.025,.095,.023,gold).rotation.y=pi/2
 for(let i=0;i<3;i++)box(desk,0,.95+i*.09,.046,.83,.083,.62,[pine,rose,milk][i],.033).rotation.y=i*.14
 desk.userData.action='boards';cup(desk,-.83,.89,.24);plant(p,1.62,1.48,1.15);heart(desk,.11,1.213,.086,.104)
}
function bath(p,back){
 const tub=group(p,-.73,0,.83,0,'bath')
 shadow(tub,0,0,3.74,2.3)
 cyl(tub,0,.451,0,.609,.87,milk,.814,48).scale.x*=1.636
 ring(tub,0,.9,0,.778,.078,milk).scale.x=1.636
 const water=ball(tub,0,.878,0,1.19,.055,.736,0x83cece)
 moving(water,t=>water.position.y=.877+.009*sin(2*t))
 for(let i=0;i<10;i++){
 const b=ball(tub,.82*sin(i*7),1,.475*cos(i*4),.081,.081,.081,milk)
 moving(b,t=>{b.visible=state.bath;b.position.y=.94+(t*.38+i*.31)%1;b.scale.setScalar(.046+.043*sin(i+t))})
 }
 rod(tub,[-.5,0,-.9],[-.5,1.33,-.9],.047,gold);rod(tub,[-.5,1.33,-.9],[-.5,1.33,-.451],.044,gold)
 box(p,1.15,.12,-1.42,1.9,.22,1.85,milk,.093)
 const glass=new T.MeshStandardMaterial({color:0x96d8de,transparent:true,opacity:.27,depthWrite:false})
 box(p,.21,1.26,-1.42,.047,2.3,1.85,glass)
 for(const z of [-2.32,-.52])cyl(p,.21,1.26,z,.027,2.32,gold)
 rod(p,[1.11,.41,-2.26],[1.11,2.35,-2.26],.036,gold);rod(p,[1.11,2.35,-2.26],[1.11,2.35,-1.62],.036,gold);cyl(p,1.11,2.31,-1.62,.29,.085,gold)
 table(p,-1,-1.87,1.84,.84,.83)
 cyl(p,-1,.946,-1.87,.28,.23,milk,.39)
 cyl(p,-1,1.066,-1.87,.312,.019,0xaccdca)
 rod(p,[-1,.87,-2.21],[-1,1.28,-2.21],.029,gold)
 rod(p,[-1,1.28,-2.21],[-1,1.28,-1.93],.029,gold)
 for(let i=0;i<3;i++)box(p,-.45,.89+.105*i,-1.84,.39,.102,.5,i%2?ivory:sage,.05)
 cyl(back,-1,1.88,.17,.588,.088,0xb6d5d4).rotation.x=pi/2;ring(back,-1,1.88,.23,.59,.039,gold).rotation.x=0
 plant(p,1.57,1.24,1.168,0,oak);lamp(p,-1.71,-1.78,.84)
}
export function build(){
 box(scene,0,-.24,-1.5,18.3,.42,11.31,walnut,.116)
 const colors=[0xc3cfab,0xf5dfbe,0xeccab6,0xb7caae,0xbcb3cb,0xe2c69a,0xb0ccc6]
 for(const r of rooms.slice(0,7)){
 const p=moving(group(scene,r.x,0,r.z,0,r.id));r.furniture=p
 box(group(scene,r.x,0,r.z,0,r.id),0,-.04,0,r.w,.08,r.d,r.id===6?tile:wood)
 const back=wall(r.x,r.z-r.d/2,r.w,0,colors[r.id],r.id<3?'middle':'back',r.id===1?false:r.id===0?'right':false)
 if(r.id===2){portrait(back,0,2.23,1,1.06,'4.jpg');portrait(back,-1,2.23,.81,.94,'2.jpg');portrait(back,1,2.23,.81,.94,'5.jpg')}
 ;[kitchen,living,bedroom,music,gaming,office,bath][r.id](p,back)
 }
 for(const x of [-9,9])for(const [z,len] of [[-4.5,5],[1,6]])wall(x,z,len,-Math.sign(x)*pi/2,milk,'side',false,true)
 for(const x of [-4.5,0,4.5])wall(x,-4.5,5,pi/2,ivory,'partition',true)
 for(const x of [-3,3])wall(x,1,6,pi/2,ivory,'partition',true)
 for(const x of [-6,0,6])wall(x,4,6,pi,milk,'front',x===0,x!==0)
}

// Load personal pictures locally only on the first bedroom visit.
// Texture transforms keep the original proportions inside the frames.
const photoFrames=[]
export function loadPhotos(){
 for(const {mat,file,aspect} of photoFrames.splice(0)){
 new T.TextureLoader().load(file,tex=>{
 const ratio=tex.image.width/tex.image.height
 tex.colorSpace=T.SRGBColorSpace
 tex.repeat.set(Math.min(1,aspect/ratio),Math.min(1,ratio/aspect))
 tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2)
 mat.map=tex;mat.needsUpdate=true
 },undefined,()=>{/* Keep the illustrated landscape if offline. */})
 }
}
function portrait(p,x,y,w,h,file){
 const mat=art.clone()
 photoFrames.push({mat,file,aspect:w/h})
 picture(group(p,0,0,0,0,'album'),x,y,.16,w,h,mat)
}
