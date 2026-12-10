// Every night reloads the Night scene, and a single-scene load unloads every asset nothing else holds, so each night
// paid again for loading models, textures and shaders: a 1-2.5 s freeze in the first ticks (agent playtest, 10 Dec).
// This keeps one object alive across loads that holds the scene's assets, so later nights reuse them,. Drawing only: it never touches rules.
using System.Collections.Generic;
using UnityEngine;

namespace Sleepwalker
{
    public class AssetKeeper : MonoBehaviour
    {
        static AssetKeeper kept;
        readonly HashSet<Object> held = new();
        [SerializeField] List<Object> holding = new(); // a serialized list: the unloader always walks these, so they stay

        /// <summary>How many assets are held across scene loads (the PlayMode smoke test reads it).</summary>
        public static int Held => kept ? kept.held.Count : 0;

        /// <summary>Called once per night: the first call creates the keeper; every call adds new assets.</summary>
        public static void KeepSceneAssets()
        {
            if (!kept)
            {
                kept = new GameObject("AssetKeeper").AddComponent<AssetKeeper>();
                DontDestroyOnLoad(kept.gameObject);
            }
            foreach (var r in FindObjectsByType<Renderer>(FindObjectsInactive.Include, FindObjectsSortMode.None))
                foreach (var m in r.sharedMaterials) Hold(m, true);
            foreach (var f in FindObjectsByType<MeshFilter>(FindObjectsInactive.Include, FindObjectsSortMode.None)) kept.held.Add(f.sharedMesh);
            foreach (var s in FindObjectsByType<SkinnedMeshRenderer>(FindObjectsInactive.Include, FindObjectsSortMode.None)) kept.held.Add(s.sharedMesh);
            foreach (var a in FindObjectsByType<Animator>(FindObjectsInactive.Include, FindObjectsSortMode.None)) { kept.held.Add(a.runtimeAnimatorController); kept.held.Add(a.avatar); }
            foreach (var a in FindObjectsByType<AudioSource>(FindObjectsInactive.Include, FindObjectsSortMode.None)) kept.held.Add(a.clip);
            kept.held.Remove(null);
            foreach (var o in kept.held) if (!kept.holding.Contains(o)) kept.holding.Add(o);
        }

        static void Hold(Material m, bool withTextures)
        {
            if (!m || m.name.EndsWith("(Instance)") || !kept.held.Add(m) || !withTextures) return; // per-night copies are not kept
            foreach (var id in m.GetTexturePropertyNameIDs()) { var t = m.GetTexture(id); if (t) kept.held.Add(t); }
        }
    }
}
