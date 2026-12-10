// The rules' random numbers are whole numbers; the game side sometimes wants a fraction (spawn jitter, timings).
// Same bits as before the rules went integer-only, so seeded nights still play the same.
namespace Sleepwalker
{
    public static class RngExtensions
    {
        /// <summary>A fraction in [0, 1).</summary>
        public static float Next(this Rng rng) => rng.NextU32() / 4294967296f;
    }
}
