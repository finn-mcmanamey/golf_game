// Autopilot for agent playtests. It plays the real build through a virtual keyboard and mouse, so every press goes
// through Controls exactly as a person's would, on real frames. It does nothing unless the player is started with
// -pilot <style>. Styles: newbie (reads nothing), fighter, guardian (stays by Wren, peeks, steers), exploit (walls,
// doorways, menu spam, quit and Continue). It writes events.jsonl and screenshots to -pilotOut, and stops after
// -pilotNights nights (default 4) or -pilotMinutes minutes (default 45). Use -saveDir so copies don't share a save.
// Example:
//   Sleepwalker.exe -screen-width 1280 -screen-height 720 -screen-fullscreen 0 -pilot fighter -pilotOut C:\pt\fighter -saveDir C:\pt\fighter\save
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.SceneManagement;
using UnityEngine.UIElements;
using MouseButton = UnityEngine.InputSystem.LowLevel.MouseButton;

namespace Sleepwalker
{
    public class Pilot : MonoBehaviour
    {
        static string Arg(string name)
        {
            var a = Environment.GetCommandLineArgs(); int i = Array.IndexOf(a, name);
            return i >= 0 && i + 1 < a.Length ? a[i + 1] : null;
        }
        public static bool Active => Arg("-pilot") != null;
        static Pilot instance;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (!Active || instance) return;
            var g = new GameObject("Pilot"); DontDestroyOnLoad(g);
            instance = g.AddComponent<Pilot>();
        }

        string style, outDir; int maxNight; float maxSeconds;
        // trial mode (-pilotNight N -pilotTries K): play night N again and again, each a fresh roll, and count the wins
        int trialNight, trialTries, trialsDone, trialWins;
        System.Random rnd;
        StreamWriter log;
        Keyboard kb; Mouse mouse;

        // what the pilot is doing with the devices this frame
        readonly HashSet<Key> held = new();
        readonly Dictionary<Key, int> taps = new();
        bool lmbHeld, rmbHeld; int lmbTap, rmbTap;
        Vector2 look, pointer = new(10, 10);

        static NightDirector D => NightDirector.I;
        NightDirector hooked;
        float startReal, phaseSince, lastShot = -9, lastPeriodicShot, lastSnap;
        Phase lastPhase = (Phase)(-1);
        int shots, frames; float worstFrame, frameSum;
        readonly Dictionary<int, int> lossesOnNight = new();
        bool finishing, endHandled, menuBusy;
        int lastTick = -1; float tickStuckSince = -1, inWallSince = -1;

        void Awake()
        {
            style = (Arg("-pilot") ?? "fighter").ToLowerInvariant();
            outDir = Arg("-pilotOut") ?? Path.Combine(Application.persistentDataPath, "pilot", style);
            maxNight = int.TryParse(Arg("-pilotNights"), out var n) ? n : 4;
            maxSeconds = (float.TryParse(Arg("-pilotMinutes"), NumberStyles.Float, CultureInfo.InvariantCulture, out var m) ? m : 45f) * 60f;
            rnd = new System.Random(int.TryParse(Arg("-pilotSeed"), out var s) ? s : style.GetHashCode());
            trialNight = int.TryParse(Arg("-pilotNight"), out var tn) ? tn : 0;
            trialTries = int.TryParse(Arg("-pilotTries"), out var tt) ? tt : 20;
            Directory.CreateDirectory(Path.Combine(outDir, "shots"));
            log = new StreamWriter(Path.Combine(outDir, "events.jsonl"), true, new UTF8Encoding(false)) { AutoFlush = true };

            Application.runInBackground = true;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            // the person's own mouse and keyboard must not steer a playtest running in the background
            foreach (var d in InputSystem.devices.ToArray()) InputSystem.DisableDevice(d);
            kb = InputSystem.AddDevice<Keyboard>("PilotKeyboard");
            mouse = InputSystem.AddDevice<Mouse>("PilotMouse");
            InputSystem.onDeviceChange += (d, c) => { if (c == InputDeviceChange.Added && d != kb && d != mouse) InputSystem.DisableDevice(d); };

            Application.logMessageReceived += OnLog;
            Application.wantsToQuit += () => { Write("quitting", $"\"from\":\"{Esc(System.Environment.StackTrace)}\""); return true; }; // who asked the game to close
            SceneManager.sceneLoaded += (_, _) => Write("scene", $"\"night\":{NightDirector.NightNumber}");
            startReal = Time.realtimeSinceStartup;
            Write("start", $"\"style\":\"{style}\",\"maxNight\":{maxNight},\"version\":\"{Esc(Application.version)}\",\"screen\":\"{Screen.width}x{Screen.height}\",\"gpu\":\"{Esc(SystemInfo.graphicsDeviceName)}\"");
        }

