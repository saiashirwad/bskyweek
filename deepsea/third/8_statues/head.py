"""Repose just the head and headdress of the closed-hand Keeper."""
from pathlib import Path
s=Path('../statue/held.mjs').read_text()
s=s.replace('const tilt=1.25;',"""const headwear=['hood','veil','cowl lining'].includes(part.label);
   const carry=head?1:headwear?S(6.86,8.12,z):0;
   const tilt=L(1.25,.643,carry);
   // Pull the front hem above the brow without moving the cheek.
   if(part.label==='hood')y-=S(-.15,.59,y)*(.241+.102*S(.38,.96,A(x)));
   if(part.label==='veil')y-=S(7.4,8.48,z)*.121;""")
s=s.replace('const neck=1.94+', 'const neck=1.94-.205*carry+').replace('const crown=6.815+','const crown=6.815+.131*carry+')
s=s.replace(' garment();collar();',""" console.log('end of head',tag.length);
 garment();collar();""")
Path('head.mjs').write_text(s)
