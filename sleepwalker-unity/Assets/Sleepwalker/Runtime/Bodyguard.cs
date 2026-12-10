// The bodyguard rule's numbers and decisions (pack ch02 §6.0, canon ruling 18), kept apart from the MonoBehaviours so
// EditMode tests can check them: who may go for her, when Theo's body stops a dive, how long a hit turns a Seeker.
using System.Collections.Generic;
using UnityEngine;

namespace Sleepwalker
{
    public static class Bodyguard
    {
        /// <summary>ch02 `SHOVE_REACH`: a pursuer winds up its shove once it is one dream step from her body.</summary>
        public const float ShoveReachM = 1.6f;
        /// <summary>ch02 `AGGRO_TIME`: a hit turns a Seeker on Theo this long, then it goes back for her.</summary>
        public const float AggroTime = 3f;
        /// <summary>ch02 `LOITER_DIST` / `LOITER_ENGAGE`: where enemies without a pursue token wait, and how close Theo
        /// must come before a waiting one goes for him instead.</summary>
        public const float LoiterDistM = 6f, LoiterEngageM = 3f;
        /// <summary>ch02 `PURSUE_COOLDOWN`: a freed pursue token passes on after a breath.</summary>
        public const float PursueCooldown = 1f;
        /// <summary>Body-block width. ch02 `THEO_RADIUS` is 0.45 m; the PC build plays 0.8 m (half a step), kept (DECISIONS 106).</summary>
        public const float TheoRadiusM = 0.8f;
        /// <summary>ch02 `ENEMY_STAGGER`: a hit cancels a light wind-up and stuns it this long.</summary>
        public const float EnemyStagger = 0.5f;
        /// <summary>ch02 `LUC_INTERCEPT` and `LUC_HAZARD_KILL` (lucidity is on ch02's scale: 100 a diamond).</summary>
        public const float LucIntercept = 10f, LucHazardKill = 10f;
        /// <summary>ch02 `HAZARD_BOSS_DMG`: a bruiser knocked onto a stain loses this share of its health instead of dying.</summary>
        public const float HazardBossDamage = 0.25f;

        /// <summary>ch02 §11.1 `PURSUERS` for Home 1: one goes for her at a time, two on the climax night.</summary>
        public static int Pursuers(int night) => night >= 3 ? 2 : 1;
        /// <summary>ch02 `SHOVE_TOKENS`: one shove wind-up on her at a time (two only from Home 7).</summary>
        public const int ShoveTokens = 1;

        /// <summary>The nights of Home 1. Cards and the HUD say "Night n of HomeNights"; later nights are extra.</summary>
        public const int HomeNights = 4;

        /// <summary>Seconds after a shove lands on her before any pursuer may start another wind-up on her. The agent
        /// playtest (10 Dec) lost nights 2-4 to three shoves in 3.5 s: her bed is 3 steps from the stairs, so a burst
        /// ended the night before Theo could answer. The rest is the space to answer in; it shrinks as nights go on.</summary>
        public static float ShoveRest(int night) => night <= 1 ? 0f : night == 2 ? 4.5f : night == 3 ? 3.5f : 2.75f;

        /// <summary>How many shoves a rug holds her through before it is worn flat for the night (from night 2 a rug
        /// lies on the first step of her path to the red). On a rug a shove doesn't move her: the rug holds.</summary>
        public static int RugHolds(int night) => night <= 1 ? 0 : night == 2 ? 2 : 1;

        /// <summary>ch05 targeting tags: Unsent are Seekers (a hit turns them), the Wardrobe is Fixated (it doesn't turn).</summary>
        public enum Tag { Seeker, Fixated, Hunter }
        public static Tag TagOf(Nightmare.Kind k) => k == Nightmare.Kind.Wardrobe ? Tag.Fixated : Tag.Seeker;

        /// <summary>Seconds a hit from Theo turns this enemy on him (0: it doesn't turn).</summary>
        public static float AggroAfterHit(Tag tag) => tag == Tag.Seeker ? AggroTime : 0;

        /// <summary>A light hit cancels a light wind-up; a heavy one (the Wardrobe's Slam) needs a heavy swing or a parry.</summary>
        public static bool HitCancelsWindup(Nightmare.Kind k, bool heavySwing) => k != Nightmare.Kind.Wardrobe || heavySwing;

        /// <summary>Body-block (ch02 §14.3 `intercepts`): a dive whose line passes within `radius` of Theo lands on him.
        /// I-frames never intercept: a dash out of the line lets the shove through to her.</summary>
        public static bool Intercepts(Vector2 from, Vector2 to, Vector2 theo, float radius, bool dodging)
        {
            if (dodging) return false;
            var ab = to - from; float len2 = ab.sqrMagnitude;
            float t = len2 < 1e-6f ? 0 : Mathf.Clamp01(Vector2.Dot(theo - from, ab) / len2);
            return (from + ab * t - theo).sqrMagnitude <= radius * radius;
        }
    }

    /// <summary>The pursue tokens (ch02 §6.0): at most `Cap` enemies go for her. A freed token waits `PursueCooldown`,
    /// then goes to the waiting enemy nearest her (ties by id), so "who is going for her" is always countable.</summary>
    public class PursuitTokens
    {
        readonly HashSet<int> holders = new();
        float cooldown;
        public int Cap;

        public PursuitTokens(int cap) { Cap = cap; }
        public int Count => holders.Count;
        public bool Holds(int id) => holders.Contains(id);

        public void Release(int id) { if (holders.Remove(id)) cooldown = Bodyguard.PursueCooldown; }

        /// <summary>Hands out free tokens. `waiting` is every enemy that could pursue now, with its distance to her.</summary>
        public void Tick(float dt, IList<(int id, float distToHer)> waiting)
        {
            cooldown -= dt;
            while (holders.Count < Cap && cooldown <= 0)
            {
                int best = -1; float bestD = float.MaxValue;
                foreach (var (id, dist) in waiting)
                {
                    if (holders.Contains(id)) continue;
                    if (dist < bestD || (dist == bestD && id < best)) { best = id; bestD = dist; }
                }
                if (best < 0) return;
                holders.Add(best);
            }
        }
    }
}
