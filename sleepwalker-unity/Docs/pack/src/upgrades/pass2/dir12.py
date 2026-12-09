from PIL import Image, ImageDraw, ImageFont
import math
W,H=1600,900; im=Image.new('RGB',(W,H),(14,11,20)); d=ImageDraw.Draw(im)
F=lambda s,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
SER=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',26)
d.text((36,18),'ENEMY BRAIN AND THE NIGHT DIRECTOR',font=SER,fill=(239,226,210))
d.text((36,54),'Left: one state machine for every enemy (data picks the timings). Right: the director spends attack tokens and a push budget across one dream hour.',font=F(14),fill=(180,168,170))
def box(x,y,w,h,t,sub,c):
    d.rounded_rectangle([x,y,x+w,y+h],radius=10,fill=(24,19,32),outline=c,width=3); d.text((x+12,y+8),t,font=F(16,True),fill=(240,232,226))
    yy=y+32
    for l in sub: d.text((x+12,yy),l,font=F(12),fill=(185,175,185)); yy+=16
def arr(x1,y1,x2,y2,lbl='',c=(150,140,160),off=(0,0)):
    d.line([(x1,y1),(x2,y2)],fill=c,width=2); a=math.atan2(y2-y1,x2-x1)
    d.polygon([(x2,y2),(x2-math.cos(a-0.4)*12,y2-math.sin(a-0.4)*12),(x2-math.cos(a+0.4)*12,y2-math.sin(a+0.4)*12)],fill=c)
    if lbl: d.text(((x1+x2)/2+off[0],(y1+y2)/2+off[1]),lbl,font=F(11),fill=(200,190,200))
C=dict(q=(90,110,160),a=(160,120,255),t=(255,162,58),s=(255,255,255),r=(120,110,130),x=(120,210,150))
box(40,100,200,86,'DORMANT',['out of play; heard only','(portal sounds, 04 rule 14)'],C['q'])
box(300,100,200,86,'LURK',['glimpsed at the edge,','never attacks; ≤ 8 s'],C['q'])
box(560,100,200,86,'STALK',['keeps 4–7 m; circles','toward the Sleeper side'],C['a'])
box(560,250,200,100,'APPROACH',['needs an ATTACK TOKEN','from the director;','moves to its range'],C['a'])
box(300,250,200,100,'TELEGRAPH',['forecast shows; locks','0.15 s before impact;','amber tell glows, sound plays'],C['t'])
box(40,250,200,100,'STRIKE',['active frames;','parry / block / dodge','resolve here'],C['s'])
box(40,410,200,86,'RECOVER',['punish window;','token returned'],C['r'])
box(300,410,200,86,'STAGGER',['after a parry: 1.2 s,','takes double damage'],C['x'])
box(560,410,200,86,'RETREAT / DIE',['back to STALK, or','dissolve (lucidity +)'],C['r'])
arr(240,143,300,143,'wake',off=(-14,-20)); arr(500,143,560,143,'seen',off=(-14,-20))
arr(660,186,660,250,'token',off=(6,-6)); arr(560,300,500,300,'in range',off=(-28,-18)); arr(300,300,240,300,'0.45–2 s',off=(-26,-20))
arr(140,350,140,410,'hit / miss',off=(6,-4)); arr(240,453,300,453,'parried',off=(-14,-18)); d.line([(140,496),(140,508),(660,508)],fill=C['r'],width=2); arr(660,508,660,497,'',C['r'])
arr(660,410,660,350,'',C['r']); d.text((668,372),'HP left',font=F(11),fill=(200,190,200))
arr(400,410,400,350,'',C['x']); d.text((408,372),'recovered',font=F(11),fill=(200,190,200))
d.text((40,540),'Hard rules every brain obeys',font=F(16,True),fill=(240,232,226))
d.text((300,512),'recover → stalk again',font=F(11),fill=(200,190,200))
rules=['• No TELEGRAPH starts within 4 m behind you without a directional sound ≥ 0.6 s first.','• A telegraph never cancels into a different attack (a feint is a new telegraph, shown again).',
'• Forecast from wind-up start; direction locks 0.15 s before impact (ch. 02), 8-way snap.','• Never more than 2 telegraphs live at once; never 2 heavy/area ones.','• Enemies path around the ghost Sleeper\'s dream zone; no enemy stands on it.','• Off-screen enemies can stalk and lurk but not strike.']
for i,r in enumerate(rules): d.text((40,570+i*22),r,font=F(13),fill=(200,190,200))
# right: director curve over a 180 s dream hour
X0,Y0,WW,HH=860,130,690,330
d.rectangle([X0,Y0,X0+WW,Y0+HH],outline=(50,42,62))
phases=[(0,25,'BUILD','sounds, glimpses',(60,70,110)),(25,70,'PRESSURE','tokens 1→2',(110,50,90)),(70,85,'PEAK','2 tokens',(160,40,70)),(85,120,'RELAX','0 tokens, drift only',(40,70,70)),(120,165,'PRESSURE','tokens 2',(110,50,90)),(165,180,'PEAK','then dawn',(170,40,60))]
for a,b,n,sub,c in phases:
    xa=X0+a/180*WW; xb=X0+b/180*WW; d.rectangle([xa,Y0,xb,Y0+HH],fill=tuple(int(v*0.35) for v in c)); d.text((xa+5,Y0+6),n,font=F(12,True),fill=(230,220,226)); d.text((xa+5,Y0+22),sub,font=F(10),fill=(190,180,190))
pts=[]
for t in range(0,181):
    if t<25: v=10+t*0.8
    elif t<70: v=30+(t-25)*0.9
    elif t<85: v=75+(t-70)*1.2
    elif t<120: v=93-(t-85)*1.9
    elif t<165: v=27+(t-120)*1.1
    else: v=77+(t-165)*1.5
    v+=4*math.sin(t*0.7); pts.append((X0+t/180*WW,Y0+HH-v/100*HH*0.9))
d.line(pts,fill=(238,226,208),width=4)
for t in [0,30,60,90,120,150,180]: x=X0+t/180*WW; d.text((x-10,Y0+HH+6),f'{t}s',font=F(11),fill=(150,140,150))
d.text((X0,Y0+HH+26),'tension (0–100): enemies near + telegraphs live + Sleeper near a hazard + recent pushes',font=F(12),fill=(214,204,192))
# table of director levers
d.text((X0,520),'Director levers (per dream hour, starting values)',font=F(16,True),fill=(240,232,226))
rows=[('Attack tokens','PRESSURE 1–2, PEAK 2, RELAX 0'),('Push budget','≤ 3 Sleeper steps from enemies in any 4 s'),('Peak length','8–15 s, then ≥ 30 s calm'),('Heavy cooldown','one heavy/area telegraph per 3 s'),
('Hazard mercy','Sleeper 1 step from a hazard: tokens −1 for 5 s'),('Ambush budget','one behind-you attack per 30 s, with sound'),('Fear beats','1 non-combat scare per hour; never in a PEAK'),('No secret help','after 2 failed tries, OFFER the Slow dream assist')]
for i,(a,b) in enumerate(rows):
    y=550+i*26; d.text((X0,y),a,font=F(13,True),fill=(230,220,226)); d.text((X0+170,y),b,font=F(13),fill=(200,190,200))
im.save('/home/user/render/pass2/out/05_ai_director.png',optimize=True)
