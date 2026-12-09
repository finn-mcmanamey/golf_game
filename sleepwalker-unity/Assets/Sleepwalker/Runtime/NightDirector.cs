// Runs one night: the clock to dawn, the spawn schedule, the sleepwalk drift, and how it ends.
// It owns the House rules object; everything else asks it to push the Sleeper.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

namespace Sleepwalker
{
    public class NightDirector : MonoBehaviour
    {
        public static NightDirector I { get; private set; }

        public Tune tune = new();
        public int seed = 1;
        public DreamPlayer player;
        public SleeperView sleeper;
        public Nightmare billPrefab, wardrobePrefab;

        [Header("Day prep (greybox: set here until the day layer exists)")]
        public bool lockKitchenDoor, lockLoungeDoor;
        public Vector2Int[] rugs = { new(3, 4) };
        public bool pillowsAtStairs;

        public House House { get; private set; }
        public float T { get; private set; }
        public readonly List<Nightmare> Nightmares = new();
        public Rng Rng { get; private set; }

        // Night 2 of the greybox: bill trios with two wardrobes. (t, kind) pairs.
        readonly Queue<(float t, string kind)> schedule = new();
        float drift;
        int[,] flow; Tile flowFrom = new(-1, -1);

        void Awake()
        {
            I = this;
            Rng = new Rng(seed * 7919);
            var prep = new Prep { Pillows = pillowsAtStairs };
            if (lockKitchenDoor) prep.Locked.Add(House.Doors[0]);
            if (lockLoungeDoor) prep.Locked.Add(House.Doors[1]);
            foreach (var r in rugs) prep.Rugs.Add(new Tile(r.x, r.y));
            House = new House(prep, House.LoftBed);
            DressPrep(prep);
            for (float t = 5; t < tune.nightLength - 5; t += 14) schedule.Enqueue((t, "trio"));
            var list = new List<(float, string)>(schedule) { (10, "wardrobe"), (45, "wardrobe") };
            list.Sort((a, b) => a.Item1.CompareTo(b.Item1));
            schedule.Clear(); list.ForEach(schedule.Enqueue);
        }

        /// <summary>Shows the day's prep in the dream: locked doors become walls, rugs lie on the floor.</summary>
        void DressPrep(Prep prep)
        {
            foreach (var d in prep.Locked) Block(PrimitiveType.Cube, d, new Vector3(Grid.Size, 3f, Grid.Size), 1.5f, keepCollider: true);
            foreach (var r in prep.Rugs) Block(PrimitiveType.Cube, r, new Vector3(Grid.Size * 0.9f, 0.02f, Grid.Size * 0.9f), 0.01f, keepCollider: false);
        }

        static void Block(PrimitiveType type, Tile at, Vector3 size, float y, bool keepCollider)
        {
            var g = GameObject.CreatePrimitive(type);
            g.transform.SetPositionAndRotation(Grid.ToWorld(at, y), Quaternion.identity);
            g.transform.localScale = size;
            if (!keepCollider) Destroy(g.GetComponent<Collider>());
        }

        void Update()
        {
            if (House.Outcome != Outcome.None)
            {
                if (Keyboard.current.rKey.wasPressedThisFrame) { Time.timeScale = 1; SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex); }
                return;
            }
            T += Time.deltaTime;
            while (schedule.Count > 0 && schedule.Peek().t <= T)
            {
                var kind = schedule.Dequeue().kind;
                if (kind == "trio") for (int i = 0; i < 3; i++) Spawn(billPrefab);
                else Spawn(wardrobePrefab);
            }
            if (!House.Prep.Rugs.Contains(House.Body)) drift += Time.deltaTime;
            if (drift >= tune.driftPeriod) { drift = 0; House.Drift(); }
            if (T >= tune.nightLength) House.Finish(Outcome.Dawn);
            if (House.Outcome != Outcome.None) EndNight();
        }

        // ---- Pushing the Sleeper -------------------------------------------------------------------
        /// <summary>A blow that landed on you shoves the Sleeper the way the blow travelled.</summary>
        public void BlowLanded(Vector3 travel, int push, bool heavy)
        {
            House.Push(Grid.Dir(travel), push);
            StartCoroutine(Hitstop(heavy ? tune.hitstopHeavy : tune.hitstopLight));
            if (House.Outcome != Outcome.None) EndNight();
        }

