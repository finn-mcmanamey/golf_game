// The drift warning (pack N25, ch02 §7.2 DRIFT_WARN 3.0 s): 180 ticks before each sleepwalk step she murmurs and a
// chevron shows where she'll go, so a drift loss is never a surprise. Drift itself only happens from night 3 (ch04 §5.1).
namespace Sleepwalker
{
    public static class DriftWarn
    {
        public const int Ticks = 180;

        /// <summary>True on the one tick, 3 s before the drift counter reaches its period.</summary>
        public static bool Due(int counter, int period) => period > Ticks && counter == period - Ticks;

        /// <summary>Nights 1 and 2 have no drift (ch04 §5.1: drift on night 3 and after).</summary>
        public static bool DriftOn(int night) => night >= 3;
    }
}
