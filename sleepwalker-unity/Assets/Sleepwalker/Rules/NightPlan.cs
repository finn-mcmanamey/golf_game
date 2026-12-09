// When nightmares arrive. The first night teaches: one Mite, then pairs, then trios, and only then the Lodger.
// Night 2 uses the full greybox schedule, and each night after it is harder. Pure C# so tests can check the ramp.
using System.Collections.Generic;

namespace Sleepwalker
{
    public enum Foe { Mite, Lodger }

    public readonly struct Wave
    {
        public readonly float T;
        public readonly Foe Foe;
        public readonly int Count;
        public Wave(float t, Foe foe, int count) { T = t; Foe = foe; Count = count; }
        public override string ToString() => $"{T}s {Count}x {Foe}";
    }

    public static class NightPlan
    {
        /// <summary>The waves for a night, sorted by time. Night 1 is the gentle teaching night.</summary>
        public static List<Wave> For(int night, float nightLength)
        {
            var waves = new List<Wave>();
            if (night <= 1)
            {
                waves.Add(new Wave(3, Foe.Mite, 1));   // one, alone: learn to swing and sidestep
                waves.Add(new Wave(13, Foe.Mite, 1));
                waves.Add(new Wave(22, Foe.Mite, 2));  // a pair: learn that blows come from two sides
                waves.Add(new Wave(33, Foe.Mite, 2));
                waves.Add(new Wave(44, Foe.Lodger, 1)); // the Lodger: learn to parry a heavy blow
                waves.Add(new Wave(52, Foe.Mite, 3));
                waves.Add(new Wave(63, Foe.Mite, 3));
            }
            else
            {
                // night 2 is the old full schedule; every night after it comes faster, in bigger packs, with more Lodgers
                int extra = night - 2;
                float gap = System.Math.Max(9f, 14f - extra * 1.5f);
                int pack = System.Math.Min(5, 3 + extra / 2);
                for (float t = 5; t < nightLength - 5; t += gap) waves.Add(new Wave(t, Foe.Mite, pack));
                waves.Add(new Wave(10, Foe.Lodger, 1));
                waves.Add(new Wave(45, Foe.Lodger, 1));
                if (extra >= 1) waves.Add(new Wave(28, Foe.Lodger, 1));
                if (extra >= 3) waves.Add(new Wave(60, Foe.Lodger, 1));
            }
            waves.RemoveAll(w => w.T >= nightLength);
            waves.Sort((a, b) => a.T.CompareTo(b.T));
            return waves;
        }
    }
}
