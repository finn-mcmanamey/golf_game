// Seeded players for HouseSim (pack P006): they set up the day and press buttons each tick, so thousands of
// nights can be played in seconds to check balance. Each bot has its own random stream, so it never disturbs the
// night's own numbers.
using System.Collections.Generic;

namespace Sleepwalker.Bots
{
    public interface IBot
    {
        string Name { get; }
        /// <summary>The day before: rugs, locks. Called once per night before the sim is made.</summary>
        void PrepareDay(Prep prep, int night);
        InputFrame Think(HouseSim sim);
    }

    /// <summary>Does nothing all night. The sleepwalk and the blows should beat it almost every time.</summary>
    public sealed class IdleBot : IBot
    {
        public string Name => "idle";
        public void PrepareDay(Prep prep, int night) { }
        public InputFrame Think(HouseSim sim) => InputFrame.None;
    }

    /// <summary>Parries a share of blows (its skill), spends lucidity when the body nears danger, and, if asked,
    /// does a sensible day: a rug on the first sleepwalk step and the loft-to-lounge door locked (as the greybox).</summary>
    public sealed class FighterBot : IBot
    {
        readonly int skillPercent; readonly bool prep; readonly Rng rng;
        readonly Dictionary<int, bool> willParry = new();
        public string Name { get; }

        public FighterBot(int skillPercent, bool prep, int seed)
        {
            this.skillPercent = skillPercent; this.prep = prep;
            rng = new Rng(unchecked(seed * 31 + 0x5eed));
            Name = $"fighter{skillPercent}{(prep ? "+prep" : "")}";
        }

        public void PrepareDay(Prep p, int night)
        {
            willParry.Clear();
            if (!prep) return;
            var first = new House(p, House.LoftBed).DriftStep();
            if (first is Tile step) p.Rugs.Add(House.LoftBed.Step(step));
            p.Locked.Add(House.Doors[1]);
        }

        public InputFrame Think(HouseSim sim)
        {
            bool block = false;
            foreach (var b in sim.Blows)
            {
                if (b.WarnTick > sim.Tick) continue; // can't react to what isn't glowing yet
                if (!willParry.TryGetValue(b.Tick, out var ok)) willParry[b.Tick] = ok = rng.Range(100) < skillPercent;
                if (ok && b.Tick - sim.Tick <= 6) block = true; // press block 0.1 s before impact
            }
            // turn the fight: of the three ways the next blow could still go, take the one landing furthest from danger
            int turn = 0;
            var next = sim.Incoming();
            if (next is Blow nb && !nb.Locked)
            {
                int best = int.MinValue;
                foreach (var t in new[] { 0, -1, 1 })
                {
                    int score = Safety(sim.House, nb.Turned(t));
                    if (score > best) { best = score; turn = t; }
                }
            }
            bool steer = false;
            if (sim.Lucidity >= HouseSim.LucidityCost)
            {
                var near = sim.House.NearestHazard();
                var incoming = sim.Incoming();
                steer = near is { steps: <= 2 } ||
                        incoming is Blow bl && sim.House.Preview(bl.Dir, bl.Steps, bl.Fallback).hazard != Hazard.None;
            }
            return InputFrame.Of(block, steer, turn);
        }

        /// <summary>How safe a blow would leave the body: a hazard is the worst, a rug catch is good, and otherwise
        /// the further the landing is from the nearest hazard the better.</summary>
        static int Safety(House h, Blow b)
        {
            var p = h.Preview(b.Dir, b.Steps, b.Fallback);
            if (p.hazard != Hazard.None) return -1000;
            if (p.caught) return 100;
            var after = new House(h.Prep, p.landing).NearestHazard();
            return after is { } n ? n.steps * 10 : 90;
        }
    }
}
