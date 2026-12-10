// Builds the rules-core preview scene (CoreNight.unity) and, from the command line, its own Windows player, so the
// tuned Home 1 can be played without touching the main game. Menu: Sleepwalker > Build Rules Preview.
// CLI: -executeMethod Sleepwalker.EditorTools.CoreNightSceneBuilder.BuildFromCli
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Sleepwalker.EditorTools
{
    public static class CoreNightSceneBuilder
    {
        const string Root = "Assets/Sleepwalker", ScenePath = Root + "/Scenes/CoreNight.unity", MatPath = Root + "/Materials/CoreNightBase.mat";
        const string Rules = Root + "/Content/Homes/H01_Unsent/Rules/";

        [MenuItem("Sleepwalker/Build Rules Preview")]
        public static void Build()
        {
            System.IO.Directory.CreateDirectory(Root + "/Scenes"); System.IO.Directory.CreateDirectory(Root + "/Materials");
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var cam = new GameObject("Main Camera", typeof(Camera)); cam.tag = "MainCamera";
            var c = cam.GetComponent<Camera>(); c.nearClipPlane = 0.05f; c.clearFlags = CameraClearFlags.SolidColor; c.backgroundColor = Palette.Night;
            var light = new GameObject("Moon", typeof(Light)).GetComponent<Light>();
            light.type = LightType.Directional; light.color = Palette.Moon; light.intensity = 1.2f; light.transform.rotation = Quaternion.Euler(50, 30, 0);
            RenderSettings.ambientLight = Palette.Moon * 0.35f;

            var mat = AssetDatabase.LoadAssetAtPath<Material>(MatPath);
            if (mat == null) { mat = new Material(Shader.Find("Universal Render Pipeline/Lit")); AssetDatabase.CreateAsset(mat, MatPath); }

            var game = new GameObject("CoreNightGame").AddComponent<CoreNightGame>();
            game.houseTxt = AssetDatabase.LoadAssetAtPath<TextAsset>(Rules + "house.txt");
            game.homeJson = AssetDatabase.LoadAssetAtPath<TextAsset>(Rules + "home.json");
            game.nightsJson = AssetDatabase.LoadAssetAtPath<TextAsset>(Rules + "nights.json");
            game.tuneJson = AssetDatabase.LoadAssetAtPath<TextAsset>(Root + "/Content/Shared/Rules/tune.json");
            game.baseMaterial = mat;
            // the HUD: the main game's panel settings (made by Build Night Scene); text is added in code
            var panel = AssetDatabase.LoadAssetAtPath<UnityEngine.UIElements.PanelSettings>(Root + "/UI/HudPanel.asset");
            if (panel == null) { panel = ScriptableObject.CreateInstance<UnityEngine.UIElements.PanelSettings>(); AssetDatabase.CreateAsset(panel, Root + "/UI/CoreNightPanel.asset"); }
            game.hud = game.gameObject.AddComponent<UnityEngine.UIElements.UIDocument>();
            game.hud.panelSettings = panel;

            EditorSceneManager.SaveScene(scene, ScenePath);
            Debug.Log("Sleepwalker: built " + ScenePath);
        }

        public static void BuildFromCli()
        {
            Build();
            var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = new[] { ScenePath },
                locationPathName = "Builds/RulesPreview/Sleepwalker-Rules.exe",
                target = BuildTarget.StandaloneWindows64,
            });
            Debug.Log("Sleepwalker rules preview build: " + report.summary.result);
            if (report.summary.result != UnityEditor.Build.Reporting.BuildResult.Succeeded) EditorApplication.Exit(1);
        }
    }
}
