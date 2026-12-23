// Reuse identical traced axes in all stills. Only the roll changes.
import fs from 'node:fs';
const core=fs.readFileSync('../../lib/core.js','utf8').split('// ---------------------------------------------------------------- math')[1].split('// ---------------------------------------------------------------- noise')[0].replaceAll("export ","");
const field=fs.readFileSync('field.js','utf8').split('\n').slice(1).join('\n').replaceAll("export ","");
const all=Function(core+field+';return city("wave")')();
console.log(all.length);
let flat=[];
for(let q of all)flat.push(...q.p,...q.r.slice(0,2),...q.s.slice(0,2),q.i,q.t);
fs.writeFileSync("axes.js","export const axes=JSON.parse('["+flat.map(v=>+v.toFixed(6)).join(",")+"]');");