        public void Panic() { House.Finish(Outcome.Panic); EndNight(); }

        /// <summary>The threat closest to landing and which way it would push. The Tether draws it.</summary>
        public (Tile dir, int steps, float eta)? NextPush()
        {
            (Tile, int, float)? best = null;
            foreach (var n in Nightmares)
            {
                float eta = n.Eta(player.transform.position);
                if (best == null || eta < best.Value.Item3) best = (Grid.Dir(player.transform.position - n.transform.position), n.Push, eta);
            }
            return best;
        }

        // ---- Spawning and steering -----------------------------------------------------------------
        static readonly Tile[] Rifts = { new(6, 1), new(14, 4), new(13, 8), new(6, 9) };

        void Spawn(Nightmare prefab)
        {
            if (prefab == null) return;
            if (prefab.kind == Nightmare.Kind.Bill && Nightmares.FindAll(n => n.kind == Nightmare.Kind.Bill).Count >= tune.billMax) return;
            Tile best = Rifts[0]; float far = -1; // the rift furthest from you, with a little seeded wobble
            foreach (var r in Rifts)
            {
                float d = Vector3.Distance(Grid.ToWorld(r), player.transform.position) + Rng.Next() * 3f;
                if (d > far) { far = d; best = r; }
            }
            var pos = Grid.ToWorld(best, 1.2f) + new Vector3(Rng.Next() - 0.5f, 0, Rng.Next() - 0.5f) * 0.6f;
            var n = Instantiate(prefab, pos, Quaternion.identity);
            n.gameObject.SetActive(true);
            Nightmares.Add(n);
        }

        /// <summary>Distance field from the player's tile, rebuilt when the player changes tile. Nightmares walk down it.</summary>
        public int[,] Flow()
        {
            var at = Grid.ToTile(player.transform.position);
            if (flow == null || !at.Equals(flowFrom)) { flow = House.Distances(at, t => !House.Solid(t)); flowFrom = at; }
            return flow;
        }

        IEnumerator Hitstop(float seconds)
        {
            Time.timeScale = 0.05f;
            yield return new WaitForSecondsRealtime(seconds);
            if (House.Outcome == Outcome.None) Time.timeScale = 1;
        }

        // ---- Ending ---------------------------------------------------------------------------------
        string verdict;

        void EndNight()
        {
            if (verdict != null) return;
            verdict = House.Outcome switch
            {
                Outcome.Dawn => "Morning. They slept through.",
                Outcome.Panic => "They woke up screaming.",
                _ => House.HitHazard switch
                {
                    Hazard.Stairs => House.Prep.Pillows ? "They tumbled down the stairs onto the pillows." : "They fell down the stairs.",
                    Hazard.Stove => "They burned a hand on the stove.",
                    Hazard.Hearth => "They stumbled into the hearth.",
                    _ => "They woke up on the front lawn.",
                },
            };
            Time.timeScale = 0;
            Cursor.lockState = CursorLockMode.None;
            foreach (var n in Nightmares) if (n) n.enabled = false;
        }

        // Greybox HUD. Replace with UI Toolkit once the layout settles.
        void OnGUI()
        {
            var s = new GUIStyle(GUI.skin.label) { fontSize = 20 };
            GUI.Label(new Rect(20, 16, 600, 30), $"Dawn in {Mathf.Max(0, tune.nightLength - T):0}s   Dream health {player.Hp:0}   Lucidity {player.Lucidity:0}/{tune.lucidityCost:0}", s);
            GUI.Label(new Rect(20, 44, 900, 30), "WASD move · mouse look · LMB swing · RMB block (tap just before a hit to parry) · Space dash · hold Q peek · E guide them home", new GUIStyle(s) { fontSize = 14 });
            if (verdict == null) return;
            var big = new GUIStyle(s) { fontSize = 40, alignment = TextAnchor.MiddleCenter };
            GUI.Label(new Rect(0, Screen.height / 2f - 60, Screen.width, 60), verdict, big);
            GUI.Label(new Rect(0, Screen.height / 2f + 10, Screen.width, 40), $"Their body moved {House.Pushes} tiles. Press R to dream again.", new GUIStyle(big) { fontSize = 20 });
        }
    }
}
