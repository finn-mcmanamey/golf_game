// Imports Meshy characters dropped into Assets/Sleepwalker/Characters/<Name>/ and wires their animations.
// Convention (matches the Meshy export): <Name>.fbx is the rigged model; <Name>_<clip>.fbx holds one animation,
// where <clip> is idle, walk, run, telegraph, attack, hit, stagger or die. Humans get a Humanoid rig so clips can be shared later.
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Animations;
using UnityEngine;

namespace Sleepwalker.EditorTools
{
    public class MeshyImport : AssetPostprocessor
    {
        const string Folder = "Assets/Sleepwalker/Characters/";
        static readonly string[] Humans = { "Sleeper", "Theo" };
        static readonly string[] Loops = { "idle", "walk", "run" };

        void OnPreprocessModel()
        {
            if (!assetPath.StartsWith(Folder) || assetImporter is not ModelImporter m) return;
            string who = assetPath.Substring(Folder.Length).Split('/')[0];
            m.animationType = Humans.Contains(who) ? ModelImporterAnimationType.Human : ModelImporterAnimationType.Generic;
            m.globalScale = 1; m.useFileScale = true;
            m.materialImportMode = ModelImporterMaterialImportMode.ImportStandard;
        }

        void OnPreprocessAnimation()
        {
            if (!assetPath.StartsWith(Folder) || assetImporter is not ModelImporter m) return;
            string file = Path.GetFileNameWithoutExtension(assetPath).ToLower();
            bool loop = Loops.Any(l => file.EndsWith("_" + l));
            var clips = m.defaultClipAnimations;
            foreach (var c in clips) { c.loopTime = loop; c.lockRootPositionXZ = true; } // gameplay moves the body, not the clip
            m.clipAnimations = clips;
        }
    }

    public static class MeshyAnimators
    {
        const string Folder = "Assets/Sleepwalker/Characters";

        /// <summary>The model prefab for a character, with its generated animator, or null if none is imported yet.</summary>
        public static GameObject ModelFor(string name) =>
            AssetDatabase.LoadAssetAtPath<GameObject>($"{Folder}/{name}/{name}.prefab");

        [MenuItem("Sleepwalker/Wire Meshy Characters")]
        public static void CreateAll()
        {
            if (!AssetDatabase.IsValidFolder(Folder)) return;
            foreach (var dir in AssetDatabase.GetSubFolders(Folder)) Wire(Path.GetFileName(dir), dir);
            AssetDatabase.SaveAssets();
        }

        static void Wire(string name, string dir)
        {
            var model = AssetDatabase.LoadAssetAtPath<GameObject>($"{dir}/{name}.fbx");
            if (!model) { Debug.LogWarning($"Sleepwalker: {dir} has no {name}.fbx, skipped"); return; }

            var ctrl = AnimatorController.CreateAnimatorControllerAtPath($"{dir}/{name}.controller");
            ctrl.AddParameter("Speed", AnimatorControllerParameterType.Float);
            foreach (var t in new[] { "Telegraph", "Attack", "Hit", "Stagger", "Die" }) ctrl.AddParameter(t, AnimatorControllerParameterType.Trigger);
            var sm = ctrl.layers[0].stateMachine;

            // walking pace blends idle → walk → run by Speed (metres per second)
            var loco = ctrl.CreateBlendTreeInController("Locomotion", out var tree);
            tree.blendParameter = "Speed";
            foreach (var (clip, at) in new[] { ("idle", 0f), ("walk", 1.5f), ("run", 5f) })
                if (Clip(dir, name, clip) is { } c) tree.AddChild(c, at);
            sm.defaultState = loco;

            foreach (var trigger in new[] { "Telegraph", "Attack", "Hit", "Stagger", "Die" })
            {
                var c = Clip(dir, name, trigger.ToLower());
                if (!c) continue;
                var state = sm.AddState(trigger);
                state.motion = c;
                var enter = sm.AddAnyStateTransition(state);
                enter.AddCondition(AnimatorConditionMode.If, 0, trigger);
                enter.duration = 0.05f; enter.canTransitionToSelf = false;
                if (trigger != "Die") { var back = state.AddTransition(loco); back.hasExitTime = true; back.exitTime = 0.9f; }
            }

            var go = (GameObject)PrefabUtility.InstantiatePrefab(model);
            var animator = go.GetComponent<Animator>();
            if (!animator) animator = go.AddComponent<Animator>();
            animator.runtimeAnimatorController = ctrl;
            animator.applyRootMotion = false;
            PrefabUtility.SaveAsPrefabAsset(go, $"{dir}/{name}.prefab");
            Object.DestroyImmediate(go);
            Debug.Log($"Sleepwalker: wired {name} with {tree.children.Length} locomotion clips");
        }

        static AnimationClip Clip(string dir, string name, string clip) =>
            AssetDatabase.LoadAllAssetsAtPath($"{dir}/{name}_{clip}.fbx").OfType<AnimationClip>()
                .FirstOrDefault(c => !c.name.StartsWith("__preview__"));
    }
}
