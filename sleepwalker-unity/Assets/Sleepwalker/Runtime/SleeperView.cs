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
        Color tetherColour = Color.clear; Material tetherMat;

        void Start()
        {
            transform.position = Target();
            NightDirector.I.House.BodyMoved += (_, why) => { if (rig && why != "bump") rig.Hit(); };
        }

        Vector3 Target() => Grid.ToWorld(NightDirector.I.House.Body, transform.position.y);

        void LateUpdate()
        {
            var director = NightDirector.I;
            var before = transform.position;
            transform.position = Vector3.Lerp(transform.position, Target(), 1 - Mathf.Exp(-glide * Time.unscaledDeltaTime));
            if (rig) rig.SetSpeed((transform.position - before).magnitude / Mathf.Max(Time.unscaledDeltaTime, 1e-4f));

            var hand = director.player.hand.position;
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
