// Builds the greybox night scene from House.Map, so the level is text we can change and rebuild.
// Menu: Sleepwalker > Build Night Scene. Command line: -executeMethod Sleepwalker.EditorTools.NightSceneBuilder.BuildFromCli
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.UIElements;
using System.Collections.Generic;
using System.Linq;

namespace Sleepwalker.EditorTools
{
    public static class NightSceneBuilder
    {
        const string Root = "Assets/Sleepwalker";
        const string ScenePath = Root + "/Scenes/Night.unity";
        const float WallHeight = 3f;

        [MenuItem("Sleepwalker/Build Night Scene")]
        public static void Build()
        {
            foreach (var f in new[] { "Scenes", "Prefabs", "Materials" }) Directory.CreateDirectory($"{Root}/{f}");
            MeshyAnimators.CreateAll();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            Atmosphere();
            BuildHouse();
            var ghost = BuildGhostHouse();
            var player = BuildPlayer();
            var sleeper = BuildSleeper(ghost);

            var director = new GameObject("NightDirector").AddComponent<NightDirector>();
            director.player = player;
            director.sleeper = sleeper;
            director.billPrefab = NightmarePrefab("Bill", "Mite", Nightmare.Kind.Bill, new Vector3(0.5f, 0.05f, 0.35f), Palette.Bone);
            director.wardrobePrefab = NightmarePrefab("Wardrobe", "Lodger", Nightmare.Kind.Wardrobe, new Vector3(1.2f, 2.4f, 0.7f), Palette.Wood);
            director.rugMaterial = Mat("Rug", Palette.Dream * 0.3f, emission: 0.25f);
            director.lockedDoorMaterial = Mat("LockedDoor", Palette.Wood);
            director.gameObject.AddComponent<DevShot>();
            BuildHud();

            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            Debug.Log("Sleepwalker: built " + ScenePath);
        }

