// Additional detail for the close lens. A frozen phase of the same skin is the rest space.
export function dermis(N,rest,glow,normal,drop){
 const {noise,plus,times,vmath:vm,map,voronoi,pow,minus}=N
 const grain=noise(rest,16,4,.51,.16).fac
 const furrows=noise(rest,2.68,5,.54,.17)
 const roll=noise(rest,.87,4,.54,.33)
 const displaced=vm('ADD',rest,vm('SCALE',roll.color,null,.36))
 const pores=voronoi(displaced,5.6).dist
 const edge=voronoi(displaced,2.35,'DISTANCE_TO_EDGE').dist
 const septum=pow(map(edge,.13,0),2)
 const pits=pow(map(pores,.27,.04),1.35)
 const patina=plus(times(.2,septum),plus(times(.55,furrows.fac),times(.38,grain)))
 const dappling=times(map(patina,.19,.83,.31,1.65),map(roll.fac,.19,.78,.37,1.64))
 const wrinkle=N.add('ShaderNodeBump',{}, {Height:minus(patina,times(.27,pits)),Strength:.48,Distance:.043,Normal:normal}).outputs[0]
 const d=vm('DISTANCE',N.geom(),drop)
 const warm=times(pow(map(d,5.2,1.1),3.8),times(dappling,1.21))
 const tint=vm('SCALE',[1,.37,.081],null,warm)
 const inner=vm('SCALE',glow,null,dappling)
 const glints=vm('SCALE',[.21,.049,.019],null,times(map(roll.fac,.37,.68,.1,.67),pow(map(furrows.fac,.43,.78),2)))
 return {dapple:vm('ADD',vm('ADD',tint,inner),glints),wrinkle}
}
