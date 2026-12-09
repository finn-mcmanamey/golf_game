// T-BLD-001-2: every file under Assets/ has a row in LEDGER.csv with an allowed licence, so nothing ships
// that we can't prove we may use. Add a row to LEDGER.csv (file,source,licence,author) when you add an asset.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using NUnit.Framework;

public class LedgerTests
{
    static readonly string[] Allowed =
    {
        "own work", "CC0", "Fab Standard", "Asset Store EULA", "Meshy paid-plan output",
        "CC BY 4.0",               // Meshy free-plan output (canon ruling 9): needs a line in CREDITS.md
        "Unity Companion License", // files that came with Unity's URP template
    };

    static string Root => Directory.GetCurrentDirectory(); // the Unity project folder when tests run

    static Dictionary<string, string[]> Ledger()
    {
        var rows = new Dictionary<string, string[]>();
        foreach (var line in File.ReadAllLines(Path.Combine(Root, "LEDGER.csv")).Skip(1))
        {
            if (string.IsNullOrWhiteSpace(line)) continue;
            var cols = line.Split(new[] { "\",\"" }, StringSplitOptions.None).Select(c => c.Trim('"')).ToArray();
            Assert.AreEqual(4, cols.Length, $"LEDGER.csv row needs 4 quoted columns: {line}");
            rows[cols[0]] = cols;
        }
        return rows;
    }

    [Test] public void EveryAssetHasALedgerRowWithAnAllowedLicence()
    {
        var ledger = Ledger();
        var missing = new List<string>();
        foreach (var path in Directory.GetFiles(Path.Combine(Root, "Assets"), "*", SearchOption.AllDirectories))
        {
            if (path.EndsWith(".meta")) continue;
            var rel = path.Substring(Root.Length + 1).Replace('\\', '/');
            if (!ledger.TryGetValue(rel, out var row)) { missing.Add(rel + "  (no row)"); continue; }
            if (!Allowed.Contains(row[2])) missing.Add($"{rel}  (licence '{row[2]}' not allowed)");
            if (row[2] == "CC BY 4.0" && !File.ReadAllText(Path.Combine(Root, "CREDITS.md")).Contains(rel))
                missing.Add(rel + "  (CC BY needs a CREDITS.md line)");
        }
        Assert.IsEmpty(missing, "Fix LEDGER.csv:\n" + string.Join("\n", missing));
    }

    [Test] public void LedgerHasNoRowsForDeletedFiles()
    {
        var stale = Ledger().Keys.Where(f => !File.Exists(Path.Combine(Root, f))).ToList();
        Assert.IsEmpty(stale, "LEDGER.csv lists files that are gone:\n" + string.Join("\n", stale));
    }
}
