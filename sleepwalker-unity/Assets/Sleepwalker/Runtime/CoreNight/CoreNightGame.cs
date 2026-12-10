// A playable preview of the rules core on 14 Gull Lane (N18, first slice). Everything that decides the night runs in
// NightRunner; this file only reads it: blocks for the house, simple shapes for Wren and the nightmares, a first-person
// camera on Theo and a UI Toolkit HUD built in code. The old Night scene is untouched. Begin (Space/click): start or
// carry on. Restart (Enter): try the night again from the end card. Every read goes through Controls.
using System.Collections.Generic;
using Sleepwalker.Rules;
using UnityEngine;
using Frame = Sleepwalker.Rules.InputFrame;
using RulesOutcome = Sleepwalker.Rules.Outcome;

namespace Sleepwalker
{
    public sealed class CoreNightGame : MonoBehaviour
    {
        public TextAsset houseTxt, homeJson, nightsJson, tuneJson;
        public Material baseMaterial;
        public UnityEngine.UIElements.UIDocument hud; // the builder gives it the project's HUD panel settings            // a URP Lit material the builder saves, so a build keeps the shader
        public int night = 1, seed = 1;
        public float lookDegreesPerPixel = 0.12f;

        const float Um = 1e-6f, CellM = DreamerSim.CellUm * Um, EyeHeight = 1.6f;
        HomeData home; NightRunner runner; readonly TickPump pump = new TickPump();
        float unityYaw, pitch; byte latched; bool started;
        Camera cam; Transform wren, root;
        readonly Dictionary<object, Transform> views = new Dictionary<object, Transform>();
        readonly Dictionary<Stroke, LineRenderer> lines = new Dictionary<Stroke, LineRenderer>();
        string caption = ""; float captionUntil; readonly List<string> log = new List<string>();
        Transform landing, guardRing; LineRenderer diveLine; int card; string[] cards; bool firstShoveTaught;
        List<Cell> rugOptions = new List<Cell>(); int pick; bool moveHeld; Transform chosenRug; // the Waking Hour rug choice

        /// <summary>Short rule cards before a night starts (ch12: one idea each, read before the fight, never under it).</summary>
        static string[] CardsFor(int night) => night switch
        {
            1 => new[] {
                "THEY WANT HER.\nNightmares come for Wren, not you. A dive that reaches her shoves her a step.",
                "STAND IN THE LINE.\nThe blue ring shows where. A dive that meets you hits you instead: it costs Nerve, not her.",
                "AMBER, THEN RED.\nAmber is a wind-up. Red means its line is locked, and the red tile shows where she'd land. Swing first, or tap block on the beat.",
                "STEER HER HOME.\nKills and parries fill your lucidity. Spend it to walk her a step back to bed.",
            },
            2 => new[] { "CROSSINGS-OUT.\nA nib inks a line through her. When it fires she slides along it. Rub the ink out where it crosses her, or kill the nib." },
            3 => new[] {
                "THE WARDROBE.\nIt only wants her. Its slam throws her three steps from its centre. Two hits while it rears up stop it.",
                "THE LAST HOUR.\nSomething fills the wall by her bed. Hit it, stop its slams, block its sweeps. When its back panel glows, hit that.",
            },
            _ => new string[0],
        };

        void Start()
        {
            var texts = new Dictionary<string, string> { ["house.txt"] = houseTxt.text, ["home.json"] = homeJson.text, ["nights.json"] = nightsJson.text };
            home = HomeLoader.Load(f => texts[f], tuneJson.text);
            cam = Camera.main; Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false;
            BuildHouse();
            Begin();
        }

        void Begin()
        {
            foreach (var v in views.Values) if (v) Destroy(v.gameObject);
            foreach (var l in lines.Values) if (l) Destroy(l.gameObject);
            views.Clear(); lines.Clear(); log.Clear();
            runner = NightRunner.ForHome(home, night, seed);
            rugOptions = home.Nights[night - 1].PlayerPrep ? WakingHour.RugOptions(home.Map, home.FixedPrep, home.Map.Beds["wren"]) : new List<Cell>();
            pick = 0; chosenRug.gameObject.SetActive(rugOptions.Count > 0);
            unityYaw = 0; pitch = 0; started = false; cards = CardsFor(night); card = 0; firstShoveTaught = night > 1;
            Say(night == 1 ? "Keep them off Wren. Stand between her and whatever comes." : $"Night {night}. Guard her until dawn.");
        }