        /// <summary>For the unity CLI: build the scene, then a Windows player into Builds/Windows.</summary>
        public static void BuildFromCli()
        {
            Build();
            var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = new[] { ScenePath },
                locationPathName = "Builds/Windows/Sleepwalker.exe",
                target = BuildTarget.StandaloneWindows64,
            });
            Debug.Log("Sleepwalker build: " + report.summary.result);
            if (report.summary.result != UnityEditor.Build.Reporting.BuildResult.Succeeded) EditorApplication.Exit(1); // so CI sees the failure
        }

        // ---- Look ------------------------------------------------------------------------------------
        static void Atmosphere()
        {
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.07f;
            RenderSettings.fogColor = Palette.Night;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Palette.Moon * 0.09f;
            RenderSettings.skybox = null;

            var moon = new GameObject("Moonlight").AddComponent<Light>();
            moon.type = LightType.Directional; moon.intensity = 0.15f; moon.color = Palette.Moon;
            moon.transform.rotation = Quaternion.Euler(50, -30, 0);

            // one dim, warm lamp per room: the dream remembers the house's own light
            foreach (var (x, y) in new[] { (3, 2), (11, 2), (4, 7), (11, 7) })
            {
                var lamp = new GameObject("Lamp").AddComponent<Light>();
                lamp.type = LightType.Point; lamp.range = 9; lamp.intensity = 2.5f; lamp.color = Palette.Lamp;
                lamp.shadows = LightShadows.Soft;
                lamp.transform.position = Grid.ToWorld(new Tile(x, y), 2.6f);
            }

            var path = $"{Root}/Materials/NightPost.asset";
            AssetDatabase.DeleteAsset(path);
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();
            AssetDatabase.CreateAsset(profile, path);
            profile.Add<Tonemapping>(true).mode.Override(TonemappingMode.ACES);
            profile.Add<Bloom>(true).intensity.Override(0.8f);
            profile.Add<Vignette>(true).intensity.Override(0.45f);
            profile.Add<FilmGrain>(true).intensity.Override(0.35f);
            profile.Add<ColorAdjustments>(true).saturation.Override(-35f);
            foreach (var c in profile.components) AssetDatabase.AddObjectToAsset(c, profile); // overrides are sub-assets, or they vanish on save
            AssetDatabase.SaveAssets();
            var volume = new GameObject("Post").AddComponent<Volume>();
            volume.isGlobal = true; volume.sharedProfile = profile;
        }

        static Material Mat(string name, Color c, bool ghost = false, float emission = 0)
        {
            var path = $"{Root}/Materials/{name}.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!m)
            {
                m = new Material(Shader.Find(ghost ? "Universal Render Pipeline/Unlit" : "Universal Render Pipeline/Lit"));
                AssetDatabase.CreateAsset(m, path);
            }
            m.color = c;
            if (ghost) // see-through: the real house glimpsed through the dream
            {
                m.SetFloat("_Surface", 1); m.SetFloat("_Blend", 0); m.SetFloat("_ZWrite", 0);
                m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha); m.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
                m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                m.renderQueue = (int)RenderQueue.Transparent;
            }
            if (emission > 0) { m.EnableKeyword("_EMISSION"); m.SetColor("_EmissionColor", c * emission); }
            EditorUtility.SetDirty(m);
            return m;
        }

        static GameObject Box(string name, Transform parent, Vector3 pos, Vector3 size, Material mat, bool collider = true)
        {
            var g = GameObject.CreatePrimitive(PrimitiveType.Cube);
            g.name = name; g.transform.SetParent(parent);
            g.transform.SetPositionAndRotation(pos, Quaternion.identity);
            g.transform.localScale = size;
            g.GetComponent<Renderer>().sharedMaterial = mat;
            if (!collider) Object.DestroyImmediate(g.GetComponent<Collider>());
            return g;
        }

        // ---- The dream house -------------------------------------------------------------------------
        static void BuildHouse()
        {
            var root = new GameObject("DreamHouse").transform;
            float s = Grid.Size, w = House.W * s, h = House.H * s;
            var centre = new Vector3(w / 2, 0, -h / 2);
            Box("Floor", root, centre + Vector3.down * 0.05f, new Vector3(w, 0.1f, h), Mat("Floor", Palette.Floor));
            Box("Ceiling", root, centre + Vector3.up * (WallHeight + 0.05f), new Vector3(w, 0.1f, h), Mat("Ceiling", Palette.Night * 1.5f));
            var wall = Mat("Wallpaper", Palette.Wall);
            var table = Mat("Table", Palette.Wood);
            var furnace = Mat("Furnace", Palette.Danger, emission: 2f);
            var glow = Mat("DangerGlow", Palette.Danger * 0.22f, emission: 0.55f);
            var hazards = new Dictionary<Hazard, List<Renderer>>();
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y);
                    var hz = House.HazardAt(t);
                    if (hz != Hazard.None)
                    {
                        // the floor itself glows where the Sleeper would get hurt
                        var slab = Box("Danger " + hz, root, Grid.ToWorld(t, 0.012f), new Vector3(s * 0.96f, 0.02f, s * 0.96f), glow, false);
                        if (!hazards.TryGetValue(hz, out var list)) hazards[hz] = list = new List<Renderer>();
                        list.Add(slab.GetComponent<Renderer>());
                    }
                    switch (House.At(t))
                    {
                        case '#': Box("Wall", root, Grid.ToWorld(t, WallHeight / 2), new Vector3(s, WallHeight, s), wall); break;
                        case 'f': Box("FrontDoor", root, Grid.ToWorld(t, WallHeight / 2), new Vector3(s, WallHeight, s * 0.3f), table); break;
                        case 't': Box("Table", root, Grid.ToWorld(t, 0.4f), new Vector3(s * 0.9f, 0.8f, s * 0.9f), table); break;
                        case 'k': case 'h': hazards[hz].Add(Box("Fire", root, Grid.ToWorld(t, 0.45f), new Vector3(s * 0.9f, 0.9f, s * 0.9f), furnace, false).GetComponent<Renderer>()); break;
                    }
                }
            foreach (var (hz, renderers) in hazards.Select(kv => (kv.Key, kv.Value)))
            {
                var centre2 = renderers.Aggregate(Vector3.zero, (a, r) => a + r.transform.position) / renderers.Count;
                var light = new GameObject("Glow " + hz).AddComponent<Light>();
                light.type = LightType.Point; light.color = Palette.Danger; light.range = 4.5f;
                light.transform.position = new Vector3(centre2.x, 0.6f, centre2.z);
                light.transform.SetParent(root);
                var pulse = light.gameObject.AddComponent<HazardGlow>();
                pulse.hazard = hz; pulse.glows = renderers.ToArray(); pulse.glowLight = light;
            }
        }

        /// <summary>The real house's dangers, drawn faintly. Shown while you peek (hold Q).</summary>
        static GameObject BuildGhostHouse()
        {
            var root = new GameObject("GhostHouse");
            var danger = Mat("GhostDanger", Palette.Danger.With(0.35f), ghost: true);
            var safe = Mat("GhostBed", Palette.Dream.With(0.35f), ghost: true);
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y);
                    if (House.HazardAt(t) != Hazard.None) Box("Danger " + House.HazardAt(t), root.transform, Grid.ToWorld(t, 0.05f), new Vector3(Grid.Size, 0.1f, Grid.Size), danger, false);
                    if (House.At(t) == 'b' || House.At(t) == 'c') Box("Bed", root.transform, Grid.ToWorld(t, 0.25f), new Vector3(Grid.Size, 0.5f, Grid.Size), safe, false);
                }
            root.SetActive(false);
            return root;
        }

        // ---- HUD -------------------------------------------------------------------------------------
        static void BuildHud()
        {
            const string ui = Root + "/UI";
            var panelPath = ui + "/HudPanel.asset";
            var panel = AssetDatabase.LoadAssetAtPath<PanelSettings>(panelPath);
            if (!panel)
            {
                panel = ScriptableObject.CreateInstance<PanelSettings>();
                AssetDatabase.CreateAsset(panel, panelPath);
            }
            panel.themeStyleSheet = AssetDatabase.LoadAssetAtPath<ThemeStyleSheet>(ui + "/SleepwalkerTheme.tss");
            panel.scaleMode = PanelScaleMode.ScaleWithScreenSize;
            panel.referenceResolution = new Vector2Int(1920, 1080);
            panel.match = 0.5f;
            EditorUtility.SetDirty(panel);

            var go = new GameObject("HUD");
            var doc = go.AddComponent<UIDocument>();
            doc.panelSettings = panel;
            doc.visualTreeAsset = AssetDatabase.LoadAssetAtPath<VisualTreeAsset>(ui + "/Hud.uxml");
            go.AddComponent<Hud>();
        }

        // ---- People ----------------------------------------------------------------------------------
        static DreamPlayer BuildPlayer()
        {
            var go = new GameObject("Theo");
            go.transform.position = Grid.ToWorld(new Tile(3, 2), 0.1f);
            var cc = go.AddComponent<CharacterController>();
            cc.height = 1.7f; cc.radius = 0.3f; cc.center = Vector3.up * 0.85f;

            var cam = new GameObject("View", typeof(Camera), typeof(AudioListener));
            cam.tag = "MainCamera";
            cam.transform.SetParent(go.transform, false);
            cam.transform.localPosition = Vector3.up * 1.6f;
            var camera = cam.GetComponent<Camera>();
            camera.nearClipPlane = 0.05f; camera.fieldOfView = 75;
            camera.clearFlags = CameraClearFlags.SolidColor; camera.backgroundColor = RenderSettings.fogColor;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;

            var hand = new GameObject("Hand").transform;
            hand.SetParent(cam.transform, false);
            hand.localPosition = new Vector3(0.3f, -0.35f, 0.6f);

            var p = go.AddComponent<DreamPlayer>();
            p.view = cam.transform; p.hand = hand;
            return p;
        }

        static SleeperView BuildSleeper(GameObject ghost)
        {
            var glow = Mat("Sleeper", Palette.Dream.With(0.6f), ghost: true);
            var go = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            go.name = "Sleeper";
            Object.DestroyImmediate(go.GetComponent<Collider>());
            go.GetComponent<Renderer>().sharedMaterial = glow;
            go.transform.position = Grid.ToWorld(House.LoftBed, 1f);

            var line = new GameObject("Tether").AddComponent<LineRenderer>();
            line.positionCount = 3; line.sharedMaterial = Mat("Tether", Palette.Dream, emission: 1.6f);
            line.widthMultiplier = 1; line.widthCurve = new AnimationCurve(new Keyframe(0, 0.002f), new Keyframe(0.35f, 0.012f), new Keyframe(1, 0.03f)); // a thread from your hand, thicker at their end

            var arrow = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            arrow.name = "NextPush";
            Object.DestroyImmediate(arrow.GetComponent<Collider>());
            arrow.GetComponent<Renderer>().sharedMaterial = Mat("PushArrow", Palette.Danger, emission: 3f);

            var view = go.AddComponent<SleeperView>();
            view.tether = line; view.arrow = arrow.transform; view.ghostHouse = ghost;
            view.rig = Rig(go, "Sleeper", -1f);
            return view;
        }

        static Nightmare NightmarePrefab(string name, string model, Nightmare.Kind kind, Vector3 size, Color c)
        {
            var go = new GameObject(name);
            var body = GameObject.CreatePrimitive(PrimitiveType.Cube);
            Object.DestroyImmediate(body.GetComponent<Collider>());
            body.transform.SetParent(go.transform, false);
            body.transform.localScale = size;
            var r = body.GetComponent<Renderer>();
            r.sharedMaterial = Mat(name, c);
            var n = go.AddComponent<Nightmare>();
            n.kind = kind; n.glow = r; n.rig = Rig(go, model, -1.2f); // spawned at 1.2 m, feet on the floor
            n.rig.greybox = r;
            var prefab = PrefabUtility.SaveAsPrefabAsset(go, $"{Root}/Prefabs/{name}.prefab").GetComponent<Nightmare>();
            Object.DestroyImmediate(go);
            return prefab;
        }

        /// <summary>Adds a CharacterRig and plugs in a character model from Characters/&lt;name&gt;/ if one has been imported.</summary>
        static CharacterRig Rig(GameObject go, string name, float footOffset)
        {
            var rig = go.AddComponent<CharacterRig>();
            rig.greybox = go.GetComponent<Renderer>();
            rig.model = MeshyAnimators.ModelFor(name);
            rig.footOffset = footOffset;
            return rig;
        }
    }
}
