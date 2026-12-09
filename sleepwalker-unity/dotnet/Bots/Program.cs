// Plays seeded bot nights with no Unity and prints one CSV row per night. Exits non-zero if any night throws or
// soft-locks (T-SIM-006-3). Usage: --seeds N --night K --bot idle|fighter|prepped
using System;
using Sleepwalker.Bots;

int seeds = 1000, night = 2; string botName = "prepped";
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
