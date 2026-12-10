// experiment/bodyguard: nightmares go for Wren and shove her when they reach her; hits on Theo hurt him, never her.
using System.Collections;
using System.IO;
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;
using UnityEngine.TestTools;
using Grid = Sleepwalker.Grid;

public class BodyguardPlayTests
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
        PlaytestLog.Folder = null; Time.timeScale = 1;
        try { Directory.Delete(folder, true); } catch (IOException) { }
    }

    static IEnumerator Night()
    {
#if UNITY_EDITOR
        yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
            "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
        yield return null; yield return null;
        NightDirector.I.Begin();
    }

    [UnityTest] public IEnumerator AHitOnTheoNeverMovesHer()
    {
        Assert.IsTrue(NightDirector.Bodyguard, "this branch plays the bodyguard rule");
        yield return Night();
        var d = NightDirector.I;
        float until = Time.realtimeSinceStartup + 15f;
        while (d.Nightmares.Count == 0 && Time.realtimeSinceStartup < until) { if (d.DreamSpeed > 0) Time.timeScale = 8f; yield return null; }
        Time.timeScale = 1;
        Assert.Greater(d.Nightmares.Count, 0, "a nightmare arrived");
        int pushes = d.House.Pushes; var body = d.House.Body; float hp = d.player.Hp;
        d.player.TakeBlow(d.Nightmares[0], 4, 1, false);
        Assert.Less(d.player.Hp, hp, "it hurts you");
        for (int i = 0; i < 100; i++) { d.player.DebugClearIframes(); d.player.TakeBlow(d.Nightmares[0], 4, 1, i % 2 == 0); } // T17: 100 blows, light and heavy
        Assert.AreEqual(pushes, d.House.Pushes, "but she doesn't move");
        Assert.AreEqual(body, d.House.Body);
    }

    [UnityTest] public IEnumerator LeftAloneTheyReachHer()
    {
        yield return Night();
        var d = NightDirector.I;
        d.player.transform.position += Vector3.up * 0; // nobody at the keys: Theo stands where the night put him
        float until = Time.realtimeSinceStartup + 20f;
        while (d.House.Pushes == 0 && d.Phase == Phase.Night && Time.realtimeSinceStartup < until) { if (d.DreamSpeed > 0) Time.timeScale = 8f; yield return null; }
        Time.timeScale = 1;
        Assert.Greater(d.House.Pushes, 0, "a nightmare reached her and shoved her");
    }

    // T17: every pursuer draws a want-line to her; loiterers and ones fighting Theo draw none; never more than the cap go for her
    [UnityTest] public IEnumerator EveryPursuerHasAWantLineAndNoLoitererDoes()
    {
        yield return Night();
        var d = NightDirector.I;
        bool sawPursuer = false;
        // The test resumes after Update and before LateUpdate, so the lines on screen are the ones LateUpdate drew last
        // frame, from last frame's state. Compare against that state, recorded a frame ago; comparing against this
        // frame's state failed whenever a pursue token changed hands in between (about one run in three).
        // A nightmare only judged once it has been through a whole frame (its line exists and has been drawn).
        var wasPursuing = new System.Collections.Generic.Dictionary<Nightmare, bool>();
        float until = Time.realtimeSinceStartup + 12f;
        while (Time.realtimeSinceStartup < until && d.Phase == Phase.Night)
        {
            if (d.DreamSpeed > 0) Time.timeScale = 4f;
            yield return null;
            foreach (var kv in wasPursuing)
                if (kv.Key && !kv.Key.GetComponent<WantLine>().Bursting) // a shove's burst may show briefly on any attacker
                    Assert.AreEqual(kv.Value, kv.Key.GetComponent<WantLine>().Showing, "a line exactly when it goes for her");
            int pursuing = 0;
            wasPursuing.Clear();
            foreach (var n in d.Nightmares)
            {
                if (!n) continue;
                var line = n.GetComponent<WantLine>();
                Assert.IsNotNull(line, "every nightmare carries a want-line");
                if (n.Pursuing) { pursuing++; sawPursuer = true; }
                if (line.Showing || !n.Pursuing) wasPursuing[n] = n.Pursuing; // started (or not pursuing): judge it next frame
            }
            Assert.LessOrEqual(pursuing, Sleepwalker.Bodyguard.Pursuers(NightDirector.NightNumber), "the pursuit cap");
        }
        Time.timeScale = 1;
        Assert.IsTrue(sawPursuer, "one went for her");
    }

    [UnityTest] public IEnumerator TheThreatIsMeasuredToHerNotToYou()
    {
        yield return Night();
        var d = NightDirector.I;
        float until = Time.realtimeSinceStartup + 15f;
        while (d.Nightmares.Count == 0 && Time.realtimeSinceStartup < until) { if (d.DreamSpeed > 0) Time.timeScale = 8f; yield return null; }
        Time.timeScale = 1;
        var n = d.Nightmares[0];
        var her = Grid.ToWorld(d.House.Body, n.transform.position.y);
        n.transform.position = her + Vector3.right * Grid.Size;
        float near = n.Eta(her + Vector3.right * 20f);
        Assert.AreEqual(near, n.Eta(her), 1e-4f, "where you stand doesn't change how close it is to her");
        n.transform.position = her + Vector3.right * Grid.Size * 8;
        Assert.Less(near, n.Eta(her), "the one beside her is the bigger threat");
    }
}