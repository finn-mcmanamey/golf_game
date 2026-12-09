// Frame timing for the playtest log: how smoothly the night ran on this PC (average fps, worst frame, frames slower
// than 1/30 s). Presentation only; it never touches the rules.
namespace Sleepwalker
{
    public sealed class FrameStats
    {
        public int Count { get; private set; }
        public int SlowFrames { get; private set; }
        double seconds, worst;

        public void Add(float dt)
        {
            if (dt <= 0) return;
            Count++; seconds += dt;
            if (dt > worst) worst = dt;
            if (dt > 1.0 / 30 + 0.0005) SlowFrames++; // a hair of slack: a float 1/30 s reads as just over
        }

        public double AverageFps => seconds > 0 ? Count / seconds : 0;
        public int WorstMs => (int)System.Math.Round(worst * 1000);
        public void Reset() { Count = 0; SlowFrames = 0; seconds = 0; worst = 0; }
    }
}
