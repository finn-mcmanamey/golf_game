// Takes one screenshot of the built game and quits, for checking the look without a person at the keyboard.
// Does nothing unless the player is started with -shot. Example:
//   Sleepwalker.exe -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -shot C:\shots\night.png -shotMode night -shotAt 6 -shotTile 5,3 -shotLook 60,5
// Modes: intro (the title card), night (playing), peek (holding Q), dawn and lost (the end screens), pause.
using System;
using System.Collections;
using System.Globalization;
using UnityEngine;

namespace Sleepwalker
{
    public class DevShot : MonoBehaviour
    {
        /// <summary>True when the player was started to take a screenshot: such runs never resume a saved hour.</summary>
        public static bool Active => Array.IndexOf(Environment.GetCommandLineArgs(), "-shot") >= 0;

        IEnumerator Start()
        {
            var args = Environment.GetCommandLineArgs();
            string Arg(string name) { int i = Array.IndexOf(args, name); return i >= 0 && i + 1 < args.Length ? args[i + 1] : null; }
            string path = Arg("-shot");
            if (path == null) yield break;
            string mode = Arg("-shotMode") ?? "night";
            float at = float.Parse(Arg("-shotAt") ?? "5", CultureInfo.InvariantCulture);

            yield return null;
            var d = NightDirector.I;
            if (mode != "intro" && mode != "settings") d.Begin();
            if (Arg("-shotTile") is { } tile)
            {
                var xy = tile.Split(',');
                var p = d.player;
                var cc = p.GetComponent<CharacterController>();
                cc.enabled = false;
                p.transform.position = Grid.ToWorld(new Tile(int.Parse(xy[0]), int.Parse(xy[1])), 0.1f);
                cc.enabled = true;
            }
            if (Arg("-shotTick") is { } jump) d.DebugJumpTo(int.Parse(jump, CultureInfo.InvariantCulture));
            if (Arg("-shotBody") is { } body) // put the Sleeper somewhere specific
            {
                var xy = body.Split(',');
                d.House.Body = new Tile(int.Parse(xy[0]), int.Parse(xy[1]));
            }
            if (Arg("-shotLook") is { } look)
            {
                var yp = look.Split(',');
                d.player.Face(float.Parse(yp[0], CultureInfo.InvariantCulture), float.Parse(yp[1], CultureInfo.InvariantCulture));
                d.player.lookSpeed = 0; // hold the framing still
            }

            // measure the frame rate while we wait, so a slow change shows up in the log
            int frames = 0; float t0 = Time.realtimeSinceStartup, worst = 0;
            float speed = float.Parse(Arg("-shotSpeed") ?? "1", CultureInfo.InvariantCulture); // fast-forward the night to a later moment
            while (Time.realtimeSinceStartup - t0 < at)
            {
                frames++; worst = Mathf.Max(worst, Time.unscaledDeltaTime);
                if (speed != 1 && d.Phase == Phase.Night && Time.timeScale >= 1) Time.timeScale = speed;
                yield return null;
            }
            if (d.Phase == Phase.Night) Time.timeScale = 1;
            Debug.Log($"Sleepwalker perf: {frames / at:0} fps average, worst frame {worst * 1000:0} ms ({Screen.width}x{Screen.height}, {SystemInfo.graphicsDeviceName})");
            if (mode == "peek") d.player.debugPeek = true;
            if (mode is "foe" or "swing" or "block") // look straight at the nearest nightmare
            {
                Nightmare near = null; float best = float.MaxValue;
                foreach (var n in d.Nightmares) { if (!n) continue; float dist = (n.transform.position - d.player.transform.position).sqrMagnitude; if (dist < best) { best = dist; near = n; } }
                if (near)
                {
                    var to = near.transform.position - d.player.view.position;
                    d.player.Face(Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg, -Mathf.Atan2(to.y + 0.6f, new Vector2(to.x, to.z).magnitude) * Mathf.Rad2Deg);
                    d.player.lookSpeed = 0;
                }
            }
            if (mode == "dawn") d.House.Finish(Outcome.Dawn);
            if (mode == "lost") d.Panic();
            if (mode == "pause") d.Pause();
            if (mode == "settings") d.OpenSettingsFromTitle(); // the journal's Settings page, opened from the title menu
            yield return new WaitForSecondsRealtime(mode is "dawn" or "lost" ? 2f : 0.6f);
            if (mode == "block") { d.player.debugBlock = true; yield return new WaitForSecondsRealtime(0.3f); }
            if (mode == "swing") // photograph the stick mid-strike, as it meets the enemy
            {
                float pose = float.Parse(Arg("-shotPose") ?? "0.1", CultureInfo.InvariantCulture);
                d.player.DebugSwing();
                float t1 = Time.realtimeSinceStartup;
                while (Time.realtimeSinceStartup - t1 < pose) yield return null;
            }

            ScreenCapture.CaptureScreenshot(path);
            yield return new WaitForSecondsRealtime(1f);
            Application.Quit();
        }
    }
}
