# Chapter 11 telegraph chart data, re-read from ch05 v1.1 stat lines (image pass 2). Same row shape as work11/timing.py.
# Active and recovery are ch02 §12 class defaults where ch05 gives none (as in v1.1's chart).
TICK = 60; LOCK = 9; PARRY = 12; LATE = 2
def t(s): return round(s * TICK)
ST, SW, SL, TH, GR, FA = (.20, .60), (.25, .70), (.10, 1.20), (.05, .50), (.30, .90), (.05, 0.0)
ATT = [
 ("Unsent · Dive", "1", "Strike", .45, *ST, "1 AWAY", True, ""),
 ("Unpaid Bill · Dive", "4", "Strike", .45, *ST, "1 AWAY", True, ""),
 ("Wardrobe · Door shove", "3", "Strike", .50, *ST, "1 AWAY", True, ""),
 ("Board Rubbers · Bump", "8", "Strike", .50, *ST, "1 AWAY", True, ""),
 ("Seepling · Claw", "29", "Strike", .50, *ST, "1 AWAY", True, ""),
 ("Headlamps · Charge", "11", "Strike", .70, .75, .60, "2 AWAY", True, "6 m run at 8 m/s"),
 ("Crossings-Out · Stroke", "2", "Sweep", .60, *SW, "1 WORLD", True, ""),
 ("The Register · Ruler", "9", "Sweep", .65, *SW, "1 WORLD", True, ""),
 ("The Duty · Truncheon", "21", "Sweep", .90, *SW, "2 WORLD", True, ""),
 ("Wardrobe · Slam", "3", "Slam", .90, *SL, "3 RADIAL", True, ""),
 ("The Heroine · Stomp", "16", "Slam", 1.00, *SL, "2 RADIAL", True, ""),
 ("Red Letter · Seal shot", "5", "Thrown", .70, *TH, "1 BEAM", True, ""),
 ("Flashbulbs · Flash", "15", "Thrown", .90, *TH, "1 BEAM", True, ""),
 ("Highbeams · Lock-on", "10", "Thrown", 1.00, *TH, "2 BEAM", True, ""),
 ("Witnesses · Gaze", "19", "Thrown", 1.20, *TH, "1 AWAY", True, ""),
 ("The Tab · Coil grab", "6", "Grab", .80, *GR, "2 PULL", False, ""),
 ("Cold Hands · Grab", "14", "Grab", .80, *GR, "2 PULL", False, ""),
 ("Other Sleeper · Hold", "24", "Grab", .70, 2.00, .90, "2 PULL", False, "hold 2 s"),
 ("Tooth Rain · Shadow", "7", "Fall", 1.00, *FA, "1 MOVE", False, ""),
 ("B1 Wardrobe · Slam", "B1", "Slam", 1.00, *SL, "3 RADIAL", True, ""),
 ("B1 Wardrobe · It tips", "B1", "Slam", 1.50, *SL, "2 RADIAL", True, ""),
 ("B2 Final Notice · Stamp", "B2", "Slam", 1.20, *SL, "3 RADIAL", True, ""),
 ("B4 Oncoming · Charge", "B4", "Strike", 2.00, .10, 1.20, "4 BEAM", True, ""),
 ("B5 Deep End · Hair lash", "B5", "Sweep", .65, *SW, "1 WORLD", True, ""),
]
def row(a):
    name, no, cls, w, act, rec, push, par, note = a
    W = t(w); lock = W - LOCK; po = W - PARRY if par else None
    return dict(name=name, no=no, cls=cls, w=w, W=W, antic=lock, lock=lock, parry=po, impact=W, A=t(act), R=t(rec), push=push, par=par, note=note)
ROWS = [row(a) for a in ATT]
