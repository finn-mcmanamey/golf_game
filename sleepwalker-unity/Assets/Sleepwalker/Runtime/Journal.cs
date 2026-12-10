// The pause journal (pack T06, ch12 journal page): the five goals from the story down to right now, the rules
// learned so far, and a map of the real house. Settings sit on their own tab. Reads the director; changes nothing
// except through its buttons (resume, restart, quit).
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    public class Journal
    {
        readonly VisualElement pageTonight, pageSettings, goalLadder, rulesList;
        readonly Button tabTonight, tabSettings;
        readonly Label rulesCount;
        readonly HouseMap map;
        NightDirector d;

        public Journal(VisualElement root)
        {
            pageTonight = root.Q("pageTonight"); pageSettings = root.Q("pageSettings");
            goalLadder = root.Q("goalLadder"); rulesList = root.Q("rulesList"); rulesCount = root.Q<Label>("rulesCount");
            tabTonight = root.Q<Button>("tabTonight"); tabSettings = root.Q<Button>("tabSettings");
            map = new HouseMap(); map.StretchToParentSize(); root.Q("houseMap").Add(map);

            tabTonight.clicked += () => Show(false);
            tabSettings.clicked += () => Show(true);
            root.Q<Button>("btnSettings").clicked += () => Show(true);
            root.Q<Button>("btnResume").clicked += () => d?.Resume();
            root.Q<Button>("btnRestart").clicked += () => d?.TryAgain();
            root.Q<Button>("btnQuit").clicked += () => d?.QuitToTitle();
        }

        /// <summary>Opens straight on Settings (from the title menu).</summary>
        public void ShowSettings() => Show(true);

        void Show(bool settings)
        {
            pageTonight.style.display = settings ? DisplayStyle.None : DisplayStyle.Flex;
            pageSettings.style.display = settings ? DisplayStyle.Flex : DisplayStyle.None;
            tabTonight.EnableInClassList("journal-tab--on", !settings);
            tabSettings.EnableInClassList("journal-tab--on", settings);
        }

        /// <summary>Opens on the Tonight page with everything read fresh.</summary>
        public void Open(NightDirector director)
        {
            d = director;
            Show(false);
            int night = NightDirector.NightNumber;
            goalLadder.Clear();
            Goal("THE STORY", "Get back to Wren's and say sorry.", "Theo thinks it is still Lantern Night.");
            Goal("THIS HOME", "Help Wren rest.", night <= Bodyguard.HomeNights ? $"Night {night} of {Bodyguard.HomeNights}" : $"Night {night}, beyond Home 1");
            Goal("TONIGHT", "Keep her asleep until dawn.", d.Script != null ? $"Hour {d.Hour + 1} of {d.Hours}" : $"{Hud.Mmss(Mathf.Max(0, d.NightLengthSeconds - d.T))} to dawn");
            if (d.Script != null) Goal("THIS HOUR", "Keep her asleep till the clock strikes.", $"{Hud.Mmss(Mathf.Max(0, d.HourLengthSeconds - d.HourT))} left");
            Goal("RIGHT NOW", RightNow(), "", now: true);

            rulesList.Clear();
            int seen = 0; bool hinted = false;
            foreach (var r in RuleBook.All)
            {
                bool known = Progress.HasSeenRule(r.Number);
                if (r.Number > RuleBook.Taught && !known) continue; // the Steer note appears only once earned
                if (known && r.Number <= RuleBook.Taught) seen++;
                var row = new VisualElement(); row.AddToClassList("rule-row");
                var num = new Label(r.Number <= RuleBook.Taught ? r.Number.ToString() : "◆"); num.AddToClassList("rule-num");
                var text = new Label(); text.AddToClassList("rule-text"); text.enableRichText = true;
                if (known) text.text = $"<b>{r.Headline}</b> {Controls.Fill(r.Body)}";
                else { text.text = hinted ? "…" : "… you'll find this one soon"; text.AddToClassList("rule-text--unknown"); hinted = true; }
                row.Add(num); row.Add(text); rulesList.Add(row);
            }
            rulesCount.text = $"{seen} OF {RuleBook.Taught} TONIGHT";

            var at = Grid.ToTile(d.player.transform.position);
            map.Show(d.House.Body, at, d.player.transform.eulerAngles.y, d.House.Prep);
        }

        void Goal(string key, string text, string note, bool now = false)
        {
            var row = new VisualElement(); row.AddToClassList("goal-row");
            var k = new Label(key); k.AddToClassList("goal-key"); k.EnableInClassList("goal-key--now", now);
            var t = new Label(note.Length > 0 ? $"{text} <color=#6E7FA0>{note}</color>" : text) { enableRichText = true };
            t.AddToClassList("goal-text");
            row.Add(k); row.Add(t); goalLadder.Add(row);
        }

        /// <summary>The smallest goal: what is happening this second, in words.</summary>
        string RightNow()
        {
            if (d.Quiet) return "Quiet. Get between her and the red before the next one comes.";
            var next = d.NextPush();
            if (next is { } n && n.from && n.from.Attacking) return $"An Unsent is winding up {Side(n.from.transform.position)}.";
            int count = 0; foreach (var m in d.Nightmares) if (m) count++;
            if (count > 0) return count == 1 ? "An Unsent is after her. Stand in its way." : $"{count} Unsent are after her. Stand in their way.";
            return "Keep her asleep.";
        }

        string Side(Vector3 at)
        {
            var me = d.player.transform; var to = at - me.position; to.y = 0;
            var fwd = me.forward; fwd.y = 0;
            float a = Vector3.SignedAngle(fwd, to, Vector3.up);
            return Mathf.Abs(a) < 45 ? "in front of you" : Mathf.Abs(a) > 135 ? "behind you" : a > 0 ? "on your right" : "on your left";
        }
    }
}
