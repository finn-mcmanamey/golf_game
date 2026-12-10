// Save codec tests: round trip, migration, refusal of newer saves, damaged files. Runs in Unity and under dotnet test.
using System;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using Sleepwalker.Saves;

public class SaveCodecTests
{
    static JObject Sample() => JObject.Parse(@"{ ""seed"": 7, ""homes"": { ""h01_unsent"": { ""injuries"": 1, ""debt"": 0, ""rules_version"": 2, ""prep_ids"": [""rug""] } } }");

    [Test] public void RoundTripIsExactAndStable()
    {
        var bytes = SaveCodec.Encode(Sample(), "0.1.0");
        var r = SaveCodec.Decode(bytes);
        Assert.IsTrue(r.Ok, r.Reason);
        Assert.IsFalse(r.Migrated);
        Assert.IsTrue(JToken.DeepEquals(Sample(), r.Data));
    }

    [Test] public void OldSaveMigratesForward()
    {
        var v1 = JObject.Parse(@"{ ""debt"": 2, ""homes"": { ""h01_unsent"": { ""injuries"": 0 } } }");
        var env = new JObject { ["magic"] = "SLPW", ["save_version"] = 1, ["game_version"] = "0.0.1", ["crc"] = SaveCodec.Crc(v1.ToString(Newtonsoft.Json.Formatting.None)), ["data"] = v1.ToString(Newtonsoft.Json.Formatting.None) };
        var r = SaveCodec.Decode(Gzip(env.ToString()));
        Assert.IsTrue(r.Ok, r.Reason);
        Assert.IsTrue(r.Migrated);
        Assert.AreEqual(2, (int)r.Data["homes"]["h01_unsent"]["debt"]);
        Assert.AreEqual(1, (int)r.Data["homes"]["h01_unsent"]["rules_version"]);
        Assert.IsNull(r.Data["debt"]);
    }

    [Test] public void NewerSaveIsRefusedInPlainWords()
    {
        var env = JObject.Parse(@"{ ""magic"": ""SLPW"", ""save_version"": 99, ""crc"": 0, ""data"": """" }");
        env["crc"] = SaveCodec.Crc("");
        var r = SaveCodec.Decode(Gzip(env.ToString()));
        Assert.IsFalse(r.Ok);
        StringAssert.Contains("newer version", r.Reason);
    }

    [Test] public void TruncatedAndRandomBytesFailSafely()
    {
        var good = SaveCodec.Encode(Sample(), "0.1.0");
        Assert.IsFalse(SaveCodec.Decode(new ArraySegment<byte>(good, 0, good.Length / 2).ToArray()).Ok);
        var rnd = new byte[512]; new Random(1).NextBytes(rnd);
        Assert.IsFalse(SaveCodec.Decode(rnd).Ok);
    }

    static byte[] Gzip(string s)
    {
        var raw = System.Text.Encoding.UTF8.GetBytes(s);
        using var ms = new System.IO.MemoryStream();
        using (var gz = new System.IO.Compression.GZipStream(ms, System.IO.Compression.CompressionLevel.Optimal)) gz.Write(raw, 0, raw.Length);
        return ms.ToArray();
    }
}
