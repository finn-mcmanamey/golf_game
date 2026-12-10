// You, Theo, inside the dream: first-person move, look, dash, swing, block/parry and lucidity.
// Every blow that lands on you is passed to the NightDirector, which shoves the Sleeper.
// Feel (FEEL_AUDIT.md): your body runs on real time, so slow-mo and hitstop never make your own legs heavy; walking
// has a short ramp up and down; the hockey stick swing draws back, strikes and recovers; the camera kicks, never jitters.
using UnityEngine;
using UnityEngine.InputSystem;

namespace Sleepwalker
{
    [RequireComponent(typeof(CharacterController))]
    public class DreamPlayer : MonoBehaviour
    {
        public Transform view;          // the camera
        public Transform hand;          // where the Tether starts
        public CharacterRig arms;       // optional first-person arms model
        public float lookSpeed = 0.12f;

        public float Hp { get; private set; }
        public float Lucidity { get; private set; }
        public bool Peeking { get; private set; }
        public bool Dashing => dashT > 0;
        public bool Blocking => blocking;
        /// <summary>Seconds since the last swing began (large when idle). The stick's view reads it.</summary>
        public float SwingAge { get; private set; } = 99;
        /// <summary>Planar speed in m/s, for the stick's walking sway.</summary>
        public float Speed => vel.magnitude;

        CharacterController body;
        Vector3 dashDir, vel;
        float pitch, dashT, dashCd, iframes, blockAt = -9;
        float kickPitch, kickYaw, kickPitchV, kickYawV; // a damped spring: the camera punches, then settles
        bool blocking, swingResolved = true;
        Tune Tn => NightDirector.I.tune;
        static NightDirector D => NightDirector.I;
        [HideInInspector] public bool debugPeek, debugBlock; // let DevShot photograph the peek view and a block
        /// <summary>DevShot: swing as if clicked, to photograph the stick mid-arc.</summary>
        public void DebugSwing() => StartSwing();

        /// <summary>Try again from the hour (pack T09) puts lucidity back as it was when the clock struck.</summary>
        public void RestoreLucidity(float value) => Lucidity = value;
        /// <summary>Dash i-frames: a dive passes straight through you (ch02: i-frames never intercept).</summary>
        public bool Dodging => iframes > 0;
        /// <summary>Tests only: lets the next blow land at once.</summary>
        public void DebugClearIframes() => iframes = 0;
        /// <summary>Lucidity from the bodyguard rule: a body-block (`LUC_INTERCEPT`) or the house swallowing one (`LUC_HAZARD_KILL`).</summary>
        public void GainGuardLucidity(float amount) => GainLucidity(amount);

        /// <summary>Lucidity tops out at one guide's worth; filling it is worth telling the player.</summary>
        void GainLucidity(float amount)
        {
            bool wasFull = Lucidity >= Tn.lucidityCost;
            Lucidity = Mathf.Min(Tn.lucidityCap, Lucidity + amount);
            if (!wasFull && Lucidity >= Tn.lucidityCost) D.Raise(Cue.LucidityFull);
        }

        void Start()
        {
            body = GetComponent<CharacterController>();
            Hp = Tn.maxHp;
        }

        /// <summary>A camera punch in degrees (pitch up is negative), scaled by the shake setting.</summary>
        public void Kick(float pitchDeg, float yawDeg)
        {
            kickPitchV += pitchDeg * 40 * Settings.Shake;
            kickYawV += yawDeg * 40 * Settings.Shake;
        }

        void Update()
        {
            if (Time.timeScale == 0) return;
            // real time while the night plays: a rule card or a hitstop slows the dream, never your own body
            float dt = D.Phase == Phase.Night ? Mathf.Min(Time.unscaledDeltaTime, 0.05f) : Time.deltaTime;
            dashCd -= dt; iframes -= dt; SwingAge += dt;

            Look(Controls.LookDelta(), dt);
            bool wasPeeking = Peeking;
            Peeking = Controls.Held(Act.Peek) || debugPeek;
            if (Peeking && !wasPeeking) D.Raise(Cue.Peek);

            var m = Controls.Move; // keys or the left stick (an analogue stick walks slower when pushed gently)
            var wish = transform.right * m.x + transform.forward * m.y;
            wish = Vector3.ClampMagnitude(wish, 1);

            if (Controls.Pressed(Act.Dash) && dashCd <= 0 && Time.frameCount != D.BeganOnFrame) // the Space that began the night isn't a dash
            {
                dashT = Tn.dashTime; dashCd = Tn.dashCooldown; iframes = Tn.dashIframes;
                dashDir = wish.sqrMagnitude > 0 ? wish : transform.forward;
                D.Raise(Cue.Dash);
            }
            if (Controls.Pressed(Act.Block)) blockAt = Time.time;
            blocking = (Controls.Held(Act.Block) || debugBlock) && dashT <= 0;

            float top = Tn.moveSpeed * Grid.Size * (blocking ? 0.5f : Controls.Held(Act.Sprint) ? Tn.sprintMult : 1f);
            if (dashT > 0) vel = dashDir * Tn.dashSpeed * Grid.Size;
            else vel = FightFeel.Accelerate(vel, wish * top, Tn.moveSpeed * Grid.Size * Tn.sprintMult, dt);
            dashT -= dt;
            body.Move((vel + Vector3.down * 9f) * dt);
            if (dt > 0 && dashT <= 0) { var bv = body.velocity * (Time.deltaTime / dt); bv.y = 0; if (bv.sqrMagnitude < vel.sqrMagnitude) vel = bv; } // a wall stops you, not just your feet
            if (arms) arms.SetSpeed(vel.magnitude / Grid.Size);

            if (Controls.Pressed(Act.Swing) && SwingAge >= Tn.swingCooldown && !blocking && Time.frameCount != D.BeganOnFrame) StartSwing(); // nor is the click that began it a swing
            if (!swingResolved && SwingAge >= FightFeel.SwingWindup) { swingResolved = true; Strike(); }

            if (Controls.Pressed(Act.Lucid) && Lucidity >= Tn.lucidityCost && D.House.GuideHome(House.LoftBed))
            {
                Lucidity -= Tn.lucidityCost;
                D.Raise(Cue.Guide);
            }
        }

