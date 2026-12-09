// The rules a player learns on night 1, word for word from ch12 (B6, B7, B9, B10, B11). Rule cards show them once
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

        /// <summary>Rules 1-4 are numbered cards; 5 is the small Steer note that rewards the first full diamond.</summary>
        public static readonly Rule[] All =
        {
            new(1, "When you're hit, she moves.", "One step, the way the blow was going.",
                "One hit shoves her one step, the way the blow was going."),
            new(2, "Red is where she gets hurt. Gold catches her.", "Keep the red in front of you.",
                "Step round until the red is in front of you. Hits then push her away from it."),
            new(3, "You aim the push.", "Where you stand decides where she goes.",
                "Dash, or step round, before the arrow turns solid."),
            new(4, "A parry stops the push.", "No hit, no step, and it fills half a diamond.",
                "Block ({Block}) on the white flash. No hit, no step, and it fills half a diamond."),
            new(5, "Steer: a full diamond walks her home.", "Press {Lucid} to walk her one step toward her bed.",
                "Press {Lucid} to spend it: she walks one step toward her bed, never into the red."),
        };

        public const int Taught = 4; // numbered rules on night 1; the Steer note is a reward, not a rule
    }
}
