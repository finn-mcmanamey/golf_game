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
            director.gameObject.AddComponent<PlaytestLog>(); // pack T12: a CSV per session for reading playtests later
            director.gameObject.AddComponent<DreamAudio>();
            BuildHud();
            // menus answer a gamepad too: the Input System UI module routes stick and A/B to UI Toolkit buttons
            var events = new GameObject("EventSystem");
            events.AddComponent<UnityEngine.EventSystems.EventSystem>();
            events.AddComponent<UnityEngine.InputSystem.UI.InputSystemUIInputModule>();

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
            RenderSettings.fogDensity = 0.045f;
            RenderSettings.fogColor = Palette.Night;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Palette.Moon * 0.24f;
            RenderSettings.skybox = null;

            var moon = new GameObject("Moonlight").AddComponent<Light>();
            moon.type = LightType.Directional; moon.intensity = 0.12f; moon.color = Palette.Moon;
            moon.shadows = LightShadows.Soft;
            moon.transform.rotation = Quaternion.Euler(50, -30, 0);

            // the dream's grade: cold shadows, warm lights, soft bloom, grain, a lens that never quite holds still
            var post = Profile("NightPost", p =>
            {
                p.Add<Tonemapping>(true).mode.Override(TonemappingMode.ACES);
                var bloom = p.Add<Bloom>(true); bloom.intensity.Override(1.1f); bloom.threshold.Override(0.85f); bloom.scatter.Override(0.72f); bloom.tint.Override(Color.Lerp(Color.white, Palette.Lamp, 0.25f));
                var v = p.Add<Vignette>(true); v.intensity.Override(0.42f); v.smoothness.Override(0.5f); v.color.Override(Palette.Night);
                var g = p.Add<FilmGrain>(true); g.type.Override(FilmGrainLookup.Medium3); g.intensity.Override(0.32f); g.response.Override(0.7f);
                var ca = p.Add<ColorAdjustments>(true); ca.saturation.Override(-22f); ca.contrast.Override(14f); ca.postExposure.Override(0.55f);
                var st = p.Add<SplitToning>(true); st.shadows.Override(Color.Lerp(Color.gray, Palette.Moon, 0.55f)); st.highlights.Override(Color.Lerp(Color.gray, Palette.Lamp, 0.45f)); st.balance.Override(-15f);
                p.Add<ChromaticAberration>(true).intensity.Override(0.12f);
                p.Add<LensDistortion>(true).intensity.Override(-0.08f);
                var wb = p.Add<WhiteBalance>(true); wb.temperature.Override(-8f); wb.tint.Override(6f);
            });
            Volume("Post", post, 0, 1);

            // near a hazard: red edges that the camera script pulses with a heartbeat
            Volume("DangerVolume", Profile("DangerPost", p =>
            {
                var v = p.Add<Vignette>(true); v.intensity.Override(0.62f); v.smoothness.Override(0.8f); v.color.Override(Palette.Danger * 0.6f);
                p.Add<ChromaticAberration>(true).intensity.Override(0.45f);
                var ca = p.Add<ColorAdjustments>(true); ca.colorFilter.Override(Color.Lerp(Color.white, Palette.Danger, 0.06f));
            }), 1, 0);

            // peeking at the real house: cold, still, washed out, as if waking
            Volume("PeekVolume", Profile("PeekPost", p =>
            {
                var ca = p.Add<ColorAdjustments>(true); ca.saturation.Override(-90f); ca.colorFilter.Override(Color.Lerp(Color.white, Palette.Dream, 0.55f)); ca.postExposure.Override(0.6f); ca.contrast.Override(25f); // playtest: make peek unmistakable
                var v = p.Add<Vignette>(true); v.intensity.Override(0.7f); v.color.Override(Palette.Dream * 0.35f);
                p.Add<FilmGrain>(true).intensity.Override(0.6f);
            }), 2, 0);
        }

        static VolumeProfile Profile(string name, System.Action<VolumeProfile> fill)
        {
            var path = $"{Root}/Materials/{name}.asset";
            AssetDatabase.DeleteAsset(path);
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();
            AssetDatabase.CreateAsset(profile, path);
            fill(profile);
            foreach (var c in profile.components) AssetDatabase.AddObjectToAsset(c, profile); // overrides are sub-assets, or they vanish on save
            AssetDatabase.SaveAssets();
            return profile;
        }

        static Volume Volume(string name, VolumeProfile profile, float priority, float weight)
        {
            var volume = new GameObject(name).AddComponent<Volume>();
            volume.isGlobal = true; volume.sharedProfile = profile; volume.priority = priority; volume.weight = weight;
            return volume;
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
        static void BuildHouse() => DreamDresser.Build();

        /// <summary>The real house's dangers, drawn faintly. Shown while you peek (hold Q).</summary>
        static GameObject BuildGhostHouse()
        {
            var root = new GameObject("GhostHouse");
            var danger = Mat("GhostDanger", Palette.Danger.With(0.2f), ghost: true);
            var safe = Mat("GhostBed", Palette.Dream.With(0.35f), ghost: true);
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y);
                    if (House.HazardAt(t) != Hazard.None) Box("Danger " + House.HazardAt(t), root.transform, Grid.ToWorld(t, 0.05f), new Vector3(Grid.Size, 0.1f, Grid.Size), danger, false);
                    if (House.At(t) == 'b' || House.At(t) == 'c') Box("Bed", root.transform, Grid.ToWorld(t, 0.25f), new Vector3(Grid.Size, 0.5f, Grid.Size), safe, false);
                }
            root.SetActive(false);

            // the safe way home, drawn while peeking
            var path = new GameObject("PeekPath").AddComponent<PeekPath>();
            path.dotMaterial = DreamDresser.Fx("PeekDot", "fx_dot", (Palette.Dream * 2.5f).With(1f), additive: true);

            // ghost-lite (pack T10): the dangers and catches that matter, always on the dream floor
            var lite = new GameObject("GhostLite").AddComponent<GhostLite>();
            lite.hatch = DreamDresser.Fx("GhostHatch", "fx_hatch", Palette.Hazard.With(0.55f), additive: false);
            lite.dots = DreamDresser.Fx("GhostDots", "fx_dots", (Palette.Catch * 1.4f).With(1f), additive: true);
            lite.chevron = DreamDresser.Fx("GhostChevron", "fx_chevron", Palette.Bone.With(0.9f), additive: false);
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
            go.transform.position = Grid.ToWorld(new Tile(5, 3), 0.1f); // beside the stairwell, not in it
            var cc = go.AddComponent<CharacterController>();
            cc.height = PlayerCamera.EyeHeight + 0.15f; cc.radius = 0.3f; cc.center = Vector3.up * (PlayerCamera.EyeHeight + 0.15f) / 2; // Theo is nine

            var cam = new GameObject("View", typeof(Camera), typeof(AudioListener));
            cam.tag = "MainCamera";
            cam.transform.SetParent(go.transform, false);
            cam.transform.localPosition = Vector3.up * PlayerCamera.EyeHeight; // a child's eye: the x2 house looms (ch02 §8)
            var camera = cam.GetComponent<Camera>();
            camera.nearClipPlane = 0.05f; camera.fieldOfView = 59; // ≈ 90° horizontal at 16:9; ViewFeel applies the player's FOV setting
            camera.clearFlags = CameraClearFlags.SolidColor; camera.backgroundColor = RenderSettings.fogColor;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;

            var hand = new GameObject("Hand").transform;
            hand.SetParent(cam.transform, false);
            hand.localPosition = new Vector3(0.3f, -0.35f, 0.6f);

            var p = go.AddComponent<DreamPlayer>();
            p.view = cam.transform; p.hand = hand;

            // Theo's hockey stick (pack ch02 §4), built from boxes: taped blade, wooden shaft, two mittened hands
            var stick = new GameObject("Stick").transform;
            stick.SetParent(cam.transform, false);
            var wood = Mat("StickWood", new Color(0.72f, 0.52f, 0.32f), emission: 0.35f); // a touch of its own light: it must read in the dark
            var tape = Mat("StickTape", new Color(0.09f, 0.09f, 0.11f));
            var wrap = Mat("StickWrap", new Color(0.90f, 0.86f, 0.76f), emission: 0.45f);
            var mitten = Mat("Mitten", new Color(0.20f, 0.26f, 0.42f));
            void Part(string n, Vector3 at, Vector3 size, Material m)
            {
                var g = Box(n, stick, Vector3.zero, size, m, collider: false);
                g.transform.localPosition = at; g.transform.localRotation = Quaternion.identity;
                var r = g.GetComponent<Renderer>(); r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = true;
            }
            Part("Shaft", new Vector3(0, 0, 0.42f), new Vector3(0.022f, 0.026f, 1.15f), wood);
            Part("Knob", new Vector3(0, 0, -0.14f), new Vector3(0.032f, 0.034f, 0.05f), wrap);
            Part("Wrap", new Vector3(0, 0, 0.86f), new Vector3(0.026f, 0.03f, 0.1f), wrap);
            Part("Blade", new Vector3(-0.11f, -0.02f, 1.0f), new Vector3(0.26f, 0.075f, 0.018f), tape);
            Part("BladeTape", new Vector3(-0.11f, -0.02f, 1.0f), new Vector3(0.2f, 0.02f, 0.02f), wrap);
            Part("HandTop", new Vector3(0, -0.005f, -0.06f), new Vector3(0.06f, 0.06f, 0.075f), mitten);
            Part("HandLow", new Vector3(0, -0.005f, 0.24f), new Vector3(0.06f, 0.06f, 0.075f), mitten);
            var sv = stick.gameObject.AddComponent<StickView>(); sv.player = p;
            stick.localPosition = new Vector3(0.2f, -0.13f, 0.32f);

            var feel = cam.AddComponent<ViewFeel>();
            feel.player = p;
            feel.post = GameObject.Find("Post").GetComponent<Volume>();
            feel.danger = GameObject.Find("DangerVolume").GetComponent<Volume>();
            feel.peek = GameObject.Find("PeekVolume").GetComponent<Volume>();

            var fx = new GameObject("Fx").AddComponent<Fx>();
            fx.view = cam.transform;
            fx.glowMaterial = DreamDresser.Fx("FxGlow", "fx_dot", Color.white, additive: true, particles: true);
            fx.ringMaterial = DreamDresser.Fx("FxRing", "fx_ring", Color.white, additive: true, particles: true);
            fx.scrapMaterial = DreamDresser.Fx("FxScrap", "fx_scrap", Color.white, additive: false, particles: true);
            fx.smokeMaterial = DreamDresser.Fx("FxSmoke", "fx_mist", Color.white, additive: false, particles: true);
            return p;
        }

        static SleeperView BuildSleeper(GameObject ghost)
        {
            var glow = Mat("Sleeper", Palette.Sleeper.With(0.7f), ghost: true); // candle white (pack T11)
            var go = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            go.name = "Sleeper";
            Object.DestroyImmediate(go.GetComponent<Collider>());
            go.GetComponent<Renderer>().sharedMaterial = glow;
            go.transform.position = Grid.ToWorld(House.LoftBed, 1f);

            var line = new GameObject("Tether").AddComponent<LineRenderer>();
            line.positionCount = 3; line.sharedMaterial = Mat("Tether", Palette.Dream, emission: 1.6f);
            line.widthMultiplier = 1; line.widthCurve = new AnimationCurve(new Keyframe(0, 0f), new Keyframe(0.35f, 0.012f), new Keyframe(1, 0.03f)); // a thread from your hand, thicker at their end

            var arrow = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            arrow.name = "NextPush";
            Object.DestroyImmediate(arrow.GetComponent<Collider>());
            arrow.GetComponent<Renderer>().sharedMaterial = Mat("PushArrow", Palette.Danger, emission: 3f);

            var view = go.AddComponent<SleeperView>();
            view.tether = line; view.arrow = arrow.transform; view.ghostHouse = ghost;
            view.rig = Rig(go, "Sleeper", -1f);
            var candle = new GameObject("Candle").AddComponent<Light>(); // her own soft light, so she is never lost in the dark
            candle.type = LightType.Point; candle.color = Palette.Sleeper; candle.range = 3.2f; candle.intensity = 2.2f; candle.shadows = LightShadows.None;
            candle.transform.SetParent(go.transform, false); candle.transform.localPosition = new Vector3(0, 0.2f, 0.25f);
            view.candle = candle;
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
