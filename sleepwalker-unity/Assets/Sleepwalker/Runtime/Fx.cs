// Particle answers to the director's cues: sparks when you're hit, a cyan ring on a parry, paper scraps when a nightmare
// dies, a red ripple and streaks where the Sleeper is shoved, smoke where something crawls in. One system per effect,
// fired with Emit, so nothing is created or destroyed during play. Drawing only.
using UnityEngine;
using UnityEngine.Rendering;

namespace Sleepwalker
{
    public class Fx : MonoBehaviour
    {
        public Material glowMaterial, ringMaterial, scrapMaterial, smokeMaterial;
        public Transform view;

        ParticleSystem sparks, rings, groundRings, scraps, smoke, motes;

        void Start()
        {
            sparks = Make("Sparks", glowMaterial, 0.45f, gravity: 0.6f, shrink: true, stretch: true);
            rings = Make("Rings", ringMaterial, 0.4f, grow: true);
            groundRings = Make("GroundRings", ringMaterial, 0.7f, grow: true, flat: true);
            scraps = Make("Scraps", scrapMaterial, 1.3f, gravity: 0.35f, spin: true);
            smoke = Make("Smoke", smokeMaterial, 1.4f, grow: true);
            motes = Make("Motes", glowMaterial, 1.2f, gravity: -0.15f, shrink: true);
            if (NightDirector.I) NightDirector.I.Cued += OnCue;
        }

        void OnDestroy() { if (NightDirector.I) NightDirector.I.Cued -= OnCue; }

