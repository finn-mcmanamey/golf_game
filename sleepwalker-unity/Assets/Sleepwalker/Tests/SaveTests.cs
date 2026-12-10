// Pack P009: T-SAVE-009-1 (a write killed at any point never corrupts the last save), T-SAVE-009-2 (older saves
// migrate, newer ones are refused clearly) and round-trips.
using System;
using System.IO;
using System.Text;
using NUnit.Framework;
using Sleepwalker;
using Sleepwalker.Saves;

public class SaveTests
{
    string dir;
    [SetUp] public void MakeDir() { dir = Path.Combine(Path.GetTempPath(), "sw_save_" + Guid.NewGuid().ToString("N")); Directory.CreateDirectory(dir); }
    [TearDown] public void Clean() { try { Directory.Delete(dir, true); } catch (IOException) { } }

    [Test] public void RoundTrip()
    {
        var d = new SaveData { Night = 4, Best = 3, Dawns = 5, Losses = 7, LastPlayed = "2026-12-09 \"quoted\" \\ é" };
        SaveStore.Save(dir, d, "0.1.0");
        var back = SaveStore.Load(dir, out var note);
        Assert.IsNull(note);
        Assert.AreEqual((4, 3, 5, 7, d.LastPlayed), (back.Night, back.Best, back.Dawns, back.Losses, back.LastPlayed));
    }

    [Test] public void NoSaveIsAFreshStart()
    {
        var d = SaveStore.Load(dir, out var note);
        Assert.AreEqual(1, d.Night); Assert.AreEqual(0, d.Best); Assert.IsNull(note);
    }

    [Test] public void TwoHundredKilledWritesNeverLoseTheLastGoodSave() // T-SAVE-009-1
    {
        var rng = new Rng(9);
        SaveStore.Save(dir, new SaveData { Night = 1 }, "0.1.0");
        int lastGood = 1;
        for (int i = 0; i < 200; i++)
        {
            int next = lastGood + 1;
            var bytes = Encoding.UTF8.GetBytes(SaveStore.Encode(new SaveData { Night = next }, "0.1.0"));
            switch (rng.Range(3))
            {
                case 0: // killed while writing the temp file: a torn .tmp is left behind
                    File.WriteAllBytes(SaveStore.FileIn(dir) + ".tmp", Sub(bytes, rng.Range(bytes.Length)));
                    break;
                case 1: // the disk tore the main file itself (worse than a kill): the backup must save us
                    SaveStore.Save(dir, new SaveData { Night = next }, "0.1.0");
                    File.WriteAllBytes(SaveStore.FileIn(dir), Sub(bytes, rng.Range(bytes.Length)));
                    var fromBackup = SaveStore.Load(dir, out var note);
                    Assert.AreEqual(lastGood, fromBackup.Night, $"round {i}: backup holds the save before");
                    StringAssert.Contains("damaged", note);
                    SaveStore.Save(dir, new SaveData { Night = lastGood }, "0.1.0"); // the game rewrites what it loaded
                    continue;
                default: // a write that finishes
                    SaveStore.Save(dir, new SaveData { Night = next }, "0.1.0");
                    lastGood = next;
                    break;
            }
            Assert.AreEqual(lastGood, SaveStore.Load(dir, out _).Night, $"round {i}");
        }
    }

    static byte[] Sub(byte[] b, int n) { var r = new byte[n]; Array.Copy(b, r, n); return r; }

    [Test] public void AFlippedByteIsCaughtByTheChecksum()
    {
        SaveStore.Save(dir, new SaveData { Night = 2 }, "0.1.0");
        SaveStore.Save(dir, new SaveData { Night = 3 }, "0.1.0");
        var text = File.ReadAllText(SaveStore.FileIn(dir)).Replace("\"night\":\"3\"", "\"night\":\"9\"");
        File.WriteAllText(SaveStore.FileIn(dir), text);
        Assert.AreEqual(2, SaveStore.Load(dir, out var note).Night, "the edited file fails its checksum; the backup loads");
        Assert.IsNotNull(note);
    }

    // playtest 2026-12-10: the save after a rescue used to move the damaged file into the backup slot
    [Test] public void SavingOverADamagedFileKeepsTheGoodBackup()
    {
        SaveStore.Save(dir, new SaveData { Night = 2 }, "0.1.0");
        SaveStore.Save(dir, new SaveData { Night = 3 }, "0.1.0");
        File.WriteAllText(SaveStore.FileIn(dir), "garbage");
        Assert.AreEqual(2, SaveStore.Load(dir, out _).Night, "rescued from the backup");
        SaveStore.Save(dir, new SaveData { Night = 2 }, "0.1.0"); // the game writes what it loaded
        File.WriteAllText(SaveStore.FileIn(dir), "garbage again");
        Assert.AreEqual(2, SaveStore.Load(dir, out var note).Night, "a second bad write still finds a good backup");
        StringAssert.Contains("damaged", note);
    }

    [Test] public void AnOlderSaveMigrates() // T-SAVE-009-2
    {
        string body = "{\"best\":\"3\",\"night\":\"4\"}";
        string v1 = "{\"magic\":\"SLEEPWALKER\",\"save_version\":1,\"game_version\":\"0.0.9\",\"crc\":" + SaveStore.Fnv(body) + ",\"data\":" + body + "}";
        var d = SaveStore.Decode(v1);
        Assert.AreEqual(4, d.Night); Assert.AreEqual(3, d.Best);
        Assert.AreEqual(3, d.Dawns, "v1 had no dawn count; best is the honest floor");
        Assert.AreEqual(0, d.Losses);
    }

    [Test] public void ANewerSaveIsRefusedWithAClearMessage() // T-SAVE-009-2
    {
        string body = "{\"night\":\"4\"}";
        string v99 = "{\"magic\":\"SLEEPWALKER\",\"save_version\":99,\"game_version\":\"9.0\",\"crc\":" + SaveStore.Fnv(body) + ",\"data\":" + body + "}";
        File.WriteAllText(SaveStore.FileIn(dir), v99);
        var e = Assert.Throws<SaveRefused>(() => SaveStore.Load(dir, out _));
        StringAssert.Contains("newer version", e.Message);
    }

    [Test] public void NotASaveIsRejected() => Assert.Throws<FormatException>(() => SaveStore.Decode("{\"magic\":\"OTHER\",\"save_version\":1}"));
}
