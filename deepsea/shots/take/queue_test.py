"""Offline rehearsal. All Blender calls are intercepted."""
from pathlib import Path
import json,subprocess,tempfile
from unittest.mock import patch
import final_render as m
from PIL import Image
assert m.parse(['avenue','1','264','well','animal'])==[('avenue',1,264),('well',1201,1645),('animal',391,1225)]
assert m.parse([])==[('avenue',1,439),('animal',391,1225),('well',1201,1645)]
with tempfile.TemporaryDirectory(dir=m.HERE) as folder:
    m.OUT=Path(folder)
    m.SLOT_DIR=m.OUT
    m.os.environ['BA_SESSION']='astra_well'
    m.ANIMAL_OUT=str(m.OUT/'animal_out.blend')
    Path(m.ANIMAL_OUT).touch()
    seen=[]
    def fake(args,**kw):
        seen.append(args)
        if 'script' in args and kw['input']==m.FRAME:
            info=json.loads(args[-1])
            Image.new('RGB',(1920,1080)).save(info['path'])
        return subprocess.CompletedProcess(args,0,stdout='{"result":{}}')
    jobs=['avenue','215','218','well','1201','1203','animal','816','817']
    with patch.object(m.subprocess,'run',fake):
        for sessions in [['astra_well'],['astra_carrier','astra_sleeper']]:
            with patch.object(m.subprocess,'check_output',return_value=json.dumps({'sessions':[dict(session_id=s) for s in sessions]})):
                try:m.main(jobs)
                except SystemExit as exc:assert 'in use' in str(exc)
                else:raise AssertionError('Allowed overlapping session')
                assert not seen
        with patch.object(m.subprocess,'check_output',return_value='{"sessions":[{"session_id":"astra_carrier"}]}'):
            m.main(jobs)
            assert len([x for x in seen if x[0].endswith('low.sh')])==1
            scenes=[Path(x[-1]).name for x in seen if 'session.open' in x]
            assert scenes==['avenue_video.blend']*2+['shaft.blend','animal_out.blend','animal_alien.blend']
            assert len([x for x in seen if 'session.shutdown' in x])==1
            assert len(list(m.OUT.glob('*/frame*.png')))==9
            seen.clear()
            m.main(jobs);assert not seen
            (m.OUT/'avenue/frame_0218.png').unlink()
            m.main(jobs);assert len([x for x in seen if 'session.open' in x])==1
            assert not list(m.OUT.glob('*/.part*'))
        with patch.object(m.subprocess,'check_output',return_value='{"sessions":[]}'):
            for session,number in [('astra_carrier',1),('astra_well',2)]:
                m.os.environ['BA_SESSION']=session
                seen.clear()
                request=m.OUT/f'WANT_SLOT_{number}'
                request.write_text('test artist')
                def handoff(seconds):
                    assert seconds==5
                    assert not seen or 'session.shutdown' in seen[-1]
                    request.unlink()
                def submit(args,**kw):
                    result=fake(args,**kw)
                    if 'script' in args and kw['input']==m.FRAME and json.loads(args[-1])['frame']==818:
                        request.write_text('test artist')
                    return result
                with patch.object(m.subprocess,'run',submit),patch.object(m,'sleep',handoff):
                    m.main(['animal','818','819'])
                assert len([x for x in seen if 'session.open' in x])==2
                assert len([x for x in seen if 'session.shutdown' in x])==2
                for frame in [818,819]:(m.OUT/f'animal/frame_{frame:04}.png').unlink()
print('Exclusive start, scene splits, session reuse, resume and both slot handoffs passed.')
