// Pack T03: horizontal FOV 90 on 16:9 and 21:9, a child's eye height, and no roll on a shove.
using NUnit.Framework;
using Sleepwalker;
using UnityEditor.SceneManagement;
using UnityEngine;

public class CameraDefaultsTests
{
    static float Horizontal(float verticalDeg, float aspect) => Camera.VerticalToHorizontalFieldOfView(verticalDeg, aspect);

    [TestCase(16f / 9f)] [TestCase(21f / 9f)] [TestCase(4f / 3f)]
    public void NinetyDegreesAcrossOnEveryScreenShape(float aspect)
    {
        float v = PlayerCamera.VerticalFov(PlayerCamera.DefaultHorizontalFov, aspect);
        Assert.AreEqual(90f, Horizontal(v, aspect), 0.5f);
    }

    [Test] public void TheBuiltSceneUsesTheseNumbers()
    {
        var scene = EditorSceneManager.OpenScene("Assets/Sleepwalker/Scenes/Night.unity", OpenSceneMode.Single);
        Assert.IsTrue(scene.IsValid());
        var feel = Object.FindAnyObjectByType<ViewFeel>();
        Assert.IsNotNull(feel, "the view");
        Assert.AreEqual(PlayerCamera.EyeHeight, feel.transform.localPosition.y, 0.01f, "eye height above the body's feet");
        Assert.AreEqual(0f, feel.pushRoll, "a shove never rolls the camera (ch02 §8)");
    }
}