        /// <summary>Points the body and the camera. Used to frame shots and cutaways.</summary>
        public void Face(float yaw, float pitchDegrees)
        {
            transform.rotation = Quaternion.Euler(0, yaw, 0);
            pitch = pitchDegrees;
        }

        void Look(Vector2 delta, float dt)
        {
            float speed = lookSpeed * (Controls.UsingGamepad ? Settings.PadSensitivity : Settings.Sensitivity); // ch12 §5.8: mouse and pad set apart
            transform.Rotate(0, delta.x * speed, 0);
            pitch = Mathf.Clamp(pitch - delta.y * speed * (Settings.InvertY ? -1 : 1), -85, 85);
            // the kick: a stiff spring that snaps out and settles in about a tenth of a second
            kickPitchV += (-kickPitch * 900 - kickPitchV * 40) * dt; kickPitch += kickPitchV * dt;
            kickYawV += (-kickYaw * 900 - kickYawV * 40) * dt; kickYaw += kickYawV * dt;
            view.localRotation = Quaternion.Euler(pitch + kickPitch, kickYaw, 0); // camera only, never your aim
        }

        void StartSwing()
        {
            SwingAge = 0; swingResolved = false;
            if (arms) arms.Attack();
            D.Raise(Cue.Swing); // the whoosh starts with the draw-back
        }

        /// <summary>The stick sweeps through: every enemy in the arc (plus the 15° assist) takes a hit and is knocked back.</summary>
        void Strike()
        {
            var nightmares = D.Nightmares;
            bool landed = false, killed = false;
            for (int i = nightmares.Count - 1; i >= 0; i--)
            {
                var n = nightmares[i];
                if (!n) continue;
                var to = n.transform.position - transform.position; to.y = 0;
                float reach = (Tn.swingRange + (n.kind == Nightmare.Kind.Wardrobe ? 0.35f : 0)) * Grid.Size;
                if (!FightFeel.InArc(transform.forward, to, reach)) continue;
                landed = true;
                D.CueAt = n.transform.position;
                bool dead = n.Damage(1, to.normalized);
                D.Raise(Cue.Strike);
                if (dead)
                {
                    killed = true;
                    GainLucidity(Tn.lucidityPerKill);
                    D.CountKill();
                    D.Raise(Cue.Kill);
                }
            }
            Kick(landed ? 1.2f : 0.4f, landed ? -2.2f : -0.8f); // the swing goes right to left: the view follows a touch
            if (landed) D.Freeze(FightFeel.Seconds(killed ? FightFeel.HitstopKill : FightFeel.HitstopYourHit));
        }

        /// <summary>Resolves a blow. A block pressed within the parry window cancels it and stuns the attacker.</summary>
        public void TakeBlow(Nightmare from, float damage, int push, bool heavy)
        {
            if (iframes > 0) return;
            var fromDir = from.transform.position - transform.position; fromDir.y = 0;
            float side = Vector3.Dot(transform.right, fromDir.normalized);
            if (blocking && Time.time - blockAt <= Tn.parryWindow)
            {
                GainLucidity(Tn.lucidityPerParry);
                from.Stun(from.kind == Nightmare.Kind.Bill ? 0.6f : 1f);
                from.Knock(fromDir.normalized, 0.6f); // reels back the way it came
                D.CountParry();
                D.CueAt = from.transform.position;
                D.Raise(Cue.Parry);
                Kick(-1.5f, side * 1.5f);
                D.Freeze(FightFeel.Seconds(FightFeel.HitstopParry));
                return;
            }
            Hp -= blocking ? damage / 2 : damage;
            D.CountHitOnTheo();
            if (D.Script != null) Hp = Mathf.Max(1, Hp); // teach-night guard (ch12): nerve stops at 1 on the first night
            iframes = 0.25f;
            Kick(heavy ? 4f : 2f, -side * (heavy ? 4f : 2f)); // knocked back and turned away from the blow
            if (blocking) Kick(-1f, 0); // the stick takes it: a solid jolt, smaller
            if (arms) arms.Hit();
            D.CueAt = from.transform.position;
            D.Raise(Cue.Hurt);
            if (!NightDirector.Bodyguard) // bodyguard: a hit on you hurts you, never her
            {
                var travel = from.Travel(transform.position); // the locked forecast, never recomputed at contact
                D.BlowLanded(travel, push, heavy, from);
            }
            // T15 made running out of nerve add a Stir pip. ch02 v1.4: Stir is fed only by shoves on her (hits on Theo
            // add nothing), and an empty Nerve is its own wake ("Nerve wake"), so it ends the night instead.
            if (Hp <= 0) { if (NightDirector.Bodyguard) D.Panic(); else { Hp = Tn.maxHp; D.Stir.Add(StirCause.Noise); } }
        }
    }
}
