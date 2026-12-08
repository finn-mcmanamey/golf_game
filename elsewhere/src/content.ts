// Authored text and goal logic. Pure functions of state: no rendering, no input.
import * as S from './sim';
import {State} from './sim';

export const NOTES = [
  'Meridian field log, 14 March: "The coupling held for nine seconds. When it let go, the east paddock was wet with salt water."',
  'Orchard tally, unsigned: "Three rows bore fruit twice this week. The second crop tastes of smoke and cold."',
  'Quarry foreman: "We found cut stone in the seam. Older than the valley maps. The marks match nothing we use."',
  'Water board memo: "Do not draw from the river below the viaduct. Whatever comes through at night drains into it."',
  'Freight manifest, torn: "Consignment for EMBERLINE STATION. No such station on any line we run."',
  'Chalk on the tunnel mouth: "WEST CUT CLOSED. The line does not go where it used to. Ask Meridian why."',
  'Halt notice: "Last service departs 23:52. Passengers ride at their own risk. The halt may not be here in the morning."',
  'Market ledger margin: "Lattice glass, 3 pieces, paid cash to a woman who said she walked here from a city with no name."',
];

export const ZONE_NOTE: Record<S.WorldId, string> = {
  familiar: '',
  overgrowth: 'A ranger\'s tag nailed to a trunk: "Fold Basin survey. If found, the forest has moved again."',
  still: 'A frost-stiff card: "Hallow Range maintenance. Thermal cells keep you alive here. Take what you need."',
  drowned: 'A waterlogged ticket: "Shallowmarket ferry, single. The tide gate opens at midnight."',
  unwritten: 'Etched in a pylon: "LATTICE DISTRICT. Systems at 31%. Visitors are logged and then forgotten."',
  beneath: 'Soot on a lift door: "Emberline down-shaft. Mind the air. Mind the heat. Mind the hour."',
};

export const BEATS: [number, string, string][] = [
  [0, 'Reveal', 'See what the night changed.'],
  [30, 'Rest', 'Sleep at Rowan Lodging, or press Z to wait.'],
  [360, 'Exploit', 'Reach what arrived before it leaves at midnight.'],
  [720, 'Work', 'Errands, freight and trade.'],
  [1140, 'Position', 'Where will you be when the land changes?'],
  [1410, 'Midnight', 'Commit. The Midnight Service leaves at 23:52.'],
];
export const beatAt = (minute: number) => [...BEATS].reverse().find(([t]) => minute % 1440 >= t)!;

const ADAPT = ['has started hauling water for a ferryman', 'swears the trees moved in the night', 'traded their coat for a lamp and regrets it',
  'has been mapping the seam with string', 'found work fixing a lift', 'kept the others calm by singing'];
export const adapted = (s: State, pid: string) => ADAPT[Number(pid.slice(1)) % ADAPT.length]!;

type Goal = {text: string; done: boolean};
/** Short, medium and long goals, always derived from state (GD-05). */
export function goals(s: State): {short: Goal[]; medium: Goal[]; long: Goal[]} {
  const f = s.flags, me = S.me(s), known = S.PASSENGERS.filter((p) => S.knows(s, p.id));
  const prologue: Goal[] = [
    {text: 'Step off the train', done: !!f.offTrain},
    {text: 'Talk to a fellow passenger', done: !!f.talked},
    {text: 'Eat or drink something (kiosk, a shared apple, the pump)', done: !!f.fed},
    {text: 'Read the departure board in the station hall', done: !!f.board},
    {text: 'At midnight, stand in a changing field or ride the Midnight Service', done: s.rides > 0 || !!s.history.length && s.crossed !== null},
  ];
  const short: Goal[] = S.day(s) === 0 ? prologue : [];
  for (const e of s.errands) short.push({text: `Bring ${e.n} ${S.item(e.want).name} to ${S.PASSENGERS.find((p) => p.id === e.npc)!.name} (${S.money(e.reward)})`, done: false});
  const stranded = Object.entries(s.stranded);
  if (stranded.length) short.push({text: `Find ${stranded.length} stranded passenger(s) in ${[...new Set(stranded.map(([, z]) => S.ZONES[z].name))].join(' and ')} before midnight`, done: false});
  const tr = S.trader(s);
  if (tr && s.traded < S.TRADER_CAP) short.push({text: `Sell cargo to the trader in ${S.ZONES[tr.zone].name}`, done: false});
  const ambition: Goal = /rail|conductor|engineer|driver|signal/.test(me.occupation) ? {text: 'Ride the Midnight Service three times', done: s.rides >= 3}
    : /medic|nurse|doctor|paramedic/.test(me.occupation) ? {text: 'Bring five stranded people home', done: s.rescued.length >= 5}
    : /owner|business|shop|trader|merchant|account/.test(me.occupation) ? {text: 'Hold ₥200.00', done: s.accounts.player >= 20000}
    : {text: 'Complete ten errands for the townsfolk', done: s.done >= 10};
  return {
    short,
    medium: [
      {text: 'Ride the Midnight Service across a Convergence', done: s.rides > 0},
      {text: `Set foot in three other worlds (${s.visited.length}/3)`, done: s.visited.length >= 3},
      {text: `Complete five errands (${Math.min(s.done, 5)}/5)`, done: s.done >= 5},
    ],
    long: [
      ambition,
      {text: `Find the people ${me.name.split(' ')[0]} knows (${known.filter((p) => s.met.includes(p.id)).length}/${known.length})`, done: known.every((p) => s.met.includes(p.id))},
      {text: `Reunite ten passengers (${s.rescued.length}/10)`, done: s.rescued.length >= 10},
      {text: `Read every Meridian note (${s.notes.filter((n) => n.startsWith('note')).length}/${NOTES.length})`, done: s.notes.filter((n) => n.startsWith('note')).length >= NOTES.length},
    ],
  };
}
export const nextGoal = (s: State) => goals(s).short.find((g) => !g.done)?.text ?? goals(s).medium.find((g) => !g.done)?.text ?? '';
