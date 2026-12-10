// Camera comfort numbers from ch02 §8 (pack T03), in one place so the scene builder, the view and tests agree.
using UnityEngine;

namespace Sleepwalker
{
    public static class PlayerCamera
    {
        /// <summary>Theo is nine: his eye sits 1.25 m above the floor, so the house drawn at x2 looms over him.</summary>
        public const float EyeHeight = 1.25f;
        public const float DefaultHorizontalFov = 90f;

        /// <summary>Unity's fieldOfView is vertical; players choose a horizontal angle, which must hold on any screen shape.</summary>
        public static float VerticalFov(float horizontalDegrees, float aspect) =>
            Camera.HorizontalToVerticalFieldOfView(horizontalDegrees, aspect);
    }
}
