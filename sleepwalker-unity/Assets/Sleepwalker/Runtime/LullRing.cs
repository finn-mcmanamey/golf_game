// The Lull ring at the crosshair (pack T08; ch02 §2, §6.3-6.4, §10; ch12 goal hierarchy "this moment"):
// an arrow for where she goes if this hit lands (outline while it can still change, solid once locked), notches
// for what each direction would do to her (red hurts, gold catches, grey wall), an amber arc for time to impact,
// words underneath, and chevrons at the screen edge for wind-ups you can't see. Drawing only.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    public class LullRing : VisualElement
    {
        public const float Radius = 35; // 70 px across at 1080p

        readonly Label tag, tag2;
        bool on;
        float arrowAngle, timeLeft; bool locked;
        readonly float[] notchAngle = new float[8];
        readonly Notch[] notches = new Notch[8];
        readonly List<Vector2> chevrons = new();
        Notch outcome;
        bool driftOn; float driftAngle; // N25: a single amber tick on a faint ring, the way she is about to walk

        public LullRing()
        {
            pickingMode = PickingMode.Ignore;
            style.position = Position.Absolute; style.left = 0; style.top = 0; style.right = 0; style.bottom = 0;
            generateVisualContent += Draw;
            tag = new Label(); tag.AddToClassList("ring-tag"); Add(tag);
            tag2 = new Label(); tag2.AddToClassList("ring-tag2"); Add(tag2);
        }

        /// <summary>Called every frame by the HUD with the soonest threat, or null when nothing is winding up.</summary>
        public void Show(NightDirector d)
        {
            var next = d.NextPush();
            var view = d.player.view; var fwd = view.forward; fwd.y = 0;
            chevrons.Clear();
            var cam = view.GetComponent<Camera>();
            foreach (var n in d.Nightmares)
            {
                if (!n || !n.Attacking || !cam) continue;
                var vp = cam.WorldToViewportPoint(n.transform.position + Vector3.up);
                bool behind = vp.z < 0;
                if (!behind && vp.x > 0.02f && vp.x < 0.98f && vp.y > 0.02f && vp.y < 0.98f) continue; // in view: its glow says enough
                var dir = new Vector2(vp.x - 0.5f, 0.5f - vp.y); if (behind) dir = -dir;
                if (dir.sqrMagnitude < 1e-6f) dir = Vector2.down;
                chevrons.Add(dir.normalized);
            }

            on = next is { } soon && soon.from && soon.from.Attacking;
            driftOn = d.DriftNext is { } dn && d.Phase == Phase.Night;
            if (driftOn)
            {
                var dn2 = d.DriftNext.Value;
                driftAngle = Vector3.SignedAngle(fwd, Grid.ToWorldDir(new Tile(dn2.X - d.House.Body.X, dn2.Y - d.House.Body.Y)), Vector3.up);
            }
            if (on)
            {
                var nx = next.Value;
                arrowAngle = Vector3.SignedAngle(fwd, Grid.ToWorldDir(nx.dir), Vector3.up);
                locked = nx.locked; timeLeft = Mathf.Clamp01(nx.eta / 1.2f);
                var all = Forecast.Notches(d.House);
                for (int i = 0; i < 8; i++)
                {
                    notches[i] = all[i];
                    notchAngle[i] = Vector3.SignedAngle(fwd, Grid.ToWorldDir(PushRules.Dirs8[i]), Vector3.up);
                }
                var travel = nx.from.Travel(d.player.transform.position);
                var (text, kind) = Forecast.Describe(d.House, nx.dir, nx.steps, Grid.Fallback(travel));
                outcome = kind;
                tag.text = text;
                tag.EnableInClassList("ring-tag--red", kind == Notch.Hazard);
                tag.EnableInClassList("ring-tag--gold", kind == Notch.Catch);
                // the second line names the nearest red, in words relative to where you look (ch12 beat 3)
                tag2.text = "";
                if (d.Nearest is { steps: <= 3 } near && Forecast.NearestHazardCell(d.House) is { } cell)
                {
                    var to = Grid.ToWorld(cell.at) - Grid.ToWorld(d.House.Body); to.y = 0;
                    tag2.text = $"⚠ {Forecast.Name(cell.hazard)}: {Words(Vector3.SignedAngle(fwd, to, Vector3.up))}";
                }
            }
            tag.style.display = on ? DisplayStyle.Flex : DisplayStyle.None;
            tag2.style.display = on && tag2.text.Length > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            MarkDirtyRepaint();
        }

        static string Words(float a)
        {
            float x = Mathf.Abs(a);
            string side = a > 0 ? "RIGHT" : "LEFT";
            return x < 25 ? "AHEAD" : x > 155 ? "BEHIND YOU" : x < 65 ? "AHEAD AND " + side : x < 115 ? "TO YOUR " + side : "BEHIND, " + side;
        }

        static Vector2 OnRing(Vector2 c, float deg, float r) { float a = deg * Mathf.Deg2Rad; return c + new Vector2(Mathf.Sin(a), -Mathf.Cos(a)) * r; }

        void Draw(MeshGenerationContext ctx)
        {
            float w = contentRect.width, h = contentRect.height;
            if (w < 10) return;
            var p = ctx.painter2D; var c = new Vector2(w / 2, h / 2);
            tag.style.left = c.x - 300; tag.style.top = c.y + Radius + 16; tag.style.width = 600;
            tag2.style.left = c.x - 300; tag2.style.top = c.y + Radius + 42; tag2.style.width = 600;

            // edge chevrons for wind-ups out of view
            foreach (var dir in chevrons)
            {
                float k = Mathf.Min((w / 2 - 50) / Mathf.Max(0.001f, Mathf.Abs(dir.x)), (h / 2 - 50) / Mathf.Max(0.001f, Mathf.Abs(dir.y)));
                var tip = c + dir * k; var side = new Vector2(-dir.y, dir.x);
                p.strokeColor = Palette.Tell; p.lineWidth = 5; p.lineCap = LineCap.Round; p.lineJoin = LineJoin.Round;
                p.BeginPath(); p.MoveTo(tip - dir * 18 + side * 16); p.LineTo(tip); p.LineTo(tip - dir * 18 - side * 16); p.Stroke();
            }
            if (!on && driftOn)
            {
                float pulse = 0.5f + 0.5f * Mathf.Sin(Time.unscaledTime * Mathf.PI * 3);
                p.strokeColor = Palette.Bone.With(0.25f + 0.2f * pulse); p.lineWidth = 1.5f;
                p.BeginPath(); p.Arc(c, Radius, Angle.Degrees(0), Angle.Degrees(360)); p.Stroke();
                p.strokeColor = Palette.Tell.With(0.6f + 0.4f * pulse); p.lineWidth = 5; p.lineCap = LineCap.Round;
                p.BeginPath(); p.MoveTo(OnRing(c, driftAngle, Radius - 7)); p.LineTo(OnRing(c, driftAngle, Radius + 7)); p.Stroke();
            }
            if (!on) return;

            // the ring itself, faint chalk
            p.strokeColor = Palette.Bone.With(0.45f); p.lineWidth = 1.5f;
            p.BeginPath(); p.Arc(c, Radius, Angle.Degrees(0), Angle.Degrees(360)); p.Stroke();

            // time to impact: an amber arc that shrinks
            if (timeLeft > 0.01f)
            {
                p.strokeColor = Palette.Tell.With(0.85f); p.lineWidth = 3;
                p.BeginPath(); p.Arc(c, Radius + 6, Angle.Degrees(-90), Angle.Degrees(-90 + 360 * timeLeft)); p.Stroke();
            }

            // notches: red hurts her, gold catches her, grey is a wall
            for (int i = 0; i < 8; i++)
            {
                if (notches[i] == Notch.Open) continue;
                var col = notches[i] switch { Notch.Hazard => Palette.Hazard, Notch.Catch => Palette.Catch, _ => Palette.Bone.With(0.35f) };
                p.strokeColor = col; p.lineWidth = notches[i] == Notch.Hazard ? 5 : 4; p.lineCap = LineCap.Butt;
                p.BeginPath(); p.Arc(c, Radius, Angle.Degrees(notchAngle[i] - 90 - 14), Angle.Degrees(notchAngle[i] - 90 + 14)); p.Stroke();
            }

            // the arrow: outline while it can still change, solid once locked
            var colA = outcome == Notch.Hazard ? Palette.Hazard : Palette.Tell;
            var tipA = OnRing(c, arrowAngle, Radius - 5); var back = OnRing(c, arrowAngle, 8);
            var s = OnRing(Vector2.zero, arrowAngle + 90, 1);
            p.strokeColor = colA; p.lineWidth = 2.5f; p.lineCap = LineCap.Round;
            p.BeginPath(); p.MoveTo(back); p.LineTo(tipA - (tipA - back).normalized * 8); p.Stroke();
            p.BeginPath(); p.MoveTo(tipA); p.LineTo(tipA - (tipA - back).normalized * 12 + s * 8); p.LineTo(tipA - (tipA - back).normalized * 12 - s * 8); p.ClosePath();
            if (locked) { p.fillColor = colA; p.Fill(); } else p.Stroke();
            p.fillColor = Palette.Bone; p.BeginPath(); p.Arc(c, 2, Angle.Degrees(0), Angle.Degrees(360)); p.Fill();
        }
    }
}