        void Update()
        {
            if (!started) { Prelude(); Draw(); return; }
            if (runner.Sim.Outcome != RulesOutcome.None) { EndKeys(); Draw(); return; }

            var look = Controls.LookDelta() * lookDegreesPerPixel;
            unityYaw += look.x; pitch = Mathf.Clamp(pitch - look.y, -60f, 60f);
            latched |= InputRouter.ButtonsNow();
            int ticks = pump.Advance(Time.unscaledDeltaTime);
            if (ticks > 0) runner.Pump(ticks, Sample, OnEvent);
            Draw();
        }

        /// <summary>Rule cards, then (nights 2+) the Waking Hour: pick one of three tiles by her bed for an extra rug.</summary>
        void Prelude()
        {
            bool choosing = card == cards.Length && rugOptions.Count > 0;
            if (choosing)
            {
                float x = Controls.Move.x; bool held = Mathf.Abs(x) > 0.5f;
                if (held && !moveHeld) pick = (pick + (x > 0 ? 1 : rugOptions.Count - 1)) % rugOptions.Count;
                moveHeld = held;
                chosenRug.position = CellCentre(rugOptions[pick], 0.02f);
            }
            if (!Controls.Pressed(Act.Begin) || ++card <= cards.Length) return;
            if (choosing) runner = NightRunner.ForHome(home, night, seed, WakingHour.With(home.FixedPrep, rugOptions[pick]));
            started = true;
        }

        /// <summary>One packed frame per rules tick. The core's yaw 0 faces down the house rows, which is world −z.</summary>
        Frame Sample()
        {
            var m = Controls.Move;
            byte b = (byte)(latched | InputRouter.ButtonsNow()); latched = 0;
            if (Controls.Held(Act.Sprint)) b |= Frame.Sprint;
            return new Frame { MoveX = FrameSampler.Axis(m.x), MoveY = FrameSampler.Axis(m.y), Yaw = FrameSampler.YawToBinary(180f - unityYaw), Buttons = b };
        }

        void OnEvent(SimEvent e)
        {
            switch (e.Kind)
            {
                case EventKind.Push:
                    Say(firstShoveTaught ? "A nightmare reached her. Wren stumbles." : "That shove stirred her: the STIR marks fill. Three and she wakes.");
                    firstShoveTaught = true; break;
                case EventKind.Caught: Say("Caught. She settles."); break;
                case EventKind.Steer: Say("You steer her a step home."); break;
                case EventKind.Chime: Say("The clock strikes. Your Nerve steadies."); break;
                case EventKind.Stirring: Say("She murmurs. She's about to walk."); break;
            }
        }

        void EndKeys()
        {
            Cursor.lockState = CursorLockMode.None; Cursor.visible = true;
            bool next = Controls.Pressed(Act.Begin), again = Controls.Pressed(Act.Restart);
            if (!next && !again) return;
            if (runner.Sim.Outcome == RulesOutcome.Dawn && next) night = Mathf.Min(night + 1, home.Nights.Length);
            seed++; Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false;
            Begin();
        }

        // ---- views: read the core, never write it ----------------------------------------------------------

        static Vector3 World(long x, long y, float h = 0) => new Vector3(x * Um, h, -y * Um);
        static Vector3 CellCentre(Cell c, float h = 0) => World(DreamerSim.Centre(c.X), DreamerSim.Centre(c.Y), h);

