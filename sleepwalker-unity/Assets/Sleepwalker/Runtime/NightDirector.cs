// Runs one night: the intro, the clock to dawn, the spawn plan, the sleepwalk drift, pause, and how it ends.
// It owns the House rules object and the run state; the HUD, camera, effects and sound listen to its cues.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

namespace Sleepwalker
{
    public enum Phase { Intro, Night, Paused, Over }

    /// <summary>Moments other systems react to (prompts, shake, particles, sound). Raised by gameplay, never read back.</summary>
    public enum Cue { Begin, Swing, Kill, Parry, Hurt, Push, Bump, Rug, Drift, Guide, LucidityFull, Peek, Dash, MiteArrives, LodgerArrives, Spawned, Caught, NearHazard, Dawn, Lost, Chime, Telegraph, StirPip, DriftWarn, Strike }

    public class NightDirector : MonoBehaviour
    {
        public static NightDirector I { get; private set; }

        /// <summary>Which night this is. Survives the scene reload on restart, so the gentle first night is only played once.</summary>
        public static int NightNumber = 1;
        static bool progressLoaded;
        static bool resumeWhileFrozen; // the Continue PlayMode test sets this: other tests never resume a real save
        /// <summary>True when this dawn beat the player's best night.</summary>
        public bool NewBest { get; private set; }
        static bool introSeen;

        public Tune tune = new();
        public int seed = 1;
        public DreamPlayer player;
        public SleeperView sleeper;
        public Nightmare billPrefab, wardrobePrefab;
        public Material rugMaterial, lockedDoorMaterial;

        [Header("Day prep (greybox: set here until the day layer exists)")]
        public bool lockKitchenDoor, lockLoungeDoor;
        public Vector2Int[] rugs = { new(3, 4) };
        public bool pillowsAtStairs;

        public House House { get; private set; }
        public Phase Phase { get; private set; }
        /// <summary>Seconds into the night, for the HUD and effects. The rules count whole ticks (<see cref="Tick"/>).</summary>
        public float T => Tick / (float)Clock.TicksPerSecond;
        /// <summary>Rules ticks since the night began: a fixed 60 Hz clock of our own (pack P004), so waves, drift and
        /// dawn land on the same tick at 30, 60 or 144 fps.</summary>
        public int Tick { get; private set; }
        public readonly List<Nightmare> Nightmares = new();
        public Rng Rng { get; private set; }

        /// <summary>Raised for every gameplay moment worth reacting to.</summary>
        public event Action<Cue> Cued;
        /// <summary>Where the latest cue happened (a kill, a parry, a spawn), for effects that need a place.</summary>
        public Vector3 CueAt { get; set; }

        // run stats, for the end screen
        public int Kills { get; private set; }
        public int Parries { get; private set; }
        public int BlowsTaken { get; private set; }
        /// <summary>Blows that landed on Theo (not parried): the Nerve wake's end card counts these, not the shoves on her.</summary>
        public int HitsOnTheo { get; private set; }
        public void CountHitOnTheo() => HitsOnTheo++;
        /// <summary>The direction and size of the last shove, for prompts and effects.</summary>
        public (Tile dir, int steps) LastPush { get; private set; }
        /// <summary>The closest hazard the Sleeper could reach, and how many steps away.</summary>
        public (Hazard hazard, int steps)? Nearest { get; private set; }

        /// <summary>Stir, the one wake meter (pack N03): clustered shoves set pips; the third wakes her.</summary>
        public readonly Stir Stir = new();
        int hourStartPips; static int? retryPips;

        /// <summary>Losses of the same hour in a row: after the second, the end card mentions the assists.</summary>
        public static int HourLosses;
        static int lastLossKey = -1;

        /// <summary>Every shove this night, for the end card.</summary>
        public readonly List<PushRecord> History = new();
        /// <summary>Where things stood when the clock last struck: Try again starts the hour from here.</summary>
        public (int tick, Tile body, float lucidity) HourStart { get; private set; } = (0, House.LoftBed, 0);
        static (int tick, Tile body, float lucidity)? retry;