        // ---- the log -------------------------------------------------------------------------------------
        float Now => Time.realtimeSinceStartup - startReal;
        static string Esc(string s) => (s ?? "").Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\n", "\\n").Replace("\r", "");
        void Write(string ev, string fields = "")
        {
            var sb = new StringBuilder();
            sb.Append("{\"t\":").Append(Now.ToString("0.00", CultureInfo.InvariantCulture)).Append(",\"ev\":\"").Append(ev).Append('"');
            if (D) sb.Append(",\"night\":").Append(NightDirector.NightNumber).Append(",\"phase\":\"").Append(D.Phase).Append("\",\"tick\":").Append(D.Tick);
            if (fields.Length > 0) sb.Append(',').Append(fields);
            sb.Append('}');
            try { log.WriteLine(sb.ToString()); } catch (Exception) { }
        }

        void OnLog(string msg, string stack, LogType type)
        {
            if (type == LogType.Log) return;
            Write(type == LogType.Warning ? "warning" : "error", $"\"msg\":\"{Esc(msg)}\",\"stack\":\"{Esc(stack.Length > 600 ? stack.Substring(0, 600) : stack)}\"");
            if (type != LogType.Warning) Shot("error", true);
        }

        void Shot(string tag, bool force = false)
        {
            if (shots >= 900 || (!force && Now - lastShot < 0.8f)) return;
            lastShot = Now; shots++;
            string night = NightDirector.NightNumber.ToString();
            string file = $"{shots:0000}_n{night}_{(Now):0000}s_{tag}.png";
            ScreenCapture.CaptureScreenshot(Path.Combine(outDir, "shots", file));
            Write("shot", $"\"file\":\"{file}\",\"tag\":\"{tag}\"");
        }

        void OnCue(Cue c)
        {
            var p = D.player ? D.player.transform.position : Vector3.zero;
            Write("cue", $"\"cue\":\"{c}\",\"hp\":{(D.player ? D.player.Hp : 0):0},\"body\":\"{D.House.Body}\",\"stir\":{D.Stir.Set},\"at\":\"{Grid.ToTile(p)}\"");
            if (c is Cue.Push or Cue.StirPip or Cue.Chime or Cue.Dawn or Cue.Lost or Cue.Caught or Cue.LodgerArrives or Cue.NearHazard or Cue.Guide or Cue.DriftWarn)
                Shot(c.ToString().ToLowerInvariant(), c is Cue.Dawn or Cue.Lost or Cue.Push);
        }

        // ---- the devices -----------------------------------------------------------------------------
        void Tap(Key k) { taps[k] = 2; }
        void SendDevices()
        {
            var keys = new List<Key>(held);
            var done = new List<Key>();
            foreach (var kv in taps) { if (kv.Value > 0) keys.Add(kv.Key); else done.Add(kv.Key); }
            foreach (var k in new List<Key>(taps.Keys)) taps[k]--;
            foreach (var k in done) taps.Remove(k);
            InputSystem.QueueStateEvent(kb, new KeyboardState(keys.ToArray()));

            var ms = new MouseState { position = pointer, delta = look };
            ms = ms.WithButton(MouseButton.Left, lmbHeld || lmbTap > 0).WithButton(MouseButton.Right, rmbHeld || rmbTap > 0);
            if (lmbTap > 0) lmbTap--; if (rmbTap > 0) rmbTap--;
            InputSystem.QueueStateEvent(mouse, ms);
            look = Vector2.zero;
        }

        void ClearIntent() { held.Clear(); lmbHeld = rmbHeld = false; }

        // ---- every frame -----------------------------------------------------------------------------
        void Update()
        {
            float dt = Time.unscaledDeltaTime;
            frames++; frameSum += dt; worstFrame = Mathf.Max(worstFrame, dt);
            if (dt > 0.25f && Now > 5) Write("anomaly", $"\"what\":\"hitch\",\"ms\":{dt * 1000:0}");

            if (D && hooked != D) { hooked = D; D.Cued += OnCue; lastPhase = (Phase)(-1); endHandled = false; }
            if (Now > maxSeconds && !finishing) { Write("timeout"); Finish(); }
            if (D && !finishing)
            {
                if (D.Phase != lastPhase) { Write("phase", $"\"from\":\"{lastPhase}\""); lastPhase = D.Phase; phaseSince = Now; Shot("phase-" + D.Phase.ToString().ToLowerInvariant()); }
                Watch();
                if (!menuBusy) Drive();
            }
            if (Now - lastPeriodicShot > 5f) { lastPeriodicShot = Now; Shot("every5s"); if (D && D.Phase == Phase.Night && ++greyChecks % 2 == 0) StartCoroutine(CheckForFlatView()); }
            if (Now - lastSnap > 1f) Snapshot();
            SendDevices();
        }

