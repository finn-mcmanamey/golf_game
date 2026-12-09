// The journal's map of the real house (pack T06, ch12 journal page): drawn from the rules map in ink on letter
// paper, with red hatching where she gets hurt, gold dots where she is caught, her bed, Wren and you. Drawing only.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

namespace Sleepwalker
{
    public class HouseMap : VisualElement
    {
        static readonly Color Ink = new(0.13f, 0.15f, 0.24f), Paper = new(0.90f, 0.86f, 0.78f), Grid = new(0.23f, 0.35f, 0.54f, 0.12f);
        static readonly Color Bed = new(0.80f, 0.78f, 0.88f), Furniture = new(0.45f, 0.33f, 0.24f), Blue = new(0.23f, 0.35f, 0.54f);

        readonly List<Label> labels = new();
        Tile you, wren; float youYaw;
        HashSet<Tile> rugs = new(), locked = new();
        List<PushRecord> path = new();
        readonly List<Label> numLabels = new();

        // the end card's 4-second overhead replay (ch12 §5.5 REPLAY_LEN): the last few shoves play out in order
        public const float ReplayLen = 4f;
        float replay = -1;
        int ReplayFrom => Mathf.Max(0, path.Count - 6);
        float Slot => (ReplayLen - 0.8f) / Mathf.Max(1, path.Count - ReplayFrom);

        /// <summary>Moves the replay to <paramref name="seconds"/> (looping); a negative value shows the whole night still.</summary>
        public void SetReplay(float seconds)
        {
            replay = seconds < 0 ? -1 : seconds % ReplayLen;
            int shown = Revealed;
            for (int i = 0; i < numLabels.Count; i++) numLabels[i].style.display = (int)numLabels[i].userData < shown ? DisplayStyle.Flex : DisplayStyle.None;
            MarkDirtyRepaint();
        }

        /// <summary>How many shoves have landed in the replay so far.</summary>
        int Revealed => replay < 0 ? path.Count : ReplayFrom + Mathf.Min(path.Count - ReplayFrom, Mathf.FloorToInt(replay / Slot + 0.6f));

        /// <summary>Where Wren is in the replay right now.</summary>
        Vector2 ReplayWren()
        {
            int n = path.Count - ReplayFrom;
            float k = replay / Slot; int i = Mathf.Min(n - 1, Mathf.FloorToInt(k));
            var r = path[ReplayFrom + i];
            float f = i < n - 1 || k < n ? Mathf.SmoothStep(0, 1, Mathf.Clamp01((k - i) * 1.7f)) : 1;
            return Vector2.Lerp(Centre(r.From), Centre(r.To), f);
        }

        /// <summary>The end card's map: every shove of the night as a numbered step, the last in red if it hurt her.</summary>
        public void ShowPath(List<PushRecord> pushes)
        {
            path = new List<PushRecord>(pushes);
            MarkDirtyRepaint();
            PlaceLabels();
        }

        public HouseMap()
        {
            generateVisualContent += Draw; pickingMode = PickingMode.Ignore;
            RegisterCallback<GeometryChangedEvent>(_ => PlaceLabels()); // labels need the laid-out size
        }

        /// <summary>Takes a fresh look at the night: where Wren and you are, and the day's prep.</summary>
        public void Show(Tile wrenAt, Tile youAt, float yawDegrees, Prep prep)
        {
            wren = wrenAt; you = youAt; youYaw = yawDegrees;
            rugs = new HashSet<Tile>(prep.Rugs); locked = new HashSet<Tile>(prep.Locked);
            MarkDirtyRepaint();
            PlaceLabels();
        }

        float Cell => Mathf.Min(contentRect.width / House.W, contentRect.height / House.H);
        Vector2 Origin => new((contentRect.width - Cell * House.W) / 2, (contentRect.height - Cell * House.H) / 2);
        Vector2 Corner(int x, int y) => Origin + new Vector2(x, y) * Cell;
        Vector2 Centre(Tile t) => Corner(t.X, t.Y) + Vector2.one * Cell / 2;

