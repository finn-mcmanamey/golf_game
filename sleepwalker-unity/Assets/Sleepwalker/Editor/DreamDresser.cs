// Dresses the dream house from House.Map: textured floors and walls, trim, doorframes, moonlit windows with light shafts,
// a stairwell that drops into red dark, the stove, the hearth, the front door, furniture, lamps, floating things, mist and dust.
// Everything is built from primitives and TextureForge's painted textures, so the level stays text we can change.
using System;
using System.Collections.Generic;
using System.Linq;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using Random = System.Random;

namespace Sleepwalker.EditorTools
{
    public static class DreamDresser
    {
        const string MatFolder = "Assets/Sleepwalker/Materials";
        public const float WallHeight = 3f;
        static float S => Grid.Size;

        static Transform root;
        static Dictionary<Hazard, List<Renderer>> hazards;
        static List<Light> moonbeams;
        static Material wall, floor, ceiling, wood, darkWood, trim, iron, cloth, linen, glass, brick, glow, ember, shaft, mist, dust, lampShade, bulb;

        /// <summary>Builds the whole dream house under a new "DreamHouse" object.</summary>
        public static void Build()
        {
            root = new GameObject("DreamHouse").transform;
            hazards = new Dictionary<Hazard, List<Renderer>>();
            moonbeams = new List<Light>();
            Materials();
            Shell();
            foreach (var t in Tiles())
                switch (House.At(t))
                {
                    case 'd': Doorway(t); break;
                    case 't': Table(t); break;
                    case 'b': Bed(t); break;
                    case 'c': if (House.At(t.X, t.Y + 1) == 'c') Couch(t); break;
                    case 'k': Stove(t); break;
                    case 'h': Hearth(t); break;
                    case 'f': FrontDoor(t); break;
                }
            Stairwell();
            Windows();
            Pictures();
            Lamps();
            Floaters();
            Wrongness();
            Mist();
            Dust();
            HazardLights();
            var dawn = root.gameObject.AddComponent<DawnCreep>();
            dawn.moonbeams = moonbeams.ToArray(); dawn.windowGlass = glass;
        }

        // ---- materials ----------------------------------------------------------------------------
        static void Materials()
        {
            wall = Lit("Wallpaper", Color.white * 1.6f, "wall", "wall_n", new Vector2(1, 2), smooth: 0.15f);
            floor = Lit("Floor", Color.white * 1.9f, "floor", "floor_n", Vector2.one, smooth: 0.38f);
            ceiling = Lit("Ceiling", Color.white, "plaster", "plaster_n", new Vector2(House.W / 2f, House.H / 2f), smooth: 0.05f);
            wood = Lit("Wood", Color.white * 1.5f, "wood", null, Vector2.one, smooth: 0.3f);
            darkWood = Lit("DarkWood", new Color(0.55f, 0.5f, 0.5f), "wood", null, Vector2.one, smooth: 0.35f);
            trim = Lit("Trim", Palette.Bone * 0.55f, null, null, Vector2.one, smooth: 0.45f);
            iron = Lit("Iron", Palette.Night * 2.2f, null, null, Vector2.one, smooth: 0.6f, metal: 0.8f);
            cloth = Lit("Cloth", Palette.Wall * 0.55f, null, null, Vector2.one, smooth: 0.05f);
            linen = Lit("Linen", Palette.Bone * 0.8f, null, null, Vector2.one, smooth: 0.1f);
            brick = Lit("Brick", Color.white, "brick", "brick_n", new Vector2(1, 1), smooth: 0.1f);
            glass = Lit("MoonGlass", Palette.Night, null, null, Vector2.one, smooth: 0.95f, emission: Palette.Moon * 1.3f);
            glow = Lit("DangerGlow", Palette.Danger * 0.25f, null, null, Vector2.one, emission: Palette.Danger * 0.55f);
            ember = Lit("Ember", Palette.Danger * 0.4f, null, null, Vector2.one, emission: Color.Lerp(Palette.Danger, Palette.Lamp, 0.35f) * 2.2f);
            lampShade = Lit("LampShade", Palette.Lamp * 0.5f, null, null, Vector2.one, smooth: 0.1f, emission: Palette.Lamp * 0.35f);
            bulb = Lit("Bulb", Palette.Lamp, null, null, Vector2.one, emission: Palette.Lamp * 3.5f);
            shaft = Fx("MoonShaft", "fx_shaft", Palette.Moon.With(0.22f), additive: true);
            mist = Fx("GroundMist", "fx_mist", Color.Lerp(Palette.Moon, Palette.Bone, 0.4f).With(0.05f), additive: false);
            dust = Fx("Dust", "fx_dot", Palette.Bone.With(0.5f), additive: true, particles: true);
        }

