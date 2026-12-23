from pathlib import Path
s=Path('r9/hearth.js').read_text()
s="import {furnish} from './currents.js';\n"+s[:s.index(' // Clay vessels')]+" furnish(g,type);\n}\n"
Path('hearth.js').write_text(s)
s=Path('r9/everyday.js').read_text()
s=s[:s.index('function bowl(')]+s[s.index('function basket('):]
s=s[:s.index('function loom(')]+s[s.index('function plaything('):]
s=s[:s.index('function gardens(')]+"import {gardens} from './garden.js';\n"+s[s.index('export async function workshop'):]
s=s.replace('if(i===1)loom(g,R);else basket','basket')
s=s[:s.index(' for(let j=0;j<3;j++)bowl(')]+s[s.index(' if(i===0)plaything'):]
s=s.replace(' line(g,[[-.64,-1.018,.191],[.71,-1.018,.191]],.061,0);',''' // Rope guide secured through the polished stone, no horizontal ledge.
 line(g,samples(23,t=>[-.78+1.32*t,-.76-.303*sin(PI*t)-.158*t,.085+.168*sin(PI*t)]),.023,2);
 for(let t of [0,1])ring(g,-.78+1.32*t,-.76-.158*t,.085,.071);''')
s=s.replace(',.66,1.13);',',.66,1.13,i%2===0);').replace(',-1.07,1.16);',',-1.07,1.16,i%2===1);')
Path('everyday.js').write_text(s)
