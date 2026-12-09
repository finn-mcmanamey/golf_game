// Pack N07: the dream's input, sampled once per rules tick into one packed InputFrame (ch09 §4.3, ch02 §14.2).
// Mouse deltas and button taps that arrive between ticks are added up and latched, so a quick tap between two
// ticks still counts and the camera never loses a flick. Presentation side: floats come in, whole numbers go out.
using System;
using Sleepwalker.Rules;
using UnityEngine;

namespace Sleepwalker
{
    using Frame = Sleepwalker.Rules.InputFrame; // the core's frame, not the greybox HouseSim one
    public sealed class FrameSampler
    {
        float yawDegrees;    // where the view faces; mouse deltas add to it between ticks
        byte latched;        // buttons pressed at any moment since the last tick

        /// <summary>A whole turn is 65,536 steps: 0° = 0, 90° = 16,384, wrapping at 360°.</summary>
        public static ushort YawToBinary(float degrees)
        {
            double turns = degrees / 360.0; turns -= Math.Floor(turns);
            return (ushort)((long)Math.Round(turns * 65536.0) & 0xFFFF);
        }

        /// <summary>A stick axis (-1..1) to -127..127, clamped.</summary>
        public static sbyte Axis(float v) => (sbyte)Math.Max(-127, Math.Min(127, (int)Math.Round(v * 127.0)));

        public float YawDegrees => yawDegrees;
        public void SetYaw(float degrees) => yawDegrees = degrees;
        /// <summary>Called every frame with that frame's look delta, in degrees.</summary>
        public void AddLook(float deltaDegrees) => yawDegrees += deltaDegrees;
        /// <summary>Called every frame with the buttons down that frame; they stay set until the next tick reads them.</summary>
        public void Hold(byte buttons) => latched |= buttons;

        /// <summary>Called once per rules tick: everything since the last tick, packed.</summary>
        public Frame Sample(float moveX, float moveY, byte buttonsNow)
        {
            var f = new Frame { MoveX = Axis(moveX), MoveY = Axis(moveY), Yaw = YawToBinary(yawDegrees), Buttons = (byte)(latched | buttonsNow) };
            latched = 0;
            return f;
        }
    }

    /// <summary>Reads the Dream map through Controls (rule 4) into a FrameSampler. The NightRunner (N08) will call it.</summary>
    public static class InputRouter
    {
        public static byte ButtonsNow()
        {
            byte b = 0;
            if (Controls.Held(Act.Swing)) b |= Frame.Swing;
            if (Controls.Held(Act.Dash)) b |= Frame.Dash;
            if (Controls.Held(Act.Block)) b |= Frame.Block;
            if (Controls.Held(Act.Lucid)) b |= Frame.Lucid;
            if (Controls.Held(Act.Peek)) b |= Frame.Peek;
            return b;
        }

        /// <summary>Once per frame: the look delta and any buttons down.</summary>
        public static void EachFrame(FrameSampler s, float lookDegreesPerUnit)
        {
            s.AddLook(Controls.LookDelta().x * lookDegreesPerUnit);
            s.Hold(ButtonsNow());
        }

        /// <summary>Once per tick: the packed frame.</summary>
        public static Frame Tick(FrameSampler s) { var m = Controls.Move; return s.Sample(m.x, m.y, ButtonsNow()); }
    }
}
