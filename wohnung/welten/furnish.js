import * as T from 'three'
import { group, box, cyl, ball, rod, ring, batch, scene, state, shadow, walnut, gold, ivory, pine } from '../model.js'
import { button, $, toast } from '../interface.js'
import { catalog, fits, history } from './plan.js'
import { local } from './save.js'
import { field } from './menu.js'

export function piece(f){
  const g=new T.Group(), k=f.kind,c=f.tint
  const [,w,d]=catalog[k]
  shadow(g,0,0,w*1.48,d*1.49,.045)
  if(k<=4){
    const h=k<3?.46:k===3?.79:.58
    for(const a of [-1,1])for(const b of [-1,1])
      rod(g,[a*(w/2-.078),0,b*(d/2-.075)],[a*(w/2-.154),h,b*(d/2-.149)],.039,walnut)
    box(g,0,h,0,w,.123,d,k<3?walnut:c,.048)
    if(k<3){
      box(g,0,.62,0,w,.232,d,c,.108)
      if(k!==1){
        box(g,0,1.015,-.416,w,.869,.243,c,.119).rotation.x=-.106
        for(const a of [-1,1]){
          box(g,a*(w*.5-.092),.78,0,.19,.533,d,c,.079)
          ball(g,.22*a,1.1,-.289,.022,.022,.014,gold)
        }
      }
    }else{
      cyl(g,0,h+.164,0,.113,.195,ivory,.062)
      for(let j=0;j<5;j++){
        const x=.126*Math.sin(j*2.39),z=.126*Math.cos(j*2.39)
        rod(g,[0,h+.22,0],[x,h+.49,z],.007,pine)
        ball(g,x,h+.496,z,.052,.054,.049,j%2?gold:0xde654b)
      }
    }
  }else if(k===5){
    cyl(g,0,.04,0,.235,.08,walnut)
    cyl(g,0,1,0,.023,2,gold)
    cyl(g,0,1.86,0,.266,.432,c,.172)
    ring(g,0,1.65,0,.266,.014,gold)
    ball(g,0,1.657,0,.126,.094,.126,0xffdb99)
  }else if(k<=7){
    cyl(g,0,.213,0,.207,.421,c,.273)
    ring(g,0,.421,0,.27,.024,ivory)
    for(let i=0;i<15;i++){
      const a=i*2.39,h=.65+(k===6?.079:.019)*i
      const x=.224*Math.sin(a),z=.224*Math.cos(a)
      rod(g,[0,.39,0],[x,h,z],.017,pine)
      const blade=ball(g,x,h,z,.089,.215,.059,i%3?pine:0x91ab4c)
      blade.rotation.set(.76*Math.cos(a),0,-.76*Math.sin(a))
      if(k===7)ball(g,x,h+.158,z,.077,.064,.071,i%2?ivory:gold)
    }
  }else if(k===8){
    box(g,0,.858,-.196,w,1.72,.035,walnut)
    for(const a of [-1,1])box(g,a*.571,.86,0,.058,1.72,d,c)
    for(let j=0;j<=4;j++){
      box(g,0,.052+j*.41,0,w,.064,d,c)
      if(j<4)for(let i=0;i<9;i++)box(g,-.458+i*.112,.224+j*.41,0,.098,.254+(i%3)*.035,.304,[pine,ivory,gold,0x964748][(i+j)%4])
    }
  }else{
    for(const a of [-1,1])box(g,a*.838,1.53,0,.174,3.06,d,c)
    box(g,0,2.78,0,1.58,.56,d,c)
    if(k!==11)box(g,0,.46,0,1.6,.92,d,c)
    if(k===9)box(g,0,1.67,0,1.6,1.71,d,c)
    if(k===10){
      box(g,0,1.71,0,.045,1.7,.095,ivory)
      box(g,0,1.69,0,1.61,.045,.095,ivory)
    }
  }
  g.updateMatrixWorld(true)
  batch(g)
  g.position.set(f.x,0,f.z)
  g.rotation.y=f.rot*Math.PI/2
  return g
}
export function furnish(ctx,finishes){
  const mode=ctx.mode,plane=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster()
  const kit=document.createElement('section')
  kit.id='builder';kit.className='play-ui'
  document.body.append(kit)
  let draft,index=-1,snap=true,ghost,objects=[],stamp
  const home=()=>({furniture:local.furniture,wallpaper:local.wallpaper,floor:local.floor})
  const log=history(home())
  function drop(g){
    if(!g)return
    if(g===ghost)stamp?.material.dispose()
    g.removeFromParent()
    g.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
  }
  function reset(){
    drop(ghost);ghost=null;draft=null;index=-1
    objects.forEach(g=>g.visible=true)
    state.shadows=true
  }
  function rebuild(data){
    reset()
    if(data)Object.assign(local,data)
    finishes()
    objects.forEach(drop)
    objects=local.furniture.map((f,i)=>{
      const g=piece(f)
      g.userData.action='f'+i
      scene.add(g);return g
    })
    ctx.save()
  }
  function center(e){
    ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),ctx.camera)
    const p=ray.ray.intersectPlane(plane,new T.Vector3())
    if(!p||!draft)return
    const unit=snap?4:100
    draft.x=Math.round(p.x*unit)/unit;draft.z=Math.round(p.z*unit)/unit
    move()
  }
  const valid=()=>fits(draft,local.furniture.filter((_,i)=>i!==index),ctx.people?.())
  function move(){
    ghost.position.set(draft.x,.05,draft.z)
    ghost.rotation.y=draft.rot*Math.PI/2
    stamp.material.color.set(valid()?0x207953:0xca3526)
  }
  function preview(){
    drop(ghost)
    ghost=piece(draft)
    const [,w,d]=catalog[draft.kind]
    stamp=box(ghost,0,.05,0,w+.09,.052,d+.09,0xffffff)
    stamp.material=stamp.material.clone()
    ghost.traverse(m=>{if(m.isMesh)m.raycast=()=>{}})
    scene.add(ghost);move()
  }
  const grid=new T.GridHelper(24,96,0x9c6a5d,0xc79978)
  grid.material.transparent=true;grid.material.opacity=.4
  grid.position.y=.072;grid.visible=false;scene.add(grid)
  const tool=button($('#camera'),'Einrichten',()=>toggle(!mode.editing),'build',false)
  function toggle(on){
    reset()
    mode.editing=on
    if(on){ctx.cancelActions?.();ctx.stopFollowing?.()}
    grid.visible=snap&&on
    document.body.classList.toggle('building',on)
    tool.setAttribute('aria-pressed',String(on))
    kit.hidden=!on
    if(on)controls()
  }
  const material=['Waldgrün','Terrakotta','Indigo','Salbei']
  function controls(){
    kit.replaceChildren()
    const heading=document.createElement('strong')
    heading.textContent=draft?catalog[draft.kind][0]:'Einrichten'
    kit.append(heading)
    button(kit,'Fertig',()=>toggle(false))
    if(draft){
      const color=document.createElement('input')
      color.type='color';color.value=draft.tint
      color.setAttribute('aria-label','Möbelfarbe')
      color.onchange=()=>{draft.tint=color.value;preview()}
      kit.append(color)
      button(kit,'Drehen',()=>{draft.rot=(draft.rot+1)%4;move()})
      button(kit,'Abbrechen',()=>{reset();controls()})
      if(index!==-1)button(kit,'Entfernen',()=>{
        rebuild(log.change({...home(),furniture:local.furniture.filter((_,i)=>i!==index)}));controls()
      })
      const tip=document.createElement('p');tip.textContent='Tippe zum Platzieren auf eine freie Stelle. Rot markiert belegte Flächen.'
      kit.append(tip)
    }else{
      const input=document.createElement('input')
      input.type='search';input.placeholder='Möbel suchen'
      input.setAttribute('aria-label','Möbel suchen')
      kit.append(input)
      const cats=['Alle',...new Set(catalog.map(row=>row[3]))]
      let cat=0
      field(kit,'Typ',cats,cat,i=>{cat=i;list()})
      const rack=document.createElement('div')
      kit.append(rack)
      function list(){
        rack.replaceChildren()
        catalog.forEach(([label,,,type],kind)=>{
          if(cat&&cats[cat]!==type||!label.toLowerCase().includes(input.value.toLowerCase()))return
          button(rack,label,()=>{
            if(local.furniture.length>=100)return toast('Bis zu 100 zusätzliche Möbel sind möglich.')
            draft={kind,x:0,z:3,rot:0,tint:'#4e8074'}
            preview();controls()
          })
        })
      }
      input.oninput=list;list()
      field(kit,'Parkett',['Honig','Nuss','Ahorn','Rauch'],local.floor,i=>rebuild(log.change({...home(),floor:i})))
      field(kit,'Wand',material,local.wallpaper,i=>rebuild(log.change({...home(),wallpaper:i})))
      for(const [label,fn] of [['Rückgängig',log.undo],['Wiederholen',log.redo]])button(kit,label,()=>{rebuild(fn());controls()})
      button(kit,'Ausgangszustand',()=>{rebuild(log.change({furniture:[],floor:0,wallpaper:0}));controls()})
    }
    const b=button(kit,'Raster',()=>{snap=!snap;grid.visible=snap;controls()})
    b.setAttribute('aria-pressed',String(snap))
  }
  mode.label=id=>/^f\d+$/.test(id)?catalog[local.furniture[+id.slice(1)].kind][0]:null
  mode.buildClick=(id,hit,e)=>{
    if(!mode.editing){
      if(!/^f\d+$/.test(id))return false
      toggle(true)
    }
    if(draft){
      center(e)
      if(!valid()){toast('Hier ist kein Platz.');return true}
      const next=[...local.furniture]
      next[index<0?next.length:index]=draft
      rebuild(log.change({...home(),furniture:next}))
      controls()
    }else if(/^f\d+$/.test(id)){
      index=+id.slice(1)
      draft={...local.furniture[index]}
      objects[index].visible=false
      preview();controls()
    }else toast('Wähle ein Möbel im Katalog oder tippe auf ein hinzugefügtes Stück.')
    return true
  }
  mode.release=()=>toggle(false)
  ctx.canvas.addEventListener('pointermove',e=>{if(draft&&!e.buttons)center(e)})
  addEventListener('keydown',e=>{
    if(!mode.editing||ctx.busy())return
    if(e.key==='Escape'){e.preventDefault();toggle(false)}
    if(e.target.closest('input,select'))e.stopPropagation()
  },true)
  toggle(false)
  rebuild()
}
