import json
from pathlib import Path
here=Path(__file__).parent
def load(which):
    path=here/('check_'+which+'.json')
    data=json.loads(path.read_text())
    if data.get('result_file') and data['result'] is None:
        data['result']=json.loads(Path(data['result_file']).read_text())
        path.write_text(json.dumps(data))
    return data['result']
for a,b in zip(load('before'),load('after'),strict=True):
    f=a[0]
    assert a[:4]==b[:4], (f, 'Camera or lights mismatch')
    assert len(a[4])==len(b[4]),(f,'statue count changed')
    if f>=510:
        assert a[4]==b[4] and b[6]==0, (f, 'Original look has not returned')
        assert all(name.startswith('Tidal quarter | ') for name in set(a[5])-set(b[5]))
        assert all(name.startswith(('Near | ','Tidal quarter | ')) for name in set(b[5])-set(a[5]))
    else:
        assert sum(' | avenue' in n for n,k in b[4])>=6 if f<500 else True
    print(f, len(b[4]), 'Wardens',sum(' | avenue' in n for n,k in b[4]),'high resolution',round(b[6],3),'close lighting',len(set(b[5])-set(a[5])),'new objects')
