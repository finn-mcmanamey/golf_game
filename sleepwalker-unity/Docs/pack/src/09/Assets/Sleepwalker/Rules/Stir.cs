// Stir, the one wake meter (pack N03; canon 4; ch02 §7.4, §12). Whole numbers on 60 Hz ticks.
// Hits that bunch up fill the current pip; at 100 a pip is set and the current pip restarts. Set pips last all
// night; the current pip empties at each chime; the third pip wakes her. Spaced hits drain away: after 3 s of
// calm the current pip loses 4 points a second. Stir punishes clusters, not long nights.
namespace Sleepwalker
{
    public enum StirCause { Push, Bump, Knock, Noise }

    public sealed class Stir
    {
        public const int Pip = 100, Pips = 3;
        public const int StepPoints = 10, HeavyPoints = 15, BumpPoints = 6, KnockPoints = 30, Surface = 80;
        public const int CalmTicks = 3 * Clock.TicksPerSecond;
        /// <summary>4 points a second at 60 Hz: one point every 15 ticks.</summary>
        public const int TicksPerDecayPoint = Clock.TicksPerSecond / 4;

        public int Current { get; private set; }
        public int Set { get; private set; }
        /// <summary>Most pips she can set before waking. Teaching nights cap it below Pips so she never wakes.</summary>
        public int Limit = Pips;
        int calm, decay;

        public bool Woke => Set >= Pips;
        /// <summary>The warning state: the dream dims as she nears waking (ch02 §7.4).</summary>
        public bool Surfacing => !Woke && (Current >= Surface || Set >= Pips - 1);
        public event System.Action PipSet;

        /// <summary>A push that moved her <paramref name="steps"/>: +10 a step, +15 more for a push of two or more.</summary>
        public void Pushed(int steps)
        {
            if (steps <= 0) return;
            Add(steps * StepPoints + (steps >= 2 ? HeavyPoints : 0));
        }

        public void Add(StirCause cause)
        {
            switch (cause)
            {
                case StirCause.Bump: Add(BumpPoints); break;
                case StirCause.Knock: Add(KnockPoints); break;
                case StirCause.Noise: SetPip(); break; // the house adds whole pips
                case StirCause.Push: Add(StepPoints); break;
            }
        }

        void Add(int points)
        {
            if (Woke) return;
            calm = 0; decay = 0;
            Current += points;
            if (Current >= Pip) { Current = 0; SetPip(); } // she turns over; the next pip starts empty
        }

        void SetPip()
        {
            if (Woke || Set >= Limit) return;
            Set++;
            PipSet?.Invoke();
        }

        /// <summary>One 60 Hz tick: after 3 s of calm the current pip drains 4 points a second.</summary>
        public void Tick()
        {
            if (Current <= 0) return;
            if (calm < CalmTicks) { calm++; return; }
            if (++decay >= TicksPerDecayPoint) { decay = 0; Current--; }
        }

        /// <summary>The clock struck: the current pip empties, set pips stay.</summary>
        public void Chime() { Current = 0; calm = 0; decay = 0; }

        /// <summary>Try again restores the meter to how it stood at the hour's chime.</summary>
        public void Restore(int set) { Set = set; Current = 0; calm = 0; decay = 0; }
    }
}
