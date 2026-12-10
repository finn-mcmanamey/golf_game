// N14: the director for Home 1 (pack ch05 §6.2, ch04 §8.1, ch12 §5.12). Seeded and integer-only.
// Each dream hour runs four equal phases, BUILD, PRESSURE, PEAK and RELAX, each with a target number of Unsent
// alive (from nights.json). Pursuers: the night's cap, one fewer for 5 s after she comes a step from the red
// (hazard mercy) and one fewer while two Stir pips are set (Stir guard). Spawns are 5+ steps of path from her bed
// and 3+ cells from Theo; each hour's first spawn appears 6-12 dream metres in front of him (±60°) so he sees it come.
namespace Sleepwalker.Rules
{
    public enum HourPhase { Build, Pressure, Peak, Relax }

    public sealed class Home1Director
    {
        public const int SpawnGapTicks = 60;                                  // at most one new Unsent a second
        public const long FrontMinUm = 6_000_000, FrontMaxUm = 12_000_000;
        public const int FrontCos = 512;                                     // cos 60° ×1024

        readonly int[] population; readonly int pursuers, wardrobes, nibs, nibRest;
        readonly HazardMercy mercy = new HazardMercy();
        readonly bool boss; readonly Cell bossAt, bossPush;
        int nextSpawn, lastHour = -1;

        public Home1Director(NightSpec spec, Cell bossAt = default, Cell bossPush = default)
        {
            boss = spec.Boss; this.bossAt = bossAt; this.bossPush = bossPush;
            population = spec.Population; pursuers = spec.Pursuers; wardrobes = spec.Wardrobes; nibs = spec.Nibs; nibRest = spec.NibRestTicks;
        }

        public HourPhase Phase(NightSim sim)
        {
            int inHour = (sim.Tick - 1) % sim.Night.HourTicks;
            return (HourPhase)(inHour * 4 / sim.Night.HourTicks);
        }

        public void Step(NightSim sim)
        {
            var e = sim.Enemies; if (e == null || sim.Dreamer == null) return;
            int dist = DriftPlanner.NearestHazardDistance(sim.House, sim.Prep, sim.Sleeper.At);
            int cap = mercy.Tokens(sim.Tick, pursuers, dist);
            if (sim.Sleeper.Meter.Set >= 2 && cap > 0) cap--;                // Stir guard: she is close to waking
            e.PursuerCap = cap;
            if (sim.Tick == 1) for (int i = 0; i < wardrobes; i++) { var w = Anywhere(sim); if (w != null) e.Wardrobes.Add(new Wardrobe(w.Value)); }

            if (boss && e.Boss == null && sim.Tick == (sim.Night.Hours - 1) * sim.Night.HourTicks + 1) // the last hour: B1 fills the wall
            {
                foreach (var w in e.Wardrobes) w.Dead = true;
                e.Boss = new BottomlessWardrobe(bossAt, bossPush, sim.Tick);
            }
            if (e.Boss != null && e.Boss.Phase == BossPhase.Breath) return; // the breath: nothing new comes
            if (e.Boss != null && e.PursuerCap > BossPursuers) e.PursuerCap = BossPursuers; // the boss is the fight; the Unsent are its chorus
            if (sim.Tick % NibCheckTicks == 0 && LiveNibs(e) < nibs) { var c = Anywhere(sim); if (c != null) e.Nibs.Add(new Nib(c.Value, nibRest)); }
            int hour = (sim.Tick - 1) / sim.Night.HourTicks;
            bool firstOfHour = hour != lastHour;
            int want = population[(int)Phase(sim)]; if (e.Boss != null && want > BossPopulation) want = BossPopulation;
            if (sim.Tick < nextSpawn || Alive(e) >= want) return;
            var at = firstOfHour ? InFront(sim) ?? Anywhere(sim) : Anywhere(sim);
            if (at == null) return;
            e.Spawn(at.Value); nextSpawn = sim.Tick + SpawnGapTicks; lastHour = hour;
        }

        public const int BossPursuers = 1, BossPopulation = 2;
        public const int NibCheckTicks = 1200; // a lost nib is replaced within 20 s
        static int LiveNibs(EnemyBrains e) { int n = 0; foreach (var x in e.Nibs) if (!x.Dead) n++; return n; }

        static int Alive(EnemyBrains e) { int n = 0; foreach (var u in e.Unsent) if (u.Alive) n++; return n; }

        static Cell? Anywhere(NightSim sim) =>
            SpawnRules.Pick(sim.House, sim.Prep, sim.Sleeper.At, sim.Dreamer.HouseCell, sim.Rng);

        /// <summary>A legal spawn cell 6-12 m ahead of Theo within ±60° of his view; scanned in a seeded order.</summary>
        static Cell? InFront(NightSim sim)
        {
            var h = sim.House; var theo = sim.Dreamer;
            var fromBed = DriftPlanner.Distances(h, sim.Prep, sim.Sleeper.At);
            var (fx, fy) = DreamerSim.Rotate(0, 127, theo.Yaw);
            long fl = Fix.Isqrt(fx * fx + fy * fy);
            int n = h.W * h.H, start = sim.Rng.Range(n);
            for (int k = 0; k < n; k++)
            {
                int i = (start + k) % n; var c = new Cell(i % h.W, i / h.W);
                if (!SpawnRules.Allowed(h, sim.Prep, fromBed, sim.Sleeper.At, c, theo.HouseCell)) continue;
                long dx = (DreamerSim.Centre(c.X) - theo.X) / 1000, dy = (DreamerSim.Centre(c.Y) - theo.Y) / 1000;
                long d = Fix.Isqrt(dx * dx + dy * dy);
                if (d * 1000 < FrontMinUm || d * 1000 > FrontMaxUm) continue;
                if ((dx * fx + dy * fy) * 1024 < FrontCos * d * fl) continue;
                return c;
            }
            return null;
        }
    }
}
