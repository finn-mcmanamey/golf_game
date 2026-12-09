// The dawn clock: a moon travels a low arc toward the sun as the night runs out. Drawn with Painter2D.
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    public class DawnDial : VisualElement
    {
        float progress;

        /// <summary>0 at dusk, 1 at dawn.</summary>
        public float Progress
        {
            get => progress;
            set { if (Mathf.Abs(value - progress) > 0.0005f) { progress = Mathf.Clamp01(value); MarkDirtyRepaint(); } }
        }

        public DawnDial() { generateVisualContent += Draw; pickingMode = PickingMode.Ignore; }

        void Draw(MeshGenerationContext ctx)
        {
            float w = contentRect.width, h = contentRect.height;
            if (w < 1 || h < 1) return;
            var p = ctx.painter2D;
            var centre = new Vector2(w / 2, h + 6);
            float r = Mathf.Min(w / 2 - 10, h - 4);

            // the horizon and the whole night's path, faint
            p.lineWidth = 1; p.strokeColor = Palette.Bone.With(0.25f);
            p.BeginPath(); p.MoveTo(new Vector2(4, h - 1)); p.LineTo(new Vector2(w - 4, h - 1)); p.Stroke();
            p.lineWidth = 2; p.strokeColor = Palette.Bone.With(0.22f); p.lineCap = LineCap.Round;
            p.BeginPath(); p.Arc(centre, r, Angle.Degrees(180), Angle.Degrees(360), ArcDirection.Clockwise); p.Stroke();

            // the part of the night already survived, cold turning warm
            float end = 180 + 180 * progress;
            if (progress > 0.002f)
            {
                p.lineWidth = 3;
                p.strokeColor = Color.Lerp(Palette.Moon, Palette.Lamp, progress);
                p.BeginPath(); p.Arc(centre, r, Angle.Degrees(180), Angle.Degrees(end), ArcDirection.Clockwise); p.Stroke();
            }

            // the sun waiting on the right, and the moon on its way
            p.fillColor = Palette.Lamp.With(0.35f + 0.65f * progress * progress);
            p.BeginPath(); p.Arc(new Vector2(centre.x + r, h - 1), 5, Angle.Degrees(180), Angle.Degrees(360), ArcDirection.Clockwise); p.Fill();
            float a = end * Mathf.Deg2Rad;
            var moon = centre + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r;
            p.fillColor = Color.Lerp(Palette.Moon, Palette.Lamp, progress).With(0.25f);
            p.BeginPath(); p.Arc(moon, 11, Angle.Degrees(0), Angle.Degrees(360), ArcDirection.Clockwise); p.Fill();
            p.fillColor = Color.Lerp(Palette.Bone, Palette.Lamp, progress);
            p.BeginPath(); p.Arc(moon, 6, Angle.Degrees(0), Angle.Degrees(360), ArcDirection.Clockwise); p.Fill();
        }
    }
}
