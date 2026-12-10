// After every player build, write build_info.json (version, commit, build time) into the player's StreamingAssets,
// so the title screen and bug reports name the exact build (pack P002, T-BLD-002-2). Written into the build output,
// not Assets/, so building never dirties the repo.
using System;
using System.Diagnostics;
using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace Sleepwalker.EditorTools
{
    public sealed class BuildStamp : IPostprocessBuildWithReport
    {
        public int callbackOrder => 0;

        public void OnPostprocessBuild(BuildReport report)
        {
            if (report.summary.platform != BuildTarget.StandaloneWindows64 && report.summary.platform != BuildTarget.StandaloneWindows) return;
            var exe = report.summary.outputPath;
            var dataDir = Path.Combine(Path.GetDirectoryName(exe), Path.GetFileNameWithoutExtension(exe) + "_Data", "StreamingAssets");
            Directory.CreateDirectory(dataDir);
            var info = new Sleepwalker.BuildInfo
            {
                version = PlayerSettings.bundleVersion,
                commit = Git("rev-parse --short HEAD") ?? "unknown",
                dirty = !string.IsNullOrEmpty(Git("status --porcelain --untracked-files=no -- .")),
                built = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ"),
            };
            File.WriteAllText(Path.Combine(dataDir, "build_info.json"), JsonUtility.ToJson(info, true));
            UnityEngine.Debug.Log($"Sleepwalker build stamp: {info.Label}");
        }

        /// <summary>Runs git in the project folder; null if git isn't available.</summary>
        static string Git(string args)
        {
            foreach (var exe in new[] { "git", @"C:\Program Files\Git\cmd\git.exe" })
            {
                try
                {
                    using var p = Process.Start(new ProcessStartInfo(exe, args)
                    {
                        RedirectStandardOutput = true, UseShellExecute = false, CreateNoWindow = true,
                        WorkingDirectory = Directory.GetCurrentDirectory(),
                    });
                    var output = p.StandardOutput.ReadToEnd().Trim();
                    p.WaitForExit();
                    if (p.ExitCode == 0) return output;
                }
                catch (Exception) { /* try the next git */ }
            }
            return null;
        }
    }
}