        /// <summary>The teaching script on night 1 (pack T04); null on later nights, which use the wave plan.</summary>
        public NightScript Script { get; private set; }
        /// <summary>Night 1 puts a rug on the one step between the loft bed and the stairs (8-way), so the first fall is caught.</summary>
        public static readonly Tile TeachingRug = new(2, 2);
        int nextSpawnTick, windups;

        readonly Queue<Wave> plan = new();
        int driftTicks;
        /// <summary>The way she is about to sleepwalk, for the 3 s between the murmur and the step (N25).</summary>
        public Tile? DriftNext { get; private set; }
        float tickClock; // real time not yet turned into ticks
        int[,] flow; Tile flowFrom = new(-1, -1);

        void Awake()
        {
            I = this;
            if (!progressLoaded) // carry on where they left off: the night, and the hour if a chime was saved
            {
                NightNumber = Progress.CurrentNight; progressLoaded = true;
                if (!DevShot.Active && (!Progress.Frozen || resumeWhileFrozen) && Progress.Hour is { } h) { retry = (h.Tick, h.Body, h.Lucidity100 / 100f); retryPips = h.Pips; }
            }
            var args = Environment.GetCommandLineArgs(); int ni = Array.IndexOf(args, "-shotNight"); // screenshots of a chosen night
            if (ni >= 0 && ni + 1 < args.Length && int.TryParse(args[ni + 1], out var forced)) NightNumber = forced;
            // decision F: Try again plays the same house with a new seed, so a retry isn't the same loss replayed
            Rng = new Rng(SeedFor(seed, NightNumber, Attempt));
            var prep = new Prep { Pillows = pillowsAtStairs };
            if (lockKitchenDoor) prep.Locked.Add(House.Doors[0]);
            if (lockLoungeDoor) prep.Locked.Add(House.Doors[1]);
            foreach (var r in rugs) prep.Rugs.Add(new Tile(r.x, r.y));
            Script = NightScript.For(NightNumber);
            if (Script != null) prep.Rugs.Add(TeachingRug);
            House = new House(prep, House.LoftBed);
            // decision A: from night 2 a rug lies on the first step of her path to the red, and holds her through a
            // shove or two (Bodyguard.RugHolds), so the first burst can't carry her straight down the stairs
            House.RugHolds = Sleepwalker.Bodyguard.RugHolds(NightNumber);
            if (Script == null && House.DriftStep() is { } first) prep.Rugs.Add(House.LoftBed.Step(first));
            // ch12 teach-night guard, cut down (decision B, 10 Dec): the first push into the red on night 1 stops one step
            // short; the next one is a real fall, which Try again replays from the hour.
            House.Graces = Script != null ? 1 : 0; // decision B: the dream catches her once, and only once; then she can fall
            Stir.Limit = Script != null ? Stir.Pips - 1 : Stir.Pips; // the teaching night can warn but never wake her
            Stir.PipSet += () => { CueAt = sleeper ? sleeper.transform.position : Vector3.zero; Raise(Cue.StirPip); };
            House.BodyMoved += OnBodyMoved;
            Nearest = House.NearestHazard();
            DressPrep(prep);
            AssetKeeper.KeepSceneAssets(); // later nights reuse this night's loaded assets: no freeze at the start of each night
            if (Script == null) foreach (var w in NightPlan.For(NightNumber, NightSeconds)) plan.Enqueue(w);

            Phase = Phase.Intro;
            Time.timeScale = 0;
            Cursor.lockState = CursorLockMode.None; Cursor.visible = true;
        }

