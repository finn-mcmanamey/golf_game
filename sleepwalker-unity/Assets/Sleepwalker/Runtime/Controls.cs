// Every input in one place (pack P008): keyboard + mouse and gamepad (Xbox, DualSense, any XInput pad), built as
// Input System actions so each one can be rebound. Rebinds are saved between sessions. Prompts ask Key() for the
// name of the button on whichever device was used last, so they swap the moment a pad is picked up.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace Sleepwalker
{
    public enum Act { Move, Look, Swing, Block, Dash, Sprint, Peek, Lucid, Interact, Journal, Pause, Restart, Begin }

    public static class Controls
    {
        public const string Kbm = "Keyboard&Mouse", Pad = "Gamepad";
        const string SaveKey = "bindings";

        /// <summary>The actions a player may rebind, in the order the pause card lists them.</summary>
        public static readonly Act[] Rebindable = { Act.Swing, Act.Block, Act.Dash, Act.Sprint, Act.Peek, Act.Lucid, Act.Interact };

        static InputActionMap map;
        static readonly Dictionary<Act, InputAction> acts = new();

        /// <summary>True after the last input came from a gamepad; prompts and look speed follow it.</summary>
        public static bool UsingGamepad { get; private set; }
        /// <summary>The last pad was a PlayStation one: prompts name shapes (CROSS, CIRCLE) instead of letters (pack T02).</summary>
        public static bool PlayStation { get; private set; }

        /// <summary>A gamepad control's name in the player's pad's own words. Pure, so every glyph is tested.</summary>
        public static string PadName(string control, bool playStation) => control switch
        {
            "buttonSouth" => playStation ? "CROSS" : "A",
            "buttonEast" => playStation ? "CIRCLE" : "B",
            "buttonWest" => playStation ? "SQUARE" : "X",
            "buttonNorth" => playStation ? "TRIANGLE" : "Y",
            "leftShoulder" => playStation ? "L1" : "LB",
            "rightShoulder" => playStation ? "R1" : "RB",
            "leftTrigger" => playStation ? "L2" : "LT",
            "rightTrigger" => playStation ? "R2" : "RT",
            "leftStickPress" => playStation ? "L3" : "LS",
            "rightStickPress" => playStation ? "R3" : "RS",
            "select" => playStation ? "CREATE" : "VIEW",
            "start" => playStation ? "OPTIONS" : "MENU",
            "dpad/up" => "D-PAD UP", "dpad/down" => "D-PAD DOWN", "dpad/left" => "D-PAD LEFT", "dpad/right" => "D-PAD RIGHT",
            _ => control.ToUpperInvariant(),
        };
        public static event Action SchemeChanged, BindingsChanged;

        public static InputAction Get(Act a) { Ensure(); return acts[a]; }

        static void Ensure()
        {
            if (map != null) return;
            map = new InputActionMap("Sleepwalker");
            InputAction Add(Act a, InputActionType type = InputActionType.Button)
            {
                var action = map.AddAction(a.ToString(), type);
                acts[a] = action;
                return action;
            }

            var move = Add(Act.Move, InputActionType.Value);
            move.expectedControlType = "Vector2";
            move.AddCompositeBinding("2DVector")
                .With("Up", "<Keyboard>/w", Kbm).With("Down", "<Keyboard>/s", Kbm)
                .With("Left", "<Keyboard>/a", Kbm).With("Right", "<Keyboard>/d", Kbm);
            move.AddBinding("<Gamepad>/leftStick", groups: Pad);

            var look = Add(Act.Look, InputActionType.Value);
            look.expectedControlType = "Vector2";
            look.AddBinding("<Mouse>/delta", groups: Kbm);
            look.AddBinding("<Gamepad>/rightStick", groups: Pad);

            void Both(Act a, string kbm, string pad) { var x = Add(a); x.AddBinding(kbm, groups: Kbm); x.AddBinding(pad, groups: Pad); }
            Both(Act.Swing, "<Mouse>/leftButton", "<Gamepad>/rightTrigger");
            Both(Act.Block, "<Mouse>/rightButton", "<Gamepad>/leftTrigger");
            Both(Act.Dash, "<Keyboard>/space", "<Gamepad>/buttonSouth");
            // ch02 §17: R peeks, Q spends lucidity, E interacts (pack T02)
            Both(Act.Sprint, "<Keyboard>/leftShift", "<Gamepad>/leftStickPress");
            Both(Act.Peek, "<Keyboard>/r", "<Gamepad>/leftShoulder");
            Both(Act.Lucid, "<Keyboard>/q", "<Gamepad>/rightShoulder");
            Both(Act.Interact, "<Keyboard>/e", "<Gamepad>/buttonEast");
            Both(Act.Journal, "<Keyboard>/tab", "<Gamepad>/select");
            Both(Act.Pause, "<Keyboard>/escape", "<Gamepad>/start");
            // restart lives on the pause and end cards only, never on a key used mid-fight
            Both(Act.Restart, "<Keyboard>/enter", "<Gamepad>/buttonWest");
            var begin = Add(Act.Begin);
            begin.AddBinding("<Keyboard>/space", groups: Kbm); begin.AddBinding("<Keyboard>/enter", groups: Kbm);
            begin.AddBinding("<Mouse>/leftButton", groups: Kbm);
            begin.AddBinding("<Gamepad>/buttonSouth", groups: Pad); begin.AddBinding("<Gamepad>/start", groups: Pad);

            var saved = PlayerPrefs.GetString(SaveKey, "");
            if (saved.Length > 0)
            {
                try { map.LoadBindingOverridesFromJson(saved); }
                catch (Exception e) { Debug.LogWarning("Saved key bindings were unreadable and were reset: " + e.Message); }
            }
            map.Enable();

            // whichever device pressed something last decides the prompts (T-ACC-008-2: within the same frame)
            InputSystem.onActionChange += (obj, change) =>
            {
                if (change != InputActionChange.ActionPerformed || obj is not InputAction a || a.activeControl == null) return;
                bool pad = a.activeControl.device is Gamepad;
                bool ps = a.activeControl.device is UnityEngine.InputSystem.DualShock.DualShockGamepad;
                if (pad == UsingGamepad && (!pad || ps == PlayStation)) return;
                UsingGamepad = pad; if (pad) PlayStation = ps;
                SchemeChanged?.Invoke();
            };
        }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot() { map = null; acts.Clear(); Ensure(); }

        public static bool Pressed(Act a) => Get(a).WasPressedThisFrame();
        public static bool Held(Act a) => Get(a).IsPressed();
        public static Vector2 Move => Get(Act.Move).ReadValue<Vector2>();

        /// <summary>This frame's look, in mouse-pixel units: the stick is scaled by time so both feel alike.</summary>
        public static Vector2 LookDelta()
        {
            var v = Get(Act.Look).ReadValue<Vector2>();
            var c = Get(Act.Look).activeControl;
            return c != null && c.device is Gamepad ? v * (900f * Time.unscaledDeltaTime) : v;
        }

        static string Group => UsingGamepad ? Pad : Kbm;

        static int BindingIndex(Act a, string group)
        {
            var b = Get(a).bindings;
            for (int i = 0; i < b.Count; i++)
                if (!b[i].isComposite && !b[i].isPartOfComposite && b[i].groups != null && b[i].groups.Contains(group)) return i;
            return -1;
        }

        /// <summary>The button's name for the current device, ready for a prompt: "Q", "LB", "RMB"...</summary>
        public static string Key(Act a)
        {
            if (a == Act.Move) return UsingGamepad ? "LEFT STICK" : "WASD";
            if (a == Act.Look) return UsingGamepad ? "RIGHT STICK" : "MOUSE";
            int i = BindingIndex(a, Group);
            if (i < 0) return "?";
            if (UsingGamepad) // name pad buttons by the pad in hand, from the (possibly rebound) path
            {
                var path = Get(a).bindings[i].effectivePath;
                int slash = path.IndexOf('/');
                if (path.StartsWith("<Gamepad>") && slash > 0) return PadName(path.Substring(slash + 1), PlayStation);
            }
            var s = Get(a).GetBindingDisplayString(i, InputBinding.DisplayStringOptions.DontIncludeInteractions).ToUpperInvariant();
            return s switch { "LEFT BUTTON" => "LMB", "RIGHT BUTTON" => "RMB", "MIDDLE BUTTON" => "MMB", "ESCAPE" => "ESC", _ => s };
        }

        /// <summary>Replaces {Peek}, {Lucid}... in a prompt with the current button names.</summary>
        public static string Fill(string text)
        {
            foreach (Act a in Enum.GetValues(typeof(Act))) text = text.Replace("{" + a + "}", Key(a));
            return text;
        }

        /// <summary>Other rebindable actions on the same button as `a` for this device, so the menu can flag clashes.</summary>
        public static List<Act> Conflicts(Act a)
        {
            var clash = new List<Act>();
            int i = BindingIndex(a, Group); if (i < 0) return clash;
            var path = Get(a).bindings[i].effectivePath;
            foreach (var other in Rebindable)
            {
                if (other == a) continue;
                int j = BindingIndex(other, Group);
                if (j >= 0 && Get(other).bindings[j].effectivePath == path) clash.Add(other);
            }
            return clash;
        }

        /// <summary>Waits for the next button press and binds it to `a` on the current device. Esc cancels.</summary>
        public static void Rebind(Act a, Action done)
        {
            var action = Get(a);
            int i = BindingIndex(a, Group);
            if (i < 0) { done?.Invoke(); return; }
            action.Disable();
            var op = action.PerformInteractiveRebinding(i)
                .WithControlsExcluding("<Mouse>/position").WithControlsExcluding("<Mouse>/delta")
                .WithControlsExcluding("<Gamepad>/leftStick").WithControlsExcluding("<Gamepad>/rightStick")
                .WithCancelingThrough("<Keyboard>/escape")
                .WithExpectedControlType("Button");
            op.OnComplete(o => { o.Dispose(); action.Enable(); Save(); done?.Invoke(); })
              .OnCancel(o => { o.Dispose(); action.Enable(); done?.Invoke(); })
              .Start();
        }

        public static void ResetAll() { Ensure(); map.RemoveAllBindingOverrides(); Save(); }

        static void Save()
        {
            PlayerPrefs.SetString(SaveKey, map.SaveBindingOverridesAsJson());
            PlayerPrefs.Save();
            BindingsChanged?.Invoke();
        }
    }
}
