// Emit a human-readable handoff sheet from the inspected build output.
const fs=require('node:fs'),root=process.cwd()
const get=file=>JSON.parse(fs.readFileSync(root+'/renders/props_'+file+'.json','utf8')).result
const sub=get('sub_05'),rel=get('relics_10'),bot=get(process.argv[2]),qa=get(process.argv[3])
const rows=[sub.stats,...rel.stats,...bot.stats]
const desc=['Three-person research submersible','Funerary barge, scallop prow toward +Y','Rounded stele, blank script panels facing +Y','Shell brazier','Tall amphora','Broken amphora and fallen neck','Lamp bearer’s hand','Fallen arch fragment','Fractured dome and oculus','Seated Warden shrine facing +Y','Stair and broken balustrade, rising toward −Y','Fallen column drums','Interlocked chain']
const table=rows.map(({name,n,size},i)=>{
 const a=qa.find(o=>o.name===name)
 if(a.n!==n||a.neg+a.unused+a.misoriented+a.outside+a.overlap||a.domain!=='POINT'||a.type!=='FLOAT_COLOR'||(i>0&&a.minZ!==0&&a.maxZ!==0))throw Error(JSON.stringify(a))
 return '| '+name+' | '+(desc[i]??(i<19?'Giant kelp, '+[1,2,2,3,1,3][i-13]+' stipe'+(i===13||i===17?'':'s'):'Trailing weed curtain'))+' | '+size.join(' × ')+' | '+n.toLocaleString('en-US')+' |'
}).join('\n')
const lamps=sub.lamps.map(({p,d})=>'| '+p.join(', ')+' | '+d.map(x=>x.toFixed(6)).join(', ')+' |').join('\n')
const file=(text,path)=>'['+text+']('+root+'/'+path+')'
const report=[
 '# Deep Sea Week prop library',
 'All dimensions are local X × Y × Z in scene units. One unit is about four metres. Asset transforms are identity.',
 ['vessel','relics','kelp'].map(x=>file(x+'.blend','assets/'+x+'.blend')).join(' · '),
 '| Mesh | Subject | Dimensions | Vertices |\n|---|---|---|---:|\n'+table,
 '## Lighting the sub',
 'The nose points along +Y. The asset contains lamp faces only. Parent the four scene spotlights to the vessel. Positions are reflector centres. Move spot origins 0.01 units along each normal for clearance.',
 '| Local centre (x, y, z) | Local unit direction (x, y, z) |\n|---|---|\n'+lamps,
 'Material slots in order are '+qa.find(o=>o.name==='vessel').mats.join(', ')+'. Keep both acrylic surfaces transmissive. The interior slot drives the instrument displays and cabin ring. Pilot and seats use the first two materials. The beacon slot covers the mast and two aft markers.',
 '## Shading and placement',
 'Every mesh has a point-domain FLOAT_COLOR attribute named dat. For the sub and stone, RGB stores clearance at 0.14 and 0.75 units and normalized height. Alpha marks carvings and script panels on stone. The clearance approximation uses a 0.032-unit voxel grid. For kelp and weed, RGBA stores position across each blade, progress along the plant, random blade variation, and bladder mask.',
 'Stone rests on Z = 0. Kelp rises from Z = 0 and bends toward +Y. Weed hangs below Z = 0. All pieces are static. The clay lineup scales each relic to fit its cell.',
 '## Verification',
 'Reopened the libraries and checked all '+rows.length+' meshes for edge closure, consistent winding, positive signed volume of each component, unused vertices, attribute type and domain, heights and vertex counts. Parts such as bolts and carved mouldings overlap intentionally. These checks do not test for every intersection between parts.',
 'The most useful follow-up is a shot-specific test of acrylic reflections and interior exposure with the production water shader. The pilot is modeled for silhouette. The hanging plants have no animation rig. Sink their upper attachment roots slightly into stone when dressing the statues.',
 '## Previews',
 ['sub_05','relics_10',...process.argv.slice(4)].map(x=>file(x,'renders/props_'+x+'.png')).join(' · ')
]
fs.writeFileSync(root+'/renders/props_guide.md',report.join('\n\n')+'\n')
