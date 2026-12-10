// Pack N08 (part): the NightRunner's clock. Real time in, whole 60 Hz rules ticks out, never Time.timeScale:
// at most 6 ticks a frame (a hitch never fast-forwards the night), and a dream speed in thousandths for the
// slow dream under a rule card or Peek. Hitstop is counted in rules ticks by the sim, so it never slows this clock.
namespace Sleepwalker
{
    public sealed class TickPump
    {
        public const int TicksPerSecond = 60, MaxTicksPerFrame = 6;
        double owed; // fractions of a tick carried between frames

        /// <summary>1000 = full speed, 100 = the slow dream (10%), 0 = held (a chime card).</summary>
        public int SpeedPerMille = 1000;

        /// <summary>How many ticks to step this frame for `unscaledSeconds` of real time.</summary>
        public int Advance(double unscaledSeconds)
        {
            if (unscaledSeconds < 0) unscaledSeconds = 0;
            owed += unscaledSeconds * TicksPerSecond * SpeedPerMille / 1000.0;
            int n = (int)(owed + 1e-9);
            if (n > MaxTicksPerFrame) { n = MaxTicksPerFrame; owed = 0; } // drop the backlog after a hitch
            else owed -= n;
            return n;
        }
    }
}
