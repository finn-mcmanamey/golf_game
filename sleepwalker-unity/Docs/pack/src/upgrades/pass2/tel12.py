from PIL import Image, ImageDraw, ImageFont
import math
W,H=1600,900; im=Image.new('RGB',(W,H),(14,11,20)); d=ImageDraw.Draw(im)
F=lambda s,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
SER=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',26)
d.text((36,18),'TELEGRAPHS AND PUSH RULES',font=SER,fill=(239,226,210))
d.text((36,54),'Left: wind-up (telegraph), active and recovery per attack, in seconds. Forecast shows from wind-up start; direction locks 0.15 s before impact (ch. 02), snapped to 8 ways.',font=F(14),fill=(180,168,170))
d.text((36,72),'Right: the nine push rules, each built on a ch. 02 attack class. The Sleeper (candle white) moves the way the white arrow shows. Enemy tells are amber; the glow ramps up to the lock.',font=F(14),fill=(180,168,170))
TIER={'light':(235,225,210),'heavy':(255,70,90),'grab':(170,120,255),'area':(255,170,60),'boss':(255,60,60)}
rows=[('Unsent · dive (H1)','light',0.45,0.15,0.50,'1 AWAY'),('Seepling · claw','light',0.50,0.10,0.60,'1 AWAY'),('Crossings-Out · stroke (H1)','area',0.60,0.10,0.40,'1 WORLD'),
('Red Letter · seal shot (H2)','light',0.70,0.35,1.20,'1 BEAM'),('Headlamps · charge (H4)','heavy',0.70,0.75,2.00,'2 AWAY'),('The Tab · coil grab (H2)','grab',0.80,0.20,1.00,'2 PULL'),
('Wardrobe · slam r1.8 m (H1)','area',0.90,0.20,1.40,'3 RADIAL'),('Tooth Rain · shadow r0.6 m (H3)','area',1.00,0.10,0.00,'1 MOVE'),('Highbeams · lock-on (H4)','heavy',1.00,0.30,1.50,'2 BEAM'),
('Witnesses · gaze (H6)','light',1.20,0.10,2.00,'1 AWAY'),('Long Smile · wrong names (B3)','area',1.20,5.0,0.00,'TURN all 5 s'),('Final Notice · stamp (B2)','boss',1.20,0.20,1.60,'3 RADIAL'),('Oncoming · charge (B4)','boss',2.00,0.60,2.00,'4 BEAM')]
x0,y0,lw,sc=36,110,262,165  # label width, px per second
for t in range(0,5):
    x=x0+lw+t*sc*0.75; 
for t in [0,0.5,1,1.5,2,2.5,3]:
    x=x0+lw+int(t*sc*0.62)
    d.line([(x,y0+12),(x,y0+12+len(rows)*48)],fill=(40,34,48)); d.text((x-8,y0-4),f'{t:g}',font=F(12),fill=(150,140,150))
S=sc*0.62
for i,(n,tier,wu,act,rec,push) in enumerate(rows):
    y=y0+18+i*48; c=TIER[tier]
    d.text((x0,y+4),n,font=F(14,True),fill=(232,222,214))
    xa=x0+lw; xb=xa+wu*S
    # wind-up ramp: dim -> bright
    AMB=(255,162,58); BGc=(14,11,20); lockx=int((wu-0.15)*S)
    for k in range(int(wu*S)):
        f=0.2+0.8*min(1,k/max(1,lockx)); col=AMB if k>=lockx else tuple(int(BGc[j]+(AMB[j]-BGc[j])*f) for j in range(3)); d.line([(xa+k,y),(xa+k,y+22)],fill=col)
    d.rectangle([x0-18,y+6,x0-10,y+16],fill=c)
    a2=min(act,3.0-wu); xc=xb+a2*S
    d.rectangle([xb,y,xc,y+22],fill=(250,250,250))
    xr=xc+min(rec,max(0,3.0-wu-a2))*S; d.rectangle([xc,y+8,xr,y+14],fill=(70,62,80))
    gx=xb-0.20*S; d.line([(gx,y-3),(gx,y+25)],fill=(130,240,255),width=2)
    d.text((xa+4,y+4),f'{wu:.2f}',font=F(12,True),fill=(20,10,16))
    d.text((x0+lw+int(3.05*S)+6,y+3),push,font=F(14,True),fill=(255,255,255))
ly=y0+18+len(rows)*48+4
items=[('wind-up: amber tell, solid at the lock',(255,162,58)),('active (hit frames)',(250,250,250)),('recovery (punish window)',(70,62,80)),('parry window (0.20 s)',(130,240,255))]
x=x0
for t,c in items:
    d.rectangle([x,ly,x+18,ly+14],fill=c); d.text((x+24,ly-1),t,font=F(13),fill=(200,190,196)); x+=d.textlength(t,font=F(13))+44
ly+=24; x=x0
for k,c in TIER.items():
    d.rectangle([x+5,ly+2,x+13,ly+12],fill=c); d.text((x+24,ly-1),'tier: '+k,font=F(13),fill=(200,190,196)); x+=150
# ---- right panel: push rules
px,py=1010,108; cw,ch=190,250
d.line([(990,100),(990,880)],fill=(50,40,60),width=2)
def arrow(x1,y1,x2,y2,col=(255,255,255),w=5):
    d.line([(x1,y1),(x2,y2)],fill=col,width=w); a=math.atan2(y2-y1,x2-x1)
    d.polygon([(x2+math.cos(a)*10,y2+math.sin(a)*10),(x2+math.cos(a+2.4)*12,y2+math.sin(a+2.4)*12),(x2+math.cos(a-2.4)*12,y2+math.sin(a-2.4)*12)],fill=col)
