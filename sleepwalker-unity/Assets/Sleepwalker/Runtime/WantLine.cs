// ch02 §6.0 want-lines (pack T17): each nightmare going for Wren draws an ink line along the dream floor to her.
// Dashed while it closes, solid amber from its wind-up, white at the lock. Loiterers and ones fighting Theo draw none,
// so "who is going for her" is a shape on the floor, not only a colour. Drawing only: it reads, never writes.
using System.Collections.Generic;
using UnityEngine;

namespace Sleepwalker
{
    public class WantLine : MonoBehaviour
    {
        public Nightmare owner;
        const float FloorY = 0.04f, Dash = 0.28f, Gap = 0.2f;
        static readonly Color Ink = new(0.62f, 0.58f, 0.86f); // closing: a pale violet ink, readable on the dark floor
        GameObject drawn; Mesh mesh; Material mat;
        readonly List<Vector3> verts = new(); readonly List<int> tris = new();

        void Start()
        {
            drawn = new GameObject("WantLine");
            var mf = drawn.AddComponent<MeshFilter>(); var mr = drawn.AddComponent<MeshRenderer>();
            mesh = new Mesh { name = "WantLine" }; mesh.MarkDynamic(); mf.sharedMesh = mesh;
            var src = NightDirector.I && NightDirector.I.sleeper && NightDirector.I.sleeper.tether ? NightDirector.I.sleeper.tether.sharedMaterial : null;
            if (src) { mat = new Material(src); mr.sharedMaterial = mat; }
            mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; mr.receiveShadows = false;
        }

        void OnDestroy() { if (drawn) Destroy(drawn); if (mat) Destroy(mat); }

        /// <summary>True when this nightmare should draw a line (the PlayMode test asks too).</summary>
        public bool Showing => drawn && drawn.activeSelf;

        /// <summary>A shove just landed from this nightmare: flash a thick white line to her so the player sees who did it.</summary>
        public void Burst() => burstLeft = BurstSeconds;
        public bool Bursting => burstLeft > 0;
        const float BurstSeconds = 0.7f;
        float burstLeft;

        void LateUpdate()
        {
            var d = NightDirector.I;
            burstLeft = Mathf.Max(0, burstLeft - Time.deltaTime);
            bool show = owner && d && d.Phase == Phase.Night && (owner.Pursuing || Bursting);
            if (drawn.activeSelf != show) drawn.SetActive(show);
            if (!show) return;

            bool windup = owner.Attacking || Bursting, locked = owner.Locked || Bursting;
            var col = locked ? Color.white : windup ? Palette.Tell : Ink;
            if (mat) { mat.SetColor("_BaseColor", col); mat.SetColor("_EmissionColor", col * (locked ? 2.4f : windup ? 1.8f : 0.9f)); }

            var a = owner.transform.position; a.y = FloorY;
            var b = Grid.ToWorld(d.House.Body, FloorY);
            var ab = b - a; float len = ab.magnitude;
            verts.Clear(); tris.Clear();
            if (len > 0.3f)
            {
                var dir = ab / len; var side = Vector3.Cross(Vector3.up, dir) * (Bursting ? 0.12f : windup ? 0.06f : 0.035f);
                len -= 0.5f; // stop short of her body
                if (windup) Quad(a, a + dir * len, side); // solid from the wind-up
                else for (float s = 0; s < len; s += Dash + Gap) Quad(a + dir * s, a + dir * Mathf.Min(len, s + Dash), side);
            }
            mesh.Clear(); mesh.SetVertices(verts); mesh.SetTriangles(tris, 0); mesh.RecalculateBounds();
        }

        void Quad(Vector3 p, Vector3 q, Vector3 side)
        {
            int i = verts.Count;
            verts.Add(p - side); verts.Add(p + side); verts.Add(q + side); verts.Add(q - side);
            tris.Add(i); tris.Add(i + 2); tris.Add(i + 1); tris.Add(i); tris.Add(i + 3); tris.Add(i + 2); // clockwise seen from above
        }
    }
}
