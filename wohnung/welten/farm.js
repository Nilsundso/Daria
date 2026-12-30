import {scene, ticks, group, box, moving, glow} from '../model.js'
import {gameBay} from '../regal/furniture.js'
export function library(){
  // Same orientation, opening, detail layer and photo loader as the original.
  const g=group(scene,-5.85,0,5.51,Math.PI/2,'boards')
  const wood=0x77412e
  box(g,.27,1.455,.01,1.42,2.88,.096,wood)
  for(const s of [-1,1])box(g,.27+s*.67,1.454,.205,.117,2.91,.427,wood)
  for(const y of [.08,.615,1.126,1.638,2.113,2.548,2.87])
    box(g,.27,y,.208,1.402,.076,.435,0xa76136)
  for(let i=0;i<4;i++)for(let j=0;j<10;j++)
    box(g,-.255+.116*j,.305+i*.508,.173,.1,.326+(j%3)*.033,.274,[0xc75138,0xf0be59,0x235c6c,0x6da884,0x575070][(i+j)%5])
  gameBay(g,2.531)
  const deck=group(scene,-4.5,1.52,4.5,0,'music')
  for(let i=0;i<5;i++)box(deck,0,0,(i-2)*.158,i===0||i===4?.444:.754,.048,.155,0x38354b)
  box(deck,0,.03,0,.215,.024,.215,0xe46c43)
  box(deck,.353,.054,.037,.045,.045,.726,0xd3c48e)
  const screen=glow(0x5ba8b7)
  box(scene,-4.992,1.733,2.255,.032,1.232,2.14,screen).userData.action='tv'
  const album=group(scene,3.239,1.626,-.492,-Math.PI/2,'calendar')
  box(album,0,.194,0,.536,.1,.042,0xe26e44)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    box(album,-.183+i*.125,-.24+j*.14,0,.079,.075,.069,j===1&&i===2?0xd64a44:0x264348)
  return screen
}
const species=[
  ['Kuh',-3.1,12.4,0xffefd2,0x433334,1.05],['Nilpferd',2.97,12.44,0x897da1,0xc197ab,1.12],
  ['Schaf',-5.31,14.2,0xfff8ea,0x766252,.76],['Schwein',.1,14.28,0xee9994,0xe27466,.67],
  ['Huhn',-.41,11.38,0xfff9dd,0xefd268,.4],['Katze',-1.6,8.52,0xc87033,0xfbd6a1,.44],
  ['Hund',2.71,8.45,0xac673e,0x633f3a,.59],['Pferd',6.82,13.4,0x7d4632,0x482f2d,1.12],
]
export function farm(){
  return species.map(([name,x,z,body,accent,size],i)=>{
    const hip=i===1,cow=i===0,bird=i===4,horse=i===7
    const g=moving(group(scene,x,0,z,Math.PI*(i%2?.86:.22),'pet'+i))
    g.scale.setScalar(size)
    const head=moving(group(g,.627,horse?1.52:hip?.846:1.027,0))
    const b=(...args)=>box(g,...args),h=(...args)=>box(head,...args)
    const thick=hip?.99:.751
    b(0,.698,0,1.267,hip?.872:.689,thick,body)
    if(cow){
      for(const s of [-1,1]){
        b(-.377,.878,s*.376,.372,.315,.035,accent)
        b(.124,.564,s*.376,.37,.398,.035,accent)
      }
      b(-.196,1.055,0,.554,.044,.481,accent)
      b(.47,.807,0,.153,.713,.816,0xc8553c)
      b(.518,.393,0,.161,.152,.156,0xffb533)
    }
    if(horse){
      b(.442,1.166,0,.463,.919,.523,body)
      b(.199,1.238,0,.132,.934,.36,accent)
    }
    if(i===2)for(let a=-2;a<=2;a++)b(.231*a,.864,0,.194,.631,.925,body)
    const face=hip?.894:.692
    h(0,0,0,.656,.65,face,body)
    h(.4,-.14,0,bird?.324:.434,hip?.38:.274,hip?.938:.557,bird?accent:cow?0xf3b5a0:accent)
    if(bird)h(.046,.383,0,.339,.157,.16,0xba4226)
    for(const s of [-1,1]){
      if(!bird)h(-.113,.277,s*face*.44,.205,i===5?.335:.195,.172,hip?body:accent)
      if(cow)h(.094,.363,s*.226,.118,.185,.115,0xe5cf9d)
      if(hip)h(.193,.292,s*.281,.236,.238,.238,body)
      h(.332,hip?.283:.088,s*face*.335,.047,.125,.089,0x201c2b)
      h(.363,hip?.312:.117,s*face*.335,.015,.037,.037,0xffffff)
      if(!bird)h(.623,-.094,s*(hip?.31:.143),.024,.075,.067,0x533437)
      for(const end of bird?[0]:[-1,1]){
        b(.422*end,.227,s*.244,bird?.09:.204,.455,.196,bird?accent:body)
        b(.422*end,.066,s*.244,.223,.126,.213,bird?accent:0x493832)
      }
    }
    const tail=moving(group(g,-.64,.881,0))
    box(tail,-.091,-.063,0,.22,.144,.158,accent)
    box(tail,-.187,i===5?.181:-.239,0,.109,.437,.131,accent)
    const pet={name,g,joy:0}
    ticks.push((t,dt)=>{
      pet.joy=Math.max(0,pet.joy-dt)
      tail.rotation.x=Math.sin(t*(pet.joy?17:3)+i)*.644
      head.rotation.z=pet.joy?.28*Math.sin(t*7):-.245+.232*Math.sin(t*.87+i)
      head.rotation.y=.243*Math.sin(1.7*t+i)
      g.position.y=pet.joy?.175*Math.abs(Math.sin(t*8)):0
    })
    return pet
  })
}
