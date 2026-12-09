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
        /// <summary>Drawn larger than life (pack T11, ch07 §3.1): she is the thing you protect, so she must read at a glance across a room.</summary>
        public float drawScale = 1.85f;
        /// <summary>Seconds to cross one cell when shoved: a visible stumble, not a teleport.</summary>
        public float secondsPerCell = 0.30f;
        public Light candle;
        Color tetherColour = Color.clear; Material tetherMat;
        /// <summary>Bodyguard rule: a second thread from the nightmare closest to reaching her, to her. It thickens and
        /// glows as that one closes in, and goes red when its drag would end in the red.</summary>
        LineRenderer threat; Material threatMat;

        void Start()
        {
            transform.localScale = Vector3.one * drawScale;
            transform.position = new Vector3(transform.position.x, drawScale, transform.position.z); // feet on the floor
            transform.position = Target();
            NightDirector.I.House.BodyMoved += (_, why) => { if (rig && why != "bump") rig.Hit(); };
        }

        Vector3 Target() => Grid.ToWorld(NightDirector.I.House.Body, transform.position.y);

        void LateUpdate()
        {
            var director = NightDirector.I;
            var before = transform.position;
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
            if (NightDirector.Bodyguard) DrawThreat(director, next, doomed);
            int steps = director.Nearest is { } near ? near.steps : 99;
            var want = Palette.TetherColourFor(steps, doomed);
            if (want != tetherColour)
            {
                tetherColour = want;
                if (!tetherMat) tetherMat = tether.material; // its own copy, so the shared asset stays teal
                tetherMat.SetColor("_BaseColor", want); tetherMat.SetColor("_EmissionColor", want * 1.6f);
            }
        }

        const float ThreatShowEta = 2.5f; // seconds out: closer than this, the threat line appears

        void DrawThreat(NightDirector director, (Tile dir, int steps, float eta, bool locked, Nightmare from)? next, bool doomed)
        {
            if (!threat)
            {
                var go = new GameObject("ThreatLine");
                threat = go.AddComponent<LineRenderer>();
                threatMat = new Material(tether.sharedMaterial);
                threat.sharedMaterial = threatMat; threat.positionCount = 2;
                threat.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; threat.receiveShadows = false;
            }
            bool show = director.Phase == Phase.Night && next is { from: { } f } && f && (f.Attacking || next.Value.eta < ThreatShowEta);
            threat.enabled = show;
            if (!show) return;
            var n = next.Value;
            float urgent = Mathf.Clamp01(1 - n.eta / ThreatShowEta);
            var col = doomed ? Palette.Hazard : Color.Lerp(Palette.Tell, Color.white, n.locked ? 0.35f : 0);
            threatMat.SetColor("_BaseColor", col); threatMat.SetColor("_EmissionColor", col * (0.8f + 2.2f * urgent));
            threat.widthMultiplier = 0.015f + 0.05f * urgent;
            threat.SetPosition(0, n.from.transform.position + Vector3.up * 0.6f);
            threat.SetPosition(1, transform.position + Vector3.up * 0.5f);
        }
    }
}
