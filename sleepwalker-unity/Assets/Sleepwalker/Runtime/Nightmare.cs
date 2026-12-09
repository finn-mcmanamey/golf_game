// A nightmare: Bills circle and dive along a line locked at wind-up; the Wardrobe lumbers in and slams.
// Every attack glows before it lands, so the push it will cause is readable in time.
using UnityEngine;

namespace Sleepwalker
{
    public class Nightmare : MonoBehaviour
    {
        public enum Kind { Bill, Wardrobe }
        enum State { Move, Windup, Dive, Recover, Stun, Dead }

        public Kind kind;
        public Renderer glow;       // tinted while winding up
        public CharacterRig rig;    // optional Meshy model + animator

        public int Push => kind == Kind.Bill ? Tn.billPush : Tn.wardrobePush;
        /// <summary>Winding up or mid-attack: night 1 lets only one do this at a time.</summary>
        public bool Attacking => state == State.Windup || state == State.Dive;

        /// <summary>Seconds before impact that the push direction locks (canon 12: 0.15 s, 9 ticks).</summary>
        public const float LockLead = 0.15f;
        /// <summary>True from the lock until the blow lands or misses: the forecast can no longer change.</summary>
        public bool Locked { get; private set; }
        Vector3 lockedTravel;

        /// <summary>Which way a blow from this enemy would shove the Sleeper right now. The forecast and the blow both
        /// ask this, so what the ring shows at the lock is exactly what happens (pack T05).</summary>
        public Vector3 Travel(Vector3 player)
        {
            if (Locked) return lockedTravel;
            if (Guard) // bodyguard: whatever reaches her drags her toward the nearest red (her drift path), so the forecast is that step
                return NightDirector.I.House.DriftStep() is { } s ? Grid.ToWorldDir(s) : Vector3.zero;
            if (kind == Kind.Bill && Attacking) return diveDir; // the Unsent pushes along its dive line
            var v = player - transform.position; v.y = 0;    // the Wardrobe: from the slam centre through Theo
            return v;
        }

        public void LockNow(Vector3 player) { lockedTravel = Travel(player); Locked = true; }

        State state;
        float t, cd, hp, orbitSide;
        Vector3 diveDir, knock, baseScale;
        Color baseColor;
        float flash, flinch; // a white flash and a squash when hit (FEEL_AUDIT #1), drawing only
        static Tune Tn => NightDirector.I.tune;
        Transform Target => NightDirector.I.player.transform;
        static bool Guard => NightDirector.Bodyguard && NightDirector.I; // no director (unit tests): the old rule
        /// <summary>Where Wren stands in the dream (her body in the real house, drawn here).</summary>
        Vector3 WrenPos => Grid.ToWorld(NightDirector.I.House.Body, transform.position.y);
        /// <summary>Who this nightmare is after: Theo (the old rule) or Wren (bodyguard).</summary>
        Vector3 AimPos => Guard ? WrenPos : Target.position;

        void Start()
        {
            hp = kind == Kind.Bill ? Tn.billHp : Tn.wardrobeHp;
            cd = 0.8f + NightDirector.I.Rng.Next() * 1.2f;
            orbitSide = NightDirector.I.Rng.Next() < 0.5f ? 1 : -1; // seeded, so a replayed night circles the same way
            if (glow) baseColor = glow.material.color;
            baseScale = transform.localScale;
        }

        /// <summary>Shoves this enemy across the floor (drawing and spacing only; it never moves Wren).</summary>
        public void Knock(Vector3 dir, float metres) { dir.y = 0; knock = dir.normalized * metres / 0.15f; }

        /// <summary>The wind-up as a share of its length, 0..1, for the swell and the edge arrow.</summary>
        public float WindupProgress => state == State.Windup && windupLen > 0 ? 1 - Mathf.Clamp01(t / windupLen) : 0;
        float windupLen;

        /// <summary>Feel that runs whatever the state, even while dying.</summary>
        void Feel(float dt)
        {
            if (knock.sqrMagnitude > 0.01f) { Slide(knock * dt); knock = Vector3.MoveTowards(knock, Vector3.zero, knock.magnitude / 0.15f * dt * 1.5f); }
            flash = Mathf.MoveTowards(flash, 0, dt / 0.12f);
            flinch = Mathf.MoveTowards(flinch, 0, dt / 0.18f);
            // the tell: it swells as it draws back (up to +22%), and a hit squashes it for a moment
            float swell = state == State.Windup ? Mathf.SmoothStep(0, 0.22f, WindupProgress) : 0;
            float squash = state == State.Dead ? -Mathf.Clamp01(deadT / 0.5f) * 0.9f : -flinch * 0.25f;
            transform.localScale = new Vector3(baseScale.x * (1 + swell - squash * 0.4f), baseScale.y * (1 + swell + squash), baseScale.z * (1 + swell - squash * 0.4f));
        }
        float deadT;