        ParticleSystem Make(string name, Material mat, float life, float gravity = 0, bool shrink = false, bool grow = false, bool spin = false, bool flat = false, bool stretch = false)
        {
            var go = new GameObject(name);
            go.transform.SetParent(transform, false);
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = ps.main;
            main.loop = false; main.playOnAwake = false; main.startLifetime = life; main.maxParticles = 300;
            main.simulationSpace = ParticleSystemSimulationSpace.World; main.gravityModifier = gravity;
            main.useUnscaledTime = true; // effects keep moving through hit-stop
            var em = ps.emission; em.enabled = false;
            var shape = ps.shape; shape.enabled = false;
            if (shrink || grow)
            {
                var size = ps.sizeOverLifetime; size.enabled = true;
                size.size = new ParticleSystem.MinMaxCurve(1, grow ? AnimationCurve.EaseInOut(0, 0.15f, 1, 1) : AnimationCurve.EaseInOut(0, 1, 1, 0));
            }
            var col = ps.colorOverLifetime; col.enabled = true;
            var g = new Gradient();
            g.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(Color.white, 1) },
                      new[] { new GradientAlphaKey(1, 0), new GradientAlphaKey(grow ? 0.6f : 1, 0.5f), new GradientAlphaKey(0, 1) });
            col.color = g;
            if (spin) { var rot = ps.rotationOverLifetime; rot.enabled = true; rot.z = new ParticleSystem.MinMaxCurve(-6, 6); }
            var r = go.GetComponent<ParticleSystemRenderer>();
            r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off;
            r.renderMode = flat ? ParticleSystemRenderMode.HorizontalBillboard : stretch ? ParticleSystemRenderMode.Stretch : ParticleSystemRenderMode.Billboard;
            if (stretch) { r.velocityScale = 0.06f; r.lengthScale = 1.2f; }
            ps.Play();
            return ps;
        }

        void Burst(ParticleSystem ps, Vector3 at, int count, Color color, float speed, float size, Vector3 bias = default, float spread = 1f)
        {
            var p = new ParticleSystem.EmitParams { applyShapeToPosition = false };
            for (int i = 0; i < count; i++)
            {
                p.position = at + Random.insideUnitSphere * 0.08f;
                p.velocity = (Random.insideUnitSphere * spread + bias).normalized * speed * Random.Range(0.5f, 1f);
                p.startColor = color;
                p.startSize = size * Random.Range(0.6f, 1.2f);
                p.rotation = Random.Range(0, 360f);
                ps.Emit(p, 1);
            }
        }

        void Ring(ParticleSystem ps, Vector3 at, Color color, float size)
        {
            ps.Emit(new ParticleSystem.EmitParams { position = at, velocity = Vector3.zero, startColor = color, startSize = size, applyShapeToPosition = false }, 1);
        }

        void OnCue(Cue c)
        {
            var d = NightDirector.I;
            var at = d.CueAt;
            Vector3 front = view ? view.position + view.forward * 0.7f : at;
            switch (c)
            {
                case Cue.Hurt:
                    Burst(sparks, Vector3.Lerp(front, at + Vector3.up * 0.4f, 0.3f), 18, Palette.Danger * 2f, 3.5f, 0.05f, (front - at).normalized);
                    break;
                case Cue.Parry:
                    var mid = Vector3.Lerp(front, at + Vector3.up * 0.5f, 0.4f);
                    Ring(rings, mid, Palette.Dream * 2.2f, 2.4f);
                    Burst(sparks, mid, 26, Palette.Dream * 2.5f, 5f, 0.04f);
                    Burst(sparks, mid, 10, Palette.Bone * 2f, 3f, 0.03f);
                    break;
                case Cue.Strike:
                    // where the stick lands: a white spray thrown away from you, and a scatter of paper
                    var hitAt = at + Vector3.up * 0.7f;
                    var away = (at - (view ? view.position : at)); away.y = 0;
                    Burst(sparks, hitAt, 22, Palette.Bone * 2.4f, 4.5f, 0.035f, away.normalized * 2f, 0.3f);
                    Burst(scraps, hitAt, 8, Palette.Bone, 2f, 0.07f, away.normalized * 1.2f);
                    break;
                case Cue.Kill:
                    Burst(scraps, at + Vector3.up * 0.2f, 28, Palette.Bone, 2.4f, 0.09f, Vector3.up * 0.8f);
                    Burst(smoke, at, 6, Palette.Night.With(0.7f), 0.4f, 0.9f);
                    Burst(sparks, at, 10, Palette.Danger * 1.5f, 2.5f, 0.03f);
                    break;
                case Cue.Push:
                    var dir = Grid.ToWorldDir(d.LastPush.dir);
                    var foot = new Vector3(at.x, 0.06f, at.z);
                    Ring(groundRings, foot, Palette.Danger * 1.6f, 2.6f);
                    Burst(sparks, foot + Vector3.up * 0.6f, 16 * Mathf.Max(1, d.LastPush.steps), Palette.Danger * 2f, 5f, 0.05f, dir * 2.5f, 0.4f);
                    break;
                case Cue.Rug: // the rug caught her: a gold ring and a puff of motes, the same colour as the map's catches
                    var rug = Grid.ToWorld(d.House.Body, 0.06f);
                    Ring(groundRings, rug, Palette.Catch * 2.2f, 2.6f);
                    Burst(motes, rug + Vector3.up * 0.4f, 36, Palette.Catch * 2f, 1.4f, 0.05f, Vector3.up * 1.2f);
                    break;
                case Cue.Caught:
                    var edge = Grid.ToWorld(d.House.Body, 0.06f);
                    Ring(groundRings, edge, Palette.Dream * 2.4f, 3f);
                    Burst(motes, edge + Vector3.up * 0.8f, 40, Palette.Dream * 2f, 1.6f, 0.05f);
                    break;
                case Cue.Bump:
                    Burst(motes, at + Vector3.up * 0.8f, 8, Palette.Bone, 0.8f, 0.05f);
                    break;
                case Cue.Guide:
                    var body = Grid.ToWorld(d.House.Body, 0.06f);
                    Ring(groundRings, body, Palette.Dream * 2f, 2.4f);
                    Burst(motes, body + Vector3.up * 0.3f, 30, Palette.Dream * 1.8f, 0.9f, 0.05f, Vector3.up * 1.5f);
                    break;
                case Cue.Spawned:
                    Burst(smoke, at, 10, Palette.Night.With(0.85f), 0.6f, 1.4f);
                    Ring(rings, at, Palette.Danger * 1.2f, 1.8f);
                    break;
                case Cue.Dawn:
                    if (view) Burst(motes, view.position + view.forward * 2f, 60, Palette.Lamp * 1.6f, 1.2f, 0.06f, Vector3.up);
                    break;
            }
        }
    }
}
