// Draws the Sleeper (the dreamer's real body) in the ghost house, the Tether from your hand to them,
// and an arrow showing which way the next blow would shove them. Drawing only: it reads rules, never writes.
using UnityEngine;

namespace Sleepwalker
{
    public class SleeperView : MonoBehaviour
    {
        public LineRenderer tether;
        public Transform arrow;          // points along the next push
        public GameObject ghostHouse;    // the real house's hazards, shown while peeking
        public CharacterRig rig;
        public float glide = 6f;
        /// <summary>Her size standing. It was 1.85 (larger than life, pack T11), but playtesters read a 3.7 m giant
        /// standing on the bed; now a believable child, and her candle and want-lines keep her easy to find.</summary>
        public float drawScale = 0.9f;
        /// <summary>Her size lying asleep on the bed: about 1.25 m long, head on the pillow.</summary>
        public float lyingScale = 0.62f;
        const float MattressTop = 0.55f, PillowSide = 0.12f; // matches DreamDresser.Bed
        float lying = 1; // 1 = asleep on her bed, 0 = up and stumbling
        /// <summary>Seconds to cross one cell when shoved: a visible stumble, not a teleport.</summary>
        public float secondsPerCell = 0.30f;
        public Light candle;
        Color tetherColour = Color.clear; Material tetherMat;

        void Start()
        {
            Pose(1);
            transform.position = Target();
            NightDirector.I.House.BodyMoved += (_, why) => { if (rig && why != "bump") rig.Hit(); };
        }

        Vector3 Target()
        {
            var t = Grid.ToWorld(NightDirector.I.House.Body, Mathf.Lerp(drawScale, MattressTop + lyingScale * 0.4f, lying));
            return t + Vector3.forward * PillowSide * lying;
        }

        /// <summary>Lies her down on the bed (1) or stands her up (0): drawing only.</summary>
        void Pose(float l)
        {
            lying = l;
            transform.localScale = Vector3.one * Mathf.Lerp(drawScale, lyingScale, l);
            transform.rotation = Quaternion.Euler(90 * l, 0, 0); // head toward the pillow
        }

        void LateUpdate()
        {
            var director = NightDirector.I;
            var before = transform.position;
            bool onBed = director.House.Body.Equals(House.LoftBed);
            bool settled = (Grid.ToWorld(director.House.Body, 0) - new Vector3(before.x, 0, before.z - PillowSide * lying)).magnitude < 0.3f;
            Pose(Mathf.MoveTowards(lying, onBed && settled ? 1 : 0, Time.deltaTime / 0.35f)); // she sits up when shoved, lies back down home
            // she stumbles cell by cell at a steady pace, so every step of a shove can be counted
            transform.position = Vector3.MoveTowards(transform.position, Target(), Grid.Size / secondsPerCell * Time.deltaTime);
            if (candle) // a candle-white glow that pulses orange when she is a step from the red
            {
                bool brinkNow = director.Nearest is { steps: <= 1 };
                float pulse = brinkNow ? 0.5f + 0.5f * Mathf.Sin(Time.time * Mathf.PI * 4) : 0;
                candle.color = Color.Lerp(Palette.Sleeper, Palette.Brink, pulse * 0.8f);
                candle.intensity = 2.2f + pulse * 1.6f;
            }
            if (rig) rig.SetSpeed((transform.position - before).magnitude / Mathf.Max(Time.unscaledDeltaTime, 1e-4f));

            // the thread starts a little out from the hand and thin, so it never smears across the lens as a bright streak
            var hand = director.player.hand.position;
            hand += (transform.position - hand).normalized * Mathf.Min(1.6f, (transform.position - hand).magnitude * 0.4f); // starts out past the lens, so bloom never smears it into a rainbow streak
            tether.enabled = director.Phase == Phase.Night; // the thread only exists while you're dreaming, not behind the cards
            tether.SetPosition(0, hand);
            tether.SetPosition(1, Vector3.Lerp(hand, transform.position, 0.5f) + Vector3.up * 0.4f); // a slack thread
            tether.SetPosition(2, transform.position + Vector3.up * 0.5f);

            var next = director.NextPush();
            arrow.gameObject.SetActive(false); // the Lull ring at the crosshair shows the push now (pack T08)
            if (next.HasValue)
            {
                var dir = Grid.ToWorldDir(next.Value.dir);
                arrow.position = transform.position + Vector3.up * 1.4f + dir * 0.6f;
                arrow.rotation = Quaternion.LookRotation(dir) * Quaternion.Euler(90, 0, 0);
                float urgent = Mathf.Clamp01(1 - next.Value.eta);  // brighter and bigger as the blow gets close
                arrow.localScale = Vector3.one * (0.25f + 0.25f * urgent * next.Value.steps);
            }
            if (ghostHouse) ghostHouse.SetActive(director.player.Peeking);

            // the thread warns too: orange at the brink, red when a locked blow will push her into the red
            bool doomed = false;
            if (next is { locked: true } nl && nl.from)
            {
                doomed = Forecast.Describe(director.House, nl.dir, nl.steps, Grid.Fallback(nl.from.Travel(director.player.transform.position))).kind == Notch.Hazard;
            }
            int steps = director.Nearest is { } near ? near.steps : 99;
            var want = Palette.TetherColourFor(steps, doomed);
            if (want != tetherColour)
            {
                tetherColour = want;
                if (!tetherMat) tetherMat = tether.material; // its own copy, so the shared asset stays teal
                tetherMat.SetColor("_BaseColor", want); tetherMat.SetColor("_EmissionColor", want * 1.6f);
            }
        }
    }
}
