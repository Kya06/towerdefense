"""Blender 4.4. Final village reward above the portal."""
from pathlib import Path
src = Path(__file__).with_name('growth.py').read_text(encoding='utf-8-sig')
exec(src.split('for i,name in enumerate(names):')[0])
start('Champion Crown')
lathe((0,0,0),[(.79,0),(.89,.07),(.84,.24),(.89,.32),(.73,.32),(.72,.04)],gold)
for j in range(10):
    a=j*pi/5
    x,y,z=radial(a,.8,.25)
    h=.92 if j%2==0 else .58
    rod((x,y,z),(1.2*x,1.2*y,h),.27,gold,.045,n=6)
    ball((1.2*x,1.2*y,h),.11,sun,n=8)
    ball(radial(a,.87,.17),.077,frost if j%2 else glow,n=8)
save()
