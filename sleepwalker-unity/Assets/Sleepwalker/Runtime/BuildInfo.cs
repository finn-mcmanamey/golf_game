// Which build is this? Read from StreamingAssets/build_info.json, which the build step writes (T-BLD-002-2),
// so a screenshot or bug report always says exactly what code it came from.
using System;
using System.IO;
using UnityEngine;

namespace Sleepwalker
{
    [Serializable]
    public sealed class BuildInfo
    {
        public string version = "dev";
        public string commit = "editor";
        public bool dirty;
        public string built = "";

        static BuildInfo current;
        public static BuildInfo Current => current ??= Load();

        /// <summary>Short label for the title screen, e.g. "v0.1.0+48b3418".</summary>
        public string Label => $"v{version}+{commit}{(dirty ? "*" : "")}";

        static BuildInfo Load()
        {
            var path = Path.Combine(Application.streamingAssetsPath, "build_info.json");
            try
            {
                if (File.Exists(path)) return JsonUtility.FromJson<BuildInfo>(File.ReadAllText(path));
            }
            catch (Exception e) { Debug.LogWarning("build_info.json unreadable: " + e.Message); }
            return new BuildInfo { version = Application.version };
        }
    }
}