        /// <summary>A URP Lit material, saved as an asset so the build carries it.</summary>
        public static Material Lit(string name, Color c, string tex, string normal, Vector2 tiling, float smooth = 0.2f, float metal = 0, Color? emission = null)
        {
            var m = Load(name, "Universal Render Pipeline/Lit");
            m.SetColor("_BaseColor", c);
            m.SetTexture("_BaseMap", tex != null ? TextureForge.Get(tex) : null);
            m.SetTextureScale("_BaseMap", tiling);
            if (normal != null) { m.SetTexture("_BumpMap", TextureForge.Get(normal, normal: true)); m.SetFloat("_BumpScale", 1f); m.EnableKeyword("_NORMALMAP"); }
            else { m.SetTexture("_BumpMap", null); m.DisableKeyword("_NORMALMAP"); }
            m.SetFloat("_Smoothness", smooth);
            m.SetFloat("_Metallic", metal);
            if (emission is { } e)
            {
                m.EnableKeyword("_EMISSION"); m.SetColor("_EmissionColor", e);
                m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;
            }
            else { m.DisableKeyword("_EMISSION"); m.SetColor("_EmissionColor", Color.black); }
            EditorUtility.SetDirty(m);
            return m;
        }

        /// <summary>A soft transparent material for shafts, mist and particles.</summary>
        public static Material Fx(string name, string tex, Color c, bool additive, bool particles = false)
        {
            var m = Load(name, particles ? "Universal Render Pipeline/Particles/Unlit" : "Universal Render Pipeline/Unlit");
            m.SetTexture("_BaseMap", TextureForge.Get(tex));
            m.SetColor("_BaseColor", c);
            m.SetFloat("_Surface", 1);
            m.SetFloat("_Blend", additive ? 2 : 0); // 2 = additive, 0 = alpha
            m.SetFloat("_ZWrite", 0);
            m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            m.SetFloat("_DstBlend", additive ? (float)BlendMode.One : (float)BlendMode.OneMinusSrcAlpha);
            m.SetFloat("_Cull", 0);
            m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            if (additive) m.EnableKeyword("_BLENDMODE_ADD"); else m.DisableKeyword("_BLENDMODE_ADD");
            m.SetOverrideTag("RenderType", "Transparent");
            m.renderQueue = (int)RenderQueue.Transparent;
            EditorUtility.SetDirty(m);
            return m;
        }

        static Material Load(string name, string shader)
        {
            var path = $"{MatFolder}/{name}.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            var sh = Shader.Find(shader);
            if (!m) { m = new Material(sh); AssetDatabase.CreateAsset(m, path); }
            else if (m.shader != sh) m.shader = sh;
            return m;
        }

        // ---- building blocks -----------------------------------------------------------------------
        static IEnumerable<Tile> Tiles()
        {
            for (int y = 0; y < House.H; y++) for (int x = 0; x < House.W; x++) yield return new Tile(x, y);
        }

        static bool Open(int x, int y) => x >= 0 && y >= 0 && x < House.W && y < House.H && House.At(x, y) != '#';

        static GameObject Box(string name, Transform parent, Vector3 pos, Vector3 size, Material mat, bool collider = false, Quaternion? rot = null)
        {
            var g = GameObject.CreatePrimitive(PrimitiveType.Cube);
            g.name = name; g.transform.SetParent(parent, true);
            g.transform.SetPositionAndRotation(pos, rot ?? Quaternion.identity);
            g.transform.localScale = size;
            g.GetComponent<Renderer>().sharedMaterial = mat;
            if (!collider) UnityEngine.Object.DestroyImmediate(g.GetComponent<Collider>());
            return g;
        }

        static GameObject Prim(PrimitiveType type, string name, Transform parent, Vector3 pos, Vector3 size, Material mat, Quaternion? rot = null)
        {
            var g = GameObject.CreatePrimitive(type);
            g.name = name; g.transform.SetParent(parent, true);
            g.transform.SetPositionAndRotation(pos, rot ?? Quaternion.identity);
            g.transform.localScale = size;
            g.GetComponent<Renderer>().sharedMaterial = mat;
            UnityEngine.Object.DestroyImmediate(g.GetComponent<Collider>());
            return g;
        }

        static Transform Group(string name, Transform parent = null)
        {
            var t = new GameObject(name).transform;
            t.SetParent(parent ? parent : root, false);
            return t;
        }

        /// <summary>An invisible wall for the player, so detailed furniture still blocks like one solid block.</summary>
        static void Blocker(Transform parent, Vector3 centre, Vector3 size)
        {
            var g = new GameObject("Blocker");
            g.transform.SetParent(parent, true);
            g.transform.position = centre;
            g.AddComponent<BoxCollider>().size = size;
        }

        static void Hazardous(Hazard h, GameObject g)
        {
            if (!hazards.TryGetValue(h, out var list)) hazards[h] = list = new List<Renderer>();
            list.Add(g.GetComponent<Renderer>());
        }

        static Vector3 W(Tile t, float y = 0) => Grid.ToWorld(t, y);
        static Vector3 Dir(int dx, int dy) => new(dx, 0, -dy);

