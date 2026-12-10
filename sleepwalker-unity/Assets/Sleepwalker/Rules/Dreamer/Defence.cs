// Pack N09 (part): Theo's defence timings in whole ticks (ch02 §12): dash i-frames, the parry window and its late
// grace, the whiff lock that stops mashing, and a block that halves the damage but still lets the push through.
namespace Sleepwalker.Rules
{
    public enum Guard { Hit, Blocked, Parried, Dodged }

    public readonly struct GuardResult
    {
        public readonly Guard Kind; public readonly int Damage; public readonly bool Pushes;
        public GuardResult(Guard kind, int damage, bool pushes) { Kind = kind; Damage = damage; Pushes = pushes; }
    }

    public sealed class Defence
    {
        public const int DashTicks = 11, DashIframes = 13, DashCooldown = 36;  // 0.18 s, 0.22 s, 0.60 s
        public const int ParryWindow = 12, ParryLate = 2, WhiffLock = 21;     // 0.20 s before, 2 ticks after, 0.35 s

        int dashAt = -10000, pressAt = -10000, lockedUntil = -10000; bool pressUsed = true;

        /// <summary>Starts a dash if the cooldown has run; i-frames begin on this very tick.</summary>
        public bool Dash(int tick) { if (tick < dashAt + DashCooldown) return false; dashAt = tick; return true; }
        public bool Invulnerable(int tick) => tick >= dashAt && tick < dashAt + DashIframes;

        /// <summary>A parry press. Ignored while the whiff lock holds.</summary>
        public bool PressParry(int tick)
        {
            Expire(tick); // a whiff that ran out this very tick locks this press out too
            if (tick < lockedUntil) return false;
            pressAt = tick; pressUsed = false; return true;
        }

        /// <summary>Called each tick: a press that met no hit in its window locks out the next press.</summary>
        public void Expire(int tick)
        {
            // Judge reads a blow ParryLate ticks after it lands, so the press stays live until then
            if (!pressUsed && tick > pressAt + ParryWindow + ParryLate) { pressUsed = true; lockedUntil = pressAt + WhiffLock; }
        }

        public static bool InParryWindow(int press, int impact) => press >= impact - ParryWindow && press <= impact + ParryLate;

        /// <summary>
        /// Judges a blow that lands on `impact`, read `ParryLate` ticks later so a slightly late press still counts.
        /// A dodge or parry stops the push; a block halves the damage but she is still pushed.
        /// </summary>
        public GuardResult Judge(int impact, int damage, bool blocking)
        {
            if (Invulnerable(impact)) return new GuardResult(Guard.Dodged, 0, false);
            if (!pressUsed && InParryWindow(pressAt, impact)) { pressUsed = true; return new GuardResult(Guard.Parried, 0, false); }
            if (blocking) return new GuardResult(Guard.Blocked, damage / 2, true);
            return new GuardResult(Guard.Hit, damage, true);
        }
    }
}
