# Builds 14_unity_build_plan.md from template14.md and items14.py, so the item tables, the numbers in the text and the diagram share one source.
# Usage: python3 gen14.py OUT.md
import sys
from items14 import ITEMS, BY_ID, CH12_V1, CH12_MAP, BUILT, critical_path

GROUPS = (("Tonight", "TONIGHT"), ("Next", "NEXT"), ("Then", "THEN"), ("Later", "LATER"))
def items(g): return [i for i in ITEMS if i["g"] == g]
def hours(its): return sum(i["hours"] for i in its)
def fmt(h): return f"{h:g}"
def v1(it): return ", ".join(f"v1-{n}" for n in it["ch12"]) or ""

def summary(group):
    rows = ["| # | ID | Item | Start | ch12 §7 | After | Hours |", "|---|---|---|---|---|---|---|"]
    for k, it in enumerate(items(group), 1):
        after = ", ".join(it["deps"]) or "none"
        start = "upgrade" if it["status"] == "upgrade" else "new"
        rows.append(f"| {k} | **{it['id']}** | {it['title']} | {start} | {v1(it)} | {after} | {fmt(it['hours'])} |")
    rows.append(f"| | | **{len(items(group))} items** | | | | **{fmt(hours(items(group)))}** |")
    return "\n".join(rows)

def details(group):
    out = []
    for it in items(group):
        after = ", ".join(it["deps"]) or "nothing"
        tag = " · **upgrade**" if it["status"] == "upgrade" else ""
        ch12 = f" · ch12 {v1(it)}" if it["ch12"] else ""
        lines = [f"#### {it['id']} · {it['title']}",
                 f"*{fmt(it['hours'])} h · after {after}{tag}{ch12} · pack: {it['refs']}*", ""]
        if it["has"]: lines.append(f"- **Already on the PC:** {it['has']} The work below is the gap; don't rebuild what exists.")
        lines += [f"- **Files:** {it['files']}", f"- **Work:** {it['what']}", f"- **Accept:** {it['test']}", ""]
        out.append("\n".join(lines))
    return "\n".join(out)

def ch12_table():
    rows = ["| ch12 §7 | Change | Item(s) |", "|---|---|---|"]
    for n, name in CH12_V1.items():
        rows.append(f"| v1-{n} | {name} | {', '.join(CH12_MAP[n])} |")
    return "\n".join(rows)

def built_table():
    rows = ["| Already on the PC | Extended by (never rebuilt) |", "|---|---|"]
    rows += [f"| {f} | {ids} |" for f, ids in BUILT]
    return "\n".join(rows)

def must_haves():
    # ch12 §7: the first five v1 changes are the must-haves; plus the safety net and the last item (build and morning note).
    want = {"T01", "T12"} | {i for n in range(1, 6) for i in CH12_MAP[n] if BY_ID[i]["g"] == "Tonight"}
    ids = [i["id"] for i in ITEMS if i["id"] in want]
    return ids, hours([BY_ID[i] for i in ids])

chain, chain_h = critical_path()
mh, mh_h = must_haves()
total_v1 = hours([i for i in ITEMS if i["g"] in ("Tonight", "Next", "Then")])
vals = {"N_ALL": str(len(ITEMS)), "H_V1": fmt(total_v1), "CHAIN": " → ".join(chain), "CHAIN_SHORT": f"{chain[0]} → {chain[-1]}",
        "CHAIN_H": fmt(chain_h), "MUST": ", ".join(mh), "MUST_H": fmt(mh_h),
        "UPGRADES": ", ".join(i["id"] for i in ITEMS if i["status"] == "upgrade"),
        "N_UPGRADES": str(sum(1 for i in ITEMS if i["status"] == "upgrade")),
        "CH12_TABLE": ch12_table(), "BUILT_TABLE": built_table()}
for g, key in GROUPS:
    vals["N_" + key] = str(len(items(g))); vals["H_" + key] = fmt(hours(items(g)))
    vals["SUM_" + key] = summary(g); vals["DET_" + key] = details(g)

tpl = open("template14.md").read()
for k, v in vals.items(): tpl = tpl.replace("{{" + k + "}}", v)
assert "{{" not in tpl, "unfilled placeholder: " + tpl[tpl.index("{{"):tpl.index("{{") + 30]
open(sys.argv[1], "w").write(tpl)
print("items", len(ITEMS), {g: hours(items(g)) for g, _ in GROUPS}, "chain", chain, chain_h, "must", mh, mh_h)
