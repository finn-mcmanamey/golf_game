// How the camera feels: head-bob while walking, a FOV kick on dash, a lurch when the Sleeper is shoved,
// red edges that breathe with the heartbeat when they're close to danger, the cold grade of peeking, and a slow
// "breathing" lens warp that keeps the dream uneasy. Drawing only.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Sleepwalker
{
    public class ViewFeel : MonoBehaviour
    {
        public DreamPlayer player;
        public Volume post, danger, peek;

        [Header("Tuning")]
        public float bobHeight = 0.035f, bobSway = 0.025f, bobRate = 1.9f, dashFov = 10f, peekFov = -7f, pushRoll = 0f, lurchFov = -2f; // ch02 §8: no roll; a shove is a short FOV lurch instead

        Camera cam;
        CharacterController body;
        Vector3 rest;
        float bobPhase, bobAmp, roll, rollVel, hurt, beat, lurch;
        LensDistortion lens;
        float lensBase;

        void Start()
        {
            cam = GetComponent<Camera>();
            body = player.GetComponent<CharacterController>();
            rest = transform.localPosition;
            if (post && post.profile.TryGet(out lens)) lensBase = lens.intensity.value; // .profile makes a runtime copy, so the asset is never edited
            var d = NightDirector.I;
            if (d) d.Cued += OnCue;
        }

        void OnDestroy() { if (NightDirector.I) NightDirector.I.Cued -= OnCue; }

        void OnCue(Cue c)
        {
            var d = NightDirector.I;
            switch (c)
            {
                case Cue.Push:
                    // lurch the way the Sleeper went, so the shove is felt, not just seen
                    var dir = Grid.ToWorldDir(d.LastPush.dir);
                    float side = Vector3.Dot(transform.right, dir);
                    lurch = 1;
                    rollVel += -Mathf.Sign(side == 0 ? 1 : side) * pushRoll * 14 * Mathf.Max(1, d.LastPush.steps) * Settings.Shake;
                    break;
                case Cue.Hurt: hurt = 1; break;
                case Cue.Parry: hurt = Mathf.Max(hurt, 0.25f); break;
            }
        }

        void LateUpdate()
        {
            float dt = Time.unscaledDeltaTime;
            var d = NightDirector.I;
            bool playing = d && d.Phase == Phase.Night;

            // head-bob from real walking speed
            var v = body ? body.velocity : Vector3.zero; v.y = 0;
            float speed = playing ? v.magnitude : 0;
            bobAmp = Mathf.MoveTowards(bobAmp, Settings.HeadBob ? Mathf.Clamp01(speed / 6f) : 0f, dt * 4); // off unless chosen (P007)
            bobPhase += speed * bobRate * Time.deltaTime;
            transform.localPosition = rest + new Vector3(Mathf.Cos(bobPhase) * bobSway, Mathf.Abs(Mathf.Sin(bobPhase)) * bobHeight * 2 - bobHeight, 0) * bobAmp;

            // the shove's lurch: a damped spring on camera roll
            rollVel += (-roll * 60 - rollVel * 9) * dt;
            roll += rollVel * dt;
            if (playing) transform.localRotation *= Quaternion.Euler(0, 0, roll); // DreamPlayer resets the rotation each playing frame
            else if (d && d.Phase == Phase.Intro)
            {
                // behind the title card the view drifts like someone half asleep looking round the room
                float t = Time.unscaledTime;
                transform.localRotation = Quaternion.Euler(4 + Mathf.Sin(t * 0.13f) * 5, Mathf.Sin(t * 0.09f) * 22, Mathf.Sin(t * 0.21f) * 1.5f);
            }

            // FOV: the player's horizontal choice turned into Unity's vertical angle for this screen shape; wider in a
            // dash (a motion pulse, so it follows the shake setting), narrower when you look through to the real house
            float baseFov = PlayerCamera.VerticalFov(Settings.Fov, cam.aspect);
            lurch = Mathf.MoveTowards(lurch, 0, dt / 0.12f);
            float fov = baseFov + (player.Dashing ? dashFov * Settings.Shake : 0) + (player.Peeking ? peekFov : 0) + lurchFov * lurch * Settings.Shake;
            cam.fieldOfView = Mathf.Lerp(cam.fieldOfView, fov, 1 - Mathf.Exp(-dt * 10));

            // danger: red edges that breathe with a heartbeat that quickens as they near a hazard
            float near = playing && d.Nearest is { } n ? n.steps switch { <= 1 => 1f, 2 => 0.6f, 3 => 0.25f, _ => 0f } : 0f;
            beat += dt * Mathf.Lerp(1.1f, 2.4f, near) * Mathf.PI * 2;
            float pulse = Mathf.Pow(0.5f + 0.5f * Mathf.Sin(beat), 4);
            hurt = Mathf.MoveTowards(hurt, 0, dt * 2.5f);
            if (danger) danger.weight = Mathf.Clamp01(near * (0.55f + 0.45f * pulse) + hurt * 0.8f);
            if (peek) peek.weight = Mathf.MoveTowards(peek.weight, player.Peeking ? 1 : 0, dt * 5);

            // the room never quite holds still
            if (lens) lens.intensity.value = lensBase + Mathf.Sin(Time.unscaledTime * 0.35f) * 0.05f - (peek ? peek.weight * 0.15f : 0);
        }
    }
}
