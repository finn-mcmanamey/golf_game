// Pack N10 (part): Home 1's attacks as data in ticks (ch05 stat lines, ch11 §6.2), how a wind-up stretches
// (TELE_MULT per home, x1.3 for the first 3 sightings, never under the 0.34 s floor), and the attack tokens that
// cap how many enemies may wind up at once (ch02 §11.1). Multipliers are in thousandths: no floats in rules.
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    public enum PushClass { Strike, Sweep, Slam, Grab, Thrown, Drag, Fall }
    public enum PushAim { Away, World, Radial, Toward }

    public readonly struct AttackData
    {
        public readonly string Id; public readonly PushClass Class; public readonly int WindupTicks, Nerve, Steps; public readonly PushAim Aim; public readonly bool Heavy;
        public AttackData(string id, PushClass cls, int windup, int nerve, int steps, PushAim aim, bool heavy = false)
        { Id = id; Class = cls; WindupTicks = windup; Nerve = nerve; Steps = steps; Aim = aim; Heavy = heavy; }
    }

    public static class Attacks
    {
        public const int TelegraphFloor = 21;     // 0.34 s, rounded up: the shortest readable wind-up after every multiplier
        public const int LockBeforeImpact = 9;    // 0.15 s: the direction locks here (ch05)
        public const int FirstSeenMult = 1300, FirstSeenCount = 3;

        /// <summary>Home 1, The Unsent (ch05): the Unsent's dive, a Crossing-Out's stroke, the Wardrobe's slam and door shove.</summary>
        public static readonly IReadOnlyList<AttackData> Home1 = new[]
        {
            new AttackData("unsent.dive", PushClass.Strike, 27, 5, 1, PushAim.Away),
            new AttackData("crossing.stroke", PushClass.Sweep, 36, 8, 1, PushAim.World),
            new AttackData("wardrobe.slam", PushClass.Slam, 54, 16, 3, PushAim.Radial, heavy: true),
            new AttackData("wardrobe.shove", PushClass.Strike, 30, 5, 1, PushAim.Away),
        };

        /// <summary>The wind-up actually played: base × TELE_MULT (× 1.3 while still new), rounded up, never under the floor.</summary>
        public static int Windup(AttackData a, int teleMult, int timesSeen)
        {
            long t = (long)a.WindupTicks * teleMult;
            if (timesSeen < FirstSeenCount) t = t * FirstSeenMult / 1000 + (t * FirstSeenMult % 1000 == 0 ? 0 : 1);
            int ticks = (int)((t + 999) / 1000);
            return ticks < TelegraphFloor ? TelegraphFloor : ticks;
        }

        /// <summary>The tick the push direction locks, counted from the wind-up's start.</summary>
        public static int LockTick(int windup) => windup - LockBeforeImpact;
    }

    /// <summary>Attack tokens (ch02 §11.1): an enemy must hold one to wind up; one heavy at a time; 0.4 s before a token is reused.</summary>
    public sealed class TokenPool
    {
        public const int Cooldown = 24, HeavyTokens = 1;
        readonly int[] freeAt; readonly bool[] held; bool heavyOut;

        public TokenPool(int tokens) { freeAt = new int[tokens]; held = new bool[tokens]; for (int i = 0; i < tokens; i++) freeAt[i] = int.MinValue / 2; }

        public int Held { get { int n = 0; foreach (var h in held) if (h) n++; return n; } }

        /// <summary>Takes a token for a wind-up, or -1 if none is free (the enemy keeps stalking).</summary>
        public int Take(int tick, bool heavy)
        {
            if (heavy && heavyOut) return -1;
            for (int i = 0; i < held.Length; i++)
                if (!held[i] && tick >= freeAt[i]) { held[i] = true; if (heavy) heavyOut = true; return i; }
            return -1;
        }

        public void Give(int token, int tick, bool heavy)
        {
            if (token < 0 || !held[token]) return;
            held[token] = false; freeAt[token] = tick + Cooldown; if (heavy) heavyOut = false;
        }
    }
}
