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
            set { rule = value; style.display = value is 1 or 2 ? DisplayStyle.Flex : DisplayStyle.None; MarkDirtyRepaint(); }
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
        }
    }
}
