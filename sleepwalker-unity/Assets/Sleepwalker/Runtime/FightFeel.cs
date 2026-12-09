// The feel numbers for Theo's body and his hockey stick (pack ch02 §3-§4, §8; Docs/FEEL_AUDIT.md), and the small pure
// helpers that use them, kept apart from the MonoBehaviours so tests can check them. Drawing and feel only.
using UnityEngine;

namespace Sleepwalker
{
    public static class FightFeel
    {
        // ch02 §17: MOVE_SPEED 4.0 m/s, SPRINT_SPEED 6.0 m/s, ACCEL_TIME 0.08 s, decel 0.06 s
        public const float WalkMps = 4.0f, SprintMps = 6.0f, AccelTime = 0.08f, DecelTime = 0.06f;
        // the hockey stick (ch02 §4): reach 2.3 m, arc 100°, light cooldown 0.38 s; swing assist 15°
        public const float StickReachM = 2.3f, StickArc = 100f, StickCooldown = 0.38f, SwingMagnet = 15f;
        // the swing's arc: a short draw-back, the strike (hits are checked once, as it starts), then recovery
        public const float SwingWindup = 0.07f, SwingActive = 0.07f;
        // hitstop in ticks of 1/60 s (ch02: light 3, heavy 8, parry 5, kill 4). Being hit by a light blow no longer
        // freezes anything (FEEL_AUDIT #2); a heavy one gets a short 4.
        public const int HitstopYourHit = 3, HitstopKill = 4, HitstopParry = 5, HitstopHeavyTaken = 4, HitstopLightTaken = 0;

        public static float Seconds(int ticks) => ticks / 60f;

        /// <summary>Velocity toward the wished one: full speed in AccelTime, a stop in DecelTime.</summary>
        public static Vector3 Accelerate(Vector3 vel, Vector3 target, float topSpeed, float dt)
        {
            bool speeding = target.sqrMagnitude >= vel.sqrMagnitude - 1e-4f;
            float rate = topSpeed / (speeding ? AccelTime : DecelTime);
            return Vector3.MoveTowards(vel, target, rate * dt);
        }

        public enum SwingPart { Idle, Windup, Strike, Recover }

        /// <summary>Where a swing is, `t` seconds after the click.</summary>
        public static SwingPart Part(float t) =>
            t < 0 || t >= StickCooldown ? SwingPart.Idle :
            t < SwingWindup ? SwingPart.Windup :
            t < SwingWindup + SwingActive ? SwingPart.Strike : SwingPart.Recover;

        /// <summary>The stick's pose for the arc: -1 drawn back to the right, +1 swept through to the left, 0 at rest.</summary>
        public static float Sweep(float t)
        {
            switch (Part(t))
            {
                case SwingPart.Windup: return -Ease(t / SwingWindup);
                case SwingPart.Strike: return Mathf.Lerp(-1, 1, Ease((t - SwingWindup) / SwingActive));
                case SwingPart.Recover: return 1 - Ease((t - SwingWindup - SwingActive) / (StickCooldown - SwingWindup - SwingActive));
                default: return 0;
            }
        }

        static float Ease(float x) { x = Mathf.Clamp01(x); return x * x * (3 - 2 * x); }

        /// <summary>The swing finds an enemy within the arc plus the assist; the best is the nearest by angle.</summary>
        public static bool InArc(Vector3 forward, Vector3 toEnemy, float reach)
        {
            toEnemy.y = 0; forward.y = 0;
            return toEnemy.magnitude < reach && Vector3.Angle(forward, toEnemy) < StickArc / 2 + SwingMagnet;
        }
    }
}