        void Draw(MeshGenerationContext ctx)
        {
            float c = Cell;
            if (c < 2) return;
            var p = ctx.painter2D;
            void Rect(Vector2 a, Vector2 size, Color fill) { p.fillColor = fill; p.BeginPath(); p.MoveTo(a); p.LineTo(a + new Vector2(size.x, 0)); p.LineTo(a + size); p.LineTo(a + new Vector2(0, size.y)); p.ClosePath(); p.Fill(); }
            void Line(Vector2 a, Vector2 b, Color col, float w) { p.strokeColor = col; p.lineWidth = w; p.BeginPath(); p.MoveTo(a); p.LineTo(b); p.Stroke(); }

            // paper and a faint squared grid: one square is one of her steps
            Rect(Origin, new Vector2(House.W, House.H) * c, Paper);
            for (int x = 0; x <= House.W; x++) Line(Corner(x, 0), Corner(x, House.H), Grid, 1);
            for (int y = 0; y <= House.H; y++) Line(Corner(0, y), Corner(House.W, y), Grid, 1);

            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y); char ch = House.At(t); var a = Corner(x, y);
                    if (ch == '#' || locked.Contains(t)) Rect(a, Vector2.one * c, Ink);
                    else if (ch == 'b') Rect(a + Vector2.one * c * 0.08f, Vector2.one * c * 0.84f, Bed);
                    else if (ch is 't' or 'c') Rect(a + Vector2.one * c * 0.12f, Vector2.one * c * 0.76f, Furniture);
                    if (House.HazardAt(t) != Hazard.None)
                    {
                        Rect(a, Vector2.one * c, Palette.Hazard.With(0.22f));
                        for (float k = 0.25f; k < 2; k += 0.25f) // diagonal hatch, clipped to the square
                        {
                            var s = a + new Vector2(Mathf.Min(k, 1), Mathf.Max(0, k - 1)) * c;
                            var e = a + new Vector2(Mathf.Max(0, k - 1), Mathf.Min(k, 1)) * c;
                            Line(s, e, Palette.Hazard.With(0.9f), 1.5f);
                        }
                    }
                    if (rugs.Contains(t)) // gold dotted edge: it catches her
                    {
                        p.fillColor = Palette.Catch.With(0.18f); var r0 = a + Vector2.one * c * 0.1f; Rect(r0, Vector2.one * c * 0.8f, Palette.Catch.With(0.2f));
                        for (int d = 0; d < 4; d++)
                            for (float u = 0.1f; u <= 0.9f; u += 0.2f)
                            {
                                var dot = a + (d switch { 0 => new Vector2(u, 0.1f), 1 => new Vector2(0.9f, u), 2 => new Vector2(u, 0.9f), _ => new Vector2(0.1f, u) }) * c;
                                p.fillColor = new Color(0.72f, 0.52f, 0.12f); p.BeginPath(); p.Arc(dot, 1.6f, Angle.Degrees(0), Angle.Degrees(360)); p.Fill();
                            }
                    }
                }

            // her path through the night: each shove a line, numbered where it landed (in the replay, as each lands)
            int revealed = Revealed;
            for (int i = 0; i < revealed; i++)
            {
                var r = path[i]; bool hurt = r.Hazard != Hazard.None;
                Line(Centre(r.From), Centre(r.To), hurt ? Palette.Hazard : Ink.With(0.55f), hurt ? 3 : 2);
                p.fillColor = hurt ? Palette.Hazard : Paper; p.strokeColor = hurt ? Palette.Hazard : Ink; p.lineWidth = 1.5f;
                p.BeginPath(); p.Arc(Centre(r.To), c * 0.28f, Angle.Degrees(0), Angle.Degrees(360)); p.Fill(); p.Stroke();
            }

