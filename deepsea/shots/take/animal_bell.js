const {min,max,cos,sin,PI}=Math,TAU=PI*2;
// The bell turns down from a single apex and curls back into the cavity.
// The rim is a continuous part of the skin, with a five-unit rolled edge.
export const point=(u,v)=>{
 const a=TAU*u,t=min(1,v/.89),lip=max(0,(v-.89)/.11),b=t*1.988,r=sin(b);
 const x=cos(a)*r,y=sin(a)*r;
 const tuck=sin(4*a+1.4*t+.8*cos(3*a))*r*r,pleat=cos(8*a+3*t)*r**3;
 const gathered=1+.07*tuck+.025*pleat;
 const turn=lip*PI*1.16;
 const X=139*x*gathered-10*cos(b)+5*tuck-4.3*cos(a)*(1-cos(turn));
 const Y=58*y*(1+.21*tuck)+11*sin(6*x)+7*tuck+5*pleat-4.3*sin(a)*(1-cos(turn));
 const fall=17*sin(x*4.86+.61)+9*cos(8*x+1.31*y)+9.4*tuck;
 const Z=-15+77*cos(b)+fall*(1-.66*t*t)-8*x+7*pleat*t-3.9*sin(turn)+9*y*t;
 return [X,Y,Z];
};
