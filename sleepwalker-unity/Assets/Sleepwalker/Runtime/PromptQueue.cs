// One prompt at a time (pack T14, ch12 §5.3). Pure: no UnityEngine, so its rules are tested headless.
// Each prompt has a trigger, a retire condition (a count of the thing it teaches) and at most one re-show on
// evidence that the lesson didn't land. Nothing shows while a rule card is up. Settings: full / reduced (only
// re-shows) / off. Text carries {Act} names, filled with the last-used device's buttons by the HUD.
using System.Collections.Generic;

namespace Sleepwalker
{
    public enum PromptId { Move, Dash, Aim, Parry, Steer, Peek }
    public enum PromptMode { Full, Reduced, Off }

    public sealed class PromptQueue
    {
        public readonly struct Def
        {
            public readonly PromptId Id; public readonly string Text, Reshow; public readonly int Retire;
            public Def(PromptId id, string text, int retire, string reshow) { Id = id; Text = text; Retire = retire; Reshow = reshow; }
        }

        /// <summary>ch12 §5.3's table (night prompts; P-listen and P-rugnudge wait for the day).</summary>
        public static readonly Def[] Table =
        {
            new(PromptId.Move, "{Look} look · {Move} walk", 1, null),
            new(PromptId.Dash, "{Dash} dash to cut it off before it reaches her", 2, "{Dash} dash to cut it off before it reaches her"),
            new(PromptId.Aim, "Get between it and her: it can't reach her through you", 2, "Get between it and her: it can't reach her through you"),
            new(PromptId.Parry, "{Block} on the white flash: parry", 2, "Wait for the white. Then block."),
            new(PromptId.Steer, "{Lucid} Steer: pull her one step toward bed", 1, "{Lucid} Steer: pull her one step toward bed"),
            new(PromptId.Peek, "Hold {Peek}: shut your eyes, see the real room", 2, null),
        };

        /// <summary>Seconds a prompt stays up if the player doesn't do the thing.</summary>
        public const float ShowSeconds = 9f;

        public PromptMode Mode = PromptMode.Full;
        public bool CardUp;
        readonly Dictionary<PromptId, int> done = new();
        readonly HashSet<PromptId> triggered = new(), reshown = new(), retired = new();
        readonly Queue<(PromptId id, string text)> waiting = new();
        float left;

        /// <summary>The prompt on screen, or null. Never shown under a rule card.</summary>
        public (PromptId id, string text)? Current { get; private set; }
        public bool Visible => Current != null && !CardUp;

        static Def Find(PromptId id) { foreach (var d in Table) if (d.Id == id) return d; return default; }

        /// <summary>The moment for a prompt has come (first time only).</summary>
        public void Trigger(PromptId id, int night)
        {
            if (Mode != PromptMode.Full || retired.Contains(id) || !triggered.Add(id)) return;
            if (id == PromptId.Peek && night < 2) return; // canon 14: Peek is prompted on night 2
            Enqueue(id, Find(id).Text);
        }

        /// <summary>Evidence the lesson didn't land: re-show once (also in Reduced mode).</summary>
        public void Evidence(PromptId id)
        {
            if (Mode == PromptMode.Off) return;
            var d = Find(id);
            if (d.Reshow == null || !reshown.Add(id)) return;
            retired.Remove(id); done[id] = 0;
            Enqueue(id, d.Reshow);
        }

        /// <summary>The player did the thing the prompt teaches; enough times and it retires.</summary>
        public void Did(PromptId id)
        {
            done[id] = (done.TryGetValue(id, out var n) ? n : 0) + 1;
            if (done[id] < Find(id).Retire) return;
            retired.Add(id);
            if (Current is { } c && c.id == id) { Current = null; left = 0; }
        }

        void Enqueue(PromptId id, string text)
        {
            foreach (var w in waiting) if (w.id == id) return;
            if (Current is { } c && c.id == id) return;
            waiting.Enqueue((id, text));
            if (Current == null) Next();
        }

        void Next()
        {
            while (waiting.Count > 0)
            {
                var w = waiting.Dequeue();
                if (retired.Contains(w.id)) continue;
                Current = w; left = ShowSeconds;
                return;
            }
            Current = null;
        }

        /// <summary>Time passes; a card on screen holds the prompt's clock.</summary>
        public void Tick(float seconds)
        {
            if (Current == null) { if (waiting.Count > 0) Next(); return; }
            if (CardUp) return;
            left -= seconds;
            if (left <= 0) Next();
        }

        public bool Retired(PromptId id) => retired.Contains(id);
    }
}
