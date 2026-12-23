export const eye=[0,485.5,37.52],floor=35.4, lens=21, fall=.1, depth=4.8;
export const top=479.15,base=356,run=top-base,height=y=>Math.min(floor,Math.max(0,(y-base)*floor/run));
export const positions=[2,2.85,4.2,4.95,6.05,7.4,8.25,9.5,100];