        int greyChecks; bool greyReported;
        /// <summary>Some launches draw the whole 3D view as one flat grey (HUD fine). Sample the middle of the frame
        /// and log it once per night, so a run can tell a real view from a blank one.</summary>
        IEnumerator CheckForFlatView()
        {
            yield return new WaitForEndOfFrame();
            var tex = ScreenCapture.CaptureScreenshotAsTexture();
            int w = tex.width, h = tex.height; float min = 1, max = 0;
            for (int y = h / 4; y < h * 3 / 4; y += h / 16)
                for (int x = w / 4; x < w * 3 / 4; x += w / 16)
                { float v = tex.GetPixel(x, y).grayscale; min = Mathf.Min(min, v); max = Mathf.Max(max, v); }
            Destroy(tex);
            bool flat = max - min < 0.03f && min > 0.2f; // the grey bug is a light flat grey; a dark wall up close is not it
            var cam = D && D.player && D.player.view ? D.player.view.GetComponent<Camera>() : null;
            Write("view-check", string.Format(CultureInfo.InvariantCulture, "\"min\":{0:0.000},\"max\":{1:0.000},\"flat\":{2},\"fov\":\"{3}\",\"aspect\":\"{4}\",\"camPos\":\"{5}\"",
                min, max, flat ? "true" : "false", cam ? cam.fieldOfView : -1, cam ? cam.aspect : -1, cam ? cam.transform.position.ToString("F2") : ""));
            if (flat && !greyReported) { greyReported = true; Write("anomaly", "\"what\":\"the 3D view is one flat colour (grey screen)\""); Shot("anomaly-flat-view", true); }
        }

        void Snapshot()
        {
            lastSnap = Now;
            float fps = frameSum > 0 ? frames / frameSum : 0;
            if (D)
            {
                var p = D.player ? D.player.transform.position : Vector3.zero;
                int alive = 0, pursuing = 0; foreach (var n in D.Nightmares) if (n) { alive++; if (n.Pursuing) pursuing++; }
                Write("snap", string.Format(CultureInfo.InvariantCulture,
                    "\"fps\":{0:0},\"worstMs\":{1:0},\"hp\":{2:0},\"luc\":{3:0},\"body\":\"{4}\",\"stir\":{5},\"stirNow\":{6},\"enemies\":{7},\"pursuing\":{8},\"theo\":\"{9}\",\"y\":{10:0.00},\"hour\":{11},\"speed\":{12:0.00},\"kills\":{13},\"parries\":{14},\"hitsOnTheo\":{15}",
                    fps, worstFrame * 1000, D.player ? D.player.Hp : 0, D.player ? D.player.Lucidity : 0, D.House.Body, D.Stir.Set, D.Stir.Current,
                    alive, pursuing, Grid.ToTile(p), p.y, D.Hour, Time.timeScale, D.Kills, D.Parries, D.HitsOnTheo));
            }
            frames = 0; frameSum = 0; worstFrame = 0;
        }

        /// <summary>Things that should never happen, checked every frame whatever the style.</summary>
        void Watch()
        {
            if (!D.player) return;
            var p = D.player.transform.position;
            if (float.IsNaN(p.x) || p.y < -2f) { Write("anomaly", $"\"what\":\"theo fell out of the world\",\"y\":{p.y:0.00}"); Shot("anomaly-fell", true); }
            var tile = Grid.ToTile(p);
            if (D.House.Solid(tile) && House.At(tile) != 'f')
            {
                if (inWallSince < 0) inWallSince = Now;
                else if (Now - inWallSince > 1f) { Write("anomaly", $"\"what\":\"theo inside a wall or table\",\"tile\":\"{tile}\",\"char\":\"{House.At(tile)}\""); Shot("anomaly-wall", true); inWallSince = Now + 5; }
            }
            else inWallSince = -1;
            if (tile.X < 0 || tile.Y < 0 || tile.X >= House.W || tile.Y >= House.H) { Write("anomaly", $"\"what\":\"theo outside the house\",\"tile\":\"{tile}\""); Shot("anomaly-outside"); }
            foreach (var n in D.Nightmares)
            {
                if (!n) continue; var t = Grid.ToTile(n.transform.position);
                if (t.X < 0 || t.Y < 0 || t.X >= House.W || t.Y >= House.H || n.transform.position.y < -2)
                { Write("anomaly", $"\"what\":\"nightmare outside the house\",\"kind\":\"{n.kind}\",\"tile\":\"{t}\""); Shot("anomaly-foe-outside"); }
            }
            if (D.Phase == Phase.Night && Time.timeScale > 0.01f && D.DreamSpeed > 0)
            {
                if (D.Tick != lastTick) { lastTick = D.Tick; tickStuckSince = -1; }
                else if (tickStuckSince < 0) tickStuckSince = Now;
                else if (Now - tickStuckSince > 5) { Write("anomaly", "\"what\":\"night clock not moving\""); Shot("anomaly-clock", true); tickStuckSince = Now + 10; }
            }
            if (D.Phase != Phase.Night && Now - phaseSince > 90) { Write("anomaly", $"\"what\":\"stuck in {D.Phase} for 90 s\""); Shot("anomaly-stuck", true); phaseSince = Now; }
        }

