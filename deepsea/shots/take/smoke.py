"""Check both versions of the edit without Blender or source renders."""
from tempfile import TemporaryDirectory
import subprocess, sys, json
from pathlib import Path
import numpy as np
import join
with TemporaryDirectory(dir=join.HERE) as tmp:
    join.OUT=Path(tmp)
    join.source=lambda name,f:Path(__file__)
    def standin(name,f):
        assert f%2==1
        values=dict(old=22,avenue=34,animal=30,well=28)
        return np.full((join.SIZE[1],join.SIZE[0],3),values[name],dtype=np.float32)
    join.picture=standin
    for name,n in [('out',373),('take',864)]:
        sys.argv=['join.py',tmp]+(['--out'] if name=='out' else [])
        join.main()
        data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,nb_frames,r_frame_rate,duration','-of','json',str(join.OUT/(name+'.mp4'))]))['streams'][0]
        print(name,data)
        assert int(data['nb_frames'])==n and data['r_frame_rate']=='12/1'
        assert (data['width'],data['height'])==join.SIZE
