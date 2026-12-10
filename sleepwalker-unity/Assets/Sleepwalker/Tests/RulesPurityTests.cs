// Pack N02's purity lint, run inside Unity (the dotnet half needs the .NET SDK): nothing in Rules/ may use anything
// that can differ between machines or runs. Same banned list as Docs/pack/src/09/tools/ci/lint_rules.sh.
using System.IO;
using System.Text.RegularExpressions;
using NUnit.Framework;

public class RulesPurityTests
{
    static readonly Regex Banned = new Regex(
        @"\bfloat\b|\bdouble\b|\bdecimal\b|MathF\.|Math\.(Sin|Cos|Tan|Asin|Acos|Atan2?|Sqrt|Pow|Exp|Log|Round)\b|System\.Random|new Random\(|DateTime|Stopwatch|Environment\.TickCount|Guid\.NewGuid|UnityEngine|Parallel\.|Task\.Run|ThreadPool");

    [Test] public void RulesCoreIsPure()
    {
        var hits = new System.Text.StringBuilder();
        foreach (var file in Directory.GetFiles("Assets/Sleepwalker/Rules", "*.cs", SearchOption.AllDirectories))
        {
            var lines = File.ReadAllLines(file);
            for (int i = 0; i < lines.Length; i++)
            {
                var code = Regex.Replace(lines[i], "//.*$", ""); // comments may say "no floats"
                if (Banned.IsMatch(code)) hits.AppendLine($"{file}:{i + 1}: {lines[i].Trim()}");
            }
        }
        Assert.IsEmpty(hits.ToString(), "Rules core purity check failed");
    }
}
