// Builds the greybox night scene from House.Map, so the level is text we can change and rebuild.
// Menu: Sleepwalker > Build Night Scene. Command line: -executeMethod Sleepwalker.EditorTools.NightSceneBuilder.BuildFromCli
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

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
            director.billPrefab = NightmarePrefab("Bill", "Mite", Nightmare.Kind.Bill, new Vector3(0.5f, 0.05f, 0.35f), new Color(0.85f, 0.82f, 0.7f));
            director.wardrobePrefab = NightmarePrefab("Wardrobe", "Lodger", Nightmare.Kind.Wardrobe, new Vector3(1.2f, 2.4f, 0.7f), new Color(0.22f, 0.14f, 0.1f));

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
            RenderSettings.fogColor = new Color(0.03f, 0.04f, 0.08f);
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = new Color(0.05f, 0.06f, 0.1f);
            RenderSettings.skybox = null;

            var moon = new GameObject("Moonlight").AddComponent<Light>();
            moon.type = LightType.Directional; moon.intensity = 0.15f; moon.color = new Color(0.55f, 0.65f, 1f);
            moon.transform.rotation = Quaternion.Euler(50, -30, 0);

            // one dim, warm lamp per room: the dream remembers the house's own light
            foreach (var (x, y) in new[] { (3, 2), (11, 2), (4, 7), (11, 7) })
            {
                var lamp = new GameObject("Lamp").AddComponent<Light>();
                lamp.type = LightType.Point; lamp.range = 9; lamp.intensity = 2.5f; lamp.color = new Color(1f, 0.7f, 0.45f);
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
            Box("Floor", root, centre + Vector3.down * 0.05f, new Vector3(w, 0.1f, h), Mat("Floor", new Color(0.2f, 0.17f, 0.15f)));
            Box("Ceiling", root, centre + Vector3.up * (WallHeight + 0.05f), new Vector3(w, 0.1f, h), Mat("Ceiling", new Color(0.08f, 0.08f, 0.1f)));
            var wall = Mat("Wallpaper", new Color(0.33f, 0.36f, 0.3f));
            var table = Mat("Table", new Color(0.3f, 0.2f, 0.12f));
            var furnace = Mat("Furnace", new Color(1f, 0.35f, 0.1f), emission: 2f);
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y);
                    switch (House.At(t))
                    {
                        case '#': Box("Wall", root, Grid.ToWorld(t, WallHeight / 2), new Vector3(s, WallHeight, s), wall); break;
                        case 'f': Box("FrontDoor", root, Grid.ToWorld(t, WallHeight / 2), new Vector3(s, WallHeight, s * 0.3f), table); break;
                        case 't': Box("Table", root, Grid.ToWorld(t, 0.4f), new Vector3(s * 0.9f, 0.8f, s * 0.9f), table); break;
                        case 'k': case 'h': Box("Fire", root, Grid.ToWorld(t, 0.45f), new Vector3(s * 0.9f, 0.9f, s * 0.9f), furnace, false); break;
                    }
                }
        }

        /// <summary>The real house's dangers, drawn faintly. Shown while you peek (hold Q).</summary>
        static GameObject BuildGhostHouse()
        {
            var root = new GameObject("GhostHouse");
            var danger = Mat("GhostDanger", new Color(1f, 0.2f, 0.2f, 0.35f), ghost: true);
            var safe = Mat("GhostBed", new Color(0.4f, 0.8f, 1f, 0.35f), ghost: true);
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
            var glow = Mat("Sleeper", new Color(0.5f, 0.85f, 1f, 0.6f), ghost: true);
            var go = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            go.name = "Sleeper";
            Object.DestroyImmediate(go.GetComponent<Collider>());
            go.GetComponent<Renderer>().sharedMaterial = glow;
            go.transform.position = Grid.ToWorld(House.LoftBed, 1f);

            var line = new GameObject("Tether").AddComponent<LineRenderer>();
            line.positionCount = 3; line.widthMultiplier = 0.025f; line.sharedMaterial = Mat("Tether", new Color(0.6f, 0.9f, 1f), emission: 4f);

            var arrow = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            arrow.name = "NextPush";
            Object.DestroyImmediate(arrow.GetComponent<Collider>());
            arrow.GetComponent<Renderer>().sharedMaterial = Mat("PushArrow", new Color(1f, 0.3f, 0.2f), emission: 3f);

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
