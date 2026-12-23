// Cache high-detail surface in chunks. Blender only needs to upload it once.
import fs from 'node:fs';
const core=fs.readFileSync('../../lib/core.js','utf8').split('// ---------------------------------------------------------------- math')[1].split('export async function toObject')[0].replaceAll("export ","");
const blade=fs.readFileSync('blade.js','utf8').split('\n').slice(1).join('\n').replaceAll("export ","");
const g=Function(core+blade+';return blade(0,2)')();
console.log(g.n);
let output='export const detail={};\n';
for(let key of ['p','dat','fv','fs','fm']){
 output+='detail.'+key+'=JSON.parse(\''+JSON.stringify(g[key].map(v=>+v.toFixed(7)))+'\');\n';
}
fs.writeFileSync("detail.js",output);
