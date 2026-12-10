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
            // experiment/bodyguard: the same five lessons, for the rule where the nightmares go for her
            new(1, "They want her.", "Whatever reaches her drags her a step toward the red.",
                "Whatever reaches her drags her one step toward the nearest red. Stand in its way."),
            new(2, "Red is where she gets hurt. Gold catches her.", "A rug on her way to the red stops the drag.",
                "A rug on her way to the red catches her there."),
            new(3, "Hit them first.", "A hit knocks them out of their wind-up.",
                "A hit knocks them out of their wind-up. Get there before the glow turns solid."),
            new(4, "Hits on you never move her.", "Block them, or parry for half a diamond.",
                "Take the hit for her. Block it, or parry it for half a diamond."),
            new(5, "Hits close together stir her.", "Three open eyes and she wakes.",
                "Three open eyes and she wakes. Space them out: a dodge or a parry lets her settle."),
        };

        public const int Taught = 5; // numbered rules on night 1; the Steer note is a reward, not a rule

        /// <summary>B11's small note beside the diamonds (no slow-down).</summary>
        public const string SteerNote = "{Lucid}  Steer: pull her one step toward bed. Diamonds come from parries, blocks and kills. Spend one to bring her back.";
        /// <summary>B7's side note during the live wind-up (no slow-down).</summary>
        public const string DangerNote = "Red is where she gets hurt. Keep them off her: each one that reaches her drags her a step closer.";
    }
}
