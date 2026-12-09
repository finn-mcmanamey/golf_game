// The little ink drawing on a rule card (ch12 B6: "Unsent → you → her"; B7: red hurts, gold catches). Drawing only.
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
            void Square(Vector2 c, float r, Color fill, Color edge)
            {
                p.fillColor = fill; p.strokeColor = edge; p.lineWidth = 2;
                p.BeginPath(); p.MoveTo(c + new Vector2(-r, -r)); p.LineTo(c + new Vector2(r, -r)); p.LineTo(c + new Vector2(r, r)); p.LineTo(c + new Vector2(-r, r)); p.ClosePath(); p.Fill(); p.Stroke();
            }

            if (rule == 1)
            {
                // the Unsent strikes you; you don't move, she does: one step the same way
                var unsent = new Vector2(w * 0.12f, y); var you = new Vector2(w * 0.42f, y); var her = new Vector2(w * 0.7f, y);
                Square(unsent, 12, Palette.Tell.With(0.35f), Palette.Tell);
                Arrow(unsent + Vector2.right * 18, you - Vector2.right * 16, Palette.Tell);
                Dot(you, 11, Blue);
                Dot(her, 14, Palette.Catch.With(0.6f));
                Arrow(her + Vector2.right * 18, new Vector2(w * 0.9f, y), Gold);
                p.strokeColor = Palette.Tether; p.lineWidth = 2; p.BeginPath(); p.MoveTo(you); p.LineTo(her); p.Stroke();
            }
            else if (rule == 2)
            {
                // red where she gets hurt, gold where she is caught; stand so the red is in front of you
                var red = new Vector2(w * 0.2f, y); var gold = new Vector2(w * 0.8f, y); var you = new Vector2(w * 0.42f, y); var her = new Vector2(w * 0.6f, y);
                Square(red, 18, Palette.Hazard.With(0.3f), Palette.Hazard);
                Square(gold, 18, Palette.Catch.With(0.3f), Gold);
                Dot(her, 13, Palette.Catch.With(0.6f));
                Dot(you, 11, Blue);
                Arrow(her + Vector2.right * 17, gold - Vector2.right * 22, Gold);
            }
            else if (rule == 3)
            {
                // step round: the dashed push it would have been points at the red; your new place swings it to the gold
                var red = new Vector2(w * 0.12f, y); var her = new Vector2(w * 0.5f, y); var gold = new Vector2(w * 0.88f, y);
                Square(red, 16, Palette.Hazard.With(0.3f), Palette.Hazard);
                Square(gold, 16, Palette.Catch.With(0.3f), Gold);
                Dot(her, 13, Palette.Catch.With(0.6f));
                for (float t = 0.15f; t < 0.85f; t += 0.18f)
                {
                    var a = Vector2.Lerp(her - Vector2.right * 18, red + Vector2.right * 22, t); var b = Vector2.Lerp(her - Vector2.right * 18, red + Vector2.right * 22, t + 0.09f);
                    p.strokeColor = Palette.Hazard.With(0.7f); p.lineWidth = 2; p.BeginPath(); p.MoveTo(a); p.LineTo(b); p.Stroke();
                }
                var oldYou = new Vector2(w * 0.62f, y - 26); var you = new Vector2(w * 0.36f, y + 22);
                Dot(oldYou, 8, Blue.With(0.35f));
                Arrow(oldYou + new Vector2(-8, 10), you + new Vector2(12, -8), Blue.With(0.7f));
                Dot(you, 11, Blue);
                Arrow(her + Vector2.right * 17, gold - Vector2.right * 20, Gold);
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
