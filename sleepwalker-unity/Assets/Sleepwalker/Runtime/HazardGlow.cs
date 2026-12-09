// Makes a hazard breathe red in the dream, like a slow heartbeat, faster and brighter when the Sleeper is close to it.
using UnityEngine;

namespace Sleepwalker
{
    public class HazardGlow : MonoBehaviour
    {
        public Hazard hazard;
        public Renderer[] glows;
        public Light glowLight;
        public float baseEmission = 0.55f, baseLight = 1.4f;

        static readonly int Emission = Shader.PropertyToID("_EmissionColor");
        MaterialPropertyBlock block;
        float phase;

        void Start() { block = new MaterialPropertyBlock(); phase = Random.value * 6f; }

        void Update()
        {
            var d = NightDirector.I;
            // closer means a faster, stronger pulse: the house's own warning
            float urgency = d && d.Nearest is { } n && n.hazard == hazard ? Mathf.Clamp01((4 - n.steps) / 3f) : 0;
            phase += Time.unscaledDeltaTime * Mathf.Lerp(1.1f, 4.5f, urgency);
            float beat = Mathf.Pow(0.5f + 0.5f * Mathf.Sin(phase), 3); // sharp rise, long fall
            float k = Mathf.Lerp(0.45f, 1f, beat) * Mathf.Lerp(1f, 2.2f, urgency);
            block.SetColor(Emission, Palette.Danger * baseEmission * k);
            foreach (var r in glows) if (r) r.SetPropertyBlock(block);
            if (glowLight) glowLight.intensity = baseLight * k;
        }
    }
}