        // ---- floors, walls, ceiling, trim -----------------------------------------------------------
        static void Shell()
        {
            var floors = Group("Floors"); var walls = Group("Walls"); var trims = Group("Trim");
            float w = House.W * S, h = House.H * S;
            Box("Ceiling", root, new Vector3(w / 2, WallHeight + 0.05f, -h / 2), new Vector3(w, 0.1f, h), ceiling);
            foreach (var t in Tiles())
            {
                char c = House.At(t);
                if (c == '#')
                {
                    // windows replace some outer walls; Windows() builds those
                    if (!IsWindow(t)) Box("Wall", walls, W(t, WallHeight / 2), new Vector3(S, WallHeight, S), wall, collider: true);
                    foreach (var (dx, dy) in new[] { (1, 0), (-1, 0), (0, 1), (0, -1) })
                    {
                        if (!Open(t.X + dx, t.Y + dy)) continue;
                        var face = W(t) + Dir(dx, dy) * (S / 2);
                        bool alongX = dy != 0;
                        var len = alongX ? new Vector3(S + 0.02f, 0, 0.05f) : new Vector3(0.05f, 0, S + 0.02f);
                        Box("Skirting", trims, face + Dir(dx, dy) * 0.02f + Vector3.up * 0.09f, len + Vector3.up * 0.18f, trim);
                        Box("Crown", trims, face + Dir(dx, dy) * 0.03f + Vector3.up * (WallHeight - 0.07f), len * 1.2f + Vector3.up * 0.14f, trim);
                    }
                }
                else if (!(c == 's')) Box("Floor", floors, W(t, -0.05f), new Vector3(S, 0.1f, S), floor, collider: true);
            }
        }

        static void Doorway(Tile t)
        {
            var g = Group("Doorway");
            bool passX = House.At(t.X, t.Y - 1) == '#'; // walls north and south: you walk through east-west
            Box("Lintel", g, W(t, 2.65f), new Vector3(S, 0.7f, S), wall, collider: true);
            for (int side = -1; side <= 1; side += 2)
            {
                var off = passX ? new Vector3(0, 0, side * (S / 2 - 0.05f)) : new Vector3(side * (S / 2 - 0.05f), 0, 0);
                Box("Jamb", g, W(t, 1.15f) + off, passX ? new Vector3(S + 0.06f, 2.3f, 0.12f) : new Vector3(0.12f, 2.3f, S + 0.06f), darkWood);
            }
            Box("Head", g, W(t, 2.33f), passX ? new Vector3(S + 0.06f, 0.1f, S - 0.1f) : new Vector3(S - 0.1f, 0.1f, S + 0.06f), darkWood);
        }

        // ---- the stairwell: the one hazard you can see the bottom of ---------------------------------
        static void Stairwell()
        {
            var tiles = Tiles().Where(t => House.At(t) == 's').ToList();
            if (tiles.Count == 0) return;
            var g = Group("Stairwell");
            float x0 = tiles.Min(t => t.X) * S, x1 = (tiles.Max(t => t.X) + 1) * S;
            float z0 = -(tiles.Max(t => t.Y) + 1) * S, z1 = -tiles.Min(t => t.Y) * S;
            float wx = x1 - x0, wz = z1 - z0, depth = 2.6f;
            var centre = new Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2);

            // shaft walls and a floor far below, glowing like a wound
            Box("ShaftN", g, new Vector3(centre.x, -depth / 2, z1 + 0.05f), new Vector3(wx, depth, 0.1f), wall);
            Box("ShaftS", g, new Vector3(centre.x, -depth / 2, z0 - 0.05f), new Vector3(wx, depth, 0.1f), wall);
            Box("ShaftW", g, new Vector3(x0 - 0.05f, -depth / 2, centre.z), new Vector3(0.1f, depth, wz), wall);
            Box("ShaftE", g, new Vector3(x1 + 0.05f, -depth / 2, centre.z), new Vector3(0.1f, depth, wz), wall);
            Hazardous(Hazard.Stairs, Box("Bottom", g, new Vector3(centre.x, -depth, centre.z), new Vector3(wx, 0.05f, wz), glow));

            // the flight: steps descend eastward, each nosing lit red
            int steps = 10; float run = wx / steps, rise = depth / steps;
            for (int i = 0; i < steps; i++)
            {
                float x = x0 + run * (i + 0.5f), top = -rise * (i + 1);
                Box("Step", g, new Vector3(x, top - 0.06f, centre.z + wz * 0.2f), new Vector3(run, 0.12f, wz * 0.55f), wood);
                Hazardous(Hazard.Stairs, Box("Nosing", g, new Vector3(x + run / 2 - 0.02f, top + 0.005f, centre.z + wz * 0.2f), new Vector3(0.04f, 0.02f, wz * 0.55f), glow));
            }

            // banister all round: you can lean over, never fall in
            float railH = 0.95f;
            foreach (var (a, b) in new[] { (new Vector3(x0, 0, z1), new Vector3(x1, 0, z1)), (new Vector3(x1, 0, z1), new Vector3(x1, 0, z0)),
                                           (new Vector3(x1, 0, z0), new Vector3(x0, 0, z0)), (new Vector3(x0, 0, z0), new Vector3(x0, 0, z1)) })
            {
                var mid = (a + b) / 2; float len = Vector3.Distance(a, b);
                var rot = Quaternion.LookRotation(b - a);
                Box("Rail", g, mid + Vector3.up * railH, new Vector3(0.08f, 0.06f, len + 0.08f), darkWood, rot: rot);
                Box("Base", g, mid + Vector3.up * 0.05f, new Vector3(0.1f, 0.1f, len + 0.1f), darkWood, rot: rot);
                int posts = Mathf.RoundToInt(len / 0.2f);
                for (int i = 0; i <= posts; i++)
                    Box(i % 8 == 0 ? "Newel" : "Baluster", g, Vector3.Lerp(a, b, i / (float)posts) + Vector3.up * railH / 2,
                        i % 8 == 0 ? new Vector3(0.1f, railH + 0.1f, 0.1f) : new Vector3(0.035f, railH, 0.035f), darkWood);
                Blocker(g, mid + Vector3.up * 0.6f, Mathf.Abs(b.x - a.x) > 0.01f ? new Vector3(len, 1.2f, 0.15f) : new Vector3(0.15f, 1.2f, len));
            }
        }