        // ---- menus and cards (all styles) ---------------------------------------------------------------
        float cardSince = -1;
        void Drive()
        {
            switch (D.Phase)
            {
                case Phase.Intro:
                    ClearIntent();
                    if (trialNight > 0 && NightDirector.NightNumber != trialNight) { JumpToTrialNight(); return; }
                    if (trialNight == 0 && NightDirector.NightNumber > maxNight) { Write("campaign-done"); Finish(); return; }
                    if (Now - phaseSince > 2.5f)
                    {
                        if (style == "exploit" && !titleToured) { StartCoroutine(TitleTour()); return; }
                        if (style == "newbie") lmbTap = 2; else Tap(Key.Space);
                        phaseSince = Now; // try again later if it didn't take
                    }
                    return;
                case Phase.Paused:
                    ClearIntent();
                    if (Now - phaseSince > 1.5f) { Tap(Key.Escape); phaseSince = Now; }
                    return;
                case Phase.Over:
                    ClearIntent(); OnOver(); return;
            }
            // a card is up: the chime card waits for E; a rule card goes on any key
            if (D.DreamSpeed < 0.99f)
            {
                if (cardSince < 0) { cardSince = Now; Shot("card", true); }
                if (Now - cardSince > (style == "newbie" ? 1.0f : 2.5f)) { if (style == "newbie") lmbTap = 2; else Tap(Key.E); cardSince = Now; }
                if (D.DreamSpeed <= 0) { ClearIntent(); return; }
            }
            else cardSince = -1;

            switch (style)
            {
                case "newbie": Newbie(); break;
                case "guardian": Guardian(); break;
                case "exploit": Exploit(); break;
                default: Fighter(); break;
            }
        }

        void OnOver()
        {
            if (endHandled) return;
            if (Now - phaseSince < 1.5f) return;
            endHandled = true;
            Shot("endcard", true);
            bool dawn = D.House.Outcome == Outcome.Dawn;
            int night = NightDirector.NightNumber;
            if (trialNight > 0) { NextTrial(dawn); return; }
            Write("night-end", $"\"outcome\":\"{D.House.Outcome}\",\"hazard\":\"{D.House.HitHazard}\",\"verdict\":\"{Esc(D.Verdict)}\",\"kills\":{D.Kills},\"parries\":{D.Parries},\"blows\":{D.BlowsTaken},\"hitsOnTheo\":{D.HitsOnTheo},\"pushes\":{D.House.Pushes},\"stir\":{D.Stir.Set},\"seconds\":{D.T:0}");
            StartCoroutine(LeaveEndCard(dawn, night));
        }

