// Ghost-lite (pack T10; ch02 §2, ch07 §3.2): the real house's dangers and catches always show on the dream floor,
// not only while peeking. Red hatching where she gets hurt (pulsing at 2 Hz when she is one step away), a gold
// dotted edge round anything that catches her, and chalk chevrons along the path the coming push would take,
// the last one red if it ends in the red. Peek still adds the walls. Drawing only.
using System.Collections.Generic;
using UnityEngine;

namespace Sleepwalker
{
    public class GhostLite : MonoBehaviour
    {
        public Material hatch, dots, chevron;

        readonly List<Renderer> hazards = new();
        readonly List<Renderer> chevrons = new();
        Material chevronRed, chevronGold;
        Mesh quad;
        const float FloorY = 0.035f;

        void Start()
        {
            var d = NightDirector.I;
            if (!d || !hatch) { enabled = false; return; }
            quad = Quad();
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y);
                    if (House.HazardAt(t) != Hazard.None) hazards.Add(Decal("Hazard", t, hatch, 1f, 0, FloorY));
                }
            foreach (var r in d.House.Prep.Rugs) Decal("Catches", r, dots, 1.02f, 0, FloorY + 0.01f);
            Decal("Catches bed", House.LoftBed, dots, 1.02f, 0, FloorY + 0.01f);

            chevronRed = new Material(chevron) { color = Palette.Hazard.With(0.95f) };
            chevronGold = new Material(chevron) { color = (Palette.Catch * 1.2f).With(0.95f) };
            for (int i = 0; i < 4; i++) { var c = Decal("Chevron", new Tile(0, 0), chevron, 0.7f, 0, FloorY + 0.02f); c.gameObject.SetActive(false); chevrons.Add(c); }
        }

        Renderer Decal(string name, Tile at, Material m, float size, float yaw, float y)
        {
            var g = new GameObject(name);
            g.transform.SetParent(transform, false);
            g.transform.SetPositionAndRotation(Grid.ToWorld(at, y), Quaternion.Euler(90, yaw, 0));
            g.transform.localScale = Vector3.one * Grid.Size * size;
            g.AddComponent<MeshFilter>().sharedMesh = quad;
            var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = m; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false;
            return r;
        }

        void Update()
        {
            var d = NightDirector.I;
            if (!d) return;

            // the red breathes faster when she is a single step from it
            bool brink = d.Nearest is { steps: <= 1 };
            float a = brink ? 0.45f + 0.35f * (0.5f + 0.5f * Mathf.Sin(Time.time * Mathf.PI * 4)) : 0.5f;
            hatch.color = Palette.Hazard.With(a);

            // chevrons along the forecast push, one per step it would take
            var next = d.NextPush();
            int shown = 0;
            if (next is { } n && n.from && n.from.Attacking && d.Phase == Phase.Night)
            {
                var travel = n.from.Travel(d.player.transform.position);
                Tile? fallback = Grid.Fallback(travel);
                var at = d.House.Body;
                for (int i = 0; i < n.steps && shown < chevrons.Count; i++)
                {
                    var step = d.House.StepFor(at, n.dir, fallback);
                    if (step == null) break;
                    var to = at.Step(step.Value);
                    var c = chevrons[shown++];
                    var w = Grid.ToWorldDir(step.Value);
                    c.transform.SetPositionAndRotation(Vector3.Lerp(Grid.ToWorld(at, FloorY + 0.02f), Grid.ToWorld(to, FloorY + 0.02f), 0.6f),
                        Quaternion.LookRotation(Vector3.down, w)); // the chevron's tip points the way she'd go
                    bool hurt = House.HazardAt(to) != Hazard.None, caught = d.House.Prep.Rugs.Contains(to);
                    c.sharedMaterial = hurt ? chevronRed : caught ? chevronGold : chevron;
                    c.gameObject.SetActive(true);
                    at = to;
                    if (hurt || caught) break;
                }
            }
            // N25: 3 s before a sleepwalk step, an amber chevron breathes on the floor where she is about to go
            if (shown == 0 && d.DriftNext is { } drift && d.Phase == Phase.Night && !drift.Equals(d.House.Body))
            {
                var c = chevrons[shown++];
                var dir = new Tile(drift.X - d.House.Body.X, drift.Y - d.House.Body.Y);
                c.transform.SetPositionAndRotation(Vector3.Lerp(Grid.ToWorld(d.House.Body, FloorY + 0.02f), Grid.ToWorld(drift, FloorY + 0.02f), 0.6f),
                    Quaternion.LookRotation(Vector3.down, Grid.ToWorldDir(dir)));
                if (!chevronDrift) chevronDrift = new Material(chevron);
                chevronDrift.color = Palette.Tell.With(0.55f + 0.4f * Mathf.Sin(Time.time * Mathf.PI * 3));
                c.sharedMaterial = chevronDrift;
                c.gameObject.SetActive(true);
            }
            for (int i = shown; i < chevrons.Count; i++) if (chevrons[i].gameObject.activeSelf) chevrons[i].gameObject.SetActive(false);
        }
        Material chevronDrift;
        void OnDestroy() { if (chevronDrift) Destroy(chevronDrift); } // its own copy: freed with the scene

        /// <summary>How many chevrons are showing: the forecast path's length (tests and the playtest probe).</summary>
        public int ChevronCount { get { int k = 0; foreach (var c in chevrons) if (c.gameObject.activeSelf) k++; return k; } }

        static Mesh Quad()
        {
            var m = new Mesh { name = "GhostQuad" };
            m.vertices = new[] { new Vector3(-0.5f, -0.5f), new Vector3(0.5f, -0.5f), new Vector3(-0.5f, 0.5f), new Vector3(0.5f, 0.5f) };
            m.uv = new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(0, 1), new Vector2(1, 1) };
            m.triangles = new[] { 0, 2, 1, 2, 3, 1 };
            m.RecalculateNormals();
            return m;
        }
    }
}
