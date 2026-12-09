// Every gameplay number in one place, editable in the Inspector on the NightDirector while playing.
// Distances are in tiles (see Grid.Size), times in seconds.
using System;

namespace Sleepwalker
{
    [Serializable]
    public class Tune
    {
        public float moveSpeed = 4.2f, dashSpeed = 11f, dashTime = 0.16f, dashIframes = 0.2f, dashCooldown = 0.55f;
        public float swingRange = 1.5f, swingArcDeg = 110f, swingCooldown = 0.32f, parryWindow = 0.2f;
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