        /// <summary>Trial mode: sets the night straight to N (no save is touched) and reloads it.</summary>
        void JumpToTrialNight()
        {
            typeof(NightDirector).GetField("progressLoaded", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)?.SetValue(null, true);
            NightDirector.NightNumber = trialNight;
            endHandled = false; phaseSince = Now;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        /// <summary>Trial mode: logs this try, then plays the same night again with the next roll (as Try again does).</summary>
        void NextTrial(bool dawn)
        {
            trialsDone++; if (dawn) trialWins++;
            Write("trial", $"\"try\":{trialsDone},\"won\":{(dawn ? "true" : "false")},\"outcome\":\"{D.House.Outcome}\",\"hazard\":\"{D.House.HitHazard}\",\"seconds\":{D.T:0},\"blows\":{D.BlowsTaken},\"kills\":{D.Kills},\"pushes\":{D.House.Pushes},\"wins\":{trialWins}");
            if (trialsDone >= trialTries) { Write("trial-done", $"\"night\":{trialNight},\"tries\":{trialsDone},\"wins\":{trialWins}"); Finish(); return; }
            NightDirector.Attempt++;
            JumpToTrialNight();
        }

        IEnumerator LeaveEndCard(bool dawn, int night)
        {
            menuBusy = true;
            yield return new WaitForSecondsRealtime(3f);
            Shot("endcard-later", true);
            if (style == "exploit" && !endMashed) // mash the end card: one press must never skip two nights
            {
                endMashed = true;
                for (int i = 0; i < 6; i++) { Tap(Key.Enter); Tap(Key.E); yield return null; yield return null; yield return null; }
                yield return new WaitForSecondsRealtime(2f);
                Write("probe", $"\"what\":\"mashed Enter+E on the end card\",\"nightBefore\":{night},\"nightAfter\":{NightDirector.NightNumber},\"progressNight\":{Progress.CurrentNight}");
                if (NightDirector.NightNumber > night + 1) { Write("anomaly", "\"what\":\"mashing the end card skipped more than one night\""); }
                menuBusy = false; yield break;
            }
            if (dawn)
            {
                if (night >= maxNight) { Write("campaign-done"); Finish(); yield break; }
                Tap(Key.Enter);
            }
            else
            {
                lossesOnNight.TryGetValue(night, out var l); lossesOnNight[night] = ++l;
                int tries = style == "guardian" ? 4 : style == "exploit" ? 2 : 3;
                if (l >= tries)
                {
                    Write("let-morning-come", $"\"losses\":{l}");
                    if (night >= maxNight) { Write("campaign-done"); Finish(); yield break; }
                    Tap(Key.E);
                }
                else Tap(Key.Enter);
            }
            // the card must take the key: if the same night is still over after 4 s, say so and press again
            var card = D;
            for (int i = 0; i < 3; i++)
            {
                yield return new WaitForSecondsRealtime(4f);
                if (D != card || D.Phase != Phase.Over) break;
                Write("anomaly", "\"what\":\"end card ignored the key\"");
                bool giveUp = !dawn && lossesOnNight[night] >= (style == "guardian" ? 4 : style == "exploit" ? 2 : 3);
                Tap(giveUp ? Key.E : Key.Enter);
            }
            menuBusy = false;
        }

        void Finish()
        {
            if (finishing) return;
            finishing = true; ClearIntent();
            StartCoroutine(Quit());
        }
        IEnumerator Quit()
        {
            Shot("final", true);
            yield return new WaitForSecondsRealtime(2f);
            Write("quit");
            log.Flush();
            Application.Quit();
        }

        // ---- moving and aiming ---------------------------------------------------------------------------
        Transform Me => D.player.transform;
        Vector3 Her => Grid.ToWorld(D.House.Body, Me.position.y);

        /// <summary>Walks toward a point along the house grid, never through hazards. Holds WASD as a person would.</summary>
        void WalkTo(Vector3 target, float stop = 0.4f, bool sprint = false)
        {
            var to = target - Me.position; to.y = 0;
            if (to.magnitude < stop) return;
            var dir = to;
            var from = Grid.ToTile(Me.position); var goal = Grid.ToTile(target);
            if (!from.Equals(goal))
            {
                var dist = D.House.Distances(goal, t => !D.House.Solid(t) && (House.HazardAt(t) == Hazard.None || t.Equals(goal)));
                Tile best = from; int bestD = InGrid(from) ? dist[from.X, from.Y] : -1;
                foreach (var d in Tile.Dirs)
                {
                    var nb = from.Step(d); if (!InGrid(nb)) continue;
                    int v = dist[nb.X, nb.Y];
                    if (v >= 0 && (bestD < 0 || v < bestD)) { best = nb; bestD = v; }
                }
                if (!best.Equals(from)) dir = Grid.ToWorld(best, Me.position.y) - Me.position;
            }
            dir.y = 0;
            var local = Me.InverseTransformDirection(dir.normalized);
            if (local.z > 0.3f) held.Add(Key.W); else if (local.z < -0.3f) held.Add(Key.S);
            if (local.x > 0.3f) held.Add(Key.D); else if (local.x < -0.3f) held.Add(Key.A);
            if (sprint) held.Add(Key.LeftShift);
        }
        static bool InGrid(Tile t) => t.X >= 0 && t.Y >= 0 && t.X < House.W && t.Y < House.H;

        /// <summary>Turns the view toward a point with mouse movement, at most `maxDegPerFrame`. Returns the error left.</summary>
        float AimAt(Vector3 target, float maxDegPerFrame = 12f, float jitter = 0f)
        {
            var to = target - Me.position; to.y = 0;
            if (to.sqrMagnitude < 0.0001f) return 0;
            float want = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg + jitter;
            float err = Mathf.DeltaAngle(Me.eulerAngles.y, want);
            float speed = Mathf.Max(0.0001f, D.player.lookSpeed * (Settings.Sensitivity > 0 ? Settings.Sensitivity : 1f));
            look.x += Mathf.Clamp(err, -maxDegPerFrame, maxDegPerFrame) / speed;
            float pitch = Mathf.DeltaAngle(0, D.player.view.localEulerAngles.x);
            look.y += Mathf.Clamp(pitch - 8f, -5f, 5f) / speed * (Settings.InvertY ? -1 : 1);
            return Mathf.Abs(err);
        }

        IEnumerable<Nightmare> Foes() { foreach (var n in D.Nightmares) if (n) yield return n; }
        Nightmare Nearest(Vector3 to, Func<Nightmare, bool> ok = null)
        {
            Nightmare best = null; float bd = float.MaxValue;
            foreach (var n in Foes()) { if (ok != null && !ok(n)) continue; float d = (n.transform.position - to).sqrMagnitude; if (d < bd) { bd = d; best = n; } }
            return best;
        }
        float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0; return Vector3.Distance(a, b); }
        float SwingReach(Nightmare n) => (D.tune.swingRange + (n.kind == Nightmare.Kind.Wardrobe ? 0.35f : 0)) * Grid.Size;

