import {TAU,V,Geo,rng,material,lerp,smooth} from './core.js'
import {Parts,arc,range,spline,finish,studio} from './props_tools.js'
import {light} from './sea.js'
await ba.session.reset({width:1600,height:900,fps:30})
const g=new Parts(),{cos,sin,PI,sqrt,abs}=Math,R=rng(72)
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],sides=[-1,1]
const mats=[
 material('Sub paint',N=>{
   const p=N.coord(),n=N.noise(p,29,6,.64).fac
   N.out(N.bsdf({'Base Color':N.mixc(N.map(n,.63,.74),[.64,.6,.49],[.12,.102,.074]),Metallic:.32,Roughness:.37,Normal:N.bump(n,.26,.0012)}))
 }),
 material('Sub dark',N=>N.out(N.bsdf({'Base Color':[.055,.068,.078],Metallic:.69,Roughness:.34}))),
 material('Sub lamp',N=>N.out(N.emit([1,.86,.6],6))),
 material('Sub beacon',N=>N.out(N.emit([1,.055,.014],8))),
 material('Sub glass',N=>N.out(N.mixs(N.plus(.088,N.times(.85,N.pow(N.facing(.5),3))),N.glass0([.87,.96,.98,1]),N.bsdf({'Base Color':[.024,.066,.078],Metallic:.4,Roughness:.12})) ),{blend:true}),
 material('Sub interior',N=>N.out(N.emit([1,.48,.22],3)))
]
const cyl=(...a)=>g.cyl(...a),tube=(...a)=>g.rod(...a),box=(...a)=>g.block(...a),ball=(...a)=>g.ball(...a),ring=(...a)=>g.ring(...a)
function fasteners(p,d,r,n,b=.008,m=1,phase=0){
 g.push(Geo.along(p,d))
 arc(n,a=>{const q=[r*cos(a+phase),r*sin(a+phase),0]
   cyl(m,q,Z,b,b*.8,6,b*.13)
 })
 g.pop()
}
// Pressure bottle, nested fairings and double-sealed viewport.
const hull=[0,0,.04]
g.rev(1,hull,Y,[[.076,-1.15],[.21,-1.08],[.34,-.92],[.459,-.61],[.5,-.31],[.508,.22],[.502,.655],[.436,.655],[.42,.28],[.38,.17],[.29,.129]],112)
g.rev(0,hull,Y,[[.083,-1.167],[.12,-1.16],[.235,-1.09],[.347,-.94],[.411,-.804],[.43,-.745],[.421,-.735]],96)
cyl(1,[0,-1.166,.04],Y,.105,.056)
fasteners([0,-1.196,.04],Y,.081,12,.005,0)
for(const s of sides){
 for(let j=0;j<7;j++){
   const y=-1.006+j*.031
   const r=.347+(y+.94)*(y<-.94?.747:.471)
   tube(1,range(16,t=>[s*r*sin(.246+.4*t),y,.04+r*cos(.246+.4*t)]),.008,8)
 }
 cyl(1,[s*.804,-.91,.055],Y,.056,.064,32)
 cyl(3,[s*.804,-.943,.055],Y,.028,.006,24)
 tube(1,[[.164*s,-.595,.414],[.224*s,-.856,.247],[.12*s,-1.117,.115],[.068*s,-1.157,.04]],.019,12,5)
}
for(const r of [.09,.067,.038])ring(0,[0,-1.197,.04],Y,r,.004)
for(const [y0,y1,r0,r1] of [[-.731,-.401,.435,.506],[-.388,.065,.508,.534],[.078,.48,.534,.537]]){
 for(let i=0;i<8;i++){
   const a=TAU*(i+.5)/8
   g.push(Geo.along(hull,Y))
   g.skin(0,66,7,(t,j,k)=>{
     const f=[0,.005,.024,.52,.976,.995,1][j],y=lerp(y0,y1,f),h=lerp(r0,r1,f)+.008*sin(f*PI)
     const d=k<33?k:65-k
     const th=a+(-.5+Math.max(0,d)/32)*(.785-.018)
     const r=h-((k>=33&&k<66)?.027:0)-((d<=0||j===0||j===6)?.005:0)
     return [r*cos(th),r*sin(th),y]
   })
   g.pop()
 }
}
for(const [y,r] of [[-.74,.432],[-.395,.507],[.071,.536],[.49,.539],[.59,.556],[.64,.536]])ring(1,[0,y,.04],Y,r,.011,112)
g.rev(1,hull,Y,[[.535,.475],[.551,.5],[.559,.54],[.555,.622],[.54,.654],[.5,.68],[.466,.679],[.45,.66],[.45,.475]],128,true)
g.rev(0,hull,Y,[[.552,.513],[.562,.523],[.568,.551],[.565,.586],[.557,.592],[.545,.588],[.544,.514]],128,true)
fasteners([0,.677,.04],Y,.487,48,.0095,0)
ring(0,[0,.669,.04],Y,.519,.006,128)
ring(5,[0,.48,.04],Y,.425,.004,100)
g.push(Geo.along([0,.645,.04],Y))
g.mat=4
const base=g.surf(144,78,(u,v,i,j)=>{
 const out=j>=39, a=(out?j-39:38-j)*1.565/(out?39:38), r=(out?.504:.483)*cos(a)
 return [r*cos(u*TAU),r*sin(u*TAU),(out?.54:.519)*sin(a)]
},{wrapU:true})
g.seal(base,144,79)
g.pop()
// Three stations on the forward pressure deck. Instrument faces are the only interior emitters.
box(1,[0,.632,-.218],[.589,.6,.062],.019)
for(const s of [-1,0,1]){
 const x=s*.187,y=s?.508:.744
 g.push(Geo.trs([x,y,0]))
 box(1,[0,0,-.104],[.122,.128,.183],.023)
 box(0,[0,-.05,.002],[.136,.044,.152],.021, [ .13,0,0])
 box(1,[0,-.026,.01],[.122,.04,.151],.018,[.13,0,0])
 box(1,[0,-.056,.102],[.084,.046,.068],.019)
 for(const k of sides){
   tube(1,[[.06*k,.09,-.05],[.063*k,.06,.022],[.063*k,-.041,.043]],.009,10,5)
   box(0,[.072*k,.082,-.025],[.025,.085,.031],.007)
 }
 g.pop()
}
ball(1,[0,.754,.025],[.059,.044,.09]);ball(1,[0,.769,.135],[.026,.032,.038])
cyl(1,[0,.765,.104],Z,.02,.043)
for(const s of sides){
 tube(1,[[s*.039,.754,.075],[s*.057,.77,.065],[s*.066,.825,.004],[s*.066,.864,.025]],t=>.022-.009*t,12,4)
 ball(1,[s*.066,.865,.027],.015)
 tube(1,[[s*.03,.753,-.036],[s*.042,.883,-.041],[s*.043,.916,-.159]],t=>.029-.01*t,10,4)
 cyl(1,[s*.027,.767,.136],X,.014,.009,14)
 tube(1,[[s*.028,.765,.137],[s*.024,.79,.119],[s*.01,.801,.118]],.002,6,4)
}
for(let i=-3;i<=3;i++){
 const a=i*.235
 g.push(Geo.trs([.34*sin(a),.593+.34*cos(a),-.016],[.45,0,-a]))
 box(1,O,[.078,.033,.068],.007)
 box(1,[0,.017,0],[.06,.009,.045],.004)
 for(let j=0;j<3;j++)box(0,[-.013,.022,.01-j*.01],[.018,.0015,.003],.0004)
 box(5,[.021,.022,-.01],[.007,.0015,.004],.0004)
 box(5,[0,-.017,.004],[.065,.002,.042],.001)
 for(let j=0;j<4;j++)box(1,[.011,-.019,-.01+j*.009],[.036,.002,.003],.0006)
 tube(1,[[0,0,0],[0,0,-.071],[0,-.087,-.153]],.009)
 g.pop()
}
for(const s of sides){
 box(1,[s*.345,.575,.014],[.062,.266,.292],.02)
 for(let i=0;i<9;i++)box(i%3===0?5:0,[s*.347,.71,.123-i*.028],[.044,.01,.008],.001)
}
cyl(1,[0,.184,.04],Y,.34,.046,64)
for(const r of [.22,.243,.302])ring(0,[0,.208,.04],Y,r,.009,72)
fasteners([0,.213,.04],Y,.28,24,.007,0)
for(const s of sides){
 box(5,[s*.131,.321,.286],[.084,.012,.014],.003)
 box(1,[s*.131,.294,.307],[.106,.055,.071],.012)
 tube(1,[[s*.378,.65,-.57],[s*.38,.73,-.439],[s*.401,.807,-.357]],.018,12,6)
 tube(1,[[s*.38,.884,-.464],[s*.41,.871,-.425],[s*.426,.814,-.36]],.029,12,6)
 tube(1,[[s*.38,-.99,-.468],[s*.365,-1.014,-.391],[s*.218,-.85,-.215]],.028,12,6)
}
// Shrouded, variable-pitch seven-bladed screws and concentric anti-fouling guards.
function screw(p,d,r,l){
 g.push(Geo.along(p,d,r))
 const h=l/r/2
 g.rev(0,O,Z,[[.94,-h],[.984,-h+.025],[1,-h+.12],[1.018,h-.13],[1,h-.045],[.957,h],[.92,h],[.887,h-.065],[.88,-h+.07],[.905,-h]],72,true)
 g.rev(1,O,Z,[[.899,-h+.044],[.898,h-.055],[.852,h-.077],[.837,h-.16],[.842,-h+.075]],72,true)
 for(const z of [-h+.2,-h+.28,h-.21])ring(1,[0,0,z],Z,z<0?1:1.011,.019,72)
 cyl(1,O,Z,.235,h*1.56,40)
 for(let k=0;k<7;k++){
   g.push(Geo.trs(O,[0,0,k*TAU/7]))
   g.skin(1,16,15,(a,j,i,t)=>{
     const w=(.112+.071*sin(PI*t))*(1-.33*t**8)*cos(a),tw=.92-.55*t
     return [.185+.61*t,.245*t*t+w*cos(tw),.065*t+w*sin(tw)+.027*sin(a)]
   })
   g.pop()
 }
 for(const s of sides){
   ball(0,[0,0,s*h*.72],[.221,.221,.14])
   fasteners([0,0,s*h],Z,.935,18,.022)
   for(const r0 of [.33,.591,.797])ring(1,[0,0,h*s*.94],Z,r0,.014,56,6)
   arc(8,a=>tube(1,[[.13*cos(a),.13*sin(a),s*h*.79],[.905*cos(a+.16),.905*sin(a+.16),s*h*.936]],.021,8))
 }
 g.pop()
}
for(const s of sides){
 box(1,[s*.496,-.655,.04],[.19,.392,.073],.022)
 screw([s*.805,-.678,.055],Y,.23,.454)
 screw([s*.625,.034,.117],Z,.154,.25)
 for(const y of [-.128,.18])tube(1,[[s*.407,y,.125],[s*.648,y*.89,.12]],.026)
 // Longitudinal ballast and gas flasks, saddles, valves and hard lines
 for(const [x,z,r,y,l] of [[.525,-.209,.13,-.134,1.36],[.409,.387,.083,-.137,1.03],[.545,-.365,.061,-.185,1.09]]){
   g.push(Geo.along([s*x,y,z],Y))
   const h=l/2
   g.rev(0,O,Z,[...range(9,t=>[r*cos((1-t)*1.32),-h+r-r*sin((1-t)*1.32)]),...range(9,t=>[r*cos(t*1.32),h-r+r*sin(t*1.32)])],48)
   for(const k of sides){
     for(const f of [.32,.66])cyl(1,[0,0,k*h*f],Z,r+.005,.029)
     cyl(1,[0,0,k*h],Z,r*.32,.067,16)
     cyl(0,[0,0,k*(h+.026)],Z,r*.19,.029,8)
     tube(1,[[0,0,k*h],[0,0,k*(h+.058)],[s*.072,.02,k*(h+.076)],[s*.24,.04,k*(h+.049)]],.011,10,5)
   }
   g.pop()
 }
 for(const k of [-1,1]){
   const y=k>0?.433:-.568
   tube(1,[[s*.303,y,.362],[s*.493,y,.337],[s*.57,y,.158],[s*.655,y,-.153],[s*.644,y,-.313],[s*.467,y,-.518],[s*.333,y,-.571]],.022,14,4)
   tube(1,[[s*.37,y,-.592],[s*.27,y,-.323]],.034,12)
   box(1,[0,y,-.543],[.796,.073,.052],.01)
 }
 tube(1,[[s*.38,-.99,-.468],[s*.38,-.87,-.549],[s*.38,-.642,-.598],[s*.38,.587,-.598],[s*.38,.771,-.574],[s*.38,.885,-.464]],.029,16,6)
 box(1,[s*.38,-.016,-.632],[.079,1.423,.028],.011)
 for(let j=0;j<3;j++){
   const k=.021*j
   tube(1,[[s*.28,-.88,.277],[s*(.435+k),-.57,.297],[s*(.521+k),-.179,.288],[s*(.516+k),.164,.287],[s*.443,.379,.342+k],[s*.365,.57,.442+k],[s*.359,.729,.469+k]],.0085,10,6)
 }
 tube(1,[[s*.36,.598,.312],[s*.435,.677,.312],[s*.463,.709,.39],[s*.456,.71,.531],[s*.383,.71,.561],[s*.32,.71,.561]],.015,12,5)
 // Stencilled hull number and service plate
 g.push(Geo.trs([s*.537,.292,.112],[0,0,0]))
 box(0,O,[.026,.225,.164],.01)
 for(const [y,z,w,h] of [[-.087,0,.016,.089],[-.029,0,.016,.089],[-.058,.046,.067,.015],[-.058,-.046,.067,.015],[.04,.046,.067,.015],[.04,0,.067,.015],[.04,-.046,.067,.015],[.066,-.023,.016,.043],[.066,.023,.016,.043]]){
   box(1,[s*.013,s*y,z],[.004,w,h],.001)
 }
 for(let i=0;i<7;i++)box(1,[s*.014,(i-3)*.022,-.068],[.004,.017,.007],.001)
 for(const j of sides)for(const k of sides)cyl(1,[.014*s,.102*j,.069*k],X,.005,.006,8)
 g.pop()
}
// Cast guards and an outer comb on the floodlight bar.
for(const s of sides){
 for(const y of [-.79,-.551]){
   tube(1,[[s*.336,y,.232],[s*.481,y,.247],[s*.573,y,.190],[s*.616,y,.149]],.022,12,5)
 }
 for(let j=0;j<3;j++){
   const z=.537+j*.014
   tube(1,[[s*.068,.308,z],[s*.18,.523,z],[s*.255,.613,z],[s*.316,.748,z-.067]],.0054,8,5)
 }
}
// Recovery collar, locking lugs, hatch wheel, acoustic array and aerials.
box(0,[0,-.214,.495],[.433,.897,.255],.071)
for(const s of sides){
 for(let j=0;j<10;j++)box(1,[s*.217,-.48+j*.035,.54],[.012,.018,.084],.004,[-.28,0,0])
 tube(1,[[.164*s,.32,.519],[.167*s,.288,.667],[.164*s,-.588,.65],[.16*s,-.753,.342]],.014,12,5)
}
for(const [r,z,h,m] of [[.198,.61,.08,1],[.179,.658,.034,0],[.15,.676,.02,1],[.126,.686,.016,0]])cyl(m,[0,.044,z],Z,r,h,64)
fasteners([0,.044,.677],Z,.164,20)
ring(1,[0,.044,.718],Z,.084,.007)
arc(6,a=>tube(1,[[0,.044,.692],[.084*cos(a),.044+.084*sin(a),.718]],.006))
cyl(1,[0,.044,.704],Z,.026,.036,8)
for(const [x,y,z,r] of [[-.082,-.46,1.016,.013],[.092,-.381,.882,.008],[.045,-.555,.745,.032]]){
 cyl(1,[x,y,.664],Z,.039,.107)
 cyl(1,[x,y,(z+.673)/2],Z,r,z-.673)
 cyl(0,[x,y,z-.03],Z,r*1.45,.045)
 ball(x<0?3:1,[x,y,z],r*1.73)
}
cyl(1,[0,.394,.573],Z,.091,.089)
cyl(0,[0,.394,.613],Z,.104,.026)
cyl(1,[0,.394,.659],Z,.074,.067)
ball(1,[0,.394,.692],[.074,.074,.022])
// Four recessed heads, individual reflectors, cooling fins, sealed plugs.
const lamps=[]
for(const s of sides){
 tube(1,[[s*.12,.348,.527],[s*.22,.562,.554],[s*.311,.734,.525]],.026,14,6)
 tube(1,[[s*.367,.394,-.291],[s*.436,.661,-.331],[s*.429,.815,-.351]],.027,14,5)
 for(const upper of [true,false]){
   const p=upper?[s*.36,.91,.486]:[s*.421,.915,-.333],d=V.norm([s*.065,1,upper?-.12:-.245])
   lamps.push({p,d})
   g.push(Geo.along(p,d,upper?1:.797))
   cyl(1,[0,0,-.117],Z,.073,.176,40)
   for(let k=0;k<6;k++)cyl(1,[0,0,-.167+k*.018],Z,.085,.009,40)
   cyl(0,[0,0,-.045],Z,.091,.053,48)
   cyl(1,[0,0,-.02],Z,.083,.034,48)
   ring(1,O,Z,.077,.007,48)
   cyl(2,O,Z,.068,.006,48)
   fasteners([0,0,-.017],Z,.086,12,.0037)
   g.pop()
 }
}
box(1,[0,.727,.536],[.754,.076,.053],.019)
box(0,[0,.762,.543],[.451,.02,.035],.006)
for(let j=-3;j<=3;j++)cyl(1,[.058*j,.774,.543],Y,.007,.012,8)
// Articulated picker. Cross pins, hydraulic rams, sheathed control loom and opposing tines.
const joints=[[.325,.324,-.486],[.308,.911,-.49],[-.123,.912,-.49],[-.139,1.082,-.49]]
for(const [i,p] of joints.entries()){
 const r=.065-.009*i
 cyl(1,p,Z,r,.115,32)
 for(const s of sides){
   cyl(0,V.add(p,[0,0,s*.058]),Z,r*.789,.016)
   cyl(1,V.add(p,[0,0,s*.066]),Z,r*.411,.016,8)
 }
 if(!i)continue
 const q=joints[i-1],d=V.sub(p,q),h=V.len(d)
 g.push(Geo.along(q,d))
 box(0,[0,0,h*.5],[.075,.068,h-.042],.015)
 for(const s of sides){
   cyl(1,[s*.043,0,h*.43],Z,.011,h*.52,12)
   cyl(0,[s*.043,0,h*.71],Z,.006,h*.35,12)
 }
 g.pop()
}
tube(1,joints.map(p=>V.add(p,[.012,0,-.064])),.009,10,8)
for(const s of sides)for(const z of [-.018,.018]){
 tube(1,[[-.139,1.082,z-.49],[-.139+.065*s,1.12,z-.49],[-.139+.05*s,1.191,z-.49],[-.139+.009*s,1.227,z-.49]],t=>.014-.007*t,8,4)
}
// Open wire collecting tray.
box(1,[-.22,.593,-.592],[.322,.421,.028],.008)
for(let j=0;j<=13;j++)for(const s of sides)tube(1,[[-.22+s*.15,.395+j*.03,-.59],[-.22+s*.163,.395+j*.03,-.473]],.004,6)
for(let j=0;j<=10;j++)for(const s of sides)tube(1,[[-.37+j*.03,.594+s*.19,-.59],[-.37+j*.03,.594+s*.205,-.473]],.004,6)
for(let i=0;i<4;i++){
 const z=-.582+.036*i
 for(const s of sides){
   tube(1,[[-.22+s*.161,.389,z],[-.22+s*.161,.799,z]],.006,8)
   tube(1,[[-.38,.594+.205*s,z],[-.06,.594+.205*s,z]],.006,8)
 }
}
const stats=await finish(g,'vessel',mats,36,false)
if(params.save)await ba.session.save({path:params.root+'/assets/vessel.blend'})
studio(params.from??[3.34,3.66,1.27],params.to??[0,0,.118],params.lens??46)
light('AREA','Cockpit',[0,.495,.271],{to:[0,.84,0],color:[1,.55,.24],energy:1.3,size:.22})
const strip=light('AREA','Softbox',[1.5,3,2.8],{to:[0,.63,.04],size:2.1,energy:32})
strip.data.shape='RECTANGLE';strip.data.size_y=.27
const render=await ba.render.frame({path:params.still})
return {stats,lamps,ms:render.render_ms}
