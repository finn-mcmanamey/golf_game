// Plays seeded bot nights with no Unity and prints one CSV row per night. Exits non-zero if any night throws or
// soft-locks (T-SIM-006-3). Usage: --seeds N --night K --bot idle|fighter|prepped
using System;
using Sleepwalker.Bots;

int seeds = 1000, night = 2; string botName = "prepped";
if (args.Length > 0 && args[0] == "--core")
{
    // The rules core on the real Home 1 data: dawn rates per night for guard bots of three reaction rates (N19).
    string root = args.Length > 1 ? args[1] : "sleepwalker-unity", rules = root + "/Assets/Sleepwalker/Content";
    var home = Sleepwalker.Rules.HomeLoader.Load(f => System.IO.File.ReadAllText($"{rules}/Homes/H01_Unsent/Rules/{f}"),
        System.IO.File.ReadAllText($"{rules}/Shared/Rules/tune.json"));
    Console.Write(Sleepwalker.Bots.Core.CoreRunner.Table(home, args.Length > 2 ? int.Parse(args[2]) : 30, new[] { 0, 20, 40, 70, 95 }));
    return 0;
}
for (int i = 0; i + 1 < args.Length; i += 2)
{
    if (args[i] == "--seeds") seeds = int.Parse(args[i + 1]);
    else if (args[i] == "--night") night = int.Parse(args[i + 1]);
    else if (args[i] == "--bot") botName = args[i + 1];
}
IBot bot = botName switch
{
    "idle" => new IdleBot(),
    "fighter" => new FighterBot(60, false, 1),
    _ => new FighterBot(60, true, 1),
};
try
{
    var rows = BotRunner.Many(bot, seeds, night);
    Console.Write(BotRunner.Csv(rows));
    int clean = rows.FindAll(r => r.Clean).Count;
    Console.Error.WriteLine($"{bot.Name} night {night}: {clean}/{seeds} reached dawn");
    return 0;
}
catch (Exception e)
{
    Console.Error.WriteLine("bot run failed: " + e.Message);
    return 1;
}