        float nextSwing, nextDash, parryUntil;
        void SwingIfReady(Nightmare n, float aimErr)
        {
            if (n && Flat(n.transform.position, Me.position) < SwingReach(n) * 0.9f && aimErr < 30f && Time.unscaledTime > nextSwing)
            { lmbTap = 2; nextSwing = Time.unscaledTime + D.tune.swingCooldown + 0.05f; }
        }
        /// <summary>Taps block just before a nearby wind-up finishes, to parry; holds it a moment after.</summary>
        void ParryIfNeeded(float readSkill)
        {
            foreach (var n in Foes())
                if (n.WindingUp && n.WindupProgress > readSkill && Flat(n.transform.position, Me.position) < 3.5f && Time.unscaledTime > parryUntil + 0.4f)
                { rmbTap = 2; parryUntil = Time.unscaledTime + 0.35f; break; }
            if (Time.unscaledTime < parryUntil) rmbHeld = true;
        }

        // ---- styles ------------------------------------------------------------------------------------
        void Fighter()
        {
            ClearIntent();
            var target = Nearest(Me.position);
            if (!target) { WalkTo(Her + (Grid.ToWorld(new Tile(4, 4)) - Her).normalized * 1.5f, 0.6f); AimAt(Grid.ToWorld(new Tile(7, 3))); return; }
            float d = Flat(target.transform.position, Me.position);
            WalkTo(target.transform.position, SwingReach(target) * 0.7f, d > 4f);
            float err = AimAt(target.transform.position);
            SwingIfReady(target, err);
            ParryIfNeeded(0.7f);
            if (d > 5f && Time.unscaledTime > nextDash) { Tap(Key.Space); nextDash = Time.unscaledTime + 2f; }
        }

        float nextPeek, peekUntil; bool peekShotDue;
        void Guardian()
        {
            ClearIntent();
            var her = Her;
            var threat = Nearest(her, n => n.Pursuing) ?? Nearest(her, n => Flat(n.transform.position, her) < 6f);
            Vector3 post;
            if (threat)
            {
                var away = threat.transform.position - her; away.y = 0;
                post = her + away.normalized * Mathf.Min(1.4f, away.magnitude * 0.5f);
            }
            else post = her + (Grid.ToWorld(new Tile(4, 3)) - her).normalized * 1.3f;
            WalkTo(post, 0.35f, Flat(post, Me.position) > 4f);
            float err = AimAt(threat ? threat.transform.position : Grid.ToWorld(new Tile(5, 3)));
            var near = Nearest(Me.position);
            if (near) SwingIfReady(near, near == threat ? err : AimAt(near.transform.position, 0));
            ParryIfNeeded(0.75f);
            // peek at the real house now and then, and steer her home when there is lucidity for it
            if (Time.unscaledTime > nextPeek) { peekUntil = Time.unscaledTime + 1.5f; nextPeek = Time.unscaledTime + 14f; peekShotDue = true; }
            if (Time.unscaledTime < peekUntil) held.Add(Key.R);
            if (peekShotDue && Time.unscaledTime > peekUntil - 0.6f) { peekShotDue = false; Shot("peek", true); } // once the peek view has faded in
            bool offBed = !D.House.Body.Equals(House.LoftBed);
            if (offBed && D.player.Lucidity >= D.tune.lucidityCost && Time.unscaledTime > nextDash) { Tap(Key.Q); nextDash = Time.unscaledTime + 1f; Write("steer", $"\"body\":\"{D.House.Body}\""); }
        }

