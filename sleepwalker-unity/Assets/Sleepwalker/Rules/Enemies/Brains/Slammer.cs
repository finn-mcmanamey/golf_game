// Pack N12 (part): the Wardrobe's brain as pure rules (ch05 §3 Home 1 #3, ch11 §6.1-6.2). Millimetres and ticks.
// HP 6. Close in (under 1.2 m) it shoves its door: 0.50 s, 1 step AWAY. Otherwise it slams: 0.90 s wind-up, a
// 1.8 m ring, 3 steps RADIAL, the push running from the ring's centre through Theo. On nights 1 and 2 it only
// lurks (heard, glimpsed) and never attacks. Its movement and the Lodger model wait for N08/N09.
namespace Sleepwalker.Rules
{
    public enum SlammerState { Dormant, Lurk, WindingUp, Recover, Dead }

    public sealed class Slammer
    {
        public const int ShoveRange = 1200, SlamRing = 1800, Recovery = 60, FirstNight = 3;
        public int X, Y, Hp = 6;
        public SlammerState State = SlammerState.Dormant;
        public AttackData Current;
        int start, token = -1, until;
        TokenPool heldFrom; // the pool our token came from, so a death mid-wind-up can hand it back

        public bool Alive => State != SlammerState.Dead;

        /// <summary>Nights 1-2 are for being heard and glimpsed only.</summary>
        public static bool MayAttack(int night) => night >= FirstNight;

        public bool Hit(int damage)
        {
            if (!Alive || damage <= 0) return false;
            Hp -= damage; if (Hp <= 0) { Hp = 0; State = SlammerState.Dead; return true; }
            return false;
        }

        /// <summary>The push a landed attack gives, as a dream vector (any length) and steps; (0,0,0) for no push.</summary>
        public static (long dx, long dy, int steps) PushFor(AttackData a, int cx, int cy, int tx, int ty)
        {
            long dx = tx - cx, dy = ty - cy;
            if (dx == 0 && dy == 0) dy = 1; // standing exactly on the centre: pushed "forward" (+y), never no-way
            return (dx, dy, a.Steps);       // RADIAL and AWAY both run from the attacker through Theo
        }

        /// <summary>One rules tick. Returns a landed push, or null.</summary>
        public (long dx, long dy, int steps, AttackData atk)? Step(int tick, int night, int tx, int ty, TokenPool pool, int teleMult, int timesSeen)
        {
            if (!Alive) { if (token >= 0) { heldFrom.Give(token, tick, Current.Heavy); token = -1; } return null; }
            if (!MayAttack(night)) { State = SlammerState.Lurk; return null; }
            long ddx = tx - X, ddy = ty - Y; long d2 = ddx * ddx + ddy * ddy;
            switch (State)
            {
                case SlammerState.Dormant: case SlammerState.Lurk:
                    if (d2 > (long)SlamRing * SlamRing) return null; // out of reach: keep lurking, hold no token
                    var a = d2 < (long)ShoveRange * ShoveRange ? Attacks.Home1[3] : Attacks.Home1[2];
                    token = pool.Take(tick, a.Heavy);
                    if (token < 0) return null;
                    heldFrom = pool;
                    Current = a; start = tick; until = tick + Attacks.Windup(a, teleMult, timesSeen); State = SlammerState.WindingUp;
                    return null;
                case SlammerState.WindingUp:
                    if (tick < until) return null;
                    pool.Give(token, tick, Current.Heavy); token = -1;
                    State = SlammerState.Recover; until = tick + Recovery;
                    long reach = Current.Heavy ? SlamRing : ShoveRange;
                    if (d2 > reach * reach) return null; // he stepped out of the ring
                    var p = PushFor(Current, X, Y, tx, ty);
                    return (p.dx, p.dy, p.steps, Current);
                case SlammerState.Recover:
                    if (tick >= until) State = SlammerState.Lurk;
                    return null;
            }
            return null;
        }
    }
}