        void Draw()
        {
            var sim = runner.Sim; var theo = sim.Dreamer;
            cam.transform.SetPositionAndRotation(World(theo.X, theo.Y, EyeHeight), Quaternion.Euler(pitch, unityYaw, 0));
            wren.position = Vector3.Lerp(wren.position, CellCentre(sim.Sleeper.At, 0.5f), 0.25f);
            foreach (var u in sim.Enemies.Unsent) Place(u, u.Alive, World(u.X, u.Y, 1.2f), PrimitiveType.Sphere, new Vector3(0.5f, 0.3f, 0.5f), Palette.Bone, u.Busy, u.Locked);
            foreach (var w in sim.Enemies.Wardrobes) Place(w, !w.Dead, World(w.X, w.Y, 1.2f), PrimitiveType.Cube, new Vector3(1.2f, 2.4f, 0.7f), Palette.Wood, w.Busy, w.Locked);
            foreach (var n in sim.Enemies.Nibs) Place(n, !n.Dead, World(n.X, n.Y, 0.9f), PrimitiveType.Cylinder, new Vector3(0.15f, 0.5f, 0.15f), Color.black, n.Busy, n.Busy);
            foreach (var s in sim.Enemies.Ink.Strokes) Ink(s, sim.Tick);
            DrawBoss(sim);
            DrawTeaching(sim);
        }

        /// <summary>The dive line to her, the tile she'd land on once it locks, and the ring where Theo should stand.</summary>
        void DrawTeaching(NightSim sim)
        {
            var threat = Teach.OnHer(sim);
            diveLine.enabled = threat != null;
            if (threat != null)
            {
                var c = threat.Value.Locked ? Palette.Danger : Palette.Tell;
                diveLine.startColor = diveLine.endColor = c; diveLine.material.color = c;
                diveLine.SetPosition(0, World(threat.Value.FromX, threat.Value.FromY, 1.0f)); diveLine.SetPosition(1, wren.position);
            }
            var lands = threat?.Lands;
            landing.gameObject.SetActive(lands != null);
            if (lands != null) landing.position = CellCentre(lands.Value, 0.03f);
            var g = Teach.GuardSpot(sim);
            bool showRing = g != null && (night == 1 || threat != null);
            guardRing.gameObject.SetActive(showRing);
            if (showRing) guardRing.position = World(g.Value.x, g.Value.y, 0.04f);
        }

        /// <summary>One shape per nightmare; amber while winding up, red once its line on her is locked (canon 12).</summary>
        BossPhase lastBossPhase = BossPhase.Done;

        /// <summary>B1: a ceiling-high block in the wall; its panel glows in the last phase; inside it, she is out of sight.</summary>
        void DrawBoss(NightSim sim)
        {
            var b = sim.Enemies.Boss;
            Place("boss", b != null && !b.Done, b == null ? default : World(b.X, b.Y, 1.6f), PrimitiveType.Cube, new Vector3(CellM * 0.9f, 3.2f, CellM * 1.6f), Palette.Wood * 0.6f, b != null && b.Busy, b != null && b.Locked);
            Place("panel", b != null && b.PanelOpen, b == null ? default : World(b.X, b.Y, 1.6f) + Vector3.up * 0.2f, PrimitiveType.Cube, new Vector3(CellM * 0.95f, 1.2f, CellM * 0.6f), Palette.Lamp, false, false);
            if (b != null && b.Busy) Place("blow", true, World(b.FromX, b.FromY, 1.2f), PrimitiveType.Sphere, Vector3.one * 0.35f, Palette.Tell, true, b.Locked);
            else Place("blow", false, default, PrimitiveType.Sphere, Vector3.one * 0.35f, Palette.Tell, false, false);
            wren.gameObject.SetActive(b == null || b.Phase != BossPhase.Inside);
            var phase = b == null ? BossPhase.Done : b.Phase;
            if (phase == lastBossPhase) return;
            lastBossPhase = phase;
            switch (phase)
            {
                case BossPhase.Doors: Say("The wall by her bed opens. It is the Wardrobe, and it has no back."); break;
                case BossPhase.Breath: Say("It shudders. Breathe. Your Nerve steadies."); break;
                case BossPhase.Inside: Say("You're inside it. You can't see her: block the hangers from her left and right."); break;
                case BossPhase.Tips: Say("It rears to fall on her. Parry the fall, and hit the glowing panel."); break;
            }
        }