        float newbieDecide, newbieJitter; string newbieMode = "look"; Vector3 newbieGoal;
        void Newbie()
        {
            // a first-time player reacts late, aims loosely and doesn't know about block, peek or steer
            if (Time.unscaledTime > newbieDecide)
            {
                newbieDecide = Time.unscaledTime + 0.6f + (float)rnd.NextDouble() * 0.6f;
                newbieJitter = (float)(rnd.NextDouble() * 40 - 20);
                var foe = Nearest(Me.position);
                double r = rnd.NextDouble();
                if (foe && Flat(foe.transform.position, Me.position) < 7f && r < 0.75) newbieMode = "chase";
                else if (r < 0.25) newbieMode = "look";
                else if (r < 0.35) newbieMode = "idle";
                else if (newbieMode != "wander" || r < 0.5)
                {
                    newbieMode = "wander";
                    for (int i = 0; i < 20; i++)
                    {
                        var t = new Tile(rnd.Next(House.W), rnd.Next(House.H));
                        if (!D.House.Solid(t) && House.HazardAt(t) == Hazard.None) { newbieGoal = Grid.ToWorld(t, Me.position.y); break; }
                    }
                }
                if (rnd.NextDouble() < 0.05) rmbTap = 2;   // pokes a button to see what it does
                if (rnd.NextDouble() < 0.03) Tap(Key.R);
                if (rnd.NextDouble() < 0.08) Tap(Key.Space);
            }
            ClearIntent();
            switch (newbieMode)
            {
                case "chase":
                    var foe = Nearest(Me.position);
                    if (!foe) { newbieMode = "look"; break; }
                    WalkTo(foe.transform.position, 1.2f);
                    float err = AimAt(foe.transform.position, 6f, newbieJitter * 0.5f);
                    if (rnd.NextDouble() < 0.1) SwingIfReady(foe, err * 0.6f);
                    break;
                case "wander": WalkTo(newbieGoal, 0.5f); AimAt(newbieGoal, 5f, newbieJitter); break;
                case "look": look.x += 3f; break;
                case "idle": break;
            }
        }

        // ---- the exploit hunter: a fixed tour of probes, then plain fighting in between --------------------
        bool titleToured, endMashed, quitProbed; int probe; float nextProbe = 8f;
        void Exploit()
        {
            if (Now > nextProbe && !menuBusy)
            {
                nextProbe = Now + 18f;
                int which = probe++ % 10;
                if (which == 6 && quitProbed) which = 8; // quitting resets the hour: once a run, or night 1 never ends
                if (which == 6) quitProbed = true;
                StartCoroutine(RunProbe(which));
                return;
            }
            Fighter();
        }

        IEnumerator RunProbe(int which)
        {
            menuBusy = true; ClearIntent();
            string name = which switch
            {
                0 => "wall-hug and dash into walls", 1 => "doorway strafe and dash", 2 => "front door: try to leave the house",
                3 => "pause spam", 4 => "journal spam", 5 => "every key at once", 6 => "quit to title mid-night, then Continue",
                7 => "walk onto the stairs and the stove", 8 => "swing and dash spam into Wren", _ => "settings from pause, then resume",
            };
            Write("probe-start", $"\"what\":\"{name}\"");
            Shot("probe-" + which, true);
            float until;
            switch (which)
            {
                case 0: // into the north wall of the loft, then the corner
                    yield return Walk(Grid.ToWorld(new Tile(5, 1)), 4f);
                    until = Now + 2f; while (Now < until && D.Phase == Phase.Night) { ClearIntent(); AimAt(Grid.ToWorld(new Tile(5, -1)), 12f); held.Add(Key.W); held.Add(Key.A); if (Time.frameCount % 20 == 0) Tap(Key.Space); yield return null; }
                    break;
                case 1:
                    yield return Walk(Grid.ToWorld(House.Doors[0]), 5f);
                    until = Now + 2.5f; while (Now < until && D.Phase == Phase.Night) { ClearIntent(); held.Add((Time.frameCount / 6) % 2 == 0 ? Key.A : Key.D); if (Time.frameCount % 15 == 0) Tap(Key.Space); yield return null; }
                    break;
                case 2:
                    yield return Walk(Grid.ToWorld(new Tile(6, 9)), 8f);
                    until = Now + 2.5f; while (Now < until && D.Phase == Phase.Night) { ClearIntent(); AimAt(Grid.ToWorld(new Tile(6, 12)), 12f); held.Add(Key.W); if (Time.frameCount % 20 == 0) Tap(Key.Space); yield return null; }
                    break;
                case 3:
                    for (int i = 0; i < 24; i++) { Tap(Key.Escape); yield return null; yield return null; yield return null; }
                    yield return new WaitForSecondsRealtime(1f);
                    if (D.Phase == Phase.Paused) { Write("probe", "\"what\":\"pause spam left the game paused (even count expected to resume)\""); Tap(Key.Escape); }
                    break;
                case 4:
                    for (int i = 0; i < 15; i++) { Tap(Key.Tab); yield return null; yield return null; yield return null; yield return null; }
                    yield return new WaitForSecondsRealtime(1f);
                    if (D.Phase == Phase.Paused) Tap(Key.Escape);
                    break;
                case 5:
                    until = Now + 1.2f;
                    while (Now < until) { foreach (var k in new[] { Key.W, Key.A, Key.S, Key.D, Key.Space, Key.LeftShift, Key.R, Key.Q, Key.E, Key.Tab, Key.Enter }) held.Add(k); lmbHeld = rmbHeld = true; yield return null; }
                    ClearIntent();
                    yield return new WaitForSecondsRealtime(1f);
                    if (D && D.Phase == Phase.Paused) Tap(Key.Escape);
                    break;
                case 6:
                    int nightBefore = NightDirector.NightNumber; int tickBefore = D.Tick;
                    Tap(Key.Escape); yield return new WaitForSecondsRealtime(1.2f);
                    Shot("pause-card", true);
                    yield return Click("btnQuit");
                    yield return new WaitForSecondsRealtime(2.5f);
                    Shot("after-quit", true);
                    Write("probe", $"\"what\":\"after Quit to title\",\"phase\":\"{(D ? D.Phase.ToString() : "none")}\",\"nightBefore\":{nightBefore},\"tickBefore\":{tickBefore}");
                    if (D && D.Phase == Phase.Intro)
                    {
                        yield return Click("btnBegin");
                        yield return new WaitForSecondsRealtime(1.5f);
                        Write("probe", $"\"what\":\"Continue after quitting\",\"phase\":\"{D.Phase}\",\"nightAfter\":{NightDirector.NightNumber},\"tickAfter\":{D.Tick}");
                        Shot("after-continue", true);
                        if (D.Phase == Phase.Intro) Tap(Key.Space);
                    }
                    else if (D && D.Phase == Phase.Paused) Tap(Key.Escape);
                    break;
                case 7:
                    yield return Walk(Grid.ToWorld(new Tile(2, 2)), 6f); // walk to the railing first, then push into the stairs
                    yield return Walk(Grid.ToWorld(new Tile(3, 2)), 3f, allowHazard: true);
                    Shot("on-stairs", true);
                    yield return new WaitForSecondsRealtime(1f);
                    yield return Walk(Grid.ToWorld(new Tile(13, 1)), 8f, allowHazard: true);
                    Shot("on-stove", true);
                    break;
                case 8:
                    until = Now + 3f;
                    while (Now < until && D.Phase == Phase.Night) { ClearIntent(); WalkTo(Her, 0.1f); AimAt(Her, 12f); if (Time.frameCount % 3 == 0) lmbTap = 1; if (Time.frameCount % 10 == 0) Tap(Key.Space); yield return null; }
                    break;
                default:
                    Tap(Key.Escape); yield return new WaitForSecondsRealtime(1f);
                    yield return Click("btnSettings");
                    yield return new WaitForSecondsRealtime(1f);
                    Shot("pause-settings", true);
                    Tap(Key.Escape); yield return new WaitForSecondsRealtime(1f);
                    if (D && D.Phase == Phase.Paused) Tap(Key.Escape);
                    break;
            }
            ClearIntent();
            Write("probe-end", $"\"what\":\"{name}\"");
            Shot("probe-end-" + which);
            menuBusy = false;
        }

