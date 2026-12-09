// Paints the game's textures in code (no downloads, nothing to license): floorboards, wallpaper, plaster, wood grain,
// a rug, haunted portraits, and the soft shapes particles, light shafts and mist need. Seeded, so every build matches.
using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace Sleepwalker.EditorTools
{
    public static class TextureForge
    {
        public const string Folder = "Assets/Sleepwalker/Textures";
        const int N = 512;

        /// <summary>Loads a painted texture, painting (and importing) it first if it doesn't exist yet.</summary>
        public static Texture2D Get(string name, bool normal = false, bool linear = false)
        {
            string path = $"{Folder}/{name}.png";
            if (!File.Exists(path))
            {
                Directory.CreateDirectory(Folder);
                var tex = Paint(name);
                File.WriteAllBytes(path, tex.EncodeToPNG());
                UnityEngine.Object.DestroyImmediate(tex);
                AssetDatabase.ImportAsset(path);
                var imp = (TextureImporter)AssetImporter.GetAtPath(path);
                imp.textureType = normal ? TextureImporterType.NormalMap : TextureImporterType.Default;
                imp.sRGBTexture = !normal && !linear;
                imp.wrapMode = name.StartsWith("fx_") ? TextureWrapMode.Clamp : TextureWrapMode.Repeat;
                imp.alphaIsTransparency = name.StartsWith("fx_");
                imp.anisoLevel = 4;
                imp.SaveAndReimport();
            }
            return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
        }

        static Texture2D Paint(string name) => name switch
        {
            "floor" => Make((u, v) => Planks(u, v).c),
            "floor_n" => Normal((u, v) => Planks(u, v).h, 3f),
            "wall" => Make(Wallpaper),
            "wall_n" => Normal(WallHeight, 1.2f),
            "plaster" => Make(Plaster),
            "plaster_n" => Normal((u, v) => 1 - Crack(u, v) * 0.6f + Fbm(u * 8, v * 8, 4, 8, 8) * 0.4f, 1.5f),
            "wood" => Make(Grain),
            "rug" => Make(Rug),
            "brick" => Make((u, v) => Brick(u, v).c),
            "brick_n" => Normal((u, v) => Brick(u, v).h, 4f),
            "portrait0" => Make((u, v) => Portrait(u, v, 0)),
            "portrait1" => Make((u, v) => Portrait(u, v, 1)),
            "portrait2" => Make((u, v) => Portrait(u, v, 2)),
            "fx_dot" => Make((u, v) => { float d = Mathf.Clamp01(1 - Vector2.Distance(new(u, v), new(0.5f, 0.5f)) * 2); return new Color(1, 1, 1, d * d); }, 128),
            "fx_shaft" => Make((u, v) => { float edge = Mathf.Sin(u * Mathf.PI); float fade = Mathf.Pow(1 - v, 1.6f) * Mathf.SmoothStep(0, 0.08f, v); return new Color(1, 1, 1, edge * edge * fade * (0.75f + 0.25f * Fbm(u * 6, v * 2, 3, 6, 2))); }, 256),
            "fx_mist" => Make((u, v) => { float d = Mathf.Clamp01(1 - Vector2.Distance(new(u, v), new(0.5f, 0.5f)) * 2); return new Color(1, 1, 1, Mathf.SmoothStep(0, 1, d) * Fbm(u * 5, v * 5, 5, 5, 5)); }, 256),
            "fx_ring" => Make((u, v) => { float d = Vector2.Distance(new(u, v), new(0.5f, 0.5f)) * 2; float a = Mathf.Exp(-Mathf.Pow((d - 0.8f) * 9, 2)); return new Color(1, 1, 1, a); }, 256),
            "fx_scrap" => Make((u, v) => { float a = (Mathf.Abs(u - 0.5f) < 0.38f && Mathf.Abs(v - 0.5f) < 0.26f + 0.05f * Mathf.Sin(u * 23)) ? 1 : 0; return new Color(1, 1, 1, a); }, 64),
            // ghost-lite (pack T10): a hatched square for "she gets hurt here", a dotted edge for "this catches her",
            // and a chalk chevron for each step of the forecast push
            "fx_hatch" => Make((u, v) =>
            {
                float stripe = Mathf.Abs(Mathf.Repeat((u + v) * 6, 1) - 0.5f) < 0.16f ? 1 : 0;
                float edge = Mathf.Max(Mathf.Abs(u - 0.5f), Mathf.Abs(v - 0.5f)) > 0.45f ? 1 : 0;
                float rough = 0.8f + 0.2f * Fbm(u * 9, v * 9, 3, 9, 9);
                return new Color(1, 1, 1, Mathf.Max(stripe * 0.75f, edge) * rough);
            }, 256),
            "fx_dots" => Make((u, v) =>
            {
                float e = Mathf.Max(Mathf.Abs(u - 0.5f), Mathf.Abs(v - 0.5f));
                float along = Mathf.Abs(u - 0.5f) > Mathf.Abs(v - 0.5f) ? v : u;
                float dot = e > 0.40f && e < 0.47f && Mathf.Abs(Mathf.Repeat(along * 9, 1) - 0.5f) < 0.22f ? 1 : 0;
                return new Color(1, 1, 1, dot);
            }, 256),
            "fx_chevron" => Make((u, v) =>
            {
                float d = Mathf.Abs((v - 0.25f) - Mathf.Abs(u - 0.5f) * 0.9f); // a ^ pointing up the texture
                float a = d < 0.07f && Mathf.Abs(u - 0.5f) < 0.36f ? 1 : 0;
                return new Color(1, 1, 1, a * (0.85f + 0.15f * Fbm(u * 12, v * 12, 3, 12, 12)));
            }, 128),
            _ => throw new ArgumentException("No painter for " + name),
        };

        // ---- painters -------------------------------------------------------------------------------
        /// <summary>Six boards across a tile, each a slightly different shade, with grain and dark gaps.</summary>
        static (Color c, float h) Planks(float u, float v)
        {
            const int boards = 6;
            int b = Mathf.FloorToInt(u * boards);
            float lu = u * boards - b;
            float joint = Hash(b, 7) ; // where this board's end joint sits
            float lv = Mathf.Repeat(v - joint, 1f);
            float tone = 0.72f + 0.4f * Hash(b, Mathf.FloorToInt(v - joint + 10));
            float grain = 0.5f + 0.5f * Mathf.Sin((lu * 3 + Fbm(lu * 2 + b, v * 6, 3, 64, 6) * 4) * 9);
            float knots = Mathf.SmoothStep(0.82f, 0.95f, Fbm(u * 18, v * 10, 2, 18, 10));
            float gap = Mathf.Min(Mathf.SmoothStep(0, 0.03f, lu), Mathf.SmoothStep(0, 0.03f, 1 - lu), Mathf.SmoothStep(0, 0.006f, lv), Mathf.SmoothStep(0, 0.006f, 1 - lv));
            float wear = 0.85f + 0.3f * Fbm(u * 3, v * 3, 4, 3, 3); // scuffed paths, darker at the edges
            var c = Palette.Floor * tone * (0.86f + 0.2f * grain) * wear * (1 - knots * 0.45f);
            c = Color.Lerp(Palette.Night, c, gap);
            c.a = 1;
            return (c, gap * (0.9f + 0.1f * grain));
        }

        /// <summary>Faded sage damask: stripes, a repeating flower, water stains and a dirtier lower edge.</summary>
        static Color Wallpaper(float u, float v)
        {
            float motif = Motif(u, v);
            float stripe = Mathf.Abs(Mathf.Repeat(u * 8, 1) - 0.5f) < 0.04f ? 1 : 0;
            float stain = Mathf.SmoothStep(0.55f, 0.85f, Fbm(u * 3 + 11, v * 2, 5, 3, 2));
            float grime = Mathf.Lerp(0.62f, 1f, Mathf.SmoothStep(0, 0.35f, v)); // v=0 is the bottom of the wall
            var c = Palette.Wall * (0.92f + 0.12f * Fbm(u * 40, v * 40, 2, 40, 40));
            c = Color.Lerp(c, Palette.Wall * 1.28f, motif * 0.55f);
            c = Color.Lerp(c, Palette.Wall * 0.7f, stripe * 0.6f);
            c = Color.Lerp(c, new Color(0.36f, 0.31f, 0.22f), stain * 0.45f);
            c *= grime;
            c.a = 1;
            return c;
        }

        static float WallHeight(float u, float v) => 0.5f + Motif(u, v) * 0.35f - (Mathf.Abs(Mathf.Repeat(u * 8, 1) - 0.5f) < 0.04f ? 0.2f : 0f);

        /// <summary>A four-petal flower in a diamond, four per tile across.</summary>
        static float Motif(float u, float v)
        {
            float cu = Mathf.Repeat(u * 4, 1) - 0.5f, cv = Mathf.Repeat(v * 4 + (Mathf.FloorToInt(u * 4) % 2) * 0.5f, 1) - 0.5f;
            float r = Mathf.Sqrt(cu * cu + cv * cv), a = Mathf.Atan2(cv, cu);
            float petals = Mathf.SmoothStep(0.03f, 0.0f, r - (0.16f + 0.12f * Mathf.Abs(Mathf.Cos(a * 2))));
            float diamond = Mathf.SmoothStep(0.02f, 0f, Mathf.Abs(Mathf.Abs(cu) + Mathf.Abs(cv) - 0.44f));
            return Mathf.Max(petals, diamond * 0.8f);
        }

        static Color Plaster(float u, float v)
        {
            var c = Palette.Night * 2.1f * (0.8f + 0.35f * Fbm(u * 6, v * 6, 5, 6, 6));
            c = Color.Lerp(c, Palette.Night, Crack(u, v) * 0.8f);
            c.a = 1;
            return c;
        }

        /// <summary>Thin crack lines from a ridged noise.</summary>
        static float Crack(float u, float v)
        {
            float n = Fbm(u * 4 + 3, v * 4 + 9, 4, 4, 4);
            return Mathf.SmoothStep(0.012f, 0f, Mathf.Abs(n - 0.5f)) * Mathf.SmoothStep(0.4f, 0.6f, Fbm(u * 2, v * 2, 2, 2, 2));
        }

        static Color Grain(float u, float v)
        {
            float g = 0.5f + 0.5f * Mathf.Sin((u * 14 + Fbm(u * 3, v * 2, 4, 3, 2) * 6) * 6);
            var c = Palette.Wood * (0.78f + 0.3f * g) * (0.9f + 0.15f * Fbm(u * 30, v * 4, 2, 30, 4));
            c.a = 1;
            return c;
        }

        /// <summary>An old rug in the dream's cyan: a border, a medallion, and threadbare patches.</summary>
        static Color Rug(float u, float v)
        {
            float edge = Mathf.Min(Mathf.Min(u, 1 - u), Mathf.Min(v, 1 - v));
            float d = Vector2.Distance(new(u, v), new(0.5f, 0.5f));
            var deep = Palette.Night * 1.6f; var mid = Palette.Dream * 0.38f; var pale = Palette.Bone * 0.55f;
            Color c = deep;
            if (edge < 0.1f) c = Mathf.Repeat((u + v) * 20, 1) < 0.5f ? mid : deep * 1.3f;
            else if (edge < 0.125f) c = pale;
            else if (d < 0.22f + 0.04f * Mathf.Sin(Mathf.Atan2(v - 0.5f, u - 0.5f) * 8)) c = d < 0.08f ? pale : mid;
            else c = Color.Lerp(deep, mid, 0.3f * Mathf.SmoothStep(0.45f, 0.2f, d));
            c *= 0.75f + 0.35f * Fbm(u * 50, v * 50, 2, 50, 50) * (0.7f + 0.3f * Fbm(u * 4, v * 4, 3, 4, 4)); // weave and wear
            c.a = 1;
            return c;
        }

        static (Color c, float h) Brick(float u, float v)
        {
            int row = Mathf.FloorToInt(v * 8);
            float bu = Mathf.Repeat(u * 4 + (row % 2) * 0.5f, 1), bv = Mathf.Repeat(v * 8, 1);
            float mortar = Mathf.Min(Mathf.SmoothStep(0, 0.06f, bu), Mathf.SmoothStep(0, 0.06f, 1 - bu), Mathf.SmoothStep(0, 0.1f, bv), Mathf.SmoothStep(0, 0.1f, 1 - bv));
            float tone = 0.7f + 0.45f * Hash(Mathf.FloorToInt(u * 4 + (row % 2) * 0.5f), row);
            var brick = new Color(0.32f, 0.14f, 0.11f) * tone * (0.85f + 0.25f * Fbm(u * 20, v * 20, 3, 20, 20));
            var soot = Mathf.SmoothStep(0.3f, 1f, v) * 0.6f; // darker toward the top: years of smoke
            var c = Color.Lerp(Palette.Night * 1.6f, brick, mortar) * (1 - soot);
            c.a = 1;
            return (c, mortar);
        }

        /// <summary>A family portrait whose face has been rubbed away.</summary>
        static Color Portrait(float u, float v, int who)
        {
            var bg = Color.Lerp(Palette.Wood * 0.6f, Palette.Wall * 0.5f, v) * (0.8f + 0.3f * Fbm(u * 6 + who, v * 6, 4, 6, 6));
            float shoulders = v < 0.42f - 0.5f * Mathf.Pow(Mathf.Abs(u - 0.5f) * 1.6f, 2) ? 1 : 0;
            float head = Vector2.Distance(new((u - 0.5f) * 1.25f, v - 0.6f - who * 0.02f), Vector2.zero) < 0.17f ? 1 : 0;
            var c = Color.Lerp(bg, Palette.Night * 1.3f, Mathf.Max(shoulders, head) * 0.85f);
            float scratch = head * Mathf.SmoothStep(0.45f, 0.75f, Fbm(u * 30, v * 3 + who * 5, 3, 30, 3)); // the face, scratched out
            c = Color.Lerp(c, Palette.Bone * 0.8f, scratch);
            c *= 0.85f + 0.2f * Fbm(u * 80, v * 80, 2, 80, 80); // varnish crackle
            c.a = 1;
            return c;
        }

        // ---- helpers ------------------------------------------------------------------------------
        static Texture2D Make(Func<float, float, Color> f, int size = N)
        {
            var t = new Texture2D(size, size, TextureFormat.RGBA32, true);
            var px = new Color[size * size];
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                    px[y * size + x] = f((x + 0.5f) / size, (y + 0.5f) / size);
            t.SetPixels(px); t.Apply();
            return t;
        }

        /// <summary>A tangent-space normal map from a height function.</summary>
        static Texture2D Normal(Func<float, float, float> height, float strength)
        {
            var h = new float[N * N];
            for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) h[y * N + x] = height((x + 0.5f) / N, (y + 0.5f) / N);
            return Make((u, v) =>
            {
                int x = Mathf.FloorToInt(u * N), y = Mathf.FloorToInt(v * N);
                float H(int i, int j) => h[((j + N) % N) * N + (i + N) % N];
                float dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
                var n = new Vector3(-dx, -dy, 1).normalized;
                return new Color(n.x * 0.5f + 0.5f, n.y * 0.5f + 0.5f, n.z * 0.5f + 0.5f, 1);
            });
        }

        static float Hash(int x, int y)
        {
            unchecked
            {
                uint h = (uint)(x * 374761393 + y * 668265263);
                h = (h ^ (h >> 13)) * 1274126177;
                return (h ^ (h >> 16)) / 4294967295f;
            }
        }

        /// <summary>Smooth value noise, tileable over whole numbers of the input.</summary>
        static float Noise(float x, float y, int periodX, int periodY)
        {
            int x0 = Mathf.FloorToInt(x), y0 = Mathf.FloorToInt(y);
            float fx = x - x0, fy = y - y0;
            fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
            float H(int i, int j) => Hash(((i % periodX) + periodX) % periodX, ((j % periodY) + periodY) % periodY);
            return Mathf.Lerp(Mathf.Lerp(H(x0, y0), H(x0 + 1, y0), fx), Mathf.Lerp(H(x0, y0 + 1), H(x0 + 1, y0 + 1), fx), fy);
        }

        /// <summary>Layered noise. px, py: how many noise cells fit across the texture, so it tiles seamlessly.</summary>
        static float Fbm(float x, float y, int octaves, int px = 1024, int py = 1024)
        {
            float sum = 0, amp = 0.5f, norm = 0;
            for (int o = 0; o < octaves; o++)
            {
                int k = 1 << o;
                sum += Noise(x * k, y * k, px * k, py * k) * amp;
                norm += amp; amp *= 0.5f;
            }
            return sum / norm;
        }
    }
}
