// Theo's hockey stick in first person (pack ch02 §4: "Theo's own, from Lantern Night"). It rests low on the right,
// draws back to the right on a swing, sweeps through to the left and settles; held across the body to block; sways
// as you walk. Drawing only: it reads DreamPlayer, never changes the fight.
using UnityEngine;

namespace Sleepwalker
{
    public class StickView : MonoBehaviour
    {
        public DreamPlayer player;

        // poses (local to the camera): where the hands hold it and which way it points
        // (the view is about ±0.28 m high and ±0.5 m wide at half a metre: the hands sit just inside its lower right corner)
        static readonly Vector3 RestPos = new(0.20f, -0.13f, 0.32f), BlockPos = new(0.16f, -0.06f, 0.38f);
        static readonly Quaternion Rest = Quaternion.Euler(30, -14, -8), Back = Quaternion.Euler(-8, 48, -38),
            Through = Quaternion.Euler(30, -84, 26), Block = Quaternion.Euler(6, -82, 6);
        float blend, sway;
        Vector3 posVel;

        void LateUpdate()
        {
            if (!player) return;
            float dt = Time.unscaledDeltaTime;
            var d = NightDirector.I;
            bool show = d && d.Phase is Phase.Night or Phase.Paused && !player.Peeking;
            foreach (var r in GetComponentsInChildren<Renderer>()) r.enabled = show; // eyes shut while peeking: no stick
            if (!show) return;

            float s = FightFeel.Sweep(player.SwingAge);
            var rot = s < 0 ? Quaternion.Slerp(Rest, Back, -s) : Quaternion.Slerp(Rest, Through, s);
            var pos = RestPos + new Vector3(-0.18f * Mathf.Max(0, s), 0.06f * Mathf.Abs(s), 0.08f * Mathf.Max(0, s));

            blend = Mathf.MoveTowards(blend, player.Blocking ? 1 : 0, dt / 0.08f);
            rot = Quaternion.Slerp(rot, Block, blend);
            pos = Vector3.Lerp(pos, BlockPos, blend);

            // walking sway, from real speed
            sway += player.Speed * dt * 1.9f;
            float amt = Mathf.Clamp01(player.Speed / 4f) * (1 - blend);
            pos += new Vector3(Mathf.Cos(sway) * 0.012f, -Mathf.Abs(Mathf.Sin(sway)) * 0.016f, 0) * amt;

            // the swing snaps; returning to rest is softer
            transform.localRotation = rot;
            transform.localPosition = Vector3.SmoothDamp(transform.localPosition, pos, ref posVel, 0.03f, Mathf.Infinity, dt);
        }
    }
}
