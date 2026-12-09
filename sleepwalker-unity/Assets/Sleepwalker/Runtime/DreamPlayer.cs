// You, Theo, inside the dream: first-person move, look, dash, swing, block/parry and lucidity.
// Every blow that lands on you is passed to the NightDirector, which shoves the Sleeper.
using UnityEngine;
using UnityEngine.InputSystem;

namespace Sleepwalker
{
    [RequireComponent(typeof(CharacterController))]
    public class DreamPlayer : MonoBehaviour
    {
        public Transform view;          // the camera
        public Transform hand;          // where the Tether starts
        public CharacterRig arms;       // optional first-person arms model
        public float lookSpeed = 0.12f;

        public float Hp { get; private set; }
        public float Lucidity { get; private set; }
        public bool Peeking { get; private set; }
        public bool Dashing => dashT > 0;

        CharacterController body;
        Vector3 dashDir;
        float pitch, dashT, dashCd, iframes, swingCd, blockAt = -9, shake;
        bool blocking;
        Tune Tn => NightDirector.I.tune;
        static NightDirector D => NightDirector.I;
        [HideInInspector] public bool debugPeek; // lets DevShot photograph the peek view

        /// <summary>Lucidity tops out at one guide's worth; filling it is worth telling the player.</summary>
        /// <summary>Try again from the hour (pack T09) puts lucidity back as it was when the clock struck.</summary>
        public void RestoreLucidity(float value) => Lucidity = value;

        void GainLucidity(float amount)
        {
            bool wasFull = Lucidity >= Tn.lucidityCost;
            Lucidity = Mathf.Min(Tn.lucidityCap, Lucidity + amount);
            if (!wasFull && Lucidity >= Tn.lucidityCost) D.Raise(Cue.LucidityFull);
        }

        void Start()
        {
            body = GetComponent<CharacterController>();
            Hp = Tn.maxHp;
        }

        void Update()
        {
            if (Time.timeScale == 0) return;
            float dt = Time.deltaTime;
            dashCd -= dt; iframes -= dt; swingCd -= dt;

            Look(Controls.LookDelta());
            bool wasPeeking = Peeking;
            Peeking = Controls.Held(Act.Peek) || debugPeek;
            if (Peeking && !wasPeeking) D.Raise(Cue.Peek);

            var m = Controls.Move; // keys or the left stick (an analogue stick walks slower when pushed gently)
            var wish = transform.right * m.x + transform.forward * m.y;
            wish = Vector3.ClampMagnitude(wish, 1);

            if (Controls.Pressed(Act.Dash) && dashCd <= 0)
            {
                dashT = Tn.dashTime; dashCd = Tn.dashCooldown; iframes = Tn.dashIframes;
                dashDir = wish.sqrMagnitude > 0 ? wish : transform.forward;
                D.Raise(Cue.Dash);
            }
            if (Controls.Pressed(Act.Block)) blockAt = Time.time;
            blocking = Controls.Held(Act.Block) && dashT <= 0;

            float speed = dashT > 0 ? Tn.dashSpeed : Tn.moveSpeed * (blocking ? 0.5f : Controls.Held(Act.Sprint) ? 1.35f : 1f);
            var move = (dashT > 0 ? dashDir : wish) * speed * Grid.Size;
            dashT -= dt;
            body.Move((move + Vector3.down * 9f) * dt);
            if (arms) arms.SetSpeed(wish.magnitude * speed);

            if (Controls.Pressed(Act.Swing) && swingCd <= 0 && !blocking) Swing();
            if (Controls.Pressed(Act.Lucid) && Lucidity >= Tn.lucidityCost && D.House.GuideHome(House.LoftBed))
            {
                Lucidity -= Tn.lucidityCost;
                D.Raise(Cue.Guide);
            }
        }

        /// <summary>Points the body and the camera. Used to frame shots and cutaways.</summary>
        public void Face(float yaw, float pitchDegrees)
        {
            transform.rotation = Quaternion.Euler(0, yaw, 0);
            pitch = pitchDegrees;
        }

        void Look(Vector2 delta)
        {
            float speed = lookSpeed * (Controls.UsingGamepad ? Settings.PadSensitivity : Settings.Sensitivity); // ch12 §5.8: mouse and pad set apart
            transform.Rotate(0, delta.x * speed, 0);
            pitch = Mathf.Clamp(pitch - delta.y * speed * (Settings.InvertY ? -1 : 1), -85, 85);
            shake = Mathf.MoveTowards(shake, 0, Time.unscaledDeltaTime * 4);
            view.localRotation = Quaternion.Euler(pitch, 0, 0) * Quaternion.Euler(Random.insideUnitSphere * shake * 4 * Settings.Shake); // camera only; the shake setting scales it
        }

        /// <summary>A wide swing in front of you. Each kill banks lucidity.</summary>
        void Swing()
        {
            swingCd = Tn.swingCooldown;
            if (arms) arms.Attack();
            D.Raise(Cue.Swing);
            var nightmares = NightDirector.I.Nightmares;
            for (int i = nightmares.Count - 1; i >= 0; i--)
            {
                var n = nightmares[i];
                var to = n.transform.position - transform.position; to.y = 0;
                float reach = (Tn.swingRange + (n.kind == Nightmare.Kind.Wardrobe ? 0.35f : 0)) * Grid.Size;
                if (to.magnitude < reach && Vector3.Angle(transform.forward, to) < Tn.swingArcDeg / 2 && n.Damage(1))
                {
                    GainLucidity(Tn.lucidityPerKill);
                    D.CountKill();
                    D.CueAt = n.transform.position;
                    D.Raise(Cue.Kill);
                }
            }
        }

        /// <summary>Resolves a blow. A block pressed within the parry window cancels it and stuns the attacker.</summary>
        public void TakeBlow(Nightmare from, float damage, int push, bool heavy)
        {
            if (iframes > 0) return;
            if (blocking && Time.time - blockAt <= Tn.parryWindow)
            {
                GainLucidity(Tn.lucidityPerParry);
                from.Stun(from.kind == Nightmare.Kind.Bill ? 0.6f : 1f);
                D.CountParry();
                D.CueAt = from.transform.position;
                D.Raise(Cue.Parry);
                return;
            }
            Hp -= blocking ? damage / 2 : damage;
            if (D.Script != null) Hp = Mathf.Max(1, Hp); // teach-night guard (ch12): nerve stops at 1 on the first night
            iframes = 0.25f; shake = heavy ? 1 : 0.5f;
            if (arms) arms.Hit();
            D.CueAt = from.transform.position;
            D.Raise(Cue.Hurt);
            var travel = from.Travel(transform.position); // the locked forecast, never recomputed at contact
            NightDirector.I.BlowLanded(travel, push, heavy, from);
            // T15: "dream health -> woke screaming" goes. Running out of nerve jolts her instead: one whole Stir pip,
            // and your nerve comes back. Only Stir (or a hazard) ends a night now.
            if (Hp <= 0) { Hp = Tn.maxHp; NightDirector.I.Stir.Add(StirCause.Noise); }
        }
    }
}
