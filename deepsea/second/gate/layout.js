export const eye=[0,485.5,37.52],floor=35.4, lens=21, fall=.1, depth=4.8;
export const top=479.15,base=356,run=top-base,height=y=>Math.min(floor,Math.max(0,(y-base)*floor/run));
// Seven beats. The last two extinguished pairs share the seventh beat.
// The outermost pair remains on for picture 4.
export const positions=[2,3.1,4,5.2,6,7.2,8.3,8.3,100];
