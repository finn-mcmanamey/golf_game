// Pack N11 (part): the Unsent's brain as pure rules (ch05 §3 Home 1 #1). Positions are in millimetres on the
// dream floor, time in 60 Hz ticks. A group of 3-5 shares ONE attack token: when it gets one, its members dive
// 15 ticks (0.25 s) apart; each dive's line locks 9 ticks before impact and never follows Theo after that.
// HP 1: one swing kills. Movement while circling, and the view, come with N09's DreamerSim and the runner (N08).
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    public enum DiverState { Circling, WindingUp, Diving, Dead }

    public sealed class Diver
    {
        public int X, Y;                 // mm
        public int Hp = 1;
        public DiverState State = DiverState.Circling;
        public int WindupStart = -1, Windup;
        public int LockX, LockY;         // the locked dive direction (unnormalised, mm)
        public bool Locked;

        public bool Alive => State != DiverState.Dead;

        /// <summary>A swing landed. The Unsent have 1 HP, so any hit kills; returns true if it died.</summary>
        public bool Hit(int damage)
        {
            if (!Alive || damage <= 0) return false;
            Hp -= damage; if (Hp <= 0) { Hp = 0; State = DiverState.Dead; return true; }
            return false;
        }
    }

    public sealed class DiverGroup
    {
        public const int Stagger = 15, KillPays = 5, Rest = 60; // 1 s of circling between volleys
        public readonly List<Diver> Members = new List<Diver>();
        int token = -1, startTick, restUntil = int.MinValue / 2;
        readonly AttackData dive;

        public DiverGroup(AttackData dive) { this.dive = dive; }

        public bool HoldsToken => token >= 0;

        /// <summary>One rules tick. Theo is at (tx, ty) mm. `teleMult` and `timesSeen` stretch the wind-up.</summary>
        public void Step(int tick, int tx, int ty, TokenPool pool, int teleMult, int timesSeen)
        {
            if (token < 0)
            {
                bool anyAlive = false; foreach (var m in Members) if (m.Alive) anyAlive = true;
                if (!anyAlive || tick < restUntil) return;
                token = pool.Take(tick, dive.Heavy);
                if (token < 0) return;   // no token: keep circling
                startTick = tick;
                int w = Attacks.Windup(dive, teleMult, timesSeen), k = 0;
                foreach (var m in Members)
                {
                    if (!m.Alive) continue;
                    m.State = DiverState.WindingUp; m.WindupStart = tick + k * Stagger; m.Windup = w; m.Locked = false; k++;
                }
            }

            bool busy = false;
            foreach (var m in Members)
            {
                if (!m.Alive || m.State == DiverState.Circling) continue;
                int age = tick - m.WindupStart;
                if (age < 0) { busy = true; continue; } // waiting for its turn in the stagger
                if (!m.Locked && age >= Attacks.LockTick(m.Windup)) { m.LockX = tx - m.X; m.LockY = ty - m.Y; m.Locked = true; }
                if (age >= m.Windup) m.State = DiverState.Circling; // the dive lands (or misses) and it peels away
                else { busy = true; m.State = age >= Attacks.LockTick(m.Windup) ? DiverState.Diving : DiverState.WindingUp; }
            }
            if (!busy) { pool.Give(token, tick, dive.Heavy); token = -1; restUntil = tick + Rest; }
        }
    }
}
