// N08: the one place a night is stepped. Unity's NightRunner and the bots both drive this, so a recorded
// night replays to the same StateHash on any frame rate. Pure: whole ticks in, events and a replay out.
using System;

namespace Sleepwalker.Rules
{
    public sealed class NightRunner
    {
        public readonly NightSim Sim;
        public readonly Replay Replay;

        /// <summary>Rules ticks of hitstop still to run. Combat reads it to freeze blows; the night clock never stops for it.</summary>
        public int HitstopLeft { get; private set; }

        public NightRunner(NightSim sim, Replay replay)
        {
            Sim = sim; Replay = replay;
            Replay.RulesVersion = sim.RulesVersion;
        }

        /// <summary>Builds a night of a loaded home from its nights.json entry (1-based night).</summary>
        public static NightRunner ForHome(HomeData home, int night, int runSeed, Prep prep = null)
        {
            var spec = home.Nights[Math.Min(night, home.Nights.Length) - 1];
            var script = new NightScript
            {
                Hours = spec.Hours, HourTicks = spec.HourTicks, Drift = spec.Drifts,
                DriftPeriodTicks = spec.Drifts ? spec.DriftPeriodTicks : 1, Guard = spec.TeachGuard,
            };
            var sim = new NightSim(home.Map, new DreamZone[0], script, prep ?? home.FixedPrep, "wren", runSeed, night);
            sim.Dreamer = new DreamerSim(home.Map.Beds["wren"] + new Cell(-1, 0)); // Theo starts at her bedside
            sim.Enemies = new EnemyBrains { PursuerCap = spec.Pursuers, RestTicks = spec.RestTicks, DiveGapTicks = spec.DiveGapTicks, Night = night };
            sim.Director = new Home1Director(spec, home.BossAt, home.BossDoorPush);
            return new NightRunner(sim, new Replay { RunSeed = runSeed, Night = night, HomeId = home.Id, Bed = "wren" });
        }

        public void Hitstop(int ticks) { if (ticks > HitstopLeft) HitstopLeft = ticks; }

        /// <summary>Steps `ticks` rules ticks, asking for one input frame per tick and handing every event on.</summary>
        public void Pump(int ticks, Func<InputFrame> sample, Action<SimEvent> onEvent)
        {
            for (int i = 0; i < ticks && Sim.Outcome == Outcome.None; i++)
            {
                var input = sample();
                Replay.Inputs.Add(input.Pack());
                Sim.Step(input);
                if (HitstopLeft > 0) HitstopLeft--;
                if (onEvent != null) foreach (var e in Sim.Events) onEvent(e);
            }
            if (Sim.Outcome != Outcome.None) Replay.FinalHash = Sim.StateHash();
        }

        /// <summary>Re-runs a recorded night from its inputs alone; the hash must match the original.</summary>
        public static uint Rerun(NightSim fresh, Replay replay)
        {
            foreach (var v in replay.Inputs) fresh.Step(InputFrame.Unpack(v));
            return fresh.StateHash();
        }
    }
}
