// The words on the "How it happened" and dawn cards (pack T09, ch12 12_how_it_happened): a headline, then
// WHAT happened, WHY it happened and one thing to try NEXT TIME. Plain functions so every ending is tested.
namespace Sleepwalker
{
    /// <summary>One shove of the Sleeper, kept for the end card's map and words.</summary>
    public readonly struct PushRecord
    {
        public readonly float Time; public readonly int Hour; public readonly Tile From, To; public readonly int Steps;
        public readonly string Who, Side; public readonly Hazard Hazard;
        public PushRecord(float time, int hour, Tile from, Tile to, int steps, string who, string side, Hazard hazard)
        { Time = time; Hour = hour; From = from; To = to; Steps = steps; Who = who; Side = side; Hazard = hazard; }
    }

    public static class EndCardText
    {
        public readonly struct Card
        {
            public readonly string Kicker, Headline, What, Why, Next;
            public Card(string kicker, string headline, string what, string why, string next) { Kicker = kicker; Headline = headline; What = what; Why = why; Next = next; }
        }

        public static string HazardWord(Hazard h) => h switch
        {
            Hazard.Stairs => "the stairs", Hazard.Stove => "the stove", Hazard.Hearth => "the hearth", Hazard.FrontDoor => "the front door", _ => "the red",
        };

        /// <param name="last">The shove that ended it, if a shove did.</param>
        public static Card For(Outcome outcome, Hazard hazard, PushRecord? last, int night, int hour, int hours)
        {
            string when = hours > 1 ? $"NIGHT {night} · HOUR {hour + 1} OF {hours}" : $"NIGHT {night}";
            if (outcome == Outcome.Dawn)
                return new Card($"MORNING · {when.Split('·')[0].Trim()}", "Wren slept through.",
                    "The clock struck the last hour and the light came up. She never woke.",
                    night <= 1 ? "Tonight the dream caught her at every edge. From tonight, she can wake." : "Every hit you parried or aimed away from the red kept her asleep.",
                    "The next night is longer, and the Unsent come in numbers.");
            if (outcome == Outcome.Stirred)
                return new Card($"WREN WOKE · {when}", "The noise woke her.",
                    "Three Stir pips were set. Shoves that come close together add up; the third pip wakes her.",
                    "A push adds 10 a step and 15 more for a big one. After 3 calm seconds the current pip drains away.",
                    "Give her a few calm seconds between hits: parry or dash one hit in a cluster.");
            if (outcome == Outcome.Panic)
                return new Card($"THE DREAM BROKE · {when}", "Your nerve ran out.",
                    "Too many hits landed on you, and you woke before she did.",
                    "Every hit costs nerve. A block halves it; a parry costs nothing.",
                    "Hold {Block} as a dive lands. Tap it on the white flash to parry.");

            string headline = hazard switch
            {
                Hazard.Stairs => "She fell on the stairs.",
                Hazard.Stove => "She burned her hand on the stove.",
                Hazard.Hearth => "She stumbled into the hearth.",
                Hazard.FrontDoor => "She walked out of the front door.",
                _ => "She got hurt.",
            };
            string what, why;
            if (last is { } p)
            {
                string steps = p.Steps == 1 ? "1 step" : $"{p.Steps} steps";
                what = $"{p.Who} hit you {p.Side}. She went {steps}, into {HazardWord(hazard)}.";
                why = $"Hits push her the way the blow travels. It came {p.Side}, so it pushed her toward {HazardWord(hazard)}.";
            }
            else
            {
                what = $"She drifted in her sleep, into {HazardWord(hazard)}.";
                why = "Left alone, she walks toward the nearest danger. A rug on her path stops her.";
            }
            string next = hazard switch
            {
                Hazard.FrontDoor => "Parry the heavy hits: a slam pushes her three steps at once.",
                _ => "Step round until the red is in front of you, or dash through the dive.",
            };
            return new Card($"WREN WOKE · {when}", headline, what, why, next);
        }
    }
}
