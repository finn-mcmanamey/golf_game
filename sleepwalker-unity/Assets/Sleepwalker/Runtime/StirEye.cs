// The Stir meter on the HUD (pack N03; ch02 §11 "bottom-left: an eye, three pips and the current pip as a short
// bar; the eye opens wider with each pip"). While she is Surfacing the whole dream dims and breathes slowly.
// Drawing only: it reads NightDirector.Stir.
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    public class StirEye : VisualElement
    {
        const float W = 230, H = 64;
        readonly VisualElement dim;
        readonly Label word;
        int set; float current, shownCurrent, open, flash; bool surfacing;

        public StirEye(VisualElement dimLayer)
        {
            dim = dimLayer;
            pickingMode = PickingMode.Ignore;
            style.position = Position.Absolute; style.left = 40; style.bottom = 36; style.width = W; style.height = H;
            generateVisualContent += Draw;
            word = new Label("STIR"); word.AddToClassList("stir-word"); Add(word);
        }

        public void Show(NightDirector d)
        {
            var s = d.Stir;
            if (s.Set > set) flash = 1; // a pip just set: the eye flares
            set = s.Set; current = s.Current / (float)Stir.Pip; surfacing = s.Surfacing;
            float dt = Time.unscaledDeltaTime;
            shownCurrent = Mathf.MoveTowards(shownCurrent, current, dt * 1.5f);
            open = Mathf.MoveTowards(open, 0.12f + 0.29f * set, dt * 0.8f);
            flash = Mathf.Max(0, flash - dt * 1.2f);
            word.text = surfacing ? "STIR · SHE'S SURFACING" : "STIR";
            word.EnableInClassList("stir-word--warn", surfacing);
            if (dim != null)
                dim.style.opacity = surfacing ? 0.18f + 0.12f * Mathf.Sin(Time.unscaledTime * 1.6f) : Mathf.MoveTowards(dim.resolvedStyle.opacity, 0, dt);
            MarkDirtyRepaint();
        }

        void Draw(MeshGenerationContext ctx)
        {
            var p = ctx.painter2D;
            var ink = Palette.Sleeper; var warn = Palette.Brink;
            var col = Color.Lerp(ink, warn, surfacing ? 0.8f : flash);

            // the eye: two lid curves whose gap grows with each pip, and a pupil once it opens
            var c = new Vector2(30, 32); float w = 26, h = 22 * open;
            p.lineWidth = 2.2f; p.strokeColor = col.With(0.95f);
            p.BeginPath(); p.MoveTo(c + new Vector2(-w, 0)); p.QuadraticCurveTo(c + new Vector2(0, -h * 2), c + new Vector2(w, 0)); p.Stroke();
            p.BeginPath(); p.MoveTo(c + new Vector2(-w, 0)); p.QuadraticCurveTo(c + new Vector2(0, h * 2), c + new Vector2(w, 0)); p.Stroke();
            if (open > 0.2f)
            {
                p.fillColor = col.With(0.9f);
                p.BeginPath(); p.Arc(c, Mathf.Min(8, h * 0.9f), Angle.Degrees(0), Angle.Degrees(360)); p.Fill();
            }
            else // lashes on a closed eye: she is fast asleep
                for (int i = -2; i <= 2; i++)
                {
                    var at = c + new Vector2(i * 9, h * 0.8f + 1);
                    p.BeginPath(); p.MoveTo(at); p.LineTo(at + new Vector2(i * 1.5f, 6)); p.Stroke();
                }

            // three pips, set ones filled
            for (int i = 0; i < Stir.Pips; i++)
            {
                var pc = new Vector2(78 + i * 24, 24);
                p.lineWidth = 1.8f; p.strokeColor = col.With(0.9f);
                p.BeginPath(); p.Arc(pc, 7.5f, Angle.Degrees(0), Angle.Degrees(360)); p.ClosePath();
                if (i < set) { p.fillColor = (i == Stir.Pips - 2 && set >= Stir.Pips - 1 ? warn : col).With(0.95f); p.Fill(); }
                p.Stroke();
            }
            // the current pip as a short bar under them
            var bar = new Rect(70, 40, 64, 5);
            p.fillColor = new Color(1, 1, 1, 0.15f);
            p.BeginPath(); p.MoveTo(new Vector2(bar.xMin, bar.yMin)); p.LineTo(new Vector2(bar.xMax, bar.yMin)); p.LineTo(new Vector2(bar.xMax, bar.yMax)); p.LineTo(new Vector2(bar.xMin, bar.yMax)); p.ClosePath(); p.Fill();
            if (shownCurrent > 0.005f)
            {
                float x = bar.xMin + bar.width * Mathf.Clamp01(shownCurrent);
                p.fillColor = (shownCurrent >= Stir.Surface / (float)Stir.Pip ? warn : col).With(0.95f);
                p.BeginPath(); p.MoveTo(new Vector2(bar.xMin, bar.yMin)); p.LineTo(new Vector2(x, bar.yMin)); p.LineTo(new Vector2(x, bar.yMax)); p.LineTo(new Vector2(bar.xMin, bar.yMax)); p.ClosePath(); p.Fill();
            }
        }
    }
}
