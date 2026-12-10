// Bridges gameplay to an Animator, so a Meshy model with run/attack/hit clips can replace a greybox shape.
// Missing animator or parameters are ignored: the greybox still plays without art.
using UnityEngine;

namespace Sleepwalker
{
    public class CharacterRig : MonoBehaviour
    {
        public Animator animator;
        [Tooltip("Optional model (e.g. a Meshy FBX prefab). Spawned as a child and the greybox shape is hidden.")]
        public GameObject model;
        public Renderer greybox;
        [Tooltip("Model's local height offset, so its feet sit on the floor when this object floats at body height.")]
        public float footOffset;

        static readonly int Speed = Animator.StringToHash("Speed"), AttackId = Animator.StringToHash("Attack"),
            HitId = Animator.StringToHash("Hit"), DieId = Animator.StringToHash("Die"),
            TelegraphId = Animator.StringToHash("Telegraph"), StaggerId = Animator.StringToHash("Stagger");

        void Awake()
        {
            if (model)
            {
                var m = Instantiate(model, transform);
                m.transform.localPosition = Vector3.up * footOffset; m.transform.localRotation = Quaternion.identity;
                if (greybox) greybox.enabled = false;
                if (!animator) animator = m.GetComponentInChildren<Animator>();
            }
        }

        bool Has(int id)
        {
            if (!animator || !animator.runtimeAnimatorController) return false;
            foreach (var p in animator.parameters) if (p.nameHash == id) return true;
            return false;
        }

        public void SetSpeed(float s) { if (Has(Speed)) animator.SetFloat(Speed, s, 0.1f, Time.deltaTime); }
        public void Attack() { if (Has(AttackId)) animator.SetTrigger(AttackId); }
        public void Hit() { if (Has(HitId)) animator.SetTrigger(HitId); }
        public void Telegraph() { if (Has(TelegraphId)) animator.SetTrigger(TelegraphId); }
        public void Stagger() { if (Has(StaggerId)) animator.SetTrigger(StaggerId); }
        public void Die() { if (Has(DieId)) animator.SetTrigger(DieId); }
    }
}
