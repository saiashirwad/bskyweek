"""Compare rendered RGB channels in 8-bit display space."""
import sys, json
from PIL import Image, ImageChops, ImageStat
def compare(a,b):
    old,new=[Image.open(f'animal_{n}.png').convert('RGB') for n in (a,b)]
    assert old.size==new.size
    delta=ImageChops.difference(old,new)
    stat=ImageStat.Stat(delta)
    hist=delta.histogram()
    bins=[sum(hist[i::256]) for i in range(256)]
    n=sum(bins)
    q=lambda p: next(i for i in range(256) if sum(bins[:i+1])>=p*n)
    return dict(old=a,new=b,size=old.size,mae=sum(stat.mean)/3,median=q(.5),p95=q(.95),p99=q(.99),over4=sum(bins[5:])/n,peak=q(1))
if __name__=='__main__':
    for pair in sys.argv[1:]:
        print(json.dumps(compare(*pair.split(','))))
