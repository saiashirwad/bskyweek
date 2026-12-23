import math
from math import cos,sin,exp
for a,s,d,size in [(-.251,-3730,-288,2.22),(-.463,-3680,-225,2.21),(-.389,-3680,-225,2.21),(-.119,-3680,-225,2.21)]:
 print(a)
 def proj(x,y,h):
  S=s+size*(x*cos(a)-y*sin(a))
  D=d+size*(-x*sin(a)-y*cos(a))
  L=(9985-D)*.9396+(4778-h*size)*.3425
  return (round(960+S*1920/L),round(402-1920*((9985-D)*.3425-(4778-h*size)*.9396)/L))
 for i in range(14):
  f=i/13
  h=448*(.233+.767*exp(-((f-.5)/.366)**2))
  x=-1192+f*2024
  print(i,proj(x,-.232*h-8,0),proj(x,.232*h+8,0),proj(x+h*(.054+.178*(f-.5)),0,h*.903-25))
 print(proj(911-48,-287,0),proj(911+48,287,0),proj(964,0,448*1.6*.919-48))
