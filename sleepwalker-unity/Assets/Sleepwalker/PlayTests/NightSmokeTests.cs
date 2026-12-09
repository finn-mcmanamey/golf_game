// Pack T12 (PlayMode): the real Night scene runs, a blow lands, and the playtest CSV gets its header and a push row.
// Progress is frozen first, so a test run never changes the player's real save.
using System.Collections;
using System.IO;
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;
using UnityEngine.TestTools;
using Grid = Sleepwalker.Grid;

public class NightSmokeTests
{
    string folder;

    [SetUp] public void Freeze()
    {
        Progress.Frozen = true;
        folder = Path.Combine(Path.GetTempPath(), "sleepwalker-playtests-" + System.Guid.NewGuid().ToString("N"));
        PlaytestLog.Folder = folder;
    }

    [TearDown] public void Thaw()
    {
        PlaytestLog.Folder = null;
        Time.timeScale = 1;
        try { Directory.Delete(folder, true); } catch (IOException) { }
    }

    [UnityTest] public IEnumerator ANightWritesThePlaytestLog()
    {
#if UNITY_EDITOR
        yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
            "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
        yield return null; yield return null;
        var d = NightDirector.I;
        Assert.IsNotNull(d, "the director woke");
        d.Begin();
        yield return null;
        Assert.AreEqual(Phase.Night, d.Phase, "the night began");

        // pick a shove that doesn't end the night, so the scene stays up
        Vector3 safe = Vector3.zero;
        foreach (var dir in Tile.Dirs)
        {
            var w = Grid.ToWorldDir(dir);
            if (Forecast.Describe(d.House, dir, 1, Grid.Fallback(w)).kind != Notch.Hazard) { safe = w; break; }
        }
        Assert.AreNotEqual(Vector3.zero, safe, "some way is safe from her bed");
        d.BlowLanded(safe, 1, false);
        for (int i = 0; i < 10; i++) yield return null;

        var log = Object.FindAnyObjectByType<PlaytestLog>();
        Assert.IsNotNull(log, "the scene carries the probe");
        Assert.IsTrue(File.Exists(log.FilePath), "the CSV exists");
        var lines = File.ReadAllLines(log.FilePath);
        Assert.AreEqual(PlaytestRows.Header, lines[0]);
        Assert.IsTrue(System.Array.Exists(lines, l => l.Contains(",push,")), "at least one push row:\n" + string.Join("\n", lines));
    }
}