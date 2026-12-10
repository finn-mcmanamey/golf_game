// N08: Unity's side of the night runner. Real unscaled time in (never Time.timeScale), whole rules ticks out,
// events fanned out to whichever views listen. Inert until Begin is called, so the old NightDirector still runs today.
using System;
using Sleepwalker.Rules;
using UnityEngine;

namespace Sleepwalker
{
    public sealed class NightRunnerView : MonoBehaviour
    {
        public NightRunner Runner { get; private set; }
        public readonly TickPump Pump = new TickPump();
        public event Action<SimEvent> OnSimEvent;
        Func<Rules.InputFrame> sample;

        public void Begin(NightRunner runner, Func<Rules.InputFrame> sampler) { Runner = runner; sample = sampler; }

        /// <summary>Slow dream (rule card), Peek and the chime hold all just change the speed; 1000 is full.</summary>
        public void SetSpeed(int perMille) => Pump.SpeedPerMille = perMille;

        void Update()
        {
            if (Runner == null) return;
            int ticks = Pump.Advance(Time.unscaledDeltaTime);
            if (ticks > 0) Runner.Pump(ticks, sample, e => OnSimEvent?.Invoke(e));
        }
    }
}
