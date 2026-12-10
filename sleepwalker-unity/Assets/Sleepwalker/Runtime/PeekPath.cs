// While you peek at the real house (hold Q), a trail of soft blue lights shows the Sleeper's safe way back to bed:
// the direction you want the next shove to go. Drawing only: it reads the house, never changes it.
using System.Collections.Generic;
using UnityEngine;

namespace Sleepwalker
{
    public class PeekPath : MonoBehaviour
    {
        public Material dotMaterial;
        public int maxDots = 24;

        readonly List<Transform> dots = new();
        float refresh;

        void Start()
        {
            var mesh = MakeQuad();
            for (int i = 0; i < maxDots; i++)
            {
                var g = new GameObject("PathDot");
                g.transform.SetParent(transform, false);
                g.AddComponent<MeshFilter>().sharedMesh = mesh;
                var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = dotMaterial; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                g.SetActive(false);
                dots.Add(g.transform);
            }
        }

        void Update()
        {
            var d = NightDirector.I;
            bool show = d && d.Phase == Phase.Night && d.player && d.player.Peeking;
            if (!show) { foreach (var t in dots) if (t.gameObject.activeSelf) t.gameObject.SetActive(false); return; }

            refresh -= Time.unscaledDeltaTime;
            if (refresh <= 0) { refresh = 0.2f; Layout(d.House); }
            // the trail breathes toward bed, so it reads as a direction
            for (int i = 0; i < dots.Count; i++)
                if (dots[i].gameObject.activeSelf)
                    dots[i].localScale = Vector3.one * (0.85f + 0.25f * Mathf.Sin(Time.unscaledTime * 5 - i * 0.7f));
        }

        void Layout(House house)
        {
            var dist = house.Distances(House.LoftBed, t => !house.BodyBlocked(t) && House.HazardAt(t) == Hazard.None);
            var at = house.Body;
            int n = 0;
            for (int guard = 0; guard < 64 && n < dots.Count; guard++)
            {
                int here = dist[at.X, at.Y];
                if (here <= 0) break; // home, or no safe way
                Tile? next = null;
                foreach (var dir in Tile.Dirs)
                {
                    var s = at.Step(dir);
                    if (s.X < 0 || s.Y < 0 || s.X >= House.W || s.Y >= House.H) continue;
                    if (dist[s.X, s.Y] == here - 1) { next = s; break; }
                }
                if (next == null) break;
                // two dots per tile: halfway, then the tile itself
                Place(n++, Vector3.Lerp(Grid.ToWorld(at, 0.04f), Grid.ToWorld(next.Value, 0.04f), 0.5f));
                if (n < dots.Count) Place(n++, Grid.ToWorld(next.Value, 0.04f));
                at = next.Value;
            }
            for (int i = n; i < dots.Count; i++) dots[i].gameObject.SetActive(false);
        }

        void Place(int i, Vector3 p)
        {
            dots[i].position = p;
            dots[i].rotation = Quaternion.Euler(90, 0, 0);
            dots[i].gameObject.SetActive(true);
        }

        static Mesh MakeQuad()
        {
            var m = new Mesh { name = "PathDot" };
            m.vertices = new[] { new Vector3(-0.5f, -0.5f), new Vector3(0.5f, -0.5f), new Vector3(-0.5f, 0.5f), new Vector3(0.5f, 0.5f) };
            m.uv = new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(0, 1), new Vector2(1, 1) };
            m.triangles = new[] { 0, 2, 1, 2, 3, 1 };
            m.RecalculateNormals();
            return m;
        }
    }
}
