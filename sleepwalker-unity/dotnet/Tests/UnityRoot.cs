using System.IO;
using NUnit.Framework;

// Unity runs tests from the project folder; make dotnet do the same so relative Assets/ paths resolve.
[SetUpFixture]
public class UnityRoot
{
    [OneTimeSetUp]
    public void Enter() =>
        Directory.SetCurrentDirectory(Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "../../../../..")));
}
