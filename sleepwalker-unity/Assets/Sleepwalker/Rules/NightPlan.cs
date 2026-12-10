// When nightmares arrive. The first night teaches: one Mite, then pairs, then trios, and only then the Lodger.
// Night 2 uses the full greybox schedule, and each night after it is harder. Pure C# so tests can check the ramp.
// Times are whole 60 Hz ticks (pack ch09: no floats in the rules), so every machine schedules the same night.
using System.Collections.Generic;

namespace Sleepwalker
{
    public enum Foe { Mite, Lodger }

    public readonly struct Wave
    {
        public readonly int Tick;
        public readonly Foe Foe;
        public readonly int Count;
        public Wave(int tick, Foe foe, int count) { Tick = tick; Foe = foe; Count = count; }
        public override string ToString() => $"tick {Tick} {Count}x {Foe}";
    }

    public static class Clock
    {
        /// <summary>The rules tick rate (pack ch02 §12, ch09): 60 ticks a second.</summary>
        public const int TicksPerSecond = 60;
        public static int Ticks(int seconds) => seconds * TicksPerSecond;
    }

    public static class NightPlan
    {
        /// <summary>The waves for a night, sorted by tick. Night 1 is the gentle teaching night.</summary>
        public static List<Wave> For(int night, int nightSeconds)
        {
            var waves = new List<Wave>();
            int S(int seconds) => Clock.Ticks(seconds);
            if (night <= 1)
            {
                waves.Add(new Wave(S(3), Foe.Mite, 1));   // one, alone: learn to swing and sidestep
                waves.Add(new Wave(S(13), Foe.Mite, 1));
                waves.Add(new Wave(S(22), Foe.Mite, 2));  // a pair: learn that blows come from two sides
                waves.Add(new Wave(S(33), Foe.Mite, 2));
                waves.Add(new Wave(S(44), Foe.Lodger, 1)); // the Lodger: learn to parry a heavy blow
                waves.Add(new Wave(S(52), Foe.Mite, 3));
                waves.Add(new Wave(S(63), Foe.Mite, 3));
            }
            else
            {
                // night 2 is the old full schedule; every night after it comes faster, in bigger packs, with more Lodgers
                int extra = night - 2;
                int gap = System.Math.Max(S(9), S(14) - extra * 90); // 1.5 s quicker per night, never under 9 s
                int pack = System.Math.Min(5, 3 + extra / 2);
                for (int t = S(5); t < S(nightSeconds - 5); t += gap) waves.Add(new Wave(t, Foe.Mite, pack));
                waves.Add(new Wave(S(10), Foe.Lodger, 1));
                waves.Add(new Wave(S(45), Foe.Lodger, 1));
                if (extra >= 1) waves.Add(new Wave(S(28), Foe.Lodger, 1));
                if (extra >= 3) waves.Add(new Wave(S(60), Foe.Lodger, 1));
            }
            waves.RemoveAll(w => w.Tick >= S(nightSeconds));
            // stable order: by tick, then Lodgers after Mites, so equal ticks never depend on List.Sort's whims
            waves.Sort((a, b) => a.Tick != b.Tick ? a.Tick.CompareTo(b.Tick) : a.Foe.CompareTo(b.Foe));
            return waves;
        }
    }
}
