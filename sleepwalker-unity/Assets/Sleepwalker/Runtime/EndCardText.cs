// The words on the "How it happened" and dawn cards (pack T09, ch12 §5.5): a headline, then WHAT happened, WHY
// (the first row of ch12's cause table that applies) and one thing to try NEXT TIME. Plain functions so every
// ending is tested.
namespace Sleepwalker
{
    /// <summary>One shove of the Sleeper, kept for the end card's map and words (the push log).</summary>
    public readonly struct PushRecord
    {
        public readonly float Time; public readonly int Hour; public readonly Tile From, To; public readonly int Steps;
        public readonly string Who, Side; public readonly Hazard Hazard;
        public readonly bool Heavy, OnScreen;
        public PushRecord(float time, int hour, Tile from, Tile to, int steps, string who, string side, Hazard hazard, bool heavy = false, bool onScreen = true)
        { Time = time; Hour = hour; From = from; To = to; Steps = steps; Who = who; Side = side; Hazard = hazard; Heavy = heavy; OnScreen = onScreen; }
    }

    /// <summary>What else the card needs to know about the hour that was lost.</summary>
    public readonly struct EndFacts
    {
        public readonly int HitsThisHour, ClusterHits; public readonly float ClusterSeconds;
        public EndFacts(int hitsThisHour, int clusterHits, float clusterSeconds) { HitsThisHour = hitsThisHour; ClusterHits = clusterHits; ClusterSeconds = clusterSeconds; }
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

        /// <param name="last">The shove that ended it, if a shove did (null: she walked there in her sleep).</param>
        public static Card For(Outcome outcome, Hazard hazard, PushRecord? last, int night, int hour, int hours, EndFacts facts = default)
        {
            string when = hours > 1 ? $"NIGHT {night} · HOUR {hour + 1} OF {hours}" : $"NIGHT {night}";
            if (outcome == Outcome.Dawn)
                return new Card($"MORNING · NIGHT {night}", "Wren slept through.",
                    "The clock struck the last hour and the light came up. She never woke.",
                    night <= 1 ? "Tonight the dream caught her at every edge. From tonight, she can wake." : "Every hit you parried or aimed away from the red kept her asleep.",
                    night <= 1 ? "Tomorrow evening you'll be in her house before she sleeps. Get it ready." : "The next night is longer, and the Unsent come in numbers.");
            if (outcome == Outcome.Stirred)
                return new Card($"WREN WOKE · {when}", "The noise woke her.",
                    "Three Stir pips were set, and the third pip wakes her.",
                    facts.ClusterHits > 1 ? $"The third came from {facts.ClusterHits} hits in {facts.ClusterSeconds:0} s." : "Shoves that came close together set the pips.",
                    "Space the hits out: dodge one in a cluster.");
            if (outcome == Outcome.Panic)
                return new Card($"THE DREAM BROKE · {when}", "Your nerve ran out.",
                    "Too many hits landed on you, and you woke before she did.",
                    facts.HitsThisHour > 0 ? $"You were hit {facts.HitsThisHour} times this hour." : "Every hit costs nerve. A block halves it; a parry costs nothing.",
                    "Parry the third snap: it takes no damage.");

            string headline = hazard switch
            {
                Hazard.Stairs => "She fell on the stairs.",
                Hazard.Stove => "She burned her hand on the stove.",
                Hazard.Hearth => "She stumbled into the hearth.",
                Hazard.FrontDoor => "She walked out of the front door.",
                _ => "She got hurt.",
            };
            string kicker = $"WREN WOKE · {when}";
            if (last is not { } p) // ch12 cause table: drift
                return new Card(kicker, headline,
                    $"She walked there in her sleep, into {HazardWord(hazard)}.",
                    "She walked there in her sleep. The dotted arrows showed it 3 s before.",
                    "Steer her back, or lay a rug on her path tomorrow.");

            string steps = p.Steps == 1 ? "1 step" : $"{p.Steps} steps";
            string what = $"{p.Who} hit you {p.Side}. She went {steps}, into {HazardWord(hazard)}.";
            // the first row of the cause table that applies
            if (p.Heavy && p.Steps >= 2)
                return new Card(kicker, headline, what, $"The slam pushed her {steps}.", "Get out of the ring, or parry it.");
            if (!p.OnScreen)
                return new Card(kicker, headline, what, $"It came {p.Side}. The amber chevron at the edge of the screen warned you.", "When you see an amber chevron, turn to it.");
            return new Card(kicker, headline, what, $"The red was {SideOfRed(p.Side)}, so the hit pushed her toward it.",
                p.Side == "from in front" ? "Step round until the red is in front of you, or dash through the dive."
                    : "Turn to face the Unsent, with the red in front of you, or dash through the dive.");
        }

        /// <summary>A blow travels away from where it came: from in front, it pushes her the way your back faces.</summary>
        public static string SideOfRed(string side) => side switch
        {
            "from in front" => "behind you",
            "from behind" => "in front of you",
            "from your left" => "on your right",
            "from your right" => "on your left",
            _ => "behind you",
        };
    }
}