        void Place(object key, bool alive, Vector3 at, PrimitiveType shape, Vector3 size, Color colour, bool busy, bool locked)
        {
            if (!views.TryGetValue(key, out var t)) { t = Shape(shape, size, colour).transform; views[key] = t; }
            t.gameObject.SetActive(alive);
            if (!alive) return;
            t.position = at;
            t.GetComponent<Renderer>().material.color = locked ? Palette.Danger : busy ? Palette.Tell : colour;
        }

        void Ink(Stroke s, int tick)
        {
            if (!lines.TryGetValue(s, out var l))
            {
                l = new GameObject("Ink").AddComponent<LineRenderer>();
                l.material = baseMaterial; l.widthMultiplier = 0.08f; l.positionCount = 2; l.startColor = l.endColor = Color.black;
                l.SetPosition(0, World(s.Ax * 1000, s.Ay * 1000, 0.05f)); l.SetPosition(1, World(s.Bx * 1000, s.By * 1000, 0.05f));
                lines[s] = l;
            }
            l.enabled = s.Alive(tick);
        }

        GameObject Shape(PrimitiveType type, Vector3 size, Color colour)
        {
            var g = GameObject.CreatePrimitive(type);
            Destroy(g.GetComponent<Collider>());
            g.transform.localScale = size; g.transform.SetParent(root, false);
            var m = new Material(baseMaterial) { color = colour }; g.GetComponent<Renderer>().material = m;
            return g;
        }

        /// <summary>The house from house.txt, one 1.6 m dream cell per character: walls, furniture, the red, her bed.</summary>
        void BuildHouse()
        {
            root = new GameObject("Gull Lane (rules view)").transform;
            var map = home.Map;
            for (int y = 0; y < map.H; y++)
                for (int x = 0; x < map.W; x++)
                {
                    var c = new Cell(x, y); char ch = map.At(c);
                    var floor = Shape(PrimitiveType.Cube, new Vector3(CellM, 0.1f, CellM), Palette.Floor); floor.transform.position = CellCentre(c, -0.05f);
                    if (ch == '#') { var w = Shape(PrimitiveType.Cube, new Vector3(CellM, 3f, CellM), Palette.Wall); w.transform.position = CellCentre(c, 1.5f); }
                    else if (ch == 't') { var t = Shape(PrimitiveType.Cube, new Vector3(CellM * 0.9f, 0.8f, CellM * 0.9f), Palette.Wood); t.transform.position = CellCentre(c, 0.4f); }
                    else if (map.HazardAt(c) != HazardKind.None) { var h = Shape(PrimitiveType.Cube, new Vector3(CellM, 0.12f, CellM), Palette.Danger); h.transform.position = CellCentre(c, 0f); }
                    else if (map.IsBed(c)) { var b = Shape(PrimitiveType.Cube, new Vector3(CellM * 0.9f, 0.5f, CellM * 0.9f), Palette.Bone * 0.8f); b.transform.position = CellCentre(c, 0.25f); }
                    if (home.FixedPrep.Rugs.Contains(c)) { var r = Shape(PrimitiveType.Cube, new Vector3(CellM * 0.95f, 0.02f, CellM * 0.95f), Palette.Dream * 0.4f); r.transform.position = CellCentre(c, 0.01f); }
                }
            wren = Shape(PrimitiveType.Capsule, new Vector3(0.5f, 0.5f, 0.5f), Palette.Dream).transform;
            wren.position = CellCentre(map.Beds["wren"], 0.5f);
            landing = Shape(PrimitiveType.Cube, new Vector3(CellM * 0.9f, 0.03f, CellM * 0.9f), Palette.Danger).transform;
            chosenRug = Shape(PrimitiveType.Cube, new Vector3(CellM * 0.95f, 0.02f, CellM * 0.95f), Palette.Dream * 0.7f).transform;
            guardRing = Shape(PrimitiveType.Cylinder, new Vector3(0.9f, 0.01f, 0.9f), Palette.Dream).transform;
            diveLine = new GameObject("Dive line").AddComponent<LineRenderer>();
            diveLine.material = new Material(baseMaterial); diveLine.widthMultiplier = 0.06f; diveLine.positionCount = 2;
        }

