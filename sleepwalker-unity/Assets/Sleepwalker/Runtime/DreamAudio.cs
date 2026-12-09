// Every sound in the game, synthesised when the scene starts: nothing downloaded, nothing to license.
// A low room drone that never resolves, a heartbeat that quickens near danger, and short stingers for each cue.
// Drawing only: it listens to the director and never changes the night.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace Sleepwalker
{
    public class DreamAudio : MonoBehaviour
    {
        [Range(0, 1)] public float volume = 0.8f;
        const int Rate = 44100;

        readonly Dictionary<Cue, AudioClip> stingers = new();
        AudioSource drone, beat, oneShots;
        AudioClip heartbeat, bell, windup;
        AudioClip[] steps, creaks;
        AudioSource feet, house;
        float beatTimer, walked, creakTimer = 6;
        Vector3 lastFeet;
        System.Random rng = new(7);

        void Start()
        {
            oneShots = Source(false, 0);
            drone = Source(true, 0.35f); drone.clip = Drone(); drone.Play();
            beat = Source(false, 0);
            heartbeat = Clip("Heartbeat", 0.5f, (t, _) => Thump(t, 0, 48) + Thump(t, 0.17f, 40) * 0.7f);
            feet = Source(false, 0);
            steps = new AudioClip[4];
            for (int k = 0; k < steps.Length; k++) { float lp = 0, hz = 95 + k * 12; steps[k] = Clip("Step" + k, 0.25f, (t, n) => { lp += (n - lp) * 0.08f; return Thump(t, 0, hz) * 0.35f + lp * 1.6f * Env(t, 0.004f, 0.08f); }); }
            // a 3D source that wanders the house, so creaks come from somewhere you can't see
            house = new GameObject("HouseCreaks").AddComponent<AudioSource>();
            house.playOnAwake = false; house.spatialBlend = 1; house.rolloffMode = AudioRolloffMode.Linear; house.minDistance = 2; house.maxDistance = 22;
            creaks = new AudioClip[3];
            for (int k = 0; k < creaks.Length; k++) { float baseHz = 140 + k * 55, len = 0.9f + k * 0.35f, ph = 0; creaks[k] = Clip("Creak" + k, len, (t, n) => { float hz = baseHz * (1 + 0.25f * Mathf.Sin(t * 3.1f) + 0.05f * n); ph += hz / Rate; float saw = (ph % 1f) * 2 - 1; float grain = Mathf.Abs(Mathf.Sin(t * 47 + Mathf.Sin(t * 13) * 3)); return saw * grain * 0.22f * Mathf.Sin(Mathf.PI * Mathf.Clamp01(t / len)); }); }

            // the stick: a rising whoosh through the air (the draw-back is in it), then a falling tail
            { float lp = 0; stingers[Cue.Swing] = Clip("Swing", 0.3f, (t, n) => { lp += (n - lp) * (0.05f + 0.35f * Mathf.Clamp01(1 - Mathf.Abs(t - 0.1f) * 8)); return lp * 0.9f * Env(t, 0.06f, 0.2f); }); }
            // a wooden stick meeting paper and cloth: a hard knock, a papery crack, a low body thud
            stingers[Cue.Strike] = Clip("Strike", 0.35f, (t, n) => Thump(t, 0, 120) * 0.9f + Thump(t, 0.005f, 62) * 0.8f + n * 0.7f * Env(t, 0.0005f, 0.04f) + Tone(t, 740, 0.0005f, 0.05f) * 0.25f);
            stingers[Cue.Hurt] = Clip("Hurt", 0.6f, (t, n) => Thump(t, 0, 70) + n * 0.4f * Env(t, 0.002f, 0.15f) + Tone(t, 233, 0.005f, 0.5f) * 0.25f * Mathf.Sin(t * 30));
            stingers[Cue.Parry] = Clip("Parry", 1.2f, (t, _) => (Tone(t, 1318, 0.002f, 1.1f) + Tone(t, 1976, 0.002f, 0.7f) * 0.6f + Tone(t, 2637, 0.002f, 0.4f) * 0.3f) * 0.45f);
            stingers[Cue.Kill] = Clip("Kill", 0.7f, (t, n) => n * 0.5f * Env(t, 0.005f, 0.6f) * (0.5f + 0.5f * Mathf.Sin(t * 260)) + Tone(t, 98 * (1 - t * 0.6f), 0.01f, 0.5f) * 0.5f);
            stingers[Cue.Push] = Clip("Push", 0.9f, (t, n) => Thump(t, 0, 55) * 1.2f + n * 0.3f * Env(t, 0.05f, 0.7f) * Mathf.Clamp01(t * 4) + Tone(t, 146.8f, 0.01f, 0.8f) * 0.3f + Tone(t, 155.6f, 0.01f, 0.8f) * 0.3f);
            stingers[Cue.Bump] = Clip("Bump", 0.4f, (t, _) => Thump(t, 0, 90) * 0.7f);
            stingers[Cue.Rug] = Clip("Rug", 1.4f, (t, _) => (Tone(t, 523, 0.05f, 1.3f) + Tone(t, 659, 0.08f, 1.2f) + Tone(t, 784, 0.11f, 1.1f)) * 0.22f);
            stingers[Cue.Guide] = Clip("Guide", 1.6f, (t, _) => (Tone(t, 392, 0.03f, 1.5f) + Tone(t, 587, 0.2f, 1.3f) + Tone(t, 784, 0.37f, 1.1f)) * 0.25f);
            stingers[Cue.Caught] = Clip("Caught", 2.2f, (t, n) => Thump(t, 0, 50) + (Tone(t, 466.2f, 0.01f, 0.4f) * Mathf.Clamp01(1 - t * 3) + Tone(t, 392, 0.25f, 1.6f) + Tone(t, 587.3f, 0.35f, 1.5f)) * 0.3f); // a lurch, then relief
            stingers[Cue.LucidityFull] = Clip("Lucid", 1.2f, (t, _) => Tone(t, 880 + 220 * Mathf.Sin(t * 12), 0.1f, 1.0f) * 0.25f);
            stingers[Cue.Dash] = Clip("Dash", 0.3f, (t, n) => n * 0.3f * Env(t, 0.03f, 0.25f) * Mathf.Sin(t * 400 * (1 + t * 4)));
            stingers[Cue.Peek] = Clip("Peek", 1.0f, (t, _) => (Tone(t, 1046, 0.3f, 0.6f) + Tone(t, 1109, 0.3f, 0.6f)) * 0.12f);
            stingers[Cue.Spawned] = Clip("Spawned", 1.6f, (t, n) => (Tone(t, 61.7f * (1 + 0.04f * Mathf.Sin(t * 7)), 0.3f, 1.2f) * 0.6f + n * 0.12f * Env(t, 0.4f, 1.1f)) * (0.6f + 0.4f * Mathf.Sin(t * 19)));
            stingers[Cue.LodgerArrives] = Clip("Lodger", 2.6f, (t, n) => (Tone(t, 41.2f, 0.5f, 2f) + Tone(t, 43.6f, 0.5f, 2f) + Tone(t, 82.4f, 0.8f, 1.6f) * 0.5f) * 0.45f + n * 0.08f * Env(t, 1f, 1.5f));
            stingers[Cue.NearHazard] = Clip("Near", 0.9f, (t, _) => (Tone(t, 311, 0.01f, 0.8f) + Tone(t, 329.6f, 0.01f, 0.8f)) * 0.22f);
            stingers[Cue.Dawn] = Clip("Dawn", 4.5f, (t, _) => (Tone(t, 261.6f, 0.4f, 4f) + Tone(t, 329.6f, 0.9f, 3.5f) + Tone(t, 392, 1.4f, 3f) + Tone(t, 523.3f, 1.9f, 2.5f)) * 0.2f);
            stingers[Cue.Lost] = Clip("Lost", 3.5f, (t, n) => (Tone(t, 110 * (1 - t * 0.12f), 0.05f, 3.3f) + Tone(t, 116.5f * (1 - t * 0.12f), 0.05f, 3.3f)) * 0.3f + Thump(t, 0, 40) + n * 0.1f * Env(t, 0.02f, 1.5f));

            // she sleepwalks a step: a bare foot dragging on boards, soft and close (it should feel wrong, not loud)
            { float lp = 0; stingers[Cue.Drift] = Clip("Shuffle", 0.7f, (t, n) => { lp += (n - lp) * 0.12f; return lp * 1.5f * Env(t, 0.12f, 0.35f) + Thump(t, 0.38f, 80) * 0.25f; }); }
            // falling asleep: a slow chord that sinks a tone as the dream takes over
            stingers[Cue.Begin] = Clip("Sleep", 3.2f, (t, _) => { float s = 1 - 0.11f * Mathf.Clamp01(t / 2.5f); return (Tone(t, 293.7f * s, 0.6f, 2.6f) + Tone(t, 349.2f * s, 0.8f, 2.4f) + Tone(t, 440 * s, 1.0f, 2.2f) * 0.6f) * 0.16f; });
            // a Stir pip: a held breath, then a creak of the bed (ch02 §15)
            { // N25: Wren murmurs 3 s before she sleepwalks: a hummed two-note "mm-mm", falling, under the breath
                float ph = 0;
                stingers[Cue.DriftWarn] = Clip("Murmur", 1.5f, (t, n) =>
                {
                    float f0 = (t < 0.62f ? 205f : 172f) * (1 - 0.06f * t) + 5f * Mathf.Sin(t * 31f);
                    ph += f0 / Rate;
                    float w = ph * Mathf.PI * 2;
                    float voice = Mathf.Sin(w) + 0.45f * Mathf.Sin(2 * w) + 0.2f * Mathf.Sin(3 * w);
                    float hump = Mathf.Sin(Mathf.PI * Mathf.Clamp01((t - 0.04f) / 0.5f)) + 0.8f * Mathf.Sin(Mathf.PI * Mathf.Clamp01((t - 0.62f) / 0.8f));
                    return (voice * 0.11f + n * 0.015f) * hump;
                });
            }
            stingers[Cue.StirPip] = Clip("StirPip", 2.0f, (t, n) => n * 0.22f * Env(t, 0.35f, 0.5f) * Mathf.Clamp01(1.1f - t) + (t > 0.9f ? Mathf.Sin((t - 0.9f) * 180 * Mathf.PI * 2 * (1 + 0.2f * Mathf.Sin(t * 9))) * Env(t - 0.9f, 0.05f, 0.7f) * 0.18f * Mathf.Abs(Mathf.Sin(t * 41)) : 0));

            // the hall clock: one low bell with a clock's out-of-tune partials, struck once per hour gone
            bell = Clip("Bell", 2.6f, (t, n) => (Tone(t, 196, 0.002f, 2.4f) + Tone(t, 392.8f, 0.002f, 1.4f) * 0.55f + Tone(t, 470, 0.002f, 1.0f) * 0.4f
                + Tone(t, 588, 0.002f, 0.7f) * 0.3f + Tone(t, 830, 0.001f, 0.35f) * 0.25f) * 0.32f + n * 0.25f * Env(t, 0.001f, 0.012f));
            // a wind-up: a short in-drawn breath that rises, heard from where the blow will come (B2: the tell has a sound)
            { float lp = 0; windup = Clip("Windup", 0.55f, (t, n) => { lp += (n - lp) * (0.03f + t * 0.25f); return lp * 1.4f * Mathf.Clamp01(t / 0.45f) * Mathf.Clamp01((0.55f - t) * 12) + Tone(t, 220 + 300 * t, 0.3f, 0.3f) * 0.08f; }); }

            if (NightDirector.I) NightDirector.I.Cued += OnCue;
        }

        void OnDestroy() { if (NightDirector.I) NightDirector.I.Cued -= OnCue; }

        void OnCue(Cue c)
        {
            if (stingers.TryGetValue(c, out var clip)) oneShots.PlayOneShot(clip, volume);
            if (c == Cue.Chime) StartCoroutine(Strike(Mathf.Max(1, NightDirector.I.Hour)));
            if (c == Cue.Telegraph) AudioSource.PlayClipAtPoint(windup, NightDirector.I.CueAt + Vector3.up * 1.2f, volume * 0.7f);
            if (c is Cue.Dawn or Cue.Lost) drone.Stop();
        }

        /// <summary>The clock strikes once per hour gone, in real time: the dream waits under the chime card.</summary>
        System.Collections.IEnumerator Strike(int times)
        {
            for (int i = 0; i < times; i++) { oneShots.PlayOneShot(bell, volume * 0.85f); yield return new WaitForSecondsRealtime(1.15f); }
        }

        void Update()
        {
            var d = NightDirector.I;
            bool playing = d && d.Phase == Phase.Night;
            drone.volume = Mathf.MoveTowards(drone.volume, playing ? 0.32f * volume : 0.12f * volume, Time.unscaledDeltaTime * 0.5f);
            drone.pitch = d && d.Phase == Phase.Paused ? 0.85f : 1f;

            Footsteps(d, playing);
            Creaks(d, playing);

            // the heartbeat: silent when safe, faster and louder the closer the Sleeper is to a hazard
            int steps = playing && d.Nearest is { } n ? n.steps : 99;
            if (steps > 3) { beatTimer = 0; return; }
            beatTimer -= Time.deltaTime;
            if (beatTimer > 0) return;
            beatTimer = steps <= 1 ? 0.45f : steps == 2 ? 0.65f : 0.9f;
            beat.PlayOneShot(heartbeat, volume * (steps <= 1 ? 0.9f : steps == 2 ? 0.6f : 0.35f));
        }

        /// <summary>A soft footfall on old boards every ~1.6 m walked, never twice the same.</summary>
        void Footsteps(NightDirector d, bool playing)
        {
            if (!d || !d.player) return;
            var p = d.player.transform.position; p.y = 0;
            float moved = (p - lastFeet).magnitude; lastFeet = p;
            if (!playing || moved > 2) { walked = 0; return; } // ignore teleports and pauses
            walked += moved;
            if (walked < 1.6f) return;
            walked = 0;
            feet.pitch = 0.9f + (float)rng.NextDouble() * 0.2f;
            feet.PlayOneShot(steps[rng.Next(steps.Length)], volume * 0.55f);
        }

        /// <summary>Now and then the house creaks somewhere nearby, out of sight.</summary>
        void Creaks(NightDirector d, bool playing)
        {
            if (!playing || !d.player) return;
            creakTimer -= Time.deltaTime;
            if (creakTimer > 0) return;
            creakTimer = 7 + (float)rng.NextDouble() * 12;
            float a = (float)rng.NextDouble() * Mathf.PI * 2, r = 4 + (float)rng.NextDouble() * 5;
            house.transform.position = d.player.transform.position + new Vector3(Mathf.Cos(a) * r, 2.2f, Mathf.Sin(a) * r);
            house.pitch = 0.8f + (float)rng.NextDouble() * 0.4f;
            house.PlayOneShot(creaks[rng.Next(creaks.Length)], volume * 0.8f);
        }

        // ---- synthesis ----------------------------------------------------------------------------
        AudioSource Source(bool loop, float vol)
        {
            var s = gameObject.AddComponent<AudioSource>();
            s.loop = loop; s.volume = vol; s.playOnAwake = false; s.spatialBlend = 0;
            s.ignoreListenerPause = true;
            return s;
        }

        /// <summary>Renders f(time, white noise sample) into a clip, with a soft limiter so nothing clips.</summary>
        AudioClip Clip(string name, float seconds, Func<float, float, float> f)
        {
            int n = Mathf.CeilToInt(seconds * Rate);
            var data = new float[n];
            for (int i = 0; i < n; i++)
            {
                float t = i / (float)Rate;
                float fade = Mathf.Clamp01((seconds - t) * 40); // no click at the end
                data[i] = (float)Math.Tanh(f(t, (float)(rng.NextDouble() * 2 - 1)) * 1.2f) * fade;
            }
            var clip = AudioClip.Create(name, n, 1, Rate, false);
            clip.SetData(data, 0);
            return clip;
        }

        /// <summary>A seamless 8-second loop: low detuned sines with a slow swell, and filtered air.</summary>
        AudioClip Drone()
        {
            const float len = 8f;
            float lp = 0;
            return Clip("Drone", len, (t, n) =>
            {
                lp += (n - lp) * 0.02f; // brown-ish air
                float swell = 0.6f + 0.4f * Mathf.Sin(t / len * Mathf.PI * 2);
                // whole numbers of cycles in 8 s, so the loop never pops
                return (Mathf.Sin(t * 2 * Mathf.PI * 55) * 0.3f + Mathf.Sin(t * 2 * Mathf.PI * 55.25f) * 0.3f
                      + Mathf.Sin(t * 2 * Mathf.PI * 82.5f) * 0.12f * swell + Mathf.Sin(t * 2 * Mathf.PI * 116.5f) * 0.05f * (1 - swell)) * 0.6f
                      + lp * 0.5f;
            });
        }

        static float Env(float t, float attack, float decay) => t < attack ? t / attack : Mathf.Exp(-(t - attack) / decay * 3);

        /// <summary>A sine with an attack and a decay: bells, drones, chords.</summary>
        static float Tone(float t, float hz, float attack, float decay) => Mathf.Sin(t * hz * Mathf.PI * 2) * Env(t, attack, decay);

        /// <summary>A pitched-down kick: the body of hits, shoves and heartbeats.</summary>
        static float Thump(float t, float at, float hz)
        {
            float u = t - at;
            if (u < 0) return 0;
            float pitch = hz * (1 + 2.5f * Mathf.Exp(-u * 30));
            return Mathf.Sin(u * pitch * Mathf.PI * 2) * Mathf.Exp(-u * 14);
        }
    }
}
