// Small motions that make the dream house feel alive and wrong. Drawing only: none of these touch the rules.
using UnityEngine;

namespace Sleepwalker
{
    /// <summary>A lamp that breathes and now and then stutters, like the memory of light.</summary>
    public class LampFlicker : MonoBehaviour
    {
        public Light lamp;
        public Renderer bulb;
        public float baseIntensity = 2.5f;
        static readonly int Emission = Shader.PropertyToID("_EmissionColor");
        MaterialPropertyBlock block; float seed, stutter;

        void Start() { block = new MaterialPropertyBlock(); seed = Random.value * 100; }

        void Update()
        {
            float t = Time.time + seed;
            float k = 0.9f + 0.1f * Mathf.PerlinNoise(t * 0.7f, seed);
            if (stutter > 0) { stutter -= Time.deltaTime; k *= Mathf.PerlinNoise(t * 40, 0) > 0.5f ? 1 : 0.25f; }
            else if (Random.value < Time.deltaTime * 0.05f) stutter = Random.Range(0.1f, 0.5f); // about once every 20 s
            if (lamp) lamp.intensity = baseIntensity * k;
            if (bulb) { block.SetColor(Emission, Palette.Lamp * 3.5f * k); bulb.SetPropertyBlock(block); }
        }
    }
}