        // ---- HUD ------------------------------------------------------------------------------------------

        void Say(string s) { caption = s; captionUntil = Time.unscaledTime + 4f; }

        UnityEngine.UIElements.Label top, meters, centre, bottom;

        UnityEngine.UIElements.Label Line(UnityEngine.UIElements.VisualElement parent, float top, int size, bool centred)
        {
            var l = new UnityEngine.UIElements.Label();
            l.style.position = UnityEngine.UIElements.Position.Absolute; l.style.top = UnityEngine.UIElements.Length.Percent(top);
            l.style.left = 0; l.style.right = 0; l.style.fontSize = size; l.style.color = Color.white;
            l.style.unityTextAlign = centred ? TextAnchor.MiddleCenter : TextAnchor.MiddleLeft;
            l.style.paddingLeft = 24; parent.Add(l); return l;
        }

        /// <summary>Text only, rebuilt each frame from the core's state (the art pass replaces it).</summary>
        void LateUpdate()
        {
            if (runner == null || hud == null) return;
            if (top == null)
            {
                var r = hud.rootVisualElement; r.pickingMode = UnityEngine.UIElements.PickingMode.Ignore;
                top = Line(r, 2, 20, false); meters = Line(r, 6, 20, false); centre = Line(r, 42, 28, true); bottom = Line(r, 82, 24, true);
                Line(r, 49, 24, true).text = "+";
            }
            var sim = runner.Sim; var theo = sim.Dreamer;
            int hourTicks = sim.Night.HourTicks, hour = Mathf.Min(sim.Tick / hourTicks + 1, sim.Night.Hours);
            var boss = sim.Enemies.Boss;
            top.text = boss != null && !boss.Done
                ? $"NIGHT {night} · THE BOTTOMLESS WARDROBE   ·   {(boss.Phase == BossPhase.Tips ? $"PANEL {boss.Panel} hits" : $"{boss.Hp} / {BottomlessWardrobe.Hp0}")}   ·   dawn waits until it falls"
                : $"NIGHT {night} OF {home.Nights.Length}   ·   HOUR {hour} OF {sim.Night.Hours}   ·   {(sim.Tick % hourTicks) * 100 / hourTicks}% to the chime";
            meters.text = $"NERVE {theo.Nerve}   ·   STIR {new string('●', sim.Sleeper.Meter.Set)}{new string('○', Stir.Pips - sim.Sleeper.Meter.Set)}   ·   LUCIDITY {theo.Lucidity.Points / 100} ◆ ({Controls.Key(Act.Lucid)}: steer her home)";
            bottom.text = Time.unscaledTime < captionUntil ? caption : "";
            if (!started) centre.text = card < cards.Length
                ? $"{cards[card]}\n\n{Controls.Key(Act.Begin)} · {card + 1} of {cards.Length}"
                : rugOptions.Count > 0
                ? $"THE WAKING HOUR.\nLay one more rug by her bed. A rug catches her if a shove lands her on it.\n{Controls.Key(Act.Move)} left/right · option {pick + 1} of {rugOptions.Count} · {Controls.Key(Act.Begin)} to lay it and begin"
                : $"Night {night}. {Controls.Key(Act.Begin)} to begin · move, look, {Controls.Key(Act.Swing)} to swing, {Controls.Key(Act.Block)} to block";
            else if (sim.Outcome == RulesOutcome.None) centre.text = "";
            else
            {
                string why = sim.Outcome switch
                {
                    RulesOutcome.Dawn => "Dawn. She slept through.",
                    RulesOutcome.Hazard => $"She fell ({sim.EndHazard}).",
                    RulesOutcome.Panic => "Your Nerve gave out. You were thrown from the dream.",
                    _ => "She woke.",
                };
                centre.text = why + "\n" + (sim.Outcome == RulesOutcome.Dawn
                    ? $"{Controls.Key(Act.Begin)} next night · {Controls.Key(Act.Restart)} play it again"
                    : $"{Controls.Key(Act.Begin)} or {Controls.Key(Act.Restart)} try again");
            }
        }
    }
}
