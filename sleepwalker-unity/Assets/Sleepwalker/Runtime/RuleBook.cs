// The rules a player learns on night 1, word for word from ch12 (B6, B7, B9, B10, B12). Rule cards show them once
// per save at the moment they matter; the pause journal lists the ones seen so far.
namespace Sleepwalker
{
    public static class RuleBook
    {
        public readonly struct Rule
        {
            public readonly int Number;
            public readonly string Headline, Body, Card;
            public Rule(int n, string headline, string body, string card) { Number = n; Headline = headline; Body = body; Card = card; }
        }

        /// <summary>Rules 1-5 are numbered cards (ch12 v1.3: Rule 5 is Stir). The Steer note (B11) is a reward, not a rule.</summary>
        public static readonly Rule[] All =
        {
            new(1, "When you're hit, she moves.", "One step, the way the blow was going.",
                "One hit shoves her one step, the way the blow was going."),
            new(2, "Red is where she gets hurt. Gold catches her.", "Keep the red in front of you.",
                "Keep the red in front of you."),
            new(3, "You aim the push.", "Where you stand decides where she goes.",
                "Where you stand decides where she goes. Dash, or step round, before the arrow turns solid."),
            new(4, "A parry stops the push.", "No hit, no step, and it fills half a diamond.",
                "No hit, no step, and it fills half a diamond."),
            new(5, "Hits close together stir her.", "Three open eyes and she wakes.",
                "Three open eyes and she wakes. Space them out: a dodge or a parry lets her settle."),
        };

        public const int Taught = 5; // numbered rules on night 1; the Steer note is a reward, not a rule

        /// <summary>B11's small note beside the diamonds (no slow-down).</summary>
        public const string SteerNote = "{Lucid}  Steer: pull her one step toward bed. Diamonds come from parries. Spend one to bring her back.";
        /// <summary>B7's side note during the live wind-up (no slow-down).</summary>
        public const string DangerNote = "Red is where she gets hurt. Step round until the red is in front of you. Hits then push her away from it.";
    }
}
