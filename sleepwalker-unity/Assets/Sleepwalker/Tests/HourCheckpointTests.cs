// Continue resumes at the last chime: the checkpoint survives the save, and bad text is ignored, never misread.
using NUnit.Framework;
using Sleepwalker;
using Sleepwalker.Saves;

public class HourCheckpointTests
{
    [Test] public void RoundTripsThroughTheSave()
    {
        var c = new HourCheckpoint(1, 10800, new Tile(2, 3), 150, 1);
        var d = new SaveData { Hour = c.Encode() };
        var back = HourCheckpoint.Decode(SaveData.FromFields(d.ToFields()).Hour).Value;
        Assert.AreEqual(1, back.Night); Assert.AreEqual(10800, back.Tick);
        Assert.AreEqual(new Tile(2, 3), back.Body); Assert.AreEqual(150, back.Lucidity100); Assert.AreEqual(1, back.Pips);
    }

    [Test] public void MalformedOrEmptyIsNoCheckpoint()
    {
        Assert.IsNull(HourCheckpoint.Decode(""));
        Assert.IsNull(HourCheckpoint.Decode("1,2,3"));
        Assert.IsNull(HourCheckpoint.Decode("1,x,2,3,4,5"));
        Assert.IsNull(HourCheckpoint.Decode("1,0,2,3,4,5"), "tick 0 is the start of the night: nothing to resume");
    }

    [Test] public void ThePlaceNamesTheHour() => Assert.AreEqual("Wren · Night 1 · Hour 2 of 3", TitleText.Place(1, true, 2));
}
