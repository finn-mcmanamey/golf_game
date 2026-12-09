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
        VisualElement hud, intro, pause, end, fade, danger, prompt, promptBox, healthFill, lucidFill;
        Label nightText, dawnText, dangerText, promptTitle, promptText, beginText, lucidReady, verdict, tip, endNight,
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
            healthFill = Q<VisualElement>("healthFill"); lucidFill = Q<VisualElement>("lucidFill");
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
        }

        void Start() { if (D) D.Cued += OnCue; }
        void OnDestroy() { if (D) D.Cued -= OnCue; }

        void Update()
        {
            if (!D) return;
            float dt = Time.unscaledDeltaTime;
            var phase = D.Phase;
            intro.EnableInClassList("card--on", phase == Phase.Intro);
            pause.EnableInClassList("card--on", phase == Phase.Paused);
            hud.visible = phase == Phase.Night;

            blink += dt;
            if (blink > 0.9f) { blink = 0; beginText.ToggleInClassList("begin--dim"); }

            // clock and meters
            float left = Mathf.Max(0, D.tune.nightLength - D.T);
            dial.Progress = D.T / D.tune.nightLength;
            dawnText.text = $"DAWN IN {(int)left / 60}:{(int)left % 60:00}";
            nightText.text = $"NIGHT {NightDirector.NightNumber}";
            var p = D.player;
            float hp = Mathf.Clamp01(p.Hp / D.tune.maxHp), lucid = Mathf.Clamp01(p.Lucidity / D.tune.lucidityCost);
            healthFill.style.width = Length.Percent(hp * 100);
            healthFill.EnableInClassList("bar-fill--low", hp < 0.3f);
            lucidFill.style.width = Length.Percent(lucid * 100);
            lucidReady.EnableInClassList("lucid-ready--on", lucid >= 1 && phase == Phase.Night);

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
                promptTitle.text = title; promptText.text = text;
                promptBox.EnableInClassList("prompt-box--danger", isDanger);
                promptLeft = 4.5f + text.Length * 0.02f;
            }
            prompt.EnableInClassList("prompt--on", promptLeft > 0 && phase == Phase.Night);

            if (endDelay > 0 && (endDelay -= dt) <= 0) ShowEnd();
        }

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
                    if (!shown.Contains(Cue.Parry)) Once(c, "Block", "Hold right mouse to halve the damage. Tap it just before a hit lands to parry.");
                    break;
                case Cue.Parry:
                    Once(c, "Parry!", "You stunned it and gained lucidity. Perfect timing stops the shove completely.");
                    break;
                case Cue.Kill:
                    Once(c, "Gone", "Every nightmare you destroy builds lucidity.");
                    break;
                case Cue.LucidityFull:
                    Once(c, "Lucid", "Press E to walk them one step back toward bed.");
                    break;
                case Cue.LodgerArrives:
                    Once(c, "The Lodger", "It winds up slowly, then slams. Its hit shoves them three steps. Parry it, or get out of reach.", true);
                    break;
                case Cue.Drift:
                    Once(c, "Sleepwalking", "Left alone, they drift toward danger. A rug stops them.");
                    break;
                case Cue.NearHazard when dangerCooldown <= 0:
                    dangerCooldown = 8;
                    Once(c, "Danger", "They're close to getting hurt. Hold Q to see the real house, then fight from the side that pushes them away.", true);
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
            tip.text = D.Tip;
            statTime.text = $"{(int)D.T / 60}:{(int)D.T % 60:00}";
            statPushes.text = D.House.Pushes.ToString();
            statKills.text = D.Kills.ToString();
            statParries.text = D.Parries.ToString();
            end.EnableInClassList("card--dawn", won); // a lighter, warmer veil so the sunrise in the house shows through
            end.AddToClassList("card--on");
        }
    }
}
