// Every gameplay number in one place, editable in the Inspector on the NightDirector while playing.
// Distances are in tiles (see Grid.Size), times in seconds.
using System;

namespace Sleepwalker
{
    [Serializable]
    public class Tune
    {
        // ch02 §17 (FEEL_AUDIT #3): walk 4.0 m/s, hurry 6.0 m/s, a 2.7 m dash in 0.18 s; the hockey stick reaches 2.3 m over 100°
        public float moveSpeed = 2.5f, sprintMult = 1.5f, dashSpeed = 9.375f, dashTime = 0.18f, dashIframes = 0.22f, dashCooldown = 0.6f;
        public float swingRange = 1.4375f, swingArcDeg = 100f, swingCooldown = 0.38f, parryWindow = 0.2f;
        public float lucidityPerParry = 50f, lucidityPerKill = 10f, lucidityCost = 100f, lucidityCap = 300f; // ch02 §12: three diamonds of 100
        public float maxHp = 100f, driftPeriod = 20f, nightLength = 75f, hitstopLight = 0.05f, hitstopHeavy = 0.13f;

        public float billSpeed = 3.6f, billOrbit = 2.3f, billWindup = 0.45f, billDiveSpeed = 8f, billDiveTime = 0.35f,
            billRecover = 0.6f, billDamage = 4f;
        public int billPush = 1, billMax = 9, billHp = 1;

        public float wardrobeSpeed = 1.3f, wardrobeReach = 1.6f, wardrobeWindup = 0.9f, wardrobeRadius = 1.8f,
            wardrobeRecover = 1.2f, wardrobeDamage = 16f;
        public int wardrobePush = 3, wardrobeHp = 6;
    }
}