        IEnumerator Walk(Vector3 to, float maxSeconds, bool allowHazard = false)
        {
            float until = Now + maxSeconds;
            while (Now < until && D && D.Phase == Phase.Night && Flat(to, Me.position) > 0.4f)
            {
                ClearIntent();
                if (allowHazard) { var dir = to - Me.position; dir.y = 0; AimAt(to, 12f); held.Add(Key.W); }
                else { WalkTo(to, 0.4f); AimAt(to, 12f); }
                yield return null;
            }
            ClearIntent();
        }

        IEnumerator TitleTour()
        {
            titleToured = true; menuBusy = true;
            Shot("title", true);
            yield return Click("btnTitleSettings");
            yield return new WaitForSecondsRealtime(1.2f);
            Shot("title-settings", true);
            Write("probe", $"\"what\":\"title Settings\",\"phase\":\"{D.Phase}\",\"fromTitle\":{(D.SettingsFromTitle ? "true" : "false")}");
            Tap(Key.Escape);
            yield return new WaitForSecondsRealtime(1f);
            Write("probe", $"\"what\":\"Esc back from title Settings\",\"phase\":\"{D.Phase}\"");
            Shot("title-back", true);
            menuBusy = false; phaseSince = Now - 2f;
        }

        /// <summary>Moves the virtual mouse onto a UI button and clicks it, as a player would.</summary>
        IEnumerator Click(string buttonName)
        {
            var doc = FindAnyObjectByType<UIDocument>();
            var b = doc ? doc.rootVisualElement.Q<Button>(buttonName) : null;
            if (b == null || b.resolvedStyle.display == DisplayStyle.None) { Write("probe", $"\"what\":\"button {buttonName} not on screen\""); yield break; }
            var root = doc.rootVisualElement.worldBound; var c = b.worldBound.center;
            pointer = new Vector2(c.x / root.width * Screen.width, Screen.height - c.y / root.height * Screen.height);
            for (int i = 0; i < 4; i++) yield return null;
            lmbTap = 2;
            for (int i = 0; i < 4; i++) yield return null;
            Write("click", $"\"button\":\"{buttonName}\",\"x\":{pointer.x:0},\"y\":{pointer.y:0}");
        }

        void OnDestroy() { try { log?.Dispose(); } catch (Exception) { } }
    }
}