        void Start()
        {
            // the night opens looking at Wren (ch12 §4.2: she is in view from the first second), framed a little right
            // of centre so the title menu's column on the left doesn't cover her
            var toWren = Grid.ToWorld(House.Body, 0) - player.transform.position; toWren.y = 0;
            if (toWren.sqrMagnitude > 0.01f) player.Face(Mathf.Atan2(toWren.x, toWren.z) * Mathf.Rad2Deg - 18f, 14f);
            if (introSeen) Begin(); // a restart skips the intro card
            if (retry is { } r) // Try again: the same night and seed, from the start of the hour
            {
                retry = null;
                Tick = r.tick; HourStart = r; House.Body = r.body; player.RestoreLucidity(r.lucidity);
                if (retryPips is { } pips) { Stir.Restore(pips); hourStartPips = pips; retryPips = null; }
                Nearest = House.NearestHazard();
                nextSpawnTick = Tick;
            }
        }

        /// <summary>Plays the hour again from where it began (pack T09: "Try again from 3:00").</summary>
        public void TryAgain()
        {
            if (!Leave()) return;
            Attempt++;
            PlaytestLog.Note("retry", "", Hour + 1);
            retry = Script != null ? HourStart : (0, House.LoftBed, 0f);
            retryPips = Script != null ? hourStartPips : 0;
            Time.timeScale = 1;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        /// <summary>Accepts the night as it went and moves the story on (ch04 "Let morning come"). No dawn is recorded.</summary>
        public void LetMorningCome()
        {
            if (!Leave()) return;
            Attempt = 0;
            Progress.ClearHour();
            Progress.CurrentNight = ++NightNumber;
            Time.timeScale = 1;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        void OnDestroy() { if (I == this) I = null; }

        /// <summary>The frame the night began: Space both begins and dashes, and the press that begins must not dash too.</summary>
        public int BeganOnFrame { get; private set; } = -1;

        /// <summary>Leaves the intro card and starts the clock.</summary>
        public void Begin()
        {
            if (Phase != Phase.Intro) return;
            introSeen = true;
            BeganOnFrame = Time.frameCount;
            Phase = Phase.Night;
            Time.timeScale = DreamSpeed;
            Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false;
            Raise(Cue.Begin);
        }

        public void Raise(Cue c) => Cued?.Invoke(c);

        /// <summary>How fast the dream runs while playing: 1 normally, slower under a rule card, 0 under a chime card
        /// (pack T07; the greybox uses Time.timeScale until the rules runner of N08).</summary>
        public float DreamSpeed { get; private set; } = 1;
        public void SetDreamSpeed(float speed)
        {
            DreamSpeed = speed;
            if (Phase == Phase.Night) Time.timeScale = speed;
        }

        /// <summary>Shows the day's prep in the dream: locked doors become walls, rugs lie on the floor.</summary>
        void DressPrep(Prep prep)
        {
            foreach (var d in prep.Locked) Block(d, new Vector3(Grid.Size, 3f, Grid.Size), 1.5f, lockedDoorMaterial, keepCollider: true);
            foreach (var r in prep.Rugs)
            {
                // a gold rim under the rug, in the map's "catches" colour, so a rug reads as "she's safe here" (playtest)
                var rim = Block(r, new Vector3(Grid.Size * 0.96f, 0.015f, Grid.Size * 0.96f), 0.006f, null, keepCollider: false);
                var m = rim.GetComponent<Renderer>().material; m.SetColor("_BaseColor", Palette.Catch); m.SetColor("_EmissionColor", Palette.Catch * 0.8f); m.EnableKeyword("_EMISSION");
                rugRims[r] = m;
                Block(r, new Vector3(Grid.Size * 0.84f, 0.02f, Grid.Size * 0.84f), 0.012f, rugMaterial, keepCollider: false);
            }
        }

        /// <summary>Each rug's rim glows while it still has a catch left and goes dark once it is worn flat. Drawing only.</summary>
        void GlowRugs()
        {
            foreach (var kv in rugRims)
            {
                bool holds = House.RugHolds == 0 || House.RugHoldsLeft(kv.Key) > 0;
                float pulse = holds ? 0.8f + 0.3f * Mathf.Sin(Time.time * 2f) : 0.05f;
                kv.Value.SetColor("_EmissionColor", Palette.Catch * pulse);
                if (!holds) kv.Value.SetColor("_BaseColor", Palette.Catch * 0.25f);
            }
        }
        readonly Dictionary<Tile, Material> rugRims = new();

        static GameObject Block(Tile at, Vector3 size, float y, Material material, bool keepCollider)
        {
            var g = GameObject.CreatePrimitive(PrimitiveType.Cube);
            g.name = keepCollider ? "LockedDoor" : "Rug";
            g.transform.SetPositionAndRotation(Grid.ToWorld(at, y), Quaternion.identity);
            g.transform.localScale = size;
            if (material) g.GetComponent<Renderer>().sharedMaterial = material;
            if (!keepCollider) Destroy(g.GetComponent<Collider>());
            return g;
        }

        void Update()
        {
            if (rugRims.Count > 0) GlowRugs();
            if (Bodyguard && Phase == Phase.Night) TickPursuit(Time.deltaTime);
            switch (Phase)
            {
                case Phase.Intro:
                    if (Controls.Pressed(Act.Begin) && !HoldBegin) Begin(); // not while another menu item is pointed at or focused
                    return;
                case Phase.Paused when SettingsFromTitle:
                    if (Controls.Pressed(Act.Pause) || Controls.Pressed(Act.Journal)) Resume();
                    return;
                case Phase.Over:
                    if (Controls.Pressed(Act.Restart)) { if (House.Outcome == Outcome.Dawn) Restart(); else TryAgain(); }
                    else if (Controls.Pressed(Act.Interact) && House.Outcome != Outcome.Dawn) LetMorningCome();
                    return;
                case Phase.Paused:
                    if (Controls.Pressed(Act.Pause) || Controls.Pressed(Act.Journal)) Resume();
                    else if (Controls.Pressed(Act.Restart)) TryAgain();
                    return;
            }
            if (Controls.Pressed(Act.Pause) || Controls.Pressed(Act.Journal)) { Pause(); return; }

            // turn this frame's time into whole rules ticks; a long hitch runs at most 6 ticks (0.1 s), as ch09 says
            tickClock = Mathf.Min(tickClock + Time.deltaTime, 0.1f);
            const float tickSeconds = 1f / Clock.TicksPerSecond;
            while (tickClock >= tickSeconds && House.Outcome == Outcome.None)
            {
                tickClock -= tickSeconds;
                StepTick();
            }
            if (House.Outcome != Outcome.None) EndNight();
        }

        int NightSeconds => Mathf.RoundToInt(tune.nightLength);
        /// <summary>Ticks from lights-out to dawn.</summary>
        public int NightTicks => Script?.TotalTicks ?? Clock.Ticks(NightSeconds);
        public float NightLengthSeconds => NightTicks / (float)Clock.TicksPerSecond;
        /// <summary>The dream hour, from 0, and how many there are (1 on nights without a script).</summary>
        public int Hour => Script?.Hour(Tick) ?? 0;
        public int Hours => Script?.Hours ?? 1;
        public float HourLengthSeconds => (Script?.HourTicks ?? NightTicks) / (float)Clock.TicksPerSecond;
        public float HourT => (Script != null ? Script.TickInHour(Tick) : Tick) / (float)Clock.TicksPerSecond;
        public bool Quiet => Script != null && Script.IsQuiet(Tick);

        /// <summary>May this nightmare start a wind-up now? Night 1 allows one attacker at a time.</summary>
        public bool MayWindUp(Nightmare who)
        {
            if (Bodyguard && who.Pursuing) // ch02 `SHOVE_TOKENS`: one shove wind-up on her at a time
            {
                if (Time.time - lastShoveAt < Sleepwalker.Bodyguard.ShoveRest(NightNumber)) return false; // decision A: a rest after each shove
                int onHer = 0;
                foreach (var n in Nightmares) if (n && n != who && n.Attacking && n.Pursuing) onHer++;
                if (onHer >= Sleepwalker.Bodyguard.ShoveTokens) return false;
            }
            if (Script == null) return true;
            if (who.kind == Nightmare.Kind.Wardrobe && !Script.WardrobeAttacks) return false;
            int busy = 0;
            foreach (var n in Nightmares) if (n && n != who && n.Attacking) busy++;
            return busy < Script.MaxAttacking;
        }

        /// <summary>Multiplier for the next wind-up: the first few on night 1 are slower to read.</summary>
        public float TakeWindupScale() => (Script?.WindupPercent(windups++) ?? 100) / 100f;

        /// <summary>One rules tick: due waves arrive, the sleepwalk creeps on, dawn comes on its tick.</summary>
        void StepTick()
        {
            Tick++;
            while (plan.Count > 0 && plan.Peek().Tick <= Tick)
            {
                var w = plan.Dequeue();
                for (int i = 0; i < w.Count; i++) Spawn(w.Foe == Foe.Lodger ? wardrobePrefab : billPrefab);
                Raise(w.Foe == Foe.Lodger ? Cue.LodgerArrives : Cue.MiteArrives);
            }
            if (Script != null) ScriptTick();
            if (Script != null ? Script.Drift : DriftWarn.DriftOn(NightNumber)) // ch04 §5.1: she sleepwalks from night 3
            {
                int period = Mathf.RoundToInt(tune.driftPeriod * Clock.TicksPerSecond);
                bool anchored = House.Prep.Rugs.Contains(House.Body); // a rug anchors them: the drift clock waits
                if (!anchored) driftTicks++;
                if (anchored) DriftNext = null; // no step is coming while she stands on a rug
                else if (DriftWarn.Due(driftTicks, period) && House.DriftStep() is { } next) // Due only on the tick the clock reaches it
                {
                    DriftNext = next; CueAt = Grid.ToWorld(House.Body, 0.05f);
                    Raise(Cue.DriftWarn); // N25: she murmurs 3 s before she walks
                }
                else if (DriftNext != null) DriftNext = House.DriftStep(); // shoved mid-warning: point where she'll really step
                if (driftTicks >= period) { driftTicks = 0; DriftNext = null; House.Drift(); }
            }
            else DriftNext = null;
            Stir.Tick();
            if (Stir.Woke) House.Finish(Outcome.Stirred);
            if (Tick >= NightTicks) House.Finish(Outcome.Dawn);
        }

        /// <summary>Night 1: the clock strikes each hour (the room clears), then the Unsent come back one by one.</summary>
        void ScriptTick()
        {
            if (Script.IsChime(Tick))
            {
                HourStart = (Tick, House.Body, player.Lucidity);
                Stir.Chime(); hourStartPips = Stir.Set;
                Progress.SaveHour(new HourCheckpoint(NightNumber, Tick, House.Body, Mathf.RoundToInt(player.Lucidity * 100), Stir.Set));
                foreach (var n in Nightmares.ToArray()) if (n) { CueAt = n.transform.position; Destroy(n.gameObject); }
                Nightmares.Clear();
                Raise(Cue.Chime);
            }
            if (Nightmares.Count < Script.WantedAlive(Tick) && Tick >= nextSpawnTick)
            {
                bool first = Nightmares.Count == 0;
                Spawn(billPrefab);
                if (first) Raise(Cue.MiteArrives);
                nextSpawnTick = Tick + Script.RespawnGapTicks; // one at a time, and they keep coming until one reaches you
            }
        }

        /// <summary>Screenshots only (-shotTick): jump the night clock, e.g. to just before a chime.</summary>
        public void DebugJumpTo(int tick) => Tick = tick;

        public void Pause()
        {
            if (Phase != Phase.Night) return;
            Phase = Phase.Paused; Time.timeScale = 0;
            Cursor.lockState = CursorLockMode.None; Cursor.visible = true;
        }

        /// <summary>The title menu's other items are being used: a Begin press is theirs, not a start.</summary>
        public static bool HoldBegin;
        /// <summary>The journal's Settings page opened from the title menu; closing it goes back to the title.</summary>
        public bool SettingsFromTitle { get; private set; }
        public void OpenSettingsFromTitle()
        {
            if (Phase != Phase.Intro) return;
            SettingsFromTitle = true; Phase = Phase.Paused;
        }

        /// <summary>The title menu's New game: night 1 again, rules unseen.</summary>
        public void NewGame()
        {
            if (!Leave()) return;
            Progress.NewGame(); NightNumber = 1; Attempt = 0; retry = null; retryPips = null;
            Time.timeScale = 1;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        public void Resume()
        {
            if (Phase == Phase.Paused && SettingsFromTitle) { SettingsFromTitle = false; Phase = Phase.Intro; return; }
            if (Phase != Phase.Paused) return;
            Phase = Phase.Night; Time.timeScale = DreamSpeed;
            Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false;
        }

        /// <summary>Set once this night has started to leave (next night, try again, let morning come, quit). One Enter on
        /// the end card reaches both the shortcut and the focused button in the same frame; only the first may act,
        /// or the night number goes up twice and a night is skipped (playtest 2026-12-10).</summary>
        public bool Leaving { get; private set; }
        bool Leave() { if (Leaving) return false; Leaving = true; return true; }

        /// <summary>Dreams the night again. After a dawn, the next night is harder.</summary>
        public void Restart()
        {
            if (!Leave()) return;
            if (Phase == Phase.Over && House.Outcome == Outcome.Dawn) { Progress.CurrentNight = ++NightNumber; Attempt = 0; }
            Time.timeScale = 1;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        /// <summary>Back to the title card (the journal's Quit to title). Progress is already saved.</summary>
        public void QuitToTitle()
        {
            if (!Leave()) return;
            introSeen = false; progressLoaded = false; // reload from the save, so Continue offers the last chime's hour
            Time.timeScale = 1;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        // ---- Pushing the Sleeper -------------------------------------------------------------------
        void OnBodyMoved(Tile at, string why)
        {
            var before = Nearest;
            Nearest = House.NearestHazard();
            CueAt = Grid.ToWorld(at, 0.05f);
            if (why == "drift") Raise(Cue.Drift);
            else if (why == "bump") { Stir.Add(StirCause.Bump); Raise(Cue.Bump); }
            else if (why == "rug" || why == "held") Raise(Cue.Rug); // landed on a rug, or a rug held her where she stood
            else if (why == "caught") Raise(Cue.Caught);
            if (Nearest is { steps: <= 2 } n && (before == null || n.steps < before.Value.steps)) Raise(Cue.NearHazard);
        }

        float lastShoveAt = -99;
        /// <summary>Whoever landed the last shove on her, for effects that point at it.</summary>
        public Nightmare LastShover { get; private set; }
        /// <summary>Tries of this night since it was last won or moved past: Try again's new seed (decision F).</summary>
        public static int Attempt;
        /// <summary>The live night's seed: the same layout, but each Try again rolls the nightmares differently (decision F).</summary>
        public static int SeedFor(int seed, int night, int attempt) => seed * 7919 + night + attempt * 104729;

        /// <summary>A nightmare reached her (bodyguard rule): she is dragged `push` steps along `travel`.</summary>
        public void BlowLanded(Vector3 travel, int push, bool heavy, Nightmare from = null)
        {
            BlowsTaken++; lastShoveAt = Time.time; LastShover = from;
            if (from) from.ShowItWasMe(); // show who did it: a white flash and a burst of its want-line
            int before = House.Pushes; var startedAt = House.Body;
            var dir = Grid.Dir(travel);
            if (Bodyguard) House.Drag(push, dir, "push", Grid.Fallback(travel)); // every step follows her drift path to the red
            else House.Push(dir, push, "push", Grid.Fallback(travel)); // a corner turns a diagonal shove straight
            LastPush = (dir, House.Pushes - before);
            Stir.Pushed(House.Pushes - before);
            // remember it for "How it happened": who, from which side of you, and where she went
            var fwd = player.transform.forward; fwd.y = 0;
            var toIt = from ? from.transform.position - player.transform.position : -travel; toIt.y = 0; // where it was, seen from you
            float a = Vector3.SignedAngle(fwd, toIt, Vector3.up);
            string side = Mathf.Abs(a) < 45 ? "from in front" : Mathf.Abs(a) > 135 ? "from behind" : a > 0 ? "from your right" : "from your left";
            string who = from && from.kind == Nightmare.Kind.Wardrobe ? "The Wardrobe" : "An Unsent";
            var cam = player.view ? player.view.GetComponent<Camera>() : null; // could you see it coming? (the cause table asks)
            bool onScreen = true;
            if (cam && from) { var vp = cam.WorldToViewportPoint(from.transform.position); onScreen = vp.z > 0 && vp.x > 0 && vp.x < 1 && vp.y > 0 && vp.y < 1; }
            History.Add(new PushRecord(T, Hour, startedAt, House.Body, House.Pushes - before, who, side, House.HitHazard, heavy, onScreen));
            CueAt = sleeper ? sleeper.transform.position : Vector3.zero;
            Raise(Cue.Push);
            int stop = heavy ? FightFeel.HitstopHeavyTaken : FightFeel.HitstopLightTaken; // a light blow no longer freezes the world
            if (stop > 0) Freeze(FightFeel.Seconds(stop));
            if (House.Outcome != Outcome.None) EndNight();
        }

        public void CountParry() => Parries++;
        public void CountKill() => Kills++;

        public void Panic() { House.Finish(Outcome.Panic); EndNight(); }

        /// <summary>The threat closest to landing and which way it would push. The Tether draws it.</summary>
        public (Tile dir, int steps, float eta, bool locked, Nightmare from)? NextPush()
        {
            (Tile, int, float, bool, Nightmare)? best = null;
            foreach (var n in Nightmares)
            {
                if (!n || (Bodyguard && !n.Pursuing)) continue; // bodyguard: the ring shows the shove on her, so only a pursuer counts
                float eta = n.Eta(player.transform.position);
                // the same direction the blow will use (Nightmare.Travel), so the forecast can't lie
                if (best == null || eta < best.Value.Item3) best = (Grid.Dir(n.Travel(player.transform.position)), n.Push, eta, n.Locked, n);
            }
            return best;
        }

        // ---- Spawning and steering -----------------------------------------------------------------
        static readonly Tile[] Rifts = { new(6, 1), new(14, 4), new(13, 8), new(6, 9) };

        void Spawn(Nightmare prefab)
        {
            if (prefab == null) return;
            if (prefab.kind == Nightmare.Kind.Bill && Nightmares.FindAll(n => n.kind == Nightmare.Kind.Bill).Count >= tune.billMax) return;
            Tile best = Rifts[0]; float far = -1; // the rift furthest from you, with a little seeded wobble
            foreach (var r in Rifts)
            {
                float d = Vector3.Distance(Grid.ToWorld(r), player.transform.position) + Rng.Next() * 3f;
                if (d > far) { far = d; best = r; }
            }
            var pos = Grid.ToWorld(best, 1.2f) + new Vector3(Rng.Next() - 0.5f, 0, Rng.Next() - 0.5f) * 0.6f;
            var n = Instantiate(prefab, pos, Quaternion.identity);
            n.gameObject.SetActive(true);
            Nightmares.Add(n);
            CueAt = pos;
            Raise(Cue.Spawned);
        }

        /// <summary>Distance field from the player's tile, rebuilt when the player changes tile. Nightmares walk down it.</summary>
        /// <summary>experiment/bodyguard: nightmares go for Wren herself and shove her when they reach her; hits on Theo
        /// hurt him but never move her. Off, the night plays by the old rule (a hit on Theo shoves her).</summary>
        public static bool Bodyguard = true;

        /// <summary>ch02 Â§6.0's pursue tokens: at most `Sleepwalker.Bodyguard.Pursuers(night)` go for her; the rest loiter.</summary>
        public PursuitTokens Pursuit = new(1);
        readonly List<(int, float)> waitingForToken = new();

        void TickPursuit(float dt)
        {
            Pursuit.Cap = Sleepwalker.Bodyguard.Pursuers(NightNumber);
            waitingForToken.Clear();
            var her = Grid.ToWorld(House.Body, 0);
            foreach (var n in Nightmares)
                if (n && n.CanPursue) { var v = n.transform.position - her; v.y = 0; waitingForToken.Add((n.Id, v.magnitude)); }
            Pursuit.Tick(dt, waitingForToken);
        }

        int[,] flowWren; Tile flowWrenFrom = new(-1, -1);
        /// <summary>Distance field from Wren's tile: in bodyguard mode the nightmares walk down this one.</summary>
        public int[,] FlowToWren()
        {
            var at = House.Body;
            if (flowWren == null || !at.Equals(flowWrenFrom)) { flowWren = House.Distances(at, t => !House.Solid(t)); flowWrenFrom = at; }
            return flowWren;
        }

        public int[,] Flow()
        {
            var at = Grid.ToTile(player.transform.position);
            if (flow == null || !at.Equals(flowFrom)) { flow = House.Distances(at, t => !House.Solid(t)); flowFrom = at; }
            return flow;
        }

        /// <summary>Hitstop: the dream (not you) holds for a moment so an impact lands on one frame (ch02 §8).</summary>
        public void Freeze(float seconds) { if (Phase == Phase.Night && seconds > 0) StartCoroutine(Hitstop(seconds)); }

        IEnumerator Hitstop(float seconds)
        {
            Time.timeScale = 0.05f;
            yield return new WaitForSecondsRealtime(seconds);
            if (Phase == Phase.Night) Time.timeScale = DreamSpeed;
        }

        // ---- Ending ---------------------------------------------------------------------------------
        /// <summary>The headline for how the night ended, e.g. "She fell down the stairs."</summary>
        public string Verdict { get; private set; }
        /// <summary>What to try next time, matched to how the night ended.</summary>
        public string Tip { get; private set; }

        void EndNight()
        {
            if (Phase == Phase.Over) return;
            Phase = Phase.Over;
            if (House.Outcome == Outcome.Dawn) { NewBest = Progress.RecordDawn(NightNumber); Progress.ClearHour(); HourLosses = 0; lastLossKey = -1; }
            else
            {
                Progress.RecordLoss();
                int key = NightNumber * 100000 + HourStart.tick; // the same hour lost again?
                HourLosses = key == lastLossKey ? HourLosses + 1 : 1; lastLossKey = key;
            }
            (Verdict, Tip) = House.Outcome switch
            {
                Outcome.Dawn => ("Morning. She slept through.",
                    "The next night is longer and crueller. Lodgers come early, and Mites come in threes."),
                Outcome.Stirred => ("The noise woke her.", "Three heavy shoves close together set a Stir pip. Spread the hits out."),
                Outcome.Panic => ("She woke up screaming.",
                    "Your dream health ran out. Hold right mouse to block and halve the damage. Tap it just before a hit lands to parry."),
                _ => House.HitHazard switch
                {
                    Hazard.Stairs => (House.Prep.Pillows ? "She tumbled down the stairs onto the pillows." : "She fell down the stairs.",
                        "Whatever reaches her drags her toward the nearest red. Stand between her and them, and hit them before they get there."),
                    Hazard.Stove => ("She burned a hand on the stove.",
                        "The kitchen is a trap. Spend lucidity ({Lucid}) to walk her home before the drift reaches it."),
                    Hazard.Hearth => ("She stumbled into the hearth.",
                        "Hold {Peek} to peek at the real house: you'll see exactly how close she is to the fire."),
                    _ => ("She woke up on the front lawn.",
                        "The front door is far, so many got through to her. Hit the Wardrobe first: its slam drags her three steps."),
                },
            };
            Time.timeScale = 0;
            Cursor.lockState = CursorLockMode.None; Cursor.visible = true;
            foreach (var n in Nightmares) if (n) n.enabled = false;
            Raise(House.Outcome == Outcome.Dawn ? Cue.Dawn : Cue.Lost);
        }
    }
}
