// The HUD, intro card, pause and end screens (UI Toolkit, Assets/Sleepwalker/UI/Hud.uxml), plus the coach:
// a short prompt the first time each new thing happens. Reads the director; never changes gameplay.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    [RequireComponent(typeof(UIDocument))]
    public class Hud : MonoBehaviour
    {
        // first-time prompts already shown this session (survives restarts, so they never nag)
        static readonly HashSet<Cue> shown = new();

        NightDirector D => NightDirector.I;
        VisualElement hud, intro, pause, end, fade, danger, prompt, promptBox, healthFill, nerve, hourFill;
        readonly VisualElement[] diamondFill = new VisualElement[3];
        Label objectiveText, hourLeft, nightText, dawnText, dangerText, promptTitle, promptText, beginText, lucidReady, verdict, tip, endKicker, endWhat, endWhy, endStats, endHits;
        HouseMap endMap; float replayTime; Label endAssist;
        DawnDial dial;

        readonly Queue<(string title, string text, bool danger)> queue = new();
        float promptLeft, blink, endDelay = -1, dangerCooldown;

        void OnEnable()
        {
            var root = GetComponent<UIDocument>().rootVisualElement;
            T Q<T>(string n) where T : VisualElement => root.Q<T>(n);
            hud = Q<VisualElement>("hud"); intro = Q<VisualElement>("intro"); pause = Q<VisualElement>("pause");
            end = Q<VisualElement>("end"); fade = Q<VisualElement>("fade"); danger = Q<VisualElement>("danger");
            prompt = Q<VisualElement>("prompt"); promptBox = Q<VisualElement>("promptBox");
            healthFill = Q<VisualElement>("healthFill"); nerve = Q<VisualElement>("nerve"); hourFill = Q<VisualElement>("hourFill");
            objectiveText = Q<Label>("objectiveText"); hourLeft = Q<Label>("hourLeft");
            for (int i = 0; i < 3; i++) diamondFill[i] = Q<VisualElement>("diamond" + i);
            journal = new Journal(root);
            ring = new LullRing(); hud.Add(ring);
            var dim = new VisualElement { pickingMode = PickingMode.Ignore }; dim.AddToClassList("surfacing-dim"); hud.Insert(0, dim);
            stirEye = new StirEye(dim); hud.Add(stirEye);
            lightsOut = Q<VisualElement>("lightsOut"); ruleCard = Q<VisualElement>("ruleCard"); chimeCard = Q<VisualElement>("chimeCard");
            ruleKicker = Q<Label>("ruleKicker"); ruleHeadline = Q<Label>("ruleHeadline"); ruleBody = Q<Label>("ruleBody");
            chimeKicker = Q<Label>("chimeKicker"); chimeKeys = Q<Label>("chimeKeys"); chimeRows = Q<VisualElement>("chimeRows");
            diagram = new RuleDiagram(); diagram.StretchToParentSize(); Q<VisualElement>("ruleDiagram").Add(diagram);
            teach = new Teaching(Progress.HasSeenRule, Progress.SeeRule, Progress.ForgetRule);
            nightText = Q<Label>("nightText"); dawnText = Q<Label>("dawnText"); dangerText = Q<Label>("dangerText");
            promptTitle = Q<Label>("promptTitle"); promptText = Q<Label>("promptText"); beginText = Q<Label>("beginText");
            lucidReady = Q<Label>("lucidReady"); verdict = Q<Label>("verdict"); tip = Q<Label>("tip");
            endKicker = Q<Label>("endKicker"); endWhat = Q<Label>("endWhat"); endWhy = Q<Label>("endWhy"); endStats = Q<Label>("endStats"); endHits = Q<Label>("endHits");
            endMap = new HouseMap(); endMap.StretchToParentSize(); Q<VisualElement>("endMap").Add(endMap);
            Q<Button>("btnTryAgain").clicked += () => { if (D.House.Outcome == Outcome.Dawn) D.Restart(); else D.TryAgain(); };
            Q<Button>("btnMorning").clicked += () => D.LetMorningCome();
            Q<Button>("btnWatch").clicked += () => replayTime = 0; // play the overhead replay again from the top
            endAssist = Q<Label>("endAssist");
            // returning players see where they are
            var progress = Q<Label>("introProgress");
            progress.text = Progress.BestNight > 0 ? $"NIGHT {NightDirector.NightNumber}   ·   BEST: SURVIVED NIGHT {Progress.BestNight}" : NightDirector.NightNumber > 1 ? $"NIGHT {NightDirector.NightNumber}" : "";
            progress.style.display = progress.text.Length > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            Q<Label>("buildStamp").text = BuildInfo.Current.Label; // T-BLD-002-2: every build names its version and commit

            dial = new DawnDial(); dial.StretchToParentSize(); Q<VisualElement>("dawnDial").Add(dial);

            // settings on the pause card, saved as soon as they change
            var sens = Q<Slider>("sensitivity"); sens.SetValueWithoutNotify(Settings.Sensitivity); sens.RegisterValueChangedCallback(e => Settings.Sensitivity = e.newValue);
            var vol = Q<Slider>("volume"); vol.SetValueWithoutNotify(Settings.Volume); vol.RegisterValueChangedCallback(e => Settings.Volume = e.newValue);
            var inv = Q<Toggle>("invertY"); inv.SetValueWithoutNotify(Settings.InvertY); inv.RegisterValueChangedCallback(e => Settings.InvertY = e.newValue);
            // comfort (pack P007): the FOV label shows whole degrees so players can tell each other what they use
            var fov = Q<Slider>("fov"); fov.SetValueWithoutNotify(Settings.Fov); fov.label = $"Field of view  {Settings.Fov:0}°";
            fov.RegisterValueChangedCallback(e => { Settings.Fov = Mathf.Round(e.newValue); fov.label = $"Field of view  {Settings.Fov:0}°"; });
            var shake = Q<Slider>("shake"); shake.SetValueWithoutNotify(Settings.Shake); shake.RegisterValueChangedCallback(e => Settings.Shake = e.newValue);
            var bob = Q<Slider>("headBob"); bob.SetValueWithoutNotify(Settings.HeadBob); bob.RegisterValueChangedCallback(e => Settings.HeadBob = e.newValue);
            var padSens = Q<Slider>("padSensitivity"); padSens.SetValueWithoutNotify(Settings.PadSensitivity); padSens.RegisterValueChangedCallback(e => Settings.PadSensitivity = e.newValue);
            var size = Q<DropdownField>("textSize"); size.choices = new List<string>(Settings.TextSizes);
            size.SetValueWithoutNotify(Settings.TextSizes[Settings.TextSize]);
            size.RegisterValueChangedCallback(e => { Settings.TextSize = size.choices.IndexOf(e.newValue); ApplyTextSize(); });
            var tips = Q<DropdownField>("promptMode"); tips.choices = new List<string> { "Full", "Reduced", "Off" };
            tips.SetValueWithoutNotify(tips.choices[(int)Settings.Prompts]);
            tips.RegisterValueChangedCallback(e => { Settings.Prompts = (PromptMode)tips.choices.IndexOf(e.newValue); prompts.Mode = Settings.Prompts; });
            root.schedule.Execute(() => fade.AddToClassList("fade--out")).ExecuteLater(50); // fade in from the night colour

            this.root = root;
            ApplyTextSize();
            BuildTitleMenu();
            BuildControlsList(Q<VisualElement>("controlsList"));
            Controls.SchemeChanged += RefreshKeys; Controls.BindingsChanged += RefreshKeys;
            RefreshKeys();
        }

        void OnDisable() { Controls.SchemeChanged -= RefreshKeys; Controls.BindingsChanged -= RefreshKeys; }

        VisualElement root;
        readonly Dictionary<Act, (Button key, Label clash)> bindRows = new();

        static string ActName(Act a) => a switch
        {
            Act.Swing => "Swing", Act.Block => "Block · parry", Act.Dash => "Dash",
            Act.Sprint => "Sprint", Act.Peek => "See the real house", Act.Lucid => "Steer · guide her home", Act.Interact => "Use · carry on", _ => a.ToString(),
        };

        /// <summary>Pause card: one row per action with its button; click it, then press the new button (pack P008).</summary>
        void BuildControlsList(VisualElement list)
        {
            if (list == null) return;
            list.Add(new Label("CONTROLS") { name = "controlsTitle" });
            foreach (var a in Controls.Rebindable)
            {
                var row = new VisualElement(); row.AddToClassList("bind-row");
                var label = new Label(ActName(a)); label.AddToClassList("bind-name");
                var key = new Button(); key.AddToClassList("bind-key");
                var clash = new Label(); clash.AddToClassList("bind-clash");
                key.clicked += () =>
                {
                    key.text = "PRESS…"; key.AddToClassList("bind-key--waiting");
                    Controls.Rebind(a, () => { key.RemoveFromClassList("bind-key--waiting"); RefreshKeys(); });
                };
                row.Add(label); row.Add(key); list.Add(row); list.Add(clash);
                bindRows[a] = (key, clash);
            }
            var reset = new Button(() => Controls.ResetAll()) { text = "RESET TO DEFAULTS" };
            reset.AddToClassList("bind-reset");
            list.Add(reset);
        }

        /// <summary>Puts the current device's button names everywhere a key is shown. Runs when the player switches
        /// between keyboard and gamepad, and after a rebind.</summary>
        // ---- the title menu (pack T16, ch12 §5.7): one press from menu to control ------------------------------
        Button btnBegin; readonly List<Button> menuOthers = new(); bool overOther; bool titleWasOn;
        void BuildTitleMenu()
        {
            btnBegin = root.Q<Button>("btnBegin");
            root.Q("titleShade").style.backgroundImage = new StyleBackground(LeftShade()); // the room shows through on the right
            bool returning = Progress.Returning;
            btnBegin.text = TitleText.MainButton(returning);
            btnBegin.clicked += () => D.Begin();

            void Other(string name, System.Action act, bool show = true)
            {
                var b = root.Q<Button>(name); b.clicked += act; menuOthers.Add(b);
                b.style.display = show ? DisplayStyle.Flex : DisplayStyle.None;
                b.RegisterCallback<PointerEnterEvent>(_ => overOther = true);
                b.RegisterCallback<PointerLeaveEvent>(_ => overOther = false);
            }
            Other("btnNewGame", () => D.NewGame(), returning);
            var last = root.Q<Label>("lastTime");
            last.text = returning && Progress.LastTime.Length > 0 ? Controls.Fill(Progress.LastTime) : "";
            root.Q("lastTimeBox").style.display = last.text.Length > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            Other("btnTitleSettings", () => D.OpenSettingsFromTitle());
            Other("btnQuitGame", () => { Application.Quit();
#if UNITY_EDITOR
                UnityEditor.EditorApplication.isPlaying = false;
#endif
            });
        }

        // ---- the tag over Wren (ch12 §4.2: "WREN · ASLEEP" when she is first in view, then how she stands) ----
        Label peekBanner;
        /// <summary>While peeking, a plain banner says what you are looking at (playtest: peek looked too like the dream).</summary>
        void PeekBanner(bool on)
        {
            if (peekBanner == null)
            {
                peekBanner = new Label("THE REAL HOUSE  ·  RED HURTS HER  ·  BLUE IS THE WAY HOME") { pickingMode = PickingMode.Ignore };
                var s = peekBanner.style;
                s.position = Position.Absolute; s.top = Length.Percent(14); s.left = 0; s.right = 0;
                s.unityTextAlign = TextAnchor.MiddleCenter; s.fontSize = 26; s.letterSpacing = 4;
                s.color = Palette.Dream; s.backgroundColor = new Color(0.02f, 0.04f, 0.08f, 0.7f);
                s.paddingTop = 8; s.paddingBottom = 8;
                root.Q<VisualElement>("hud").Add(peekBanner);
            }
            peekBanner.style.display = on ? DisplayStyle.Flex : DisplayStyle.None;
        }

        Label wrenTag; SleeperView sleeper;
        void WrenTag(bool night)
        {
            if (wrenTag == null)
            {
                wrenTag = new Label { pickingMode = PickingMode.Ignore }; wrenTag.AddToClassList("wren-tag");
                root.Q<VisualElement>("hud").Add(wrenTag);
                sleeper = FindAnyObjectByType<SleeperView>();
            }
            var cam = D.player ? D.player.view.GetComponent<Camera>() : null;
            if (!night || !sleeper || !cam) { wrenTag.style.display = DisplayStyle.None; return; }
            var head = sleeper.transform.position; // across her middle: she is tall enough that her head is often off-screen
            var vp = cam.WorldToViewportPoint(head);
            bool inView = vp.z > 0 && vp.x > 0.04f && vp.x < 0.96f && vp.y > 0.12f && vp.y < 0.83f; // clear of the top banner and the dial
            wrenTag.style.display = inView ? DisplayStyle.Flex : DisplayStyle.None;
            if (!inView) return;
            var at = RuntimePanelUtils.CameraTransformWorldToPanel(wrenTag.panel, head, cam);
            wrenTag.style.left = at.x - 150; wrenTag.style.top = at.y - 28;
            var h = D.House; var near = D.Nearest;
            bool danger = near is { steps: <= 2 } && !h.Body.Equals(House.LoftBed);
            wrenTag.text = h.Body.Equals(House.LoftBed) ? "WREN · ASLEEP"
                : danger ? "WREN" // the banner at the top already says how far, so the tag just marks her, in orange
                : "WREN · OFF HER BED";
            wrenTag.EnableInClassList("wren-tag--red", danger);
        }

        // ---- the edge tell (FEEL_AUDIT #5): a wind-up you can't see gets an amber chevron at the screen edge, pointing at it ----
        Label tellArrow;
        void TellArrow(bool night)
        {
            if (tellArrow == null)
            {
                tellArrow = new Label("▲") { pickingMode = PickingMode.Ignore }; tellArrow.AddToClassList("tell-arrow");
                root.Q<VisualElement>("hud").Add(tellArrow);
            }
            var cam = D.player ? D.player.view.GetComponent<Camera>() : null;
            Nightmare worst = null; float most = 0;
            if (night && cam)
                foreach (var n in D.Nightmares)
                {
                    if (!n || n.WindupProgress <= 0) continue;
                    var vp = cam.WorldToViewportPoint(n.transform.position + Vector3.up * 0.6f);
                    bool seen = vp.z > 0 && vp.x > 0.08f && vp.x < 0.92f && vp.y > 0.05f && vp.y < 0.95f;
                    if (!seen && n.WindupProgress + 0.01f > most) { most = n.WindupProgress + 0.01f; worst = n; }
                }
            if (!worst) { tellArrow.style.display = DisplayStyle.None; return; }
            var local = cam.transform.InverseTransformDirection(worst.transform.position - cam.transform.position);
            float a = Mathf.Atan2(local.x, local.z); // 0 ahead, ±π behind
            var size = root.layout.size; var c = size / 2;
            var p = c + new Vector2(Mathf.Sin(a) * size.x * 0.44f, -Mathf.Cos(a) * size.y * 0.40f);
            tellArrow.style.display = DisplayStyle.Flex;
            tellArrow.style.left = p.x - 24; tellArrow.style.top = p.y - 24;
            tellArrow.style.rotate = new Rotate(new Angle(a * Mathf.Rad2Deg, AngleUnit.Degree));
            tellArrow.style.opacity = 0.55f + 0.45f * Mathf.PingPong(Time.unscaledTime * 6, 1);
            tellArrow.EnableInClassList("tell-arrow--locked", worst.Locked);
        }

        /// <summary>Captions, prompts and side notes follow the Text size setting (S / M / L / XL).</summary>
        void ApplyTextSize()
        {
            if (root == null) return;
            for (int i = 0; i < 4; i++) root.EnableInClassList("text-" + Settings.TextSizes[i].ToLowerInvariant(), i == Settings.TextSize);
        }

        /// <summary>A night-blue fade from nearly solid on the left to clear (USS has no gradients).</summary>
        static Texture2D LeftShade()
        {
            var t = new Texture2D(256, 1, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
            for (int x = 0; x < 256; x++)
            {
                float a = Mathf.Lerp(0.95f, 0f, Mathf.SmoothStep(0f, 1f, (x / 255f - 0.45f) / 0.55f)); // solid under the text, then clears
                t.SetPixel(x, 0, new Color(0.055f, 0.063f, 0.125f, a));
            }
            t.Apply();
            return t;
        }

        void UpdateTitleMenu()
        {
            if (!titleWasOn)
            {
                titleWasOn = true; FocusSoon("btnBegin");
                // the Settings page covered the menu, so the pointer-leave from Settings never came: without this the
                // title kept treating Space as a press for Settings and ignored it (playtest 2026-12-10)
                overOther = false;
                bool returning = Progress.Returning; // read here: the director is awake by the first frame
                var place = root.Q<Label>("savePlace");
                place.text = returning ? $"{TitleText.Place(NightDirector.NightNumber, D.Script != null, D.Script != null ? D.Hour + 1 : 1)}\n{TitleText.Next(Progress.HasSeenRule)}" : "";
                if (Progress.Note != null) place.text = Progress.Note + (place.text.Length > 0 ? "\n" + place.text : ""); // a rescued or refused save says so
                place.style.display = place.text.Length > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            }
            var focused = root.panel?.focusController?.focusedElement as Button;
            NightDirector.HoldBegin = overOther || (focused != null && menuOthers.Contains(focused));
            root.Q<Label>("comfortLine").text = TitleText.Comfort(Settings.Prompts, Settings.Shake, Settings.HeadBob, Settings.Fov);
        }

        void RefreshKeys()
        {
            if (root == null) return;
            void Cap(string n, Act a) { var l = root.Q<Label>(n); if (l != null) l.text = Controls.Key(a); }
            Cap("capMove", Act.Move); Cap("capSwing", Act.Swing); Cap("capBlock", Act.Block); Cap("capDash", Act.Dash);
            Cap("capPeek", Act.Peek); Cap("capLucid", Act.Lucid); Cap("capPause", Act.Pause);
            beginText.text = $"{Controls.Key(Act.Begin)}  TO FALL ASLEEP";
            var ph = root.Q<Label>("pauseHint");
            if (ph != null) ph.text = $"{Controls.Key(Act.Pause)}  RESUME     ·     {Controls.Key(Act.Restart)}  {(D && D.Script == null ? "RESTART THE NIGHT" : "RESTART THIS HOUR")}";
            lucidReady.text = $"{Controls.Key(Act.Lucid)}  ·  STEER HER ONE STEP HOME";
            var again = root.Q<Label>("againText");
            if (again != null) again.text = D && D.House != null && D.House.Outcome == Outcome.Dawn
                ? $"{Controls.Key(Act.Restart)}  NEXT NIGHT"
                : $"{Controls.Key(Act.Restart)}  TRY AGAIN     ·     {Controls.Key(Act.Interact)}  LET MORNING COME";
            foreach (var kv in bindRows)
            {
                kv.Value.key.text = Controls.Key(kv.Key);
                var clash = Controls.Conflicts(kv.Key);
                kv.Value.clash.text = clash.Count > 0 ? "also used for " + string.Join(", ", clash.ConvertAll(ActName)).ToLowerInvariant() : "";
                kv.Value.clash.style.display = clash.Count > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            }
        }

        void Start()
        {
            if (D) D.Cued += OnCue;
            prompts.Mode = Settings.Prompts; // Settings: tutorial prompts full / reduced / off
        }

        // ---- ch12 §5.3 prompts (pack T14): what triggers each, what retires it, what brings it back -------------
        public readonly PromptQueue prompts = new();
        float idleFor, steerBrinkFor; Vector3 lastPos; float walked; bool dashedOnce, steerReshown;
        void WatchPrompts(float dt)
        {
            var p = D.player; int night = NightDirector.NightNumber;
            // P-move: no input 4 s after control; retires after 2 m walked
            var pos = p.transform.position; pos.y = 0;
            float step = (pos - lastPos).magnitude; lastPos = pos;
            if (step < 0.5f) walked += step;
            if (walked >= 2f) prompts.Did(PromptId.Move);
            if (Controls.Move.sqrMagnitude < 0.01f && Controls.LookDelta().sqrMagnitude < 0.01f) idleFor += dt; else idleFor = 0;
            if (idleFor > 4f && D.T < 60f) prompts.Trigger(PromptId.Move, night);
            // P-peek: night 2, 5 s into hour 1
            if (D.T > 5f) prompts.Trigger(PromptId.Peek, night);
            // P-steer re-show: at the brink with a full diamond, unspent for 3 s (once a night)
            bool brinkFull = D.Nearest is { steps: <= 1 } && p.Lucidity >= D.tune.lucidityCost;
            steerBrinkFor = brinkFull ? steerBrinkFor + dt : 0;
            if (steerBrinkFor > 3f && !steerReshown && prompts.Retired(PromptId.Steer)) { steerReshown = true; prompts.Evidence(PromptId.Steer); }
            else if (steerBrinkFor > 3f && !prompts.Retired(PromptId.Steer)) prompts.Trigger(PromptId.Steer, night);
        }

        /// <summary>The prompt side of a cue: triggers and retirements from ch12's table.</summary>
        void PromptCue(Cue c)
        {
            int night = NightDirector.NightNumber;
            switch (c)
            {
                case Cue.Dash:
                    foreach (var n in D.Nightmares) if (n && n.Attacking) { prompts.Did(PromptId.Dash); dashedOnce = true; break; }
                    break;
                case Cue.Telegraph:
                    if (D.Hour >= 1 || D.Script == null) prompts.Trigger(PromptId.Parry, night); // the white flash comes with hour 2
                    if (dashedOnce) prompts.Trigger(PromptId.Aim, night);
                    break;
                case Cue.Parry: prompts.Did(PromptId.Parry); parryMisses = 0; break;
                case Cue.Hurt:
                    if (Controls.Held(Act.Block))
                    {
                        // four blocked-but-unparried hits inside a minute: the window restarts once a minute has gone
                        if (parryMisses == 0 || Time.unscaledTime - firstMiss >= 60f) { parryMisses = 0; firstMiss = Time.unscaledTime; }
                        if (++parryMisses >= 4) prompts.Evidence(PromptId.Parry);
                    }
                    break;
                case Cue.LucidityFull: prompts.Trigger(PromptId.Steer, night); break;
                case Cue.Guide: prompts.Did(PromptId.Steer); break;
                case Cue.Peek: prompts.Did(PromptId.Peek); break;
                case Cue.Push:
                    redHitsInRow = lastForecastRed ? redHitsInRow + 1 : 0;
                    if (redHitsInRow >= 3) { prompts.Evidence(PromptId.Dash); prompts.Evidence(PromptId.Aim); }
                    break;
            }
        }
        PromptId? loggedPrompt; readonly HashSet<PromptId> loggedRetired = new();
        int parryMisses, redHitsInRow; float firstMiss; bool lastForecastRed;
        void OnDestroy() { if (D) D.Cued -= OnCue; }

        void Update()
        {
            if (!D) return;
            float dt = Time.unscaledDeltaTime;
            FadePushCaption();
            var phase = D.Phase;
            intro.EnableInClassList("card--on", phase == Phase.Intro);
            if (phase == Phase.Paused && !pause.ClassListContains("card--on"))
            {
                journal.Open(D); FocusSoon("btnResume"); PlaytestLog.Note(D.SettingsFromTitle ? "settings_open" : "journal_open");
                if (D.SettingsFromTitle) journal.ShowSettings();
                root.Q<Button>("btnRestart").style.display = D.SettingsFromTitle ? DisplayStyle.None : DisplayStyle.Flex;
                bool fromTitle = D.SettingsFromTitle; // opened from the title menu: there is no night to resume yet
                root.Q<Button>("btnResume").text = fromTitle ? "Back" : "Resume";
                root.Q<Label>("pauseKicker").text = fromTitle ? "SETTINGS · CHANGE ANY OF THESE AT ANY TIME" : "PAUSED · THE DREAM WAITS";
                root.Q<Button>("btnSettings").style.display = fromTitle ? DisplayStyle.None : DisplayStyle.Flex;
                root.Q<Button>("btnQuit").style.display = fromTitle ? DisplayStyle.None : DisplayStyle.Flex;
                root.Q<VisualElement>("tabTonight").style.display = fromTitle ? DisplayStyle.None : DisplayStyle.Flex;
                var hint = root.Q<Label>("pauseHint");
                if (hint != null) hint.text = fromTitle ? $"{Controls.Key(Act.Pause)}  BACK" : $"{Controls.Key(Act.Pause)}  RESUME     ·     {Controls.Key(Act.Restart)}  {(D && D.Script == null ? "RESTART THE NIGHT" : "RESTART THIS HOUR")}";
            }
            if (phase == Phase.Intro) UpdateTitleMenu(); else titleWasOn = false; // back from Settings: focus Begin again // fresh each time it opens; a pad starts on Resume
            pause.EnableInClassList("card--on", phase == Phase.Paused);
            hud.visible = phase == Phase.Night;

            blink += dt;
            if (blink > 0.9f) { blink = 0; beginText.ToggleInClassList("begin--dim"); }

            // clock and meters
            // the goal ladder's two always-on rungs (ch12): this hour, big; tonight, small
            float left = Mathf.Max(0, D.NightLengthSeconds - D.T);
            dial.Progress = D.T / D.NightLengthSeconds;
            bool hours = D.Script != null;
            dawnText.text = hours ? $"HOUR {D.Hour + 1} OF {D.Hours}" : $"DAWN IN {Mmss(left)}";
            nightText.text = hours ? $"WREN · NIGHT {NightDirector.NightNumber} · HOUR {D.Hour + 1} OF {D.Hours}" : $"WREN · NIGHT {NightDirector.NightNumber}";
            objectiveText.text = hours ? "Keep Wren asleep till the clock strikes" : "Keep Wren asleep until dawn";
            float hourLen = D.HourLengthSeconds;
            hourFill.style.width = Length.Percent(Mathf.Clamp01(D.HourT / hourLen) * 100);
            hourLeft.text = Mmss(Mathf.Max(0, hourLen - D.HourT));
            var p = D.player;
            float hp = Mathf.Clamp01(p.Hp / D.tune.maxHp);
            healthFill.style.width = Length.Percent(hp * 100);
            healthFill.EnableInClassList("bar-fill--low", hp < 0.3f);
            nerve.EnableInClassList("meter--on", hp < 0.5f); // nerve only shows when it is worth watching
            for (int i = 0; i < 3; i++)
            {
                float f = Mathf.Clamp01((p.Lucidity - i * D.tune.lucidityCost) / D.tune.lucidityCost);
                diamondFill[i].style.height = Length.Percent(f * 100);
                diamondFill[i].parent.EnableInClassList("diamond--full", f >= 1);
            }
            lucidReady.EnableInClassList("lucid-ready--on", p.Lucidity >= D.tune.lucidityCost && phase == Phase.Night);

            // the danger banner: how close the Sleeper is to getting hurt
            var near = D.Nearest;
            bool close = phase == Phase.Night && near is { steps: <= 2 };
            danger.EnableInClassList("danger--on", close);
            if (close) dangerText.text = $"{near.Value.steps} STEP{(near.Value.steps == 1 ? "" : "S")} FROM THE {Name(near.Value.hazard)}";
            dangerCooldown -= dt;

            // ch12 §5.3 prompts first (one at a time, never under a card), then the older first-time coaching lines
            prompts.CardUp = teach.Showing != 0 || chimeOpen || ruleCard.ClassListContains("rule-card--on");
            if (phase == Phase.Night) { prompts.Tick(dt); WatchPrompts(dt); }
            if (prompts.Current?.id != loggedPrompt) { loggedPrompt = prompts.Current?.id; if (loggedPrompt != null) PlaytestLog.Note("prompt_shown", loggedPrompt.ToString()); }
            foreach (PromptId id in System.Enum.GetValues(typeof(PromptId)))
                if (prompts.Retired(id) && loggedRetired.Add(id)) PlaytestLog.Note("prompt_retired", id.ToString());
            if (prompts.Visible && phase == Phase.Night)
            {
                promptTitle.text = ""; promptText.text = Controls.Fill(prompts.Current.Value.text);
                promptBox.EnableInClassList("prompt-box--danger", false);
                promptLeft = Mathf.Max(promptLeft, 0.2f);
            }
            promptLeft -= dt;
            if (promptLeft <= 0 && queue.Count > 0 && phase == Phase.Night && prompts.Current == null)
            {
                var (title, text, isDanger) = queue.Dequeue();
                promptTitle.text = title; promptText.text = Controls.Fill(text); // button names follow the device in use
                promptBox.EnableInClassList("prompt-box--danger", isDanger);
                promptLeft = 4.5f + text.Length * 0.02f;
            }
            prompt.EnableInClassList("prompt--on", promptLeft > 0 && phase == Phase.Night && !chimeOpen && teach.Showing == 0);

            UpdateCards(dt);
            if (phase == Phase.Night) { ring.Show(D); stirEye.Show(D); }
            WrenTag(phase == Phase.Night);
            PeekBanner(phase == Phase.Night && D.player && D.player.Peeking);
            TellArrow(phase == Phase.Night);
            // on the teaching night the Stir eye stays hidden until Rule 5 (B12); other nights it is always there
            bool eyeOn = D.Script == null || stirShown || Progress.HasSeenRule(5);
            stirEye.style.opacity = Mathf.MoveTowards(stirEye.resolvedStyle.opacity, eyeOn ? 1 : 0, dt * 1.5f);
            if (endDelay > 0 && (endDelay -= dt) <= 0) ShowEnd();
            if (end.ClassListContains("card--on")) { replayTime += dt; endMap.SetReplay(replayTime); }
        }

        Journal journal;
        LullRing ring; StirEye stirEye;

        // ---- Teaching cards (pack T07): lights-out, rule cards that slow the dream, chime cards that pause it ----
        VisualElement lightsOut, ruleCard, chimeCard, chimeRows;
        Label ruleKicker, ruleHeadline, ruleBody, chimeKicker, chimeKeys;
        RuleDiagram diagram;
        Teaching teach;
        float lightsOutLeft, cardOpenedAt;
        bool chimeOpen;

        // ch12 §5.4 card timing: shown 0.3 s after its moment, never during a locked forecast or within 1.5 s of an
        // impact (it waits), the dream at 10% for at most 6 s, keys ignored for 0.4 s, then back to full over 0.5 s
        /// <summary>A rule card ignores keys and clicks this long, so it can be read (playtest: cards were clicked away unread).</summary>
        public const float CardDeaf = 1.5f;
        const float CardDelay = 0.3f, CardSlow = 0.35f, CardMax = 6f, CardRamp = 0.5f, ImpactClear = 1.5f;
        int pendingRule; float pendingAt, rampLeft;
        Label sideNote; float sideNoteLeft;

        void Teach(TeachEvent e)
        {
            if (chimeOpen) return;
            int r = teach.On(e, D.Hour);
            if (r == 0) return;
            if (r == Teaching.DangerNote) { SideNote("NEW · DANGER", RuleBook.DangerNote); return; }
            if (r == Teaching.SteerNote) { SideNote("NEW · A REWARD", RuleBook.SteerNote); return; }
            pendingRule = r; pendingAt = Time.unscaledTime + CardDelay;
        }

        /// <summary>A note at the right edge that doesn't slow the dream (B7 during a live attack, B11's Steer reward).</summary>
        void SideNote(string kicker, string text)
        {
            if (sideNote == null)
            {
                sideNote = new Label { pickingMode = PickingMode.Ignore, enableRichText = true };
                sideNote.AddToClassList("side-note");
                root.Q<VisualElement>("hud").Add(sideNote);
            }
            sideNote.text = $"<size=12><color=#FFA23A>{kicker}</color></size>\n{Controls.Fill(text)}";
            sideNote.style.opacity = 1; sideNoteLeft = 6f;
        }

        /// <summary>True while a blow is locked or less than 1.5 s from landing: a card would hide it.</summary>
        bool ImpactNear()
        {
            var next = D.NextPush();
            return next is { } n && (n.locked || n.eta < ImpactClear);
        }

        void OpenCard(int r)
        {
            var rule = RuleBook.All[r - 1];
            ruleKicker.text = r <= RuleBook.Taught ? $"RULE {r} · NEW" : "NEW · A REWARD";
            ruleHeadline.text = rule.Headline;
            ruleBody.text = Controls.Fill(rule.Card);
            diagram.Rule = r;
            ruleCard.AddToClassList("rule-card--on");
            cardOpenedAt = Time.unscaledTime;
            queue.Clear(); promptLeft = 0; // the card says it; no coaching prompt on top
            D.SetDreamSpeed(CardSlow);    // the dream slows while you read
            if (r == 5) stirShown = true; // the Stir eye fades in with its rule (B12)
            PlaytestLog.Note("rule_card_shown", r.ToString());
        }

        void CloseRule()
        {
            bool wasOpen = ruleCard.ClassListContains("rule-card--on");
            teach.Close(); pendingRule = 0;
            ruleCard.RemoveFromClassList("rule-card--on");
            if (!chimeOpen && wasOpen) rampLeft = CardRamp; // back to full speed over 0.5 s, not a jolt
            if (wasOpen) PlaytestLog.Note("rule_card_closed", "", 0, (Time.unscaledTime - cardOpenedAt).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + "s");
        }

        static string Ordinal(int n) => n switch { 1 => "ONE", 2 => "TWO", 3 => "THREE", 4 => "FOUR", _ => n.ToString() };

        void ShowChime()
        {
            if (teach.Showing != 0)
            {
                // a card still waiting to open is kept for after the chime: its rule is already marked seen
                int waiting = ruleCard.ClassListContains("rule-card--on") ? 0 : pendingRule;
                CloseRule(); pendingRule = waiting;
            }
            chimeOpen = true; rampLeft = 0; chimeOpenedAt = Time.unscaledTime;
            D.SetDreamSpeed(0); // the dream waits under the card
            int struck = D.Hour; // the hour just begun, from 0: the clock struck that many
            int night = NightDirector.NightNumber, hoursLeft = D.Hours - struck;
            chimeKicker.text = $"THE CLOCK STRIKES {Ordinal(struck)}";
            chimeRows.Clear();
            Row("This home", night <= Sleepwalker.Bodyguard.HomeNights ? $"Help Wren rest. <i>Night {night} of {Sleepwalker.Bodyguard.HomeNights}.</i>" : $"Help Wren rest. <i>Night {night}, beyond Home 1.</i>");
            Row("Tonight", $"Keep Wren asleep until dawn. <i>{hoursLeft} hour{(hoursLeft == 1 ? "" : "s")} left.</i>");
            var learned = new List<string>();
            foreach (var r in RuleBook.All) if (r.Number <= RuleBook.Taught && Progress.HasSeenRule(r.Number)) learned.Add("✓ " + r.Headline);
            if (teach.TeachAtChime()) Row("Rule 1", "<b>They want her.</b> Whatever reaches her drags her one step toward the nearest red."); // a quiet hour still teaches it (B8)
            if (learned.Count > 0) Row("You learned", string.Join("   ", learned));
            bool badHour = !D.House.Body.Equals(House.LoftBed);
            Row("Next hour", badHour ? "Spend the quiet getting between her and the red."
                : struck == 1 ? "Two of them. <i>Watch for the white flash: that is your moment.</i>"
                : "Three of them, still one at a time. <i>Hits close together stir her.</i>");
            Row("Wren", WrenNow());
            chimeKeys.text = $"{Controls.Key(Act.Interact)} / {Controls.Key(Act.Begin)}  CARRY ON     ·     {Controls.Key(Act.Journal)}  JOURNAL";
            chimeCard.AddToClassList("card--on");
        }

        void Row(string key, string text)
        {
            var row = new VisualElement(); row.AddToClassList("chime-row");
            var k = new Label(key); k.AddToClassList("chime-key");
            var t = new Label(text) { enableRichText = true }; t.AddToClassList("chime-text");
            row.Add(k); row.Add(t); chimeRows.Add(row);
        }

        string WrenNow()
        {
            var h = D.House;
            if (h.Body.Equals(House.LoftBed)) return "Asleep on her bed · unhurt";
            var near = D.Nearest;
            string where = h.Prep.Rugs.Contains(h.Body) ? "On the rug" : "Off her bed";
            return near is { } n ? $"{where} · {n.steps} step{(n.steps == 1 ? "" : "s")} from the {HouseMap.HazardName(n.hazard).ToLowerInvariant()}" : where + " · unhurt";
        }

        float chimeOpenedAt;
        /// <summary>The chime card closes on {Interact}, or on Begin (Space, Enter, a click) once it has been up a moment,
        /// so a swing already in the hand doesn't skip it. Before, only E closed it, and a mouse-only player was stuck
        /// under it for good (playtest 2026-12-10).</summary>
        public static bool ChimeCloses(bool interact, bool begin, float openFor) => interact || (begin && openFor >= ChimeDeaf);
        public const float ChimeDeaf = 0.8f;

        void CloseChime()
        {
            chimeOpen = false;
            chimeCard.RemoveFromClassList("card--on");
            D.SetDreamSpeed(1);
        }

        void UpdateCards(float dt)
        {
            bool night = D.Phase == Phase.Night;
            lightsOutLeft -= dt;
            lightsOut.EnableInClassList("lights-out--on", night && lightsOutLeft > 0 && !chimeOpen);
            if (chimeOpen && night && ChimeCloses(Controls.Pressed(Act.Interact), Controls.Pressed(Act.Begin), Time.unscaledTime - chimeOpenedAt)) CloseChime();
            bool anyKey = Controls.Pressed(Act.Interact) || Controls.Pressed(Act.Begin) || Controls.Pressed(Act.Swing) || Controls.Pressed(Act.Block);
            bool cardUp = ruleCard.ClassListContains("rule-card--on");
            if (pendingRule != 0 && !cardUp && night && !chimeOpen && Time.unscaledTime >= pendingAt && !ImpactNear()) { OpenCard(pendingRule); pendingRule = 0; cardUp = true; }
            if (cardUp && night && Time.unscaledTime - cardOpenedAt > CardDeaf && (anyKey || Time.unscaledTime - cardOpenedAt > CardMax)) CloseRule();
            if (rampLeft > 0 && !chimeOpen && night)
            {
                rampLeft -= dt;
                D.SetDreamSpeed(Mathf.Lerp(1, CardSlow, Mathf.Clamp01(rampLeft / CardRamp)));
            }
            if (sideNote != null && sideNoteLeft > 0) { sideNoteLeft -= dt; sideNote.style.opacity = Mathf.Clamp01(sideNoteLeft / 0.6f); }
            if (night) WatchLessons();
        }

        // hour 2: the player turns a red forecast safe before the lock (B9); hour 3: Stir builds to 30 (B12)
        Nightmare redFrom; bool stirShown;
        static int NightNumberNow => NightDirector.NightNumber;
        void WatchLessons()
        {
            var next = D.NextPush();
            if (next is { } n && n.from && !n.locked)
            {
                var kind = Forecast.Describe(D.House, n.dir, n.steps, Grid.Fallback(n.from.Travel(D.player.transform.position))).kind;
                lastForecastRed = kind == Notch.Hazard;
                if (kind == Notch.Hazard) { redFrom = n.from; if (D.Hour >= 1) prompts.Trigger(PromptId.Dash, NightNumberNow); }
                else if (redFrom == n.from) { redFrom = null; Teach(TeachEvent.TurnedSafe); prompts.Did(PromptId.Aim); PlaytestLog.Note("forecast_turned_safe"); }
            }
            else if (next == null) redFrom = null;
            if (D.Stir.Current >= Teaching.StirTeachAt) Teach(TeachEvent.StirRising);
        }
        public static string Mmss(float seconds) => $"{(int)seconds / 60}:{(int)seconds % 60:00}";

        static string Name(Hazard h) => h switch
        {
            Hazard.Stairs => "STAIRS", Hazard.Stove => "STOVE", Hazard.Hearth => "HEARTH", Hazard.FrontDoor => "FRONT DOOR", _ => "DANGER",
        };

        /// <summary>Shows a prompt the first time a cue happens this session.</summary>
        void Once(Cue c, string title, string text, bool isDanger = false)
        {
            if (!shown.Add(c)) return;
            if (queue.Count < 3) queue.Enqueue((title, text, isDanger));
        }

        // a short line every time she is shoved (pack T11), so a push is never missed behind the fight
        Label pushCaption; float pushCaptionLeft;
        void PushCaption()
        {
            if (D.History.Count == 0) return;
            var p = D.History[^1];
            if (pushCaption == null)
            {
                pushCaption = new Label { pickingMode = PickingMode.Ignore }; pushCaption.AddToClassList("push-caption");
                root.Q<VisualElement>("hud").Add(pushCaption);
            }
            bool held = p.Steps == 0 && D.House.Prep.Rugs.Contains(p.To); // a rug took the whole shove
            int left = D.House.RugHoldsLeft(p.To);
            string steps = held ? (left > 0 ? $"THE RUG HOLDS HER · {left} MORE" : "THE RUG HOLDS HER · NOW WORN FLAT") : p.Steps == 0 ? "she sways but holds" : p.Steps == 1 ? "WREN STUMBLES 1 STEP" : $"WREN STUMBLES {p.Steps} STEPS";
            string end = p.Hazard != Hazard.None ? $" · INTO {EndCardText.HazardWord(p.Hazard).ToUpperInvariant()}"
                : D.House.Prep.Rugs.Contains(p.To) ? " · THE RUG CATCHES HER" : "";
            // say who did it, and where it was if you couldn't see it (playtest: "you rarely see what shoved her")
            string who = p.Steps == 0 && held ? "" : p.OnScreen ? $"{p.Who.ToUpperInvariant()}  ·  " : $"{p.Who.ToUpperInvariant()} {p.Side.ToUpperInvariant()}  ·  ";
            pushCaption.text = $"{who}{steps.ToUpperInvariant()}{end}";
            pushCaption.EnableInClassList("push-caption--red", p.Hazard != Hazard.None || D.Nearest is { steps: <= 1 });
            pushCaption.style.opacity = 1; pushCaptionLeft = 1.8f;
        }

        void FadePushCaption()
        {
            if (pushCaption == null || pushCaptionLeft <= 0) return;
            pushCaptionLeft -= Time.unscaledDeltaTime;
            pushCaption.style.opacity = Mathf.Clamp01(pushCaptionLeft / 0.5f);
        }

        void OnCue(Cue c)
        {
            PromptCue(c);
            switch (c) // the teaching moments first (ch12): each may raise a rule card once per save
            {
                case Cue.Begin when NightDirector.NightNumber <= Sleepwalker.Bodyguard.HomeNights:
                    root.Q<Label>("loNight").text = $"Night {NightDirector.NightNumber} of {Sleepwalker.Bodyguard.HomeNights}";
                    lightsOutLeft = 5.5f;
                    break;
                case Cue.Push: Teach(TeachEvent.Hit); PushCaption(); break;
                case Cue.Telegraph: Teach(TeachEvent.Telegraph); break;
                case Cue.Parry: Teach(TeachEvent.Parry); break;
                case Cue.LucidityFull: Teach(TeachEvent.LucidityFull); break;
                case Cue.Dash:
                    foreach (var n in D.Nightmares) if (n && n.Attacking) { Teach(TeachEvent.Dodge); break; }
                    break;
                case Cue.Chime: ShowChime(); break;
                case Cue.StirPip when D.Script == null: Once(c, "Stir", "She turned over. Shoves that come close together set a pip on the eye, bottom left. Three wake her.", true); break;
            }
            // night 1 teaches with ch12's cards and prompt table only (one thing at a time), so the older first-time
            // lines stay quiet there; only "Wren grabs the rail" (a ch12 caption) and the drift murmur still show
            bool taught = D.Script != null;
            switch (c)
            {
                case Cue.MiteArrives when !taught:
                    Once(c, "The Unsent", "They circle you, glow amber, then dive in a straight line. {Swing} to swing first, or {Dash} to dash through.");
                    break;
                case Cue.Push when !taught:
                    Once(c, "She moved", "It reached her and dragged her a step toward the red. Get between them and her.", true);
                    break;
                case Cue.Hurt when !taught:
                    if (!shown.Contains(Cue.Parry)) Once(c, "Block", "Hold {Block} to halve the damage. Tap it just before a hit lands to parry.");
                    break;
                case Cue.Parry when !taught:
                    Once(c, "Parry!", "You stunned it and gained lucidity. Hits on you never move her: block them for her.");
                    break;
                case Cue.Kill when !taught:
                    Once(c, "Gone", "Every nightmare you destroy builds lucidity.");
                    break;
                case Cue.LucidityFull when !taught:
                    Once(c, "Lucid", "Press {Lucid} to walk her one step back toward bed.");
                    break;
                case Cue.LodgerArrives:
                    Once(c, "The Wardrobe", "It winds up slowly, then slams. If she is in the ring, she is dragged three steps. Hit it first.", true);
                    break;
                case Cue.Drift:
                    Once(c, "Sleepwalking", "Left alone, she drifts toward danger. A rug stops her.");
                    break;
                case Cue.DriftWarn: // N25: the murmur, captioned
                    if (D.DriftNext is { } nd)
                    {
                        if (pushCaption == null) { pushCaption = new Label { pickingMode = PickingMode.Ignore }; pushCaption.AddToClassList("push-caption"); root.Q<VisualElement>("hud").Add(pushCaption); }
                        var toward = House.HazardAt(nd) != Hazard.None ? $" · TOWARD THE {Name(House.HazardAt(nd))}"
                            : D.Nearest is { } nh ? $" · THE {Name(nh.hazard)} IS {nh.steps} STEP{(nh.steps == 1 ? "" : "S")} AWAY" : "";
                        pushCaption.text = $"[WREN MURMURS]  ·  SHE'S ABOUT TO WALK{toward}";
                        pushCaption.EnableInClassList("push-caption--red", D.Nearest is { steps: <= 2 });
                        pushCaption.style.opacity = 1; pushCaptionLeft = 3f;
                    }
                    break;
                case Cue.NearHazard when dangerCooldown <= 0 && !taught:
                    dangerCooldown = 8;
                    Once(c, "Danger", "She's close to getting hurt. Keep them off her: one more that reaches her drags her into the red.", true);
                    break;
                case Cue.Caught:
                    queue.Clear(); Once(c, "Wren grabs the rail", D.Script != null ? "She stopped at the edge. Tonight the dream catches her. From tomorrow night, a push into the red wakes her." : "The dream caught her this once. Next time a shove into the red ends the night. Keep the red in front of you.", true);
                    break;
                case Cue.Peek when !taught:
                    Once(c, "The real house", "Red is where she gets hurt. The blue trail is her safe way back to bed.");
                    break;
                case Cue.Dawn:
                case Cue.Lost:
                    if (pendingRule != 0 && !ruleCard.ClassListContains("rule-card--on")) { teach.Withdraw(pendingRule); pendingRule = 0; } // never opened: teach it next time
                    endDelay = c == Cue.Dawn ? 0.9f : 0.6f;
                    queue.Clear(); promptLeft = 0;
                    break;
            }
        }

        /// <summary>Gives a button keyboard/pad focus once the card has laid out, so a gamepad can press it straight away.</summary>
        void FocusSoon(string name) { var b = root.Q<Button>(name); b?.schedule.Execute(() => b.Focus()).ExecuteLater(50); }

        void ShowEnd()
        {
            CloseRule(); CloseChime(); // the end card stands alone
            if (pushCaption != null) { pushCaption.style.opacity = 0; pushCaptionLeft = 0; }
            bool won = D.House.Outcome == Outcome.Dawn;
            PushRecord? last = D.History.Count > 0 ? D.History[^1] : null;
            if (last is { } l && l.Hazard == Hazard.None) last = null; // the night ended some other way (a drift)
            int hitsThisHour = 0, cluster = 0; float clusterFrom = D.T;
            foreach (var h in D.History) { if (h.Hour == D.Hour) hitsThisHour++; if (D.T - h.Time <= 8f) { cluster++; clusterFrom = Mathf.Min(clusterFrom, h.Time); } }
            var card = EndCardText.For(D.House.Outcome, D.House.HitHazard, last, NightDirector.NightNumber, D.Hour, D.Hours,
                new EndFacts(NightDirector.Bodyguard && D.House.Outcome == Outcome.Panic ? D.HitsOnTheo : hitsThisHour, cluster, Mathf.Max(1, D.T - clusterFrom)));
            endKicker.text = card.Kicker + (D.NewBest ? "   ·   NEW BEST" : "");
            endKicker.EnableInClassList("end-kicker--won", won);
            verdict.text = card.Headline;
            endWhat.text = Controls.Fill(card.What);
            endWhy.text = Controls.Fill(card.Why);
            tip.text = Controls.Fill(card.Next);
            Progress.LastTime = TitleText.LastTime(NightDirector.NightNumber, D.Script != null ? D.Hour + 1 : 0, card.Headline, card.Next);
            float asleep = D.Script != null && !won ? D.HourT : D.T;
            endStats.text = $"SHE WAS ASLEEP {Mmss(asleep)}{(D.Script != null && !won ? " OF THIS HOUR" : "")}   ·   {(NightDirector.Bodyguard ? $"{D.BlowsTaken} GOT TO HER" : $"{D.BlowsTaken} HIT{(D.BlowsTaken == 1 ? "" : "S")}")}   ·   {D.Parries} PARR{(D.Parries == 1 ? "Y" : "IES")}   ·   {D.House.Pushes} STEP{(D.House.Pushes == 1 ? "" : "S")} MOVED";
            // the map: her path, each shove numbered, the last one in red if it hurt her
            endMap.Show(D.House.Body, Grid.ToTile(D.player.transform.position), D.player.transform.eulerAngles.y, D.House.Prep);
            endMap.ShowPath(D.History);
            replayTime = 0; // the 4-second overhead replay starts at once and loops
            endAssist.style.display = !won && NightDirector.HourLosses >= 2 ? DisplayStyle.Flex : DisplayStyle.None;
            var hits = new List<string>();
            for (int i = Mathf.Max(0, D.History.Count - 4); i < D.History.Count; i++) hits.Add($"HIT {i + 1} AT {Mmss(D.History[i].Time)}");
            endHits.text = (hits.Count > 0 ? string.Join("   ·   ", hits) : "NO HITS LANDED") + (D.History.Count > 0 ? "\nREPLAY LOOPS · TRY AGAIN PLAYS IT A LITTLE DIFFERENTLY" : "");
            root.Q<Button>("btnTryAgain").text = won ? "Next night" : D.Script != null ? $"Try again from {Mmss(D.HourStart.tick / (float)Sleepwalker.Clock.TicksPerSecond)}" : "Try again";
            root.Q<Button>("btnMorning").style.display = won ? DisplayStyle.None : DisplayStyle.Flex;
            root.Q<Button>("btnWatch").style.display = won || D.History.Count == 0 ? DisplayStyle.None : DisplayStyle.Flex;
            RefreshKeys();
            end.EnableInClassList("card--dawn", won); // a lighter, warmer veil so the sunrise in the house shows through
            end.AddToClassList("card--on");
            FocusSoon("btnTryAgain");
        }
    }
}