def dot(x,y,c,r=9,lbl=None): d.ellipse([x-r,y-r,x+r,y+r],fill=c)
THEO=(95,224,255); ENEMY=(255,162,58); SLP=(248,234,204)
rules=[('AWAY','attacker → you (default)'),('PULL','you → attacker (grabs)'),('MOVE','the way YOU are moving'),('BEAM','along the shot, from where it was fired'),('RADIAL','out from the area centre'),('TURN','rotated 90° clockwise'),('WORLD','fixed house direction (scribble, wiper, trace)'),('SLIDE / +1','ice: slide to obstacle (max 4); wet: +1'),('DEFER','stored, lands later (boss)')]
for i,(name,desc) in enumerate(rules):
    cx=px+(i%3)*cw+cw//2-10; cy=py+(i//3)*ch+70
    d.rounded_rectangle([cx-85,cy-62,cx+85,cy+148],radius=10,outline=(60,50,72),width=2,fill=(20,16,28))
    d.text((cx-75,cy-56),name,font=F(17,True),fill=(255,255,255))
    tw=F(11); 
    # wrap desc
    words=desc.split(); lines=['']; 
    for w in words:
        if d.textlength(lines[-1]+' '+w,font=tw)>160: lines.append(w)
        else: lines[-1]=(lines[-1]+' '+w).strip()
    for k,l in enumerate(lines): d.text((cx-75,cy+112+k*14),l,font=tw,fill=(190,180,190))
    T=(cx,cy+20); sl=(cx,cy+62)
    if name=='AWAY': dot(cx-55,cy+20,ENEMY); arrow(cx-40,cy+20,cx-14,cy+20,ENEMY,2); dot(*T,THEO); dot(*sl,SLP,7); arrow(sl[0]+8,sl[1],sl[0]+52,sl[1])
    if name=='PULL': dot(cx-55,cy+20,ENEMY); arrow(cx-14,cy+20,cx-40,cy+20,(170,120,255),2); dot(*T,THEO); dot(*sl,SLP,7); arrow(sl[0]-8,sl[1],sl[0]-52,sl[1])
    if name=='MOVE': dot(*T,THEO); arrow(cx+10,cy+20,cx+40,cy-10,THEO,2); d.text((cx+30,cy-28),'you run',font=F(10),fill=THEO); dot(cx-30,cy-20,(240,230,210),6); dot(*sl,SLP,7); arrow(sl[0]+6,sl[1]-6,sl[0]+40,sl[1]-34)
    if name=='BEAM': dot(cx-62,cy-20,ENEMY); d.line([(cx-55,cy-15),(cx+60,cy+55)],fill=(255,240,210),width=1); dot(*T,THEO); dot(*sl,SLP,7); arrow(sl[0]+6,sl[1]+4,sl[0]+44,sl[1]+28)
    if name=='RADIAL':
        d.ellipse([cx-40,cy-25,cx+40,cy+55],outline=(255,170,60),width=2); dot(cx,cy+15,(255,170,60),4); dot(cx+22,cy+30,THEO); dot(*sl,SLP,7); arrow(sl[0]+6,sl[1]+3,sl[0]+44,sl[1]+20)
    if name=='TURN':
        dot(cx-55,cy+20,ENEMY); dot(*T,THEO); d.arc([cx+20,cy-30,cx+60,cy+10],0,270,fill=(255,170,60),width=2); dot(*sl,SLP,7); arrow(sl[0],sl[1]+6,sl[0],sl[1]+40); d.text((cx-40,cy+40),'AWAY →',font=F(10),fill=(150,140,150))
    if name=='WORLD':
        for k in range(5): d.line([(cx-70+k*30,cy+5),(cx-55+k*30,cy+5)],fill=(220,80,80),width=3)
        d.text((cx+50,cy-6),'›',font=F(18,True),fill=(220,80,80)); dot(cx-10,cy+5,THEO); dot(*sl,SLP,7); arrow(sl[0]+8,sl[1],sl[0]+52,sl[1])
    if name=='SLIDE / +1':
        d.rectangle([cx-70,cy+45,cx+60,cy+78],fill=(60,90,130)); d.rectangle([cx+60,cy+35,cx+70,cy+85],fill=(120,90,70)); dot(cx-60,cy+20,ENEMY); dot(cx-30,cy+20,THEO); dot(cx-50,cy+62,SLP,7)
        for k in range(3): arrow(cx-40+k*32,cy+62,cx-20+k*32,cy+62,(255,255,255),3)
    if name=='DEFER':
        for k in range(3): arrow(cx-50+k*8,cy+0+k*14,cx-10+k*8,cy+0+k*14,(255,255,255,),3)
        d.text((cx+10,cy+4),'×3 at 8 s',font=F(11,True),fill=(255,200,200)); dot(*sl,SLP,7); arrow(sl[0]+8,sl[1],sl[0]+56,sl[1],(255,90,90),6)
# legend
lx,ly2=1010,868
for t,c in [('Theo (you)',THEO),('attacker',ENEMY),('Sleeper',SLP)]:
    dot(lx+8,ly2+8,c,7); d.text((lx+20,ly2),t,font=F(13),fill=(200,190,196)); lx+=125
d.text((lx,ly2),'white = push',font=F(13),fill=(255,255,255))
im.save('/home/user/render/pass2/out/05_telegraph_push_rules.png',optimize=True)