        // ---- furniture ------------------------------------------------------------------------------
        static void Table(Tile t)
        {
            var g = Group("Table");
            var c = W(t);
            Box("Top", g, c + Vector3.up * 0.76f, new Vector3(1.3f, 0.06f, 0.9f), wood);
            foreach (var (x, z) in new[] { (-0.58f, -0.38f), (0.58f, -0.38f), (-0.58f, 0.38f), (0.58f, 0.38f) })
                Box("Leg", g, c + new Vector3(x, 0.37f, z), new Vector3(0.07f, 0.74f, 0.07f), darkWood);
            Blocker(g, c + Vector3.up * 0.5f, new Vector3(1.3f, 1f, 0.9f));
            Chair(g, c + new Vector3(0, 0, 0.75f), 180);
            Chair(g, c + new Vector3(-0.3f, 0, -0.8f), -20);
            Box("Candle", g, c + new Vector3(0.25f, 0.86f, 0.1f), new Vector3(0.05f, 0.16f, 0.05f), linen);
        }

        static Transform Chair(Transform parent, Vector3 at, float yaw)
        {
            var g = Group("Chair", parent);
            g.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0));
            Vector3 P(float x, float y, float z) => at + Quaternion.Euler(0, yaw, 0) * new Vector3(x, y, z);
            var r = Quaternion.Euler(0, yaw, 0);
            Box("Seat", g, P(0, 0.45f, 0), new Vector3(0.45f, 0.05f, 0.45f), wood, rot: r);
            Box("Back", g, P(0, 0.8f, -0.2f), new Vector3(0.45f, 0.6f, 0.05f), wood, rot: r);
            foreach (var (x, z) in new[] { (-0.19f, -0.19f), (0.19f, -0.19f), (-0.19f, 0.19f), (0.19f, 0.19f) })
                Box("Leg", g, P(x, 0.22f, z), new Vector3(0.04f, 0.44f, 0.04f), darkWood, rot: r);
            return g;
        }

        static void Bed(Tile t)
        {
            var g = Group("Bed");
            var c = W(t) + new Vector3(0, 0, 0.1f);
            Box("Frame", g, c + Vector3.up * 0.25f, new Vector3(1.3f, 0.3f, 1.5f), darkWood);
            Box("Mattress", g, c + Vector3.up * 0.47f, new Vector3(1.2f, 0.16f, 1.42f), linen);
            Box("Blanket", g, c + new Vector3(0, 0.53f, -0.2f), new Vector3(1.26f, 0.08f, 1.0f), Lit("Blanket", Palette.Dream * 0.4f, null, null, Vector2.one, 0.05f));
            Box("Pillow", g, c + new Vector3(0, 0.6f, 0.52f), new Vector3(0.8f, 0.12f, 0.32f), linen);
            Box("Headboard", g, c + new Vector3(0, 0.75f, 0.74f), new Vector3(1.3f, 1.1f, 0.08f), darkWood);
            Blocker(g, c + Vector3.up * 0.4f, new Vector3(1.3f, 0.8f, 1.5f));
        }

        static void Couch(Tile t)
        {
            var g = Group("Couch");
            var c = W(t) + new Vector3(-0.25f, 0, -S / 2); // spans this tile and the one south of it
            var fabric = Lit("Upholstery", Palette.Wall * 0.7f, null, null, Vector2.one, 0.05f);
            Box("Base", g, c + Vector3.up * 0.25f, new Vector3(0.9f, 0.4f, 2.6f), fabric);
            Box("Back", g, c + new Vector3(-0.38f, 0.65f, 0), new Vector3(0.18f, 0.6f, 2.6f), fabric);
            Box("ArmN", g, c + new Vector3(0, 0.55f, 1.25f), new Vector3(0.9f, 0.3f, 0.16f), fabric);
            Box("ArmS", g, c + new Vector3(0, 0.55f, -1.25f), new Vector3(0.9f, 0.3f, 0.16f), fabric);
            for (int i = -1; i <= 1; i++) Box("Cushion", g, c + new Vector3(0.04f, 0.5f, i * 0.78f), new Vector3(0.7f, 0.12f, 0.74f), fabric);
            Blocker(g, c + Vector3.up * 0.45f, new Vector3(0.9f, 0.9f, 2.6f));
        }

        static void Stove(Tile t)
        {
            var g = Group("Stove");
            var c = W(t) + new Vector3(0, 0, 0.15f); // pushed against the wall behind
            Box("Body", g, c + Vector3.up * 0.45f, new Vector3(1.4f, 0.9f, 0.9f), iron, collider: true);
            Hazardous(Hazard.Stove, Box("OvenWindow", g, c + new Vector3(0, 0.4f, -0.455f), new Vector3(0.8f, 0.35f, 0.02f), ember));
            foreach (var (x, z) in new[] { (-0.35f, -0.2f), (0.35f, -0.2f), (-0.35f, 0.2f), (0.35f, 0.2f) })
                Hazardous(Hazard.Stove, Prim(PrimitiveType.Cylinder, "Burner", g, c + new Vector3(x, 0.91f, z), new Vector3(0.28f, 0.01f, 0.28f), ember));
            Box("Hood", g, c + new Vector3(0, 2.35f, 0.15f), new Vector3(1.4f, 0.5f, 0.6f), iron);
        }

        static void Hearth(Tile t)
        {
            var g = Group("Hearth");
            var back = W(t) + new Vector3(-S / 2 + 0.3f, 0, 0); // against the west wall
            Box("Breast", g, back + Vector3.up * 1.9f, new Vector3(0.6f, 2.2f, 1.5f), brick);
            Box("SideN", g, back + new Vector3(0.05f, 0.55f, 0.55f), new Vector3(0.7f, 1.1f, 0.4f), brick, collider: true);
            Box("SideS", g, back + new Vector3(0.05f, 0.55f, -0.55f), new Vector3(0.7f, 1.1f, 0.4f), brick, collider: true);
            Box("Firebox", g, back + new Vector3(-0.1f, 0.55f, 0), new Vector3(0.4f, 1.1f, 0.7f), iron);
            Box("Mantel", g, back + new Vector3(0.12f, 1.15f, 0), new Vector3(0.8f, 0.08f, 1.7f), darkWood);
            for (int i = 0; i < 6; i++)
                Hazardous(Hazard.Hearth, Box("Ember", g, back + new Vector3(0.12f + (i % 2) * 0.12f, 0.08f + (i % 3) * 0.06f, -0.22f + i * 0.09f), new Vector3(0.12f, 0.07f, 0.1f), ember, rot: Quaternion.Euler(0, i * 37, i * 11)));
            Hazardous(Hazard.Hearth, Box("Hearthstone", g, back + new Vector3(0.6f, 0.01f, 0), new Vector3(0.6f, 0.02f, 1.5f), glow));
            Box("Clock", g, back + new Vector3(0.2f, 1.34f, 0), new Vector3(0.18f, 0.3f, 0.3f), darkWood);
        }

        static void FrontDoor(Tile t)
        {
            var g = Group("FrontDoor");
            var c = W(t);
            Box("Lintel", g, c + Vector3.up * 2.65f, new Vector3(S, 0.7f, S), wall, collider: true);
            Box("JambW", g, c + new Vector3(-S / 2 + 0.2f, 1.15f, 0), new Vector3(0.4f, 2.3f, S), wall, collider: true);
            Box("JambE", g, c + new Vector3(S / 2 - 0.2f, 1.15f, 0), new Vector3(0.4f, 2.3f, S), wall, collider: true);
            // the door hangs a hand's width open; red night leaks through the gap
            var hinge = c + new Vector3(-0.6f, 0, 0.1f);
            var door = Box("Door", g, hinge + Quaternion.Euler(0, -14, 0) * new Vector3(0.6f, 1.12f, 0), new Vector3(1.2f, 2.24f, 0.08f), darkWood, collider: true, rot: Quaternion.Euler(0, -14, 0));
            Box("Knob", g, door.transform.position + door.transform.rotation * new Vector3(0.45f, -0.05f, 0.07f), Vector3.one * 0.07f, trim);
            Hazardous(Hazard.FrontDoor, Box("Gap", g, c + new Vector3(0.62f, 1.12f, -0.15f), new Vector3(0.05f, 2.2f, 0.1f), glow));
            Hazardous(Hazard.FrontDoor, Box("Threshold", g, c + new Vector3(0, 0.012f, 0.55f), new Vector3(S * 0.9f, 0.02f, 0.6f), glow));
            Box("Mat", g, c + new Vector3(0, 0.01f, 1.25f), new Vector3(1f, 0.02f, 0.6f), cloth);
        }

        // ---- windows and moonlight -----------------------------------------------------------------
        static readonly Tile[] WindowTiles = { new(2, 0), new(5, 0), new(10, 0), new(15, 3), new(15, 7), new(3, 10), new(11, 10), new(0, 3) };
        static bool IsWindow(Tile t) => WindowTiles.Contains(t);

        static void Windows()
        {
            var all = Group("Windows");
            foreach (var t in WindowTiles)
            {
                var (dx, dy) = new[] { (1, 0), (-1, 0), (0, 1), (0, -1) }.First(d => Open(t.X + d.Item1, t.Y + d.Item2));
                var inward = Dir(dx, dy); var across = Vector3.Cross(Vector3.up, inward);
                var g = Group("Window", all); var c = W(t);
                Box("Below", g, c + Vector3.up * 0.45f, new Vector3(S, 0.9f, S), wall, collider: true);
                Box("Above", g, c + Vector3.up * 2.65f, new Vector3(S, 0.7f, S), wall, collider: true);
                foreach (int side in new[] { -1, 1 })
                    Box("Pier", g, c + Vector3.up * 1.6f + across * side * 0.65f, Abs(across * 0.3f + inward * S) + Vector3.up * 1.4f, wall, collider: true);
                Box("Glass", g, c + Vector3.up * 1.6f - inward * 0.3f, Abs(across * 1.0f + inward * 0.03f) + Vector3.up * 1.4f, glass);
                Box("MullionV", g, c + Vector3.up * 1.6f - inward * 0.27f, Abs(across * 0.05f + inward * 0.05f) + Vector3.up * 1.4f, darkWood);
                Box("MullionH", g, c + Vector3.up * 1.75f - inward * 0.27f, Abs(across * 1.0f + inward * 0.05f) + Vector3.up * 0.05f, darkWood);
                Box("Sill", g, c + Vector3.up * 0.92f + inward * (S / 2), Abs(across * 1.2f + inward * 0.22f) + Vector3.up * 0.05f, trim);
                foreach (int side in new[] { -1, 1 }) // heavy curtains, drawn back
                    Box("Curtain", g, c + Vector3.up * 1.55f + inward * (S / 2 + 0.06f) + across * side * 0.62f, Abs(across * 0.26f + inward * 0.06f) + Vector3.up * 2.4f, cloth);

                // moonlight: a cold pool on the floor, and the shaft of light that makes it
                var lightPos = c + Vector3.up * 3.6f - inward * 1.8f;
                var target = c + inward * 3.2f;
                var spot = new GameObject("Moonbeam").AddComponent<Light>();
                spot.transform.SetParent(g, true);
                spot.type = LightType.Spot; spot.color = Palette.Moon; spot.intensity = 16f; spot.range = 11f;
                moonbeams.Add(spot);
                spot.spotAngle = 48; spot.innerSpotAngle = 20; spot.shadows = LightShadows.None;
                spot.transform.SetPositionAndRotation(lightPos, Quaternion.LookRotation(target - lightPos));
                var from = c + Vector3.up * 1.6f - inward * 0.25f;
                var dir = (target - lightPos).normalized; float len = 4.2f;
                for (int k = 0; k < 2; k++)
                {
                    var q = Prim(PrimitiveType.Quad, "Shaft", g, from + dir * len / 2, new Vector3(1.1f, len, 1), shaft,
                        Quaternion.LookRotation(dir) * Quaternion.Euler(90, 0, 0) * Quaternion.Euler(0, k * 90, 0)); // two quads crossed along the beam
                    q.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
                }
            }
        }

        static Vector3 Abs(Vector3 v) => new(Mathf.Abs(v.x), Mathf.Abs(v.y), Mathf.Abs(v.z));

        // ---- decoration ----------------------------------------------------------------------------
        static void Pictures()
        {
            var g = Group("Portraits");
            var rng = new Random(11);
            var faces = new List<(Tile t, int dx, int dy)>();
            foreach (var t in Tiles())
                if (House.At(t) == '#' && !IsWindow(t))
                    foreach (var (dx, dy) in new[] { (1, 0), (-1, 0), (0, 1), (0, -1) })
                        if (Open(t.X + dx, t.Y + dy) && "sdfkh".IndexOf(House.At(t.X + dx, t.Y + dy)) < 0) faces.Add((t, dx, dy));
            var picked = faces.OrderBy(_ => rng.Next()).Take(10).ToList();
            var frames = new[] { Lit("Portrait0", Color.white, "portrait0", null, Vector2.one, 0.4f), Lit("Portrait1", Color.white, "portrait1", null, Vector2.one, 0.4f), Lit("Portrait2", Color.white, "portrait2", null, Vector2.one, 0.4f) };
            for (int i = 0; i < picked.Count; i++)
            {
                var (t, dx, dy) = picked[i];
                var inward = Dir(dx, dy);
                var pos = W(t, 1.65f + (float)rng.NextDouble() * 0.25f) + inward * (S / 2 + 0.03f);
                var rot = Quaternion.LookRotation(-inward) * Quaternion.Euler(0, 0, (float)(rng.NextDouble() - 0.5) * 22); // hung crooked
                float sw = 0.5f + (float)rng.NextDouble() * 0.25f;
                Box("Frame", g, pos, new Vector3(sw + 0.1f, sw * 1.3f + 0.1f, 0.04f), darkWood, rot: rot);
                var canvas = Prim(PrimitiveType.Quad, "Canvas", g, pos + inward * 0.025f, new Vector3(sw, sw * 1.3f, 1), frames[i % 3], rot);
                canvas.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
            }
        }

        static readonly Tile[] LampTiles = { new(5, 1), new(11, 2), new(4, 7), new(11, 7) };

        /// <summary>One warm pendant per room: the dream remembers the house's own light.</summary>
        static void Lamps()
        {
            var all = Group("Lamps");
            foreach (var t in LampTiles)
            {
                var g = Group("Pendant", all); var c = W(t);
                Prim(PrimitiveType.Cylinder, "Cord", g, c + Vector3.up * 2.75f, new Vector3(0.015f, 0.25f, 0.015f), iron);
                var shade = Prim(PrimitiveType.Cylinder, "Shade", g, c + Vector3.up * 2.45f, new Vector3(0.55f, 0.1f, 0.55f), lampShade);
                shade.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
                var b = Prim(PrimitiveType.Sphere, "Bulb", g, c + Vector3.up * 2.3f, Vector3.one * 0.13f, bulb);
                b.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
                var light = new GameObject("Lamp").AddComponent<Light>();
                light.transform.SetParent(g, true);
                light.transform.position = c + Vector3.up * 2.15f;
                light.type = LightType.Point; light.color = Palette.Lamp; light.range = 13f; light.intensity = 14f;
                light.shadows = LightShadows.Soft; light.shadowStrength = 0.85f;
                var flicker = g.gameObject.AddComponent<LampFlicker>();
                flicker.lamp = light; flicker.bulb = b.GetComponent<Renderer>(); flicker.baseIntensity = 14f;
            }
        }

        /// <summary>Things that have come loose from the floor: chairs, books, a clock, a door, frames, drifting overhead.</summary>
        static void Floaters()
        {
            var all = Group("Floaters");
            var rng = new Random(3);
            var spots = new[] { new Tile(2, 3), new Tile(5, 2), new Tile(9, 2), new Tile(13, 3), new Tile(3, 8), new Tile(8, 6), new Tile(12, 8), new Tile(10, 9), new Tile(6, 7) };
            var bookMats = new[] { Lit("BookRed", Palette.Danger * 0.35f, null, null, Vector2.one, 0.2f), Lit("BookBlue", Palette.Moon * 0.35f, null, null, Vector2.one, 0.2f), linen, wood };
            for (int i = 0; i < spots.Length; i++)
            {
                var g = Group("Floater", all);
                g.position = W(spots[i], 2.05f + (float)rng.NextDouble() * 0.5f);
                g.rotation = Quaternion.Euler((float)rng.NextDouble() * 40 - 20, (float)rng.NextDouble() * 360, (float)rng.NextDouble() * 40 - 20);
                switch (i % 4)
                {
                    case 0:
                        Chair(g, g.position + Vector3.down * 0.5f, (float)rng.NextDouble() * 360);
                        break;
                    case 1:
                        for (int k = 0; k < 5; k++)
                            Box("Book", g, g.position + new Vector3((float)rng.NextDouble() - 0.5f, (float)rng.NextDouble() * 0.4f, (float)rng.NextDouble() - 0.5f) * 0.8f,
                                new Vector3(0.16f, 0.24f, 0.04f), bookMats[k % bookMats.Length], rot: Quaternion.Euler(rng.Next(360), rng.Next(360), rng.Next(360)));
                        break;
                    case 2:
                        var face = Prim(PrimitiveType.Cylinder, "Clock", g, g.position, new Vector3(0.45f, 0.03f, 0.45f), linen, Quaternion.Euler(90, 0, 0));
                        Box("Hand", g, g.position + new Vector3(0, 0.07f, -0.03f), new Vector3(0.02f, 0.16f, 0.01f), iron, rot: Quaternion.Euler(0, 0, 40));
                        Box("Hand", g, g.position + new Vector3(0.05f, 0, -0.03f), new Vector3(0.02f, 0.11f, 0.01f), iron, rot: Quaternion.Euler(0, 0, -100));
                        Prim(PrimitiveType.Cylinder, "Rim", g, g.position + new Vector3(0, 0, 0.01f), new Vector3(0.5f, 0.02f, 0.5f), darkWood, Quaternion.Euler(90, 0, 0));
                        break;
                    case 3:
                        Box("Door", g, g.position, new Vector3(0.8f, 1.6f, 0.06f), darkWood);
                        Box("Knob", g, g.position + new Vector3(0.3f, 0, 0.05f), Vector3.one * 0.06f, trim);
                        break;
                }
                var f = g.gameObject.AddComponent<DreamFloat>();
                f.bob = 0.08f + (float)rng.NextDouble() * 0.1f; f.period = 4 + (float)rng.NextDouble() * 4;
                f.spin = new Vector3((float)rng.NextDouble() * 6 - 3, (float)rng.NextDouble() * 12 - 6, (float)rng.NextDouble() * 6 - 3);
            }
        }

        /// <summary>The room remembered wrong: a dinner laid upside down on the ceiling, and a door hung halfway up a wall.</summary>
        static void Wrongness()
        {
            var g = Group("Wrongness");
            // the dining table and chairs, fixed to the ceiling as if gravity flipped for them alone
            var ceilingTile = W(new Tile(11, 8));
            var flip = Group("UpsideDownDinner", g);
            Table(new Tile(11, 8));
            var table = root.GetChild(root.childCount - 1); // Table() just added it to the root
            foreach (var b in table.GetComponentsInChildren<BoxCollider>()) UnityEngine.Object.DestroyImmediate(b.gameObject); // nothing up there to bump into
            table.SetParent(flip, true);
            table.RotateAround(ceilingTile + Vector3.up * DreamDresser.WallHeight / 2, Vector3.right, 180);
            table.RotateAround(ceilingTile, Vector3.up, 23);

            // a door to nowhere, high on the east wall of the living room
            var wallFace = W(new Tile(15, 8)) + Vector3.left * (S / 2 + 0.03f);
            Box("FrameHigh", g, wallFace + Vector3.up * 2.05f, new Vector3(0.06f, 1.5f, 0.95f), darkWood, rot: Quaternion.Euler(9, 0, 0));
            Box("DoorHigh", g, wallFace + Vector3.up * 2.05f + Vector3.left * 0.02f, new Vector3(0.04f, 1.38f, 0.82f), wood, rot: Quaternion.Euler(9, 0, 0));
            var lightUnder = new GameObject("NowhereLight").AddComponent<Light>(); // something is lit behind it
            lightUnder.transform.SetParent(g, true);
            lightUnder.transform.position = wallFace + Vector3.up * 1.3f + Vector3.left * 0.25f;
            lightUnder.type = LightType.Point; lightUnder.color = Palette.Dream; lightUnder.range = 2.5f; lightUnder.intensity = 1.2f; lightUnder.shadows = LightShadows.None;
            Box("Gap", g, wallFace + Vector3.up * 1.33f + Vector3.left * 0.02f, new Vector3(0.03f, 0.03f, 0.8f), Lit("DreamSlit", Palette.Dream * 0.3f, null, null, Vector2.one, emission: Palette.Dream * 2.5f));
        }

        static void Mist()
        {
            var g = Group("Mist");
            float w = House.W * S, h = House.H * S;
            for (int layer = 0; layer < 2; layer++)
            {
                var q = Prim(PrimitiveType.Quad, "MistLayer", g, new Vector3(w / 2, 0.12f + layer * 0.28f, -h / 2), new Vector3(w, h, 1), mist, Quaternion.Euler(90, 0, 0));
                q.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
                var d = q.AddComponent<MistDrift>();
                d.speed = layer == 0 ? new Vector2(0.008f, 0.005f) : new Vector2(-0.006f, 0.009f);
            }
        }

        /// <summary>Slow dust hanging in the moonlight: the one effect that makes a room feel inhabited.</summary>
        static void Dust()
        {
            float w = House.W * S, h = House.H * S;
            var go = new GameObject("Dust");
            go.transform.SetParent(root, false);
            go.transform.position = new Vector3(w / 2, 1.5f, -h / 2);
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = ps.main;
            main.loop = true; main.prewarm = true; main.duration = 10;
            main.startLifetime = new ParticleSystem.MinMaxCurve(10, 16);
            main.startSpeed = new ParticleSystem.MinMaxCurve(0.01f, 0.05f);
            main.startSize = new ParticleSystem.MinMaxCurve(0.012f, 0.035f);
            main.startColor = new ParticleSystem.MinMaxGradient(Palette.Bone.With(0.5f), Palette.Moon.With(0.6f));
            main.maxParticles = 400; main.simulationSpace = ParticleSystemSimulationSpace.World;
            var em = ps.emission; em.rateOverTime = 26;
            var shape = ps.shape; shape.shapeType = ParticleSystemShapeType.Box; shape.scale = new Vector3(w - 3, 2.8f, h - 3);
            var noise = ps.noise; noise.enabled = true; noise.strength = 0.06f; noise.frequency = 0.25f; noise.scrollSpeed = 0.05f;
            var col = ps.colorOverLifetime; col.enabled = true;
            var grad = new Gradient();
            grad.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(Color.white, 1) },
                         new[] { new GradientAlphaKey(0, 0), new GradientAlphaKey(1, 0.2f), new GradientAlphaKey(1, 0.8f), new GradientAlphaKey(0, 1) });
            col.color = grad;
            var r = go.GetComponent<ParticleSystemRenderer>();
            r.sharedMaterial = dust; r.shadowCastingMode = ShadowCastingMode.Off;
        }

        /// <summary>Each hazard breathes red light from where it is: the stairwell's floor, the stove, the fire, the door gap.</summary>
        static void HazardLights()
        {
            foreach (var (hz, renderers) in hazards.Select(kv => (kv.Key, kv.Value)))
            {
                var centre = renderers.Aggregate(Vector3.zero, (a, r) => a + r.transform.position) / renderers.Count;
                var light = new GameObject("Glow " + hz).AddComponent<Light>();
                light.transform.SetParent(root, true);
                light.type = LightType.Point; light.color = hz == Hazard.Hearth || hz == Hazard.Stove ? Color.Lerp(Palette.Danger, Palette.Lamp, 0.3f) : Palette.Danger;
                light.range = hz == Hazard.Stairs ? 6f : 4.5f;
                light.transform.position = hz == Hazard.Stairs ? centre + Vector3.up * 0.5f : new Vector3(centre.x, 0.7f, centre.z);
                light.shadows = LightShadows.None;
                var pulse = light.gameObject.AddComponent<HazardGlow>();
                pulse.hazard = hz; pulse.glows = renderers.ToArray(); pulse.glowLight = light;
                pulse.baseLight = hz == Hazard.Stairs ? 3f : 1.6f;
                pulse.baseEmission = hz == Hazard.Hearth || hz == Hazard.Stove ? 1.4f : 0.6f;
            }
        }
    }
}
