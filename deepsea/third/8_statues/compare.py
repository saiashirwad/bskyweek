from pathlib import Path
for lod,limit,n in [('near',86612,276560),('far',3084,9380)]:
 old,new=[Path(f'{p}_{lod}.ply').read_bytes().split(b'end_header\n')[1] for p in ('../statue/held','head')]
 assert len(old)==len(new)
 assert old[n*28:]==new[n*28:]
 assert all(old[i*28:i*28+12]==new[i*28:i*28+12] for i in range(limit,n))
 print(lod,n-limit,'vertices outside of head unmodified, topology unchanged')