        void OnDestroy() { if (NightDirector.I) NightDirector.I.Nightmares.Remove(this); }

        void Update()
        {
            float dt = Time.deltaTime;
            Feel(dt);
            if (state == State.Dead) { deadT += dt; if (glow) glow.material.color = Color.Lerp(Color.white * 2f, baseColor, deadT * 4); return; }
            t -= dt;
            var to = AimPos - transform.position; to.y = 0;
            float d = to.magnitude / Grid.Size; // in tiles
            if (state == State.Stun) { if (t <= 0) { state = State.Move; cd = 1; } }
            else if (kind == Kind.Bill) Bill(to, d, dt);
            else Wardrobe(to, d, dt);

            if (to.sqrMagnitude > 0.01f) transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(to), dt * 8);
            // amber that pulses through the wind-up and goes solid at the lock; never a red flash
            var tint = state == State.Windup ? (Locked ? Palette.Tell * 2.2f : Color.Lerp(baseColor, Palette.Tell * 1.6f, Mathf.PingPong(Time.time * 8, 1))) : baseColor;
            if (glow) glow.material.color = Color.Lerp(tint, Color.white * 2f, flash);
        }

        void Bill(Vector3 to, float d, float dt)
        {
            if (state == State.Move)
            {
                Steer(to, d, Tn.billSpeed, Tn.billOrbit, dt);
                cd -= dt;
                if (cd <= 0 && d < Tn.billOrbit + 1.2f && NightDirector.I.MayWindUp(this)) { Begin(State.Windup, Tn.billWindup * NightDirector.I.TakeWindupScale()); diveDir = to.normalized; } // dive line locks now: sidestep it
            }
            else if (state == State.Windup && !Locked && t <= LockLead) LockNow(AimPos);
            else if (state == State.Windup && t <= 0) Begin(State.Dive, Tn.billDiveTime);
            else if (state == State.Dive)
            {
                Slide(diveDir * Tn.billDiveSpeed * Grid.Size * dt);
                float dTheo = Flat(Target.position - transform.position).magnitude / Grid.Size;
                if (Guard && dTheo < 0.5f) { NightDirector.I.player.TakeBlow(this, Tn.billDamage, 0, false); if (state == State.Dive) Begin(State.Recover, Tn.billRecover); } // Theo stood in the way
                else if (d < (Guard ? 0.9f : 0.5f)) // her bed sits in a corner: reaching her is touching her tile's edge
                {
                    if (Guard) NightDirector.I.BlowLanded(Travel(Target.position), Tn.billPush, false, this); // it reached her
                    else NightDirector.I.player.TakeBlow(this, Tn.billDamage, Tn.billPush, false);
                    if (state == State.Dive) Begin(State.Recover, Tn.billRecover);
                }
                else if (t <= 0) Begin(State.Recover, Tn.billRecover);
            }
            else if (state == State.Recover && t <= 0) { state = State.Move; cd = 1.2f + NightDirector.I.Rng.Next() * 1.2f; }
        }

        void Wardrobe(Vector3 to, float d, float dt)
        {
            if (state == State.Move) { Steer(to, d, Tn.wardrobeSpeed, 0, dt); if (d < Tn.wardrobeReach && NightDirector.I.MayWindUp(this)) Begin(State.Windup, Tn.wardrobeWindup * NightDirector.I.TakeWindupScale()); }
            else if (state == State.Windup && !Locked && t <= LockLead) LockNow(AimPos);
            else if (state == State.Windup && t <= 0)
            {
                float dTheo = Flat(Target.position - transform.position).magnitude / Grid.Size;
                if (Guard)
                {
                    if (dTheo < Tn.wardrobeRadius) NightDirector.I.player.TakeBlow(this, Tn.wardrobeDamage, 0, true); // caught in the slam
                    if (state == State.Windup && d < Tn.wardrobeRadius) NightDirector.I.BlowLanded(Travel(Target.position), Tn.wardrobePush, true, this);
                }
                else if (d < Tn.wardrobeRadius) NightDirector.I.player.TakeBlow(this, Tn.wardrobeDamage, Tn.wardrobePush, true);
                if (state == State.Windup) Begin(State.Recover, Tn.wardrobeRecover);
            }
            else if (state == State.Recover && t <= 0) state = State.Move;
        }

