// The little ink drawing on a rule card (bodyguard rule: "Unsent → her → red"; red hurts, gold catches). Drawing only.
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    public class RuleDiagram : VisualElement
    {
        static readonly Color Ink = new(0.16f, 0.18f, 0.28f), Blue = new(0.23f, 0.35f, 0.54f), Gold = new(0.72f, 0.52f, 0.12f);
        int rule;

        public int Rule
        {
            get => rule;
            set { rule = value; style.display = value is >= 1 and <= 5 ? DisplayStyle.Flex : DisplayStyle.None; MarkDirtyRepaint(); }
        }

        public RuleDiagram() { generateVisualContent += Draw; pickingMode = PickingMode.Ignore; }

        void Draw(MeshGenerationContext ctx)
        {
            float w = contentRect.width, h = contentRect.height;
            if (w < 10 || h < 10) return;
            var p = ctx.painter2D; float y = h / 2;
            void Dot(Vector2 c, float r, Color col) { p.fillColor = col; p.BeginPath(); p.Arc(c, r, Angle.Degrees(0), Angle.Degrees(360)); p.Fill(); }
            void Arrow(Vector2 a, Vector2 b, Color col)
            {
                p.strokeColor = col; p.lineWidth = 3; p.lineCap = LineCap.Round;
                p.BeginPath(); p.MoveTo(a); p.LineTo(b); p.Stroke();
                var d = (b - a).normalized; var s = new Vector2(-d.y, d.x);
                p.fillColor = col; p.BeginPath(); p.MoveTo(b + d * 4); p.LineTo(b - d * 9 + s * 7); p.LineTo(b - d * 9 - s * 7); p.ClosePath(); p.Fill();
            }
            void Dashes(Vector2 a, Vector2 b, Color col) // a drag still to come: dashed, so it reads as "would"
            {
                p.strokeColor = col; p.lineWidth = 2.5f; p.lineCap = LineCap.Round;
                for (float t = 0; t < 0.8f; t += 0.2f) { p.BeginPath(); p.MoveTo(Vector2.Lerp(a, b, t)); p.LineTo(Vector2.Lerp(a, b, t + 0.1f)); p.Stroke(); }
                var d = (b - a).normalized; var s = new Vector2(-d.y, d.x);
                p.fillColor = col; p.BeginPath(); p.MoveTo(b + d * 4); p.LineTo(b - d * 9 + s * 7); p.LineTo(b - d * 9 - s * 7); p.ClosePath(); p.Fill();
            }
            void Square(Vector2 c, float r, Color fill, Color edge)
            {
                p.fillColor = fill; p.strokeColor = edge; p.lineWidth = 2;
                p.BeginPath(); p.MoveTo(c + new Vector2(-r, -r)); p.LineTo(c + new Vector2(r, -r)); p.LineTo(c + new Vector2(r, r)); p.LineTo(c + new Vector2(-r, r)); p.ClosePath(); p.Fill(); p.Stroke();
            }
            if (rule == 1)
            {
                // they want her: the Unsent reaches her (right), and she is dragged a step toward the red (left)
                var red = new Vector2(w * 0.1f, y); var her = new Vector2(w * 0.5f, y); var unsent = new Vector2(w * 0.88f, y);
                Square(red, 16, Palette.Hazard.With(0.3f), Palette.Hazard);
                Square(unsent, 12, Palette.Tell.With(0.35f), Palette.Tell);
                Arrow(unsent - Vector2.right * 18, her + Vector2.right * 20, Palette.Tell);
                Dot(her, 14, Palette.Catch.With(0.6f));
                Dashes(her - Vector2.right * 18, red + Vector2.right * 22, Palette.Hazard.With(0.8f));
            }
            else if (rule == 2)
            {
                // a rug (gold) on her way to the red catches her there
                var red = new Vector2(w * 0.1f, y); var gold = new Vector2(w * 0.34f, y); var her = new Vector2(w * 0.62f, y); var unsent = new Vector2(w * 0.9f, y);
                Square(red, 16, Palette.Hazard.With(0.3f), Palette.Hazard);
                Square(gold, 16, Palette.Catch.With(0.3f), Gold);
                Square(unsent, 10, Palette.Tell.With(0.35f), Palette.Tell);
                Arrow(unsent - Vector2.right * 15, her + Vector2.right * 19, Palette.Tell);
                Dot(her, 13, Palette.Catch.With(0.6f));
                Arrow(her - Vector2.right * 17, gold + Vector2.right * 22, Gold);
            }
            else if (rule == 3)
            {
                // hit them first: you stand between, your strike (white) stops the Unsent short of her
                var her = new Vector2(w * 0.12f, y); var you = new Vector2(w * 0.45f, y); var unsent = new Vector2(w * 0.82f, y);
                Dot(her, 13, Palette.Catch.With(0.6f));
                p.strokeColor = Palette.Tether; p.lineWidth = 2; p.BeginPath(); p.MoveTo(her); p.LineTo(you); p.Stroke();
                Dot(you, 11, Blue);
                Arrow(you + Vector2.right * 15, unsent - Vector2.right * 26, Blue.With(0.8f));
                var flash = unsent - Vector2.right * 17;
                p.strokeColor = Color.white; p.lineWidth = 3;
                for (int i = 0; i < 6; i++) { Vector2 d = Quaternion.Euler(0, 0, i * 60 + 30) * Vector3.right; p.BeginPath(); p.MoveTo(flash + d * 5); p.LineTo(flash + d * 13); p.Stroke(); }
                Square(unsent, 12, Palette.Tell.With(0.2f), Palette.Tell.With(0.6f));
            }
            else if (rule == 4)
            {
                // the white flash: the dive meets your block and stops, so she stays put
                var unsent = new Vector2(w * 0.15f, y); var you = new Vector2(w * 0.48f, y); var her = new Vector2(w * 0.78f, y);
                Square(unsent, 12, Palette.Tell.With(0.35f), Palette.Tell);
                Arrow(unsent + Vector2.right * 18, you - Vector2.right * 26, Palette.Tell);
                p.strokeColor = Color.white; p.lineWidth = 3;
                var flash = you - Vector2.right * 18;
                for (int i = 0; i < 6; i++) { Vector2 d = Quaternion.Euler(0, 0, i * 60 + 30) * Vector3.right; p.BeginPath(); p.MoveTo(flash + d * 5); p.LineTo(flash + d * 13); p.Stroke(); }
                Dot(you, 11, Blue);
                Dot(her, 14, Palette.Catch.With(0.6f));
                p.strokeColor = Palette.Tether; p.lineWidth = 2; p.BeginPath(); p.MoveTo(you); p.LineTo(her); p.Stroke();
            }
            else if (rule == 5)
            {
                // three hits bunched close fill the bar and the eye opens
                var eye = new Vector2(w * 0.82f, y); float ew = 26, eh = 13;
                for (int i = 0; i < 3; i++) Arrow(new Vector2(w * (0.08f + i * 0.07f), y - 24), new Vector2(w * (0.12f + i * 0.07f), y - 8), Palette.Tell);
                var bar = new Rect(w * 0.08f, y + 8, w * 0.5f, 8);
                void Fill(float x0, float x1, Color c) { p.fillColor = c; p.BeginPath(); p.MoveTo(new Vector2(x0, bar.yMin)); p.LineTo(new Vector2(x1, bar.yMin)); p.LineTo(new Vector2(x1, bar.yMax)); p.LineTo(new Vector2(x0, bar.yMax)); p.ClosePath(); p.Fill(); }
                Fill(bar.xMin, bar.xMax, Ink.With(0.15f));
                Fill(bar.xMin, bar.xMin + bar.width * 0.85f, Palette.Brink);
                Arrow(new Vector2(bar.xMax + 10, y + 12), eye - new Vector2(ew + 8, 0), Ink.With(0.6f));
                p.strokeColor = Ink; p.lineWidth = 2.5f;
                p.BeginPath(); p.MoveTo(eye - new Vector2(ew, 0)); p.QuadraticCurveTo(eye - new Vector2(0, eh * 2), eye + new Vector2(ew, 0)); p.Stroke();
                p.BeginPath(); p.MoveTo(eye - new Vector2(ew, 0)); p.QuadraticCurveTo(eye + new Vector2(0, eh * 2), eye + new Vector2(ew, 0)); p.Stroke();
                Dot(eye, 6, Ink);
            }
        }
    }
}