            // the Tether from you to her, Wren as a gold oval, you as a blue dot with the way you face
            var w = replay >= 0 && path.Count > 0 ? ReplayWren() : Centre(wren); var yv = Centre(you);
            Line(yv, w, Palette.Tether, 2);
            float yaw = youYaw * Mathf.Deg2Rad; var fwd = new Vector2(Mathf.Sin(yaw), -Mathf.Cos(yaw)); var side = new Vector2(-fwd.y, fwd.x);
            p.fillColor = Blue.With(0.18f); p.BeginPath(); p.MoveTo(yv); p.LineTo(yv + (fwd * 1.8f + side * 0.9f) * c); p.LineTo(yv + (fwd * 1.8f - side * 0.9f) * c); p.ClosePath(); p.Fill();
            p.fillColor = Blue; p.BeginPath(); p.Arc(yv, c * 0.22f, Angle.Degrees(0), Angle.Degrees(360)); p.Fill();
            p.strokeColor = new Color(0.72f, 0.52f, 0.12f); p.lineWidth = 2.5f; p.fillColor = Palette.Catch.With(0.55f);
            p.BeginPath(); p.Arc(w, c * 0.36f, Angle.Degrees(0), Angle.Degrees(360)); p.Fill(); p.Stroke();

            if (replay >= 0 && path.Count > 0) // the scrub bar: a tick per shove, the fatal one in red
            {
                float y0 = contentRect.height - 3, x0 = Origin.x, x1 = Origin.x + House.W * c;
                Line(new Vector2(x0, y0), new Vector2(x1, y0), Ink.With(0.25f), 3);
                Line(new Vector2(x0, y0), new Vector2(Mathf.Lerp(x0, x1, replay / ReplayLen), y0), Palette.Sleeper.With(0.9f), 3);
                for (int i = ReplayFrom; i < path.Count; i++)
                {
                    float x = Mathf.Lerp(x0, x1, ((i - ReplayFrom) * Slot + Slot * 0.6f) / ReplayLen);
                    Line(new Vector2(x, y0 - 6), new Vector2(x, y0 + 3), path[i].Hazard != Hazard.None ? Palette.Hazard : Palette.Sleeper, 2);
                }
            }
        }

        /// <summary>Hand-lettered names over the hazards, her bed, Wren and you.</summary>
        void PlaceLabels()
        {
            foreach (var l in labels) l.RemoveFromHierarchy();
            labels.Clear(); numLabels.Clear();
            float c = Cell; if (c < 2) return;
            void Put(string text, Vector2 at, string cls)
            {
                var l = new Label(text); l.AddToClassList("map-label"); l.AddToClassList(cls);
                l.style.position = Position.Absolute; l.style.left = at.x; l.style.top = at.y;
                Add(l); labels.Add(l);
            }
            var named = new HashSet<Hazard>();
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var hz = House.HazardAt(new Tile(x, y));
                    if (hz != Hazard.None && named.Add(hz)) Put("⚠ " + HazardName(hz), Corner(x, y) + new Vector2(0, -c * 0.55f), "map-label--hazard");
                }
            int first = Mathf.Max(0, path.Count - 9); // the last few shoves get numbers; older ones stay as lines
            for (int i = first; i < path.Count; i++)
            {
                Put((i + 1).ToString(), Centre(path[i].To) + new Vector2(-c * 0.14f, -c * 0.24f), path[i].Hazard != Hazard.None ? "map-label--num-hurt" : "map-label--num");
                labels[^1].userData = i; numLabels.Add(labels[^1]);
            }
            Put("HER BED", Corner(House.LoftBed.X, House.LoftBed.Y) + new Vector2(c * 1.05f, c * 0.1f), "map-label--ink");
            Put("WREN", Centre(wren) + new Vector2(-c * 0.5f, c * 0.45f), "map-label--gold");
            Put("YOU", Centre(you) + new Vector2(c * 0.35f, c * 0.05f), "map-label--blue");
        }

        public static string HazardName(Hazard h) => h switch
        {
            Hazard.Stairs => "STAIRS", Hazard.Stove => "STOVE", Hazard.Hearth => "HEARTH", Hazard.FrontDoor => "FRONT DOOR", _ => "DANGER",
        };
    }
}
