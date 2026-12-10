// Pack T12 (PlayMode): the real Night scene runs, a blow lands, and the playtest CSV gets its header and a push row.
// Progress is frozen first, so a test run never changes the player's real save.
using System.Collections;
using System.IO;
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;
using UnityEngine.TestTools;
using UnityEngine.UIElements;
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

    // Pack T16: the focused Begin/Continue button, pressed once, hands over control (no second screen)
    [UnityTest] public IEnumerator BeginReachesControlInOnePress()
    {
        // an earlier test began a night, and a reload then skips the title: show it again, as Quit to title does
        typeof(NightDirector).GetField("introSeen", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static).SetValue(null, false);
#if UNITY_EDITOR
        yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
            "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
        yield return null; yield return null;
        var d = NightDirector.I;
        Assert.AreEqual(Phase.Intro, d.Phase);
        var btn = Object.FindAnyObjectByType<UIDocument>().rootVisualElement.Q<Button>("btnBegin");
        Assert.IsNotNull(btn);
        using (var e = NavigationSubmitEvent.GetPooled()) { e.target = btn; btn.SendEvent(e); }
        yield return null;
        Assert.AreEqual(Phase.Night, d.Phase, "one press from the menu to control");
    }

    // Playtest 2026-12-10: one Enter on the dawn card reached the shortcut and the focused "Next night" button in the
    // same frame; both called Restart and night 2 was skipped. Leaving a night must happen once.
    [UnityTest] public IEnumerator OneEnterOnTheDawnCardMovesOnOneNight()
    {
#if UNITY_EDITOR
        yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
            "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
        yield return null; yield return null;
        var d = NightDirector.I;
        int keep = NightDirector.NightNumber;
        try
        {
            d.Begin();
            d.House.Finish(Outcome.Dawn);
            yield return null; // the director sees the outcome and shows the dawn card
            Assert.AreEqual(Phase.Over, d.Phase);
            int before = NightDirector.NightNumber;
            // a test scene isn't in the build list, so the one reload logs this; a second reload would log it twice and fail
            LogAssert.Expect(LogType.Error, new System.Text.RegularExpressions.Regex("Cannot load scene"));
            d.Restart(); d.Restart(); // the shortcut and the focused button, same frame
            Assert.AreEqual(before + 1, NightDirector.NightNumber, "one press, one night");
            d.TryAgain(); d.LetMorningCome();
            Assert.AreEqual(before + 1, NightDirector.NightNumber, "nothing else may act once the night is leaving");
            yield return null; yield return null;
            LogAssert.NoUnexpectedReceived();
        }
        finally { NightDirector.NightNumber = keep; }
    }

    // Robustness: a minute and more of night 1, untouched, at 8x: Unsent arrive, wind up, hit, cards open and close,
    // the one catch holds. Any exception logged on the way fails the test.
    [UnityTest] public IEnumerator NightOneRunsCleanlyWithNobodyAtTheKeys()
    {
#if UNITY_EDITOR
        yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
            "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
        yield return null; yield return null;
        var d = NightDirector.I;
        d.Begin();
        float until = Time.realtimeSinceStartup + 14f;
        while (Time.realtimeSinceStartup < until && d.Phase == Phase.Night)
        {
            if (d.DreamSpeed > 0) Time.timeScale = 8f; // a chime card holds the dream at 0: leave that alone
            yield return null;
        }
        Time.timeScale = 1;
        // decision B: the dream catches her once; after that night 1 can be lost, but never before the catch is spent
        if (d.Phase == Phase.Over) Assert.AreEqual(0, d.House.Graces, "she only falls once the dream's one catch is spent");
        else Assert.Greater(d.Tick, 60 * 60, "the clock ran past the first minute");
    }

    // N25 on a real night 3: she murmurs before she walks, the warning clears after the step, nothing throws
    [UnityTest] public IEnumerator NightThreeWarnsBeforeEachDrift()
    {
        typeof(NightDirector).GetField("progressLoaded", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static).SetValue(null, true);
        int keep = NightDirector.NightNumber; NightDirector.NightNumber = 3;
        try
        {
#if UNITY_EDITOR
            yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
                "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
            yield return null; yield return null;
            var d = NightDirector.I;
            int warns = 0, drifts = 0, warnsAtFirstDrift = -1;
            d.Cued += c => { if (c == Cue.DriftWarn) warns++; if (c == Cue.Drift) { drifts++; if (warnsAtFirstDrift < 0) warnsAtFirstDrift = warns; } };
            d.Begin();
            float until = Time.realtimeSinceStartup + 12f;
            while (Time.realtimeSinceStartup < until && d.Phase == Phase.Night && drifts == 0)
            {
                foreach (var n in d.Nightmares) if (n) Object.Destroy(n.gameObject); // nobody hits her: this test is about the drift alone
                Time.timeScale = 8f; yield return null;
            }
            Time.timeScale = 1;
            if (d.Phase != Phase.Night && drifts == 0) Assert.Inconclusive("the night ended before her first step: nothing to check");
            Assert.Greater(drifts, 0, "she sleepwalked within the first ~90 s");
            Assert.AreEqual(1, warnsAtFirstDrift, "exactly one murmur came before her first step");
            Assert.IsNull(d.DriftNext, "the warning clears once she has stepped");
        }
        finally { NightDirector.NightNumber = keep; }
    }

    // ch12 §5.7 + the review fix: the chime saves a checkpoint, and reopening (or Quit to title) resumes at that hour
    [UnityTest] public IEnumerator ContinueResumesAtTheLastChime()
    {
        var flags = System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static;
        try
        {
#if UNITY_EDITOR
            yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
                "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
            yield return null; yield return null;
            var d = NightDirector.I;
            Assume.That(d.Script, Is.Not.Null, "night 1 runs on the hour script");
            d.Begin();
            d.DebugJumpTo(d.Script.HourTicks - 30); // half a second before the first chime
            float until = Time.realtimeSinceStartup + 5f;
            while (Time.realtimeSinceStartup < until && d.Hour == 0) yield return null;
            Assert.AreEqual(1, d.Hour, "the clock struck");
            var saved = Progress.Hour;
            Assert.IsTrue(saved.HasValue, "the chime kept a checkpoint");
            Assert.AreEqual(d.HourStart.tick, saved.Value.Tick);

            // as if the game were closed and opened again (Quit to title does the same)
            typeof(NightDirector).GetField("progressLoaded", flags).SetValue(null, false);
            typeof(NightDirector).GetField("introSeen", flags).SetValue(null, false);
            typeof(NightDirector).GetField("resumeWhileFrozen", flags).SetValue(null, true);
            Time.timeScale = 1;
#if UNITY_EDITOR
            yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
                "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
            yield return null; yield return null;
            d = NightDirector.I;
            d.Begin();
            yield return null;
            Assert.AreEqual(1, d.Hour, "Continue starts in hour 2, not hour 1");
            Assert.GreaterOrEqual(d.Tick, saved.Value.Tick);
        }
        finally { Progress.ClearHour(); Time.timeScale = 1; typeof(NightDirector).GetField("resumeWhileFrozen", flags).SetValue(null, false); }
    }

    // Pack T13 PauseStopsTheNight: the clock holds over 60 frames, the cursor is freed, the journal counts the rules seen
    [UnityTest] public IEnumerator PauseStopsTheNight()
    {
#if UNITY_EDITOR
        yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
            "Assets/Sleepwalker/Scenes/Night.unity", new UnityEngine.SceneManagement.LoadSceneParameters(UnityEngine.SceneManagement.LoadSceneMode.Single));
#endif
        yield return null; yield return null;
        var d = NightDirector.I;
        d.Begin();
        for (int i = 0; i < 10; i++) yield return null;
        d.Pause();
        yield return null;
        Assert.AreEqual(Phase.Paused, d.Phase);
        int tick = d.Tick;
        for (int i = 0; i < 60; i++) yield return null;
        Assert.AreEqual(tick, d.Tick, "the night clock holds while paused");
        Assert.AreNotEqual(CursorLockMode.Locked, UnityEngine.Cursor.lockState, "the cursor is free on the journal");
        int seen = 0; for (int r = 1; r <= RuleBook.Taught; r++) if (Progress.HasSeenRule(r)) seen++;
        var count = Object.FindAnyObjectByType<UIDocument>().rootVisualElement.Q<Label>("rulesCount");
        Assert.AreEqual($"{seen} OF {RuleBook.Taught} TONIGHT", count.text);
        d.Resume();
        float until = Time.realtimeSinceStartup + 2f; // wait on real time, not a frame count: fast frames may not reach a tick
        while (d.Tick <= tick && Time.realtimeSinceStartup < until) yield return null;
        Assert.Greater(d.Tick, tick, "and runs again on resume");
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