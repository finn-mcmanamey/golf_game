// Imports characters dropped into Assets/Sleepwalker/Characters/<Name>/<Name>.fbx and wires their animations.
// Each FBX holds every clip as a take named "Armature|<clip>" (idle, walk, run, <move>_telegraph/_active/_recovery,
// hit, stagger, death). A clip may also come as its own file, <Name>_<clip>.fbx (the Meshy export layout).
using System.Collections.Generic;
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
        // Plain human rigs get a Humanoid avatar. Lodger (door bones), Reacher (stretching arms) and Mite stay Generic.
        static readonly string[] Humans = { "Sleeper", "Theo", "Bailiff" };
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
            var clips = m.defaultClipAnimations;
            foreach (var c in clips)
            {
                c.name = MeshyAnimators.ClipName(c.takeName);
                c.loopTime = Loops.Contains(c.name);
                c.lockRootPositionXZ = true; // gameplay moves the body, never the clip
            }
            m.clipAnimations = clips;
        }
    }

    public static class MeshyAnimators
    {
        const string Folder = "Assets/Sleepwalker/Characters";

        /// <summary>"Armature|grab_active" → "grab_active".</summary>
        public static string ClipName(string take) => take.Substring(take.LastIndexOf('|') + 1).ToLower();

        /// <summary>The model prefab for a character, with its generated animator, or null if none is imported yet.</summary>
        public static GameObject ModelFor(string name) =>
            AssetDatabase.LoadAssetAtPath<GameObject>($"{Folder}/{name}/{name}.prefab");

        [MenuItem("Sleepwalker/Wire Characters")]
        public static void CreateAll()
        {
            if (!AssetDatabase.IsValidFolder(Folder)) return;
            foreach (var dir in AssetDatabase.GetSubFolders(Folder)) Wire(Path.GetFileName(dir), dir);
            AssetDatabase.SaveAssets();
        }

        // Which clips play for each animator state, best match first.
        static readonly (string state, string[] wants)[] Actions =
        {
            ("Telegraph", new[] { "*_telegraph" }),
            ("Attack", new[] { "*_active" }),
            ("Hit", new[] { "pushed_light", "hit" }),
            ("Stagger", new[] { "stagger", "stagger_*" }),
            ("Die", new[] { "death", "die" }),
        };

        static void Wire(string name, string dir)
        {
            var model = AssetDatabase.LoadAssetAtPath<GameObject>($"{dir}/{name}.fbx");
            if (!model) { Debug.LogWarning($"Sleepwalker: {dir} has no {name}.fbx, skipped"); return; }
            var clips = Clips(dir);

            var ctrl = AnimatorController.CreateAnimatorControllerAtPath($"{dir}/{name}.controller");
            ctrl.AddParameter("Speed", AnimatorControllerParameterType.Float);
            foreach (var (state, _) in Actions) ctrl.AddParameter(state, AnimatorControllerParameterType.Trigger);
            var sm = ctrl.layers[0].stateMachine;

            // walking pace blends idle → walk → run by Speed (metres per second)
            var loco = ctrl.CreateBlendTreeInController("Locomotion", out var tree);
            tree.blendParameter = "Speed";
            foreach (var (clip, at) in new[] { ("idle", 0f), ("walk", 1.5f), ("run", 5f) })
                if (Find(clips, clip) is { } c) tree.AddChild(c, at);
            sm.defaultState = loco;

            foreach (var (trigger, wants) in Actions)
            {
                var c = wants.Select(w => Find(clips, w)).FirstOrDefault(x => x != null);
                if (c == null) continue;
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
            Debug.Log($"Sleepwalker: wired {name}: {clips.Count} clips, {tree.children.Length} in locomotion");
        }

        /// <summary>Every clip in the folder, from the model's takes and any per-clip files, by clip name.</summary>
        static Dictionary<string, AnimationClip> Clips(string dir)
        {
            var all = new Dictionary<string, AnimationClip>();
            foreach (var guid in AssetDatabase.FindAssets("t:Model", new[] { dir }))
            {
                var path = AssetDatabase.GUIDToAssetPath(guid);
                string file = Path.GetFileNameWithoutExtension(path).ToLower();
                string single = file.Contains('_') ? file.Substring(file.IndexOf('_') + 1) : null; // <Name>_<clip>.fbx
                foreach (var c in AssetDatabase.LoadAllAssetsAtPath(path).OfType<AnimationClip>())
                    if (!c.name.StartsWith("__preview__")) all[single ?? ClipName(c.name)] = c;
            }
            return all;
        }

        /// <summary>A clip by exact name, or "*_suffix" / "prefix_*" for the first match.</summary>
        static AnimationClip Find(Dictionary<string, AnimationClip> clips, string want)
        {
            IEnumerable<KeyValuePair<string, AnimationClip>> hits =
                want.StartsWith("*") ? clips.Where(kv => kv.Key.EndsWith(want.Substring(1))) :
                want.EndsWith("*") ? clips.Where(kv => kv.Key.StartsWith(want.Substring(0, want.Length - 1))) :
                clips.Where(kv => kv.Key == want);
            return hits.OrderBy(kv => kv.Key).Select(kv => kv.Value).FirstOrDefault();
        }
    }
}
