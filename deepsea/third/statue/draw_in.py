from pathlib import Path
s=Path('keeper.mjs').read_text()
s=s.replace('2.231+(z-8.52)','1.94+(z-8.52)').replace('tilt=1.17','tilt=1.25').replace('const crown=7.13','const crown=6.815')
s=s.replace('const crown=6.815+(z-8.52)*C(tilt)-y*B(tilt);','''const crown=6.815+(z-8.52)*C(tilt)-y*B(tilt)+.286*S(-.15,-.82,y);''')
s=s.replace('[-.669,-.267,.131,.542]', '[-.649,-.288,.084,.464]').replace('.027*s+.055*B(P*t)-.109*t*t+.049*i*t+.058*B(t*P*1.48)*s', '.059*s+.035*B(P*t)-.071*t*t+.041*i*t+.021*B(t*P*1.48)*s')
s=s.replace('[-.026,-.013,-.003,.017]', '[-.099,-.052,-.085,-.086]').replace('.12+.007*B','.124+.008*B')
s=s.replace('sleeves(1);sleeves(-1);plinth();','''const start=parts.length;
 sleeves(1);sleeves(-1);
 for(const piece of parts.slice(start)){
   for(let i=piece.v;i<piece.v+piece.n;i++){
    const t=piece.label==='sleeve'?S(-.05,1.31,pos[3*i+1])*S(6.27,5.49,pos[3*i+2]):1;
    pos[3*i+1]-=.44*t;
    pos[3*i+2]+=.09*t;
   }
 }
 plinth();''')
s=s.replace('y-1.89,z-4.96','y-1.45,z-5.05').replace('dy=pos[i+1]-1.89,dz=pos[i+2]-4.96','dy=pos[i+1]-1.45,dz=pos[i+2]-5.05').replace('1.89+dy*t','1.45+dy*t').replace('4.96+dz*t','5.05+dz*t')
Path('held.mjs').write_text(s)
