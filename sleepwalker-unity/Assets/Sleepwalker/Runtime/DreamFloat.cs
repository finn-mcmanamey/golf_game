// Small motions that make the dream house feel alive and wrong. Drawing only: none of these touch the rules.
using UnityEngine;

namespace Sleepwalker
{
    /// <summary>Furniture that has forgotten gravity: a slow bob and a slower turn.</summary>
    public class DreamFloat : MonoBehaviour
    {
        public float bob = 0.12f, period = 5f;
        public Vector3 spin = new(3, 9, 2); // degrees per second
        Vector3 home; float phase;

        void Start() { home = transform.localPosition; phase = (transform.position.x * 1.7f + transform.position.z) % 6.28f; }

        void Update()
        {
            float t = Time.time * Mathf.PI * 2 / period + phase;
            transform.localPosition = home + Vector3.up * Mathf.Sin(t) * bob;
            transform.Rotate(spin * Time.deltaTime, Space.Self);
        }
    }
}
