// N05: tune.json edited in seconds in the Inspector, saved as ticks (rounded up) so the rules core stays integer-only.
using System;
using System.Collections.Generic;
using Sleepwalker.Rules;
using UnityEngine;

namespace Sleepwalker
{
    [CreateAssetMenu(menuName = "Sleepwalker/Tune")]
    public class TuneAsset : ScriptableObject
    {
        [Serializable] public struct Entry { public string name; [Min(0)] public float seconds; }

        public TextAsset source;          // Content/Shared/Rules/tune.json
        public List<Entry> entries = new List<Entry>();

        /// <summary>Seconds in the Inspector to ticks, rounded up via whole milliseconds (same maths as the loader).</summary>
        public static int ToTicks(float seconds) => HomeLoader.MillisecondsToTicks(Mathf.RoundToInt(seconds * 1000f));

        public TuneTicks ToTicks()
        {
            var t = new TuneTicks();
            foreach (var e in entries) t.Values[e.name] = ToTicks(e.seconds);
            return t;
        }

        /// <summary>Fills the list from tune.json so designers see seconds, not ticks.</summary>
        [ContextMenu("Read tune.json")]
        public void Read()
        {
            if (source == null) return;
            entries.Clear();
            foreach (var kv in HomeLoader.Tune(source.text).Values)
                entries.Add(new Entry { name = kv.Key, seconds = kv.Value / (float)HomeLoader.TicksPerSecond });
        }

#if UNITY_EDITOR
        [ContextMenu("Write tune.json")]
        public void Write()
        {
            var o = new Newtonsoft.Json.Linq.JObject { ["_note"] = "Times in 60 Hz ticks, rounded up. Edit in seconds with TuneAsset." };
            foreach (var kv in ToTicks().Values) o[kv.Key] = kv.Value;
            System.IO.File.WriteAllText(UnityEditor.AssetDatabase.GetAssetPath(source), o.ToString() + "\n");
            UnityEditor.AssetDatabase.Refresh();
        }
#endif
    }
}
