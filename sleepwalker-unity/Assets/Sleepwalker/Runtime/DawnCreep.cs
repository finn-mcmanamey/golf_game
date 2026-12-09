// Dawn creeps into the house as the night runs out: moonbeams warm from cold blue toward sunrise pink, the window
// glass brightens, and the ambient light lifts. Progress you can see in the world, not just on the clock. Drawing only.
using UnityEngine;

namespace Sleepwalker
{
    public class DawnCreep : MonoBehaviour
    {
        public Light[] moonbeams;
        public Material windowGlass;
        static readonly Color Sunrise = new(1f, 0.55f, 0.28f); // orange enough to survive the cold grade
        static readonly int Emission = Shader.PropertyToID("_EmissionColor");
        Color ambient0, glass0;
        float[] beam0;
        float shown;

        void Start()
        {
            ambient0 = RenderSettings.ambientLight;
            if (windowGlass) glass0 = windowGlass.GetColor(Emission);
            beam0 = new float[moonbeams.Length];
            for (int i = 0; i < moonbeams.Length; i++) beam0[i] = moonbeams[i].intensity;
        }

        void Update()
        {
            var d = NightDirector.I;
            if (!d) return;
            float p = Mathf.Clamp01(d.T / d.NightLengthSeconds);
            if (d.Phase == Phase.Over && d.House.Outcome == Outcome.Dawn) p = 1.4f; // the moment they're safe, the sun is up
            shown = Mathf.MoveTowards(shown, p, Time.unscaledDeltaTime * 0.6f);
            float k = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.45f, 1f, shown)); // the first half of the night stays fully night
            var beam = Color.Lerp(Palette.Moon, Sunrise, k);
            for (int i = 0; i < moonbeams.Length; i++) { moonbeams[i].color = beam; moonbeams[i].intensity = beam0[i] * (1 + k * 0.6f + Mathf.Max(0, shown - 1) * 5); } // sunrise floods in once they're safe
            RenderSettings.ambientLight = Color.Lerp(ambient0, Sunrise * 0.3f, k * 0.6f);
            if (windowGlass) windowGlass.SetColor(Emission, Color.Lerp(glass0, Sunrise * 2.2f, k));
        }

        void OnDestroy() { if (windowGlass) windowGlass.SetColor(Emission, glass0); } // the material is an asset: leave it as we found it
    }
}
