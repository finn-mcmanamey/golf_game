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
        Label objectiveText, hourLeft, nightText, dawnText, dangerText, promptTitle, promptText, beginText, lucidReady, verdict, tip, endNight,
            statTime, statPushes, statKills, statParries;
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
            nightText = Q<Label>("nightText"); dawnText = Q<Label>("dawnText"); dangerText = Q<Label>("dangerText");
            promptTitle = Q<Label>("promptTitle"); promptText = Q<Label>("promptText"); beginText = Q<Label>("beginText");
            lucidReady = Q<Label>("lucidReady"); verdict = Q<Label>("verdict"); tip = Q<Label>("tip"); endNight = Q<Label>("endNight");
            statTime = Q<Label>("statTime"); statPushes = Q<Label>("statPushes"); statKills = Q<Label>("statKills"); statParries = Q<Label>("statParries");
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
            var bob = Q<Toggle>("headBob"); bob.SetValueWithoutNotify(Settings.HeadBob); bob.RegisterValueChangedCallback(e => Settings.HeadBob = e.newValue);
            root.schedule.Execute(() => fade.AddToClassList("fade--out")).ExecuteLater(50); // fade in from the night colour

            this.root = root;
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
            Act.Sprint => "Sprint", Act.Peek => "See the real house", Act.Lucid => "Guide them home", Act.Interact => "Use · carry on", _ => a.ToString(),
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
        void RefreshKeys()
        {
            if (root == null) return;
            void Cap(string n, Act a) { var l = root.Q<Label>(n); if (l != null) l.text = Controls.Key(a); }
            Cap("capMove", Act.Move); Cap("capSwing", Act.Swing); Cap("capBlock", Act.Block); Cap("capDash", Act.Dash);
            Cap("capPeek", Act.Peek); Cap("capLucid", Act.Lucid); Cap("capPause", Act.Pause);
            beginText.text = Controls.UsingGamepad ? $"PRESS {Controls.Key(Act.Begin)} TO FALL ASLEEP" : "CLICK OR PRESS SPACE TO FALL ASLEEP";
            var ph = root.Q<Label>("pauseHint");
            if (ph != null) ph.text = $"{Controls.Key(Act.Pause)}  RESUME     ·     {Controls.Key(Act.Restart)}  RESTART THIS HOUR";
            lucidReady.text = $"{Controls.Key(Act.Lucid)}  ·  STEER HER ONE STEP HOME";
            var again = root.Q<Label>("againText");
            if (again != null) again.text = $"{Controls.Key(Act.Restart)}  ·  DREAM AGAIN";
            foreach (var kv in bindRows)
            {
                kv.Value.key.text = Controls.Key(kv.Key);
                var clash = Controls.Conflicts(kv.Key);
                kv.Value.clash.text = clash.Count > 0 ? "also used for " + string.Join(", ", clash.ConvertAll(ActName)).ToLowerInvariant() : "";
                kv.Value.clash.style.display = clash.Count > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            }
        }

        void Start() { if (D) D.Cued += OnCue; }
        void OnDestroy() { if (D) D.Cued -= OnCue; }

        void Update()
        {
            if (!D) return;
            float dt = Time.unscaledDeltaTime;
            var phase = D.Phase;
            intro.EnableInClassList("card--on", phase == Phase.Intro);
            if (phase == Phase.Paused && !pause.ClassListContains("card--on")) journal.Open(D); // fresh each time it opens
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

            // coaching prompts, one at a time
            promptLeft -= dt;
            if (promptLeft <= 0 && queue.Count > 0 && phase == Phase.Night)
            {
                var (title, text, isDanger) = queue.Dequeue();
                promptTitle.text = title; promptText.text = Controls.Fill(text); // button names follow the device in use
                promptBox.EnableInClassList("prompt-box--danger", isDanger);
                promptLeft = 4.5f + text.Length * 0.02f;
            }
            prompt.EnableInClassList("prompt--on", promptLeft > 0 && phase == Phase.Night);

            if (endDelay > 0 && (endDelay -= dt) <= 0) ShowEnd();
        }

        Journal journal;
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

        void OnCue(Cue c)
        {
            switch (c)
            {
                case Cue.Begin when NightDirector.NightNumber == 1:
                    Once(c, "The first night", "Something is coming. Swing with left mouse when it gets close. The red arrow above them shows which way the next hit would shove them.");
                    break;
                case Cue.MiteArrives:
                    Once(c, "Mites", "They circle you, flash red, then dive in a straight line. Sidestep the dive, or swing first.");
                    break;
                case Cue.Push:
                    Once(c, "They moved", "That hit shoved them a step, the way the blow was travelling. Turn so hits push them away from the red.", true);
                    break;
                case Cue.Hurt:
                    if (!shown.Contains(Cue.Parry)) Once(c, "Block", "Hold {Block} to halve the damage. Tap it just before a hit lands to parry.");
                    break;
                case Cue.Parry:
                    Once(c, "Parry!", "You stunned it and gained lucidity. Perfect timing stops the shove completely.");
                    break;
                case Cue.Kill:
                    Once(c, "Gone", "Every nightmare you destroy builds lucidity.");
                    break;
                case Cue.LucidityFull:
                    Once(c, "Lucid", "Press {Lucid} to walk them one step back toward bed.");
                    break;
                case Cue.LodgerArrives:
                    Once(c, "The Lodger", "It winds up slowly, then slams. Its hit shoves them three steps. Parry it, or get out of reach.", true);
                    break;
                case Cue.Drift:
                    Once(c, "Sleepwalking", "Left alone, they drift toward danger. A rug stops them.");
                    break;
                case Cue.NearHazard when dangerCooldown <= 0:
                    dangerCooldown = 8;
                    Once(c, "Danger", "They're close to getting hurt. Hold {Peek} to see the real house, then fight from the side that pushes them away.", true);
                    break;
                case Cue.Caught:
                    queue.Clear(); Once(c, "Caught at the edge", "The dream caught them this once. Next time a shove into the red ends the night. Fight from the side that pushes them away.", true);
                    break;
                case Cue.Peek:
                    Once(c, "The real house", "Red is where they get hurt. The blue trail is their safe way back to bed: let hits push them along it.");
                    break;
                case Cue.Dawn:
                case Cue.Lost:
                    endDelay = c == Cue.Dawn ? 0.9f : 0.6f;
                    queue.Clear(); promptLeft = 0;
                    break;
            }
        }

        void ShowEnd()
        {
            bool won = D.House.Outcome == Outcome.Dawn;
            endNight.text = $"NIGHT {NightDirector.NightNumber}" + (D.NewBest ? "   ·   NEW BEST" : "");
            verdict.text = D.Verdict;
            verdict.EnableInClassList("verdict--won", won);
            verdict.EnableInClassList("verdict--lost", !won);
            tip.text = Controls.Fill(D.Tip);
            statTime.text = $"{(int)D.T / 60}:{(int)D.T % 60:00}";
            statPushes.text = D.House.Pushes.ToString();
            statKills.text = D.Kills.ToString();
            statParries.text = D.Parries.ToString();
            end.EnableInClassList("card--dawn", won); // a lighter, warmer veil so the sunrise in the house shows through
            end.AddToClassList("card--on");
        }
    }
}