        void Begin(State s, float time)
        {
            state = s; t = time;
            if (s == State.Windup) windupLen = time;
            if (s != State.Dive) Locked = false; // a new wind-up, a recovery or a stun clears the old lock
            if (s == State.Windup) { NightDirector.I.CueAt = transform.position; NightDirector.I.Raise(Cue.Telegraph); }
            if (!rig) return;
            if (s == State.Windup) rig.Telegraph(); // the readable wind-up pose
            else if (s == State.Dive) rig.Attack();
        }

        /// <summary>Seconds until this one could land a blow. The Tether shows the soonest.</summary>
        public float Eta(Vector3 player) => Guard ? EtaToHer() : state switch
        {
            State.Windup => t + (kind == Kind.Bill ? 0.15f : 0),
            State.Dive => 0,
            _ => 1 + Vector3.Distance(player, transform.position) / Grid.Size / 3,
        };

        /// <summary>Bodyguard rule: seconds until this one could reach her, so the ring and the Tether pick the
        /// nightmare that is really closest to getting her, not the one winding up across the house.</summary>
        float EtaToHer()
        {
            float cells = Flat(WrenPos - transform.position).magnitude / Grid.Size;
            if (kind == Kind.Wardrobe) // its slam only matters with her inside the ring
                return cells < Tn.wardrobeRadius ? (state == State.Windup ? t : 1 + cells / 3) : 3 + cells / 3;
            float reach = cells / Mathf.Max(0.1f, Tn.billDiveSpeed);
            return state switch { State.Windup => t + 0.15f + reach, State.Dive => reach, _ => 1 + cells / 3 };
        }

        public void Stun(float seconds) { state = State.Stun; t = seconds; Locked = false; if (rig) rig.Stagger(); }

        /// <summary>Takes damage; returns true if this killed it.</summary>
        public bool Damage(float amount, Vector3 from = default)
        {
            hp -= amount;
            flash = 1; flinch = 1;
            if (rig) rig.Hit();
            if (hp > 0)
            {
                if (Guard && state == State.Windup) Stun(0.5f); // bodyguard: a hit knocks it out of its wind-up
                Knock(from, kind == Kind.Wardrobe ? 0.3f : 0.9f); // the Wardrobe barely gives; the Unsent are paper
                return false;
            }
            Knock(from, kind == Kind.Wardrobe ? 0.6f : 2.2f); // a kill sends it flying
            if (rig) rig.Die();
            NightDirector.I.Nightmares.Remove(this); // can't be hit twice while it crumples
            state = State.Dead; Locked = false;
            Destroy(gameObject, 0.5f);
            return true;
        }

        /// <summary>Walks down the director's distance field through doorways; circles at `orbit` once close.</summary>
        void Steer(Vector3 to, float d, float speed, float orbit, float dt)
        {
            var dir = to.normalized;
            if (orbit > 0 && d < orbit + 0.6f)
            {
                float outward = d < orbit ? -0.7f : 0;
                dir = (Vector3.Cross(Vector3.up, dir) * orbitSide + dir * outward).normalized;
            }
            else
            {
                var flow = Guard ? NightDirector.I.FlowToWren() : NightDirector.I.Flow(); var here = Grid.ToTile(transform.position);
                int best = Dist(flow, here);
                if (best > 1)
                    foreach (var s in Tile.Dirs)
                    {
                        var n = here.Step(s); int v = Dist(flow, n);
                        if (v >= 0 && v < best) { best = v; dir = (Grid.ToWorld(n, transform.position.y) - transform.position).normalized; }
                    }
            }
            if (rig) rig.SetSpeed(speed);
            Slide(dir * speed * Grid.Size * dt);
        }

        static Vector3 Flat(Vector3 v) { v.y = 0; return v; }

        static int Dist(int[,] f, Tile t) => t.X < 0 || t.Y < 0 || t.X >= House.W || t.Y >= House.H ? -1 : f[t.X, t.Y];

        /// <summary>Moves one axis at a time so walls are slid along, not stuck on.</summary>
        void Slide(Vector3 m)
        {
            var house = NightDirector.I.House; var p = transform.position;
            if (!house.Solid(Grid.ToTile(p + new Vector3(m.x + Mathf.Sign(m.x) * 0.3f, 0, 0)))) p.x += m.x;
            if (!house.Solid(Grid.ToTile(p + new Vector3(0, 0, m.z + Mathf.Sign(m.z) * 0.3f)))) p.z += m.z;
            transform.position = p;
        }
    }
}
