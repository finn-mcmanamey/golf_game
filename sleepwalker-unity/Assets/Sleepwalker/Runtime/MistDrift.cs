// Small motions that make the dream house feel alive and wrong. Drawing only: none of these touch the rules.
using UnityEngine;

namespace Sleepwalker
{
    /// <summary>Ground mist: scrolls its texture so the fog creeps across the floor.</summary>
    public class MistDrift : MonoBehaviour
    {
        public Vector2 speed = new(0.012f, 0.007f);
        Material m; static readonly int BaseMap = Shader.PropertyToID("_BaseMap");

        void Start() { m = GetComponent<Renderer>().material; }

        void Update() { if (m) m.SetTextureOffset(BaseMap, speed * Time.time); }
    }
}
