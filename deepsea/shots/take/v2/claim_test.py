"""Run two real claimants against synthetic PNGs, never contacting Blender."""
import final_render as m
import os,time,sys,json
from pathlib import Path
import subprocess,tempfile
from PIL import Image
if len(sys.argv)==1:
    assert m.parse(['avenue','1','264','well','animal'])==[('avenue',1,264),('well',1201,1645),('animal',391,1225)]
    with tempfile.TemporaryDirectory(dir=m.HERE) as folder:
        args=[sys.executable,'-B',__file__,folder]
        processes=[subprocess.Popen(args,stdout=subprocess.PIPE) for _ in range(2)]
        for p in processes:assert p.communicate() and p.returncode==0
        files=list((Path(folder)/'avenue').glob('frame_*.png'))
        assert len(files)==20
        for path in files:
            with Image.open(path) as img:img.verify()
        assert len(list(Path(folder).glob('done-*')))==20
        assert len(set(p.read_text() for p in Path(folder).glob('done-*')))==2
        subprocess.run(args,check=True,stdout=subprocess.PIPE)
        print('20 unique published frames, two workers, restart skipped completed frames.')
else:
    m.OUT=Path(sys.argv[1]);active=None
    def prepare(session,name,frame,folder):
        global active
        active=frame<217
    def fake(session,*args,code):
        params=json.loads(args[-1]);f=params['frame']
        assert (f<217)==active
        with (m.OUT/f'done-{f}').open('x') as log:log.write(str(os.getpid()))
        Image.new('RGB',(1280,720)).save(params['path'])
    m.prepare=prepare
    m.ba=fake
    m.render('mock','avenue',list(m.pending('avenue',208,227)))
