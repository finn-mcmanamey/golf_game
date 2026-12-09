// Authored text and goal logic. Pure functions of state: no rendering, no input.
import * as S from './sim';
import * as Soc from './society';
import {State} from './sim';
import * as F from './far';

export const NOTES = [
  'Meridian field log, 14 March: "The coupling held for nine seconds. When it let go, the east paddock was wet with salt water."',
  'Orchard tally, unsigned: "Three rows bore fruit twice this week. The second crop tastes of smoke and cold."',
  'Quarry foreman: "We found cut stone in the seam. Older than the valley maps. The marks match nothing we use."',
  'Water board memo: "Do not draw from the river below the viaduct. Whatever comes through at night drains into it."',
  'Freight manifest, torn: "Consignment for EMBERLINE STATION. No such station on any line we run."',
  'Chalk on the tunnel mouth: "WEST CUT CLOSED. The line does not go where it used to. Ask Meridian why."',
  'Halt notice: "Last service departs 23:20 and waits here through midnight. Passengers ride at their own risk. The halt may not be here in the morning."',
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
  [1410, 'Midnight', 'Commit. Saves are closed. The Midnight Service has left.'],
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
      {text: 'Reach Emberline, in The Beneath', done: !!s.flags.emberline},
      {text: `Travel to a far world by road, boat or air (${F.FAR_IDS.filter((w) => s.visited.includes(w)).length}/4 visited)`, done: F.FAR_IDS.some((w) => s.visited.includes(w))},
      {text: 'Complete a research at the Crossing Office', done: s.far.known.length > 0},
    ],
    long: [
      ambition,
      {text: `Find the people ${me.name.split(' ')[0]} knows (${known.filter((p) => s.met.includes(p.id)).length}/${known.length})`, done: known.every((p) => s.met.includes(p.id))},
      {text: `Reunite ten passengers (${s.rescued.length}/10)`, done: s.rescued.length >= 10},
      {text: `Find the passengers who settled in far worlds (${s.far.reunited.length}/${Object.keys(s.far.settled).length})`, done: Object.keys(s.far.settled).length > 0 && s.far.reunited.length >= Object.keys(s.far.settled).length},
      {text: `Raise a waystation in every far world (${s.far.built.length}/4)`, done: s.far.built.length >= 4},
      {text: `Complete all four researches (${s.far.known.length}/4)`, done: s.far.known.length >= 4},
      {text: `Read every Meridian note (${s.notes.filter((n) => n.startsWith('note')).length}/${NOTES.length})`, done: s.notes.filter((n) => n.startsWith('note')).length >= NOTES.length},
    ],
  };
}
export const nextGoal = (s: State) => goals(s).short.find((g) => !g.done)?.text ?? goals(s).medium.find((g) => !g.done)?.text ?? '';

// --- objectives: always one clear next step, with a place to go (onboarding) ---------------
export type Target = {x: number; z: number} | {npc: string} | {nearestNpc: true} | null;
export interface Objective {id: string; text: string; hint: string; target: Target; step?: number}

const MARKET = {x: 35, z: 22}, PUMP = {x: 6, z: 30}, CRATES = {x: 70, z: -20}, SHED = {x: 84, z: 12}, KIOSK = {x: -24, z: -4}, BOARD = {x: 0, z: 8}, DOOR = {x: 11, z: -8.4}, BED = {x: -23, z: 41};

export function objective(s: State): Objective {
  const f = s.flags, carrying = s.carrying;
  const prologue: Objective[] = [
    {id: 'offTrain', text: 'Step off the train', hint: 'WASD to move, mouse to look (click first). The open door is beside you.', target: DOOR},
    {id: 'talked', text: 'Talk to a fellow passenger', hint: 'Walk up to someone and press E.', target: {nearestNpc: true}},
    {id: 'fed', text: 'Get something to eat or drink', hint: 'The kiosk on the platform sells tea and buns. Or press I to eat what you carry.', target: KIOSK},
    {id: 'board', text: 'Read the departure board', hint: "It's in the station hall. It forecasts tonight's Convergence.", target: BOARD},
    {id: 'earned', text: carrying ? 'Deliver the crate to the freight shed' : 'Earn some money hauling freight', hint: 'Take a crate from the yard (E), carry it to the shed: ₥1.80 each. Selling at Cedar Market works too.', target: carrying ? SHED : CRATES},
  ];
  const n = prologue.findIndex((o) => !f[o.id]);
  if (!s.history.length) {
    if (n >= 0) return {...prologue[n]!, step: n + 1};
    const rc = S.railcar(s.minute);
    return {id: 'position', step: 6, text: 'Be aboard the 23:20 Midnight Service, or stand in East Fields at midnight',
      hint: 'The red railcar stops at the east end of the platform (₥2.00). Board it, then press Z to wait for departure.', target: {x: rc.x, z: -7}};
  }
  if (s.far.voyage) { const d = F.FAR[s.far.voyage.w]; return {id: 'voyage', text: `Aboard the ${d.vehicle}`, hint: `Arriving ${S.clock(s.far.voyage.arrive).slice(-5)}. Press Z to wait.`, target: null}; }
  const fw = F.farAt(s.pos[0], s.pos[2]);
  if (fw && !F.linked(s, fw)) return {id: 'far-stranded', text: `Wait for ${F.FAR[fw].hub} to link to the valley again`, hint: `At most ${F.GUARANTEE} nights. Work shifts at the ${F.FAR[fw].institution} and buy food at its counter.`, target: {x: F.FAR[fw].cx - 16, z: F.FAR[fw].cz - 6}};
  if (fw && s.needs.warmth < 40) return {id: 'farwarm', text: `Warm up at the ${F.FAR[fw].institution}`, hint: `${S.WORLDS[fw].name} is ${S.WORLDS[fw].temp < 0 ? 'bitterly cold' : 'raw'}. Every institution keeps a fire (free), and its counter sells what keeps you alive here.`, target: {x: F.FAR[fw].cx - 16, z: F.FAR[fw].cz - 6}};
  if (fw) { const pid = Object.keys(s.far.settled).find((p) => s.far.settled[p] === fw && !s.far.reunited.includes(p));
    if (pid) return {id: `settled:${pid}`, text: `Find ${S.PASSENGERS.find((p) => p.id === pid)!.name} at the ${F.FAR[fw].institution}`, hint: 'Someone from the train has made a life here.', target: {x: F.FAR[fw].cx - 16, z: F.FAR[fw].cz - 10}};
    // away from the valley, valley errands wait: these are the far world's own next steps
    const d = F.FAR[fw], inst = {x: d.cx - 16, z: d.cz - 6}, h = S.hourOf(s);
    if (s.needs.rest < 25) return {id: 'farsleep', text: `Sleep at the ${d.institution}`, hint: 'Travellers may sleep by its fire. A waystation of your own is better.', target: F.built(s, fw) ? {x: d.cx + 23, z: d.cz + 16} : inst};
    if (d.imports.some((k) => s.inv[k])) return {id: 'farsell', text: `Sell valley goods at the ${d.institution}`, hint: `${d.hub} pays almost double for ${d.imports.map((k) => S.item(k).name).join(', ')}.`, target: inst};
    if (F.linked(s, fw) && h >= 17 && h < 21) return {id: 'farhome', text: `Catch the ${d.vehicle} home, or stay the night`, hint: 'Departures 18:30 and 21:00. If you stay and the link closes at midnight, you wait here.', target: {x: d.cx + 6, z: d.cz + 60}};
    if (h >= 7 && h < 18 && !s.flags[`shift:${fw}:${S.day(s)}`]) return {id: 'farwork', text: `Work a shift at the ${d.institution}`, hint: `Two hours: ${d.shift.what}. Paid in marks and a sample.`, target: inst};
    return {id: 'farexplore', text: `Gather ${S.item(S.WORLDS[fw].resource!).name} around ${d.hub}`, hint: 'Glowing sites ring the hub. Samples feed research at the Crossing Office back home.', target: inst};
  }
  if (s.pos[0] > 500 && !s.tunnel) return {id: 'stranded-deep', text: 'Get out of Emberline: the tunnel failed', hint: 'Wait for the tunnel to hold again, take the freight lift if a field turns Beneath, or walk the old service tunnel (6 hours).', target: {x: 563, z: 40}};
  const known = Object.keys(s.stranded).find((p) => S.knows(s, p));
  if (known) return {id: `find:${known}`, text: `Find ${S.PASSENGERS.find((p) => p.id === known)!.name} in ${S.ZONES[s.stranded[known]!].name}`, hint: 'Someone you know was caught by the Convergence. Reach them and press E before midnight.', target: {npc: known}};
  const tr = S.trader(s);
  if (tr && s.traded < S.TRADER_CAP && Object.keys(tr.wants).some((k) => tr.wants[k as S.ItemId] && s.inv[k as S.ItemId])) return {id: 'trader', text: `Sell your cargo to the trader in ${S.ZONES[tr.zone].name}`, hint: 'The trader pays far more than Cedar Market, until midnight.', target: tr};
  const stranded = Object.keys(s.stranded)[0];
  if (stranded) return {id: `find:${stranded}`, text: `Bring ${S.PASSENGERS.find((p) => p.id === stranded)!.name} home from ${S.ZONES[s.stranded[stranded]!].name}`, hint: 'Stranded passengers are lost at the next midnight.', target: {npc: stranded}};
  const e = s.errands.find((x) => (s.inv[x.want] ?? 0) >= x.n);
  if (e) return {id: `errand:${e.npc}`, text: `Take ${e.n} ${S.item(e.want).name} to ${S.PASSENGERS.find((p) => p.id === e.npc)!.name}`, hint: 'Press E on them to hand it over.', target: {npc: e.npc}};
  if (s.injury && !s.injury.treated && s.injury.sev > 20) return {id: 'dress', text: `Dress your ${s.injury.kind}`, hint: s.inv.bandage ? 'Open your pack (I) and use a bandage.' : 'Cedar Market sells bandages. Untreated wounds heal slowly and can turn.', target: s.inv.bandage ? null : MARKET};
  if (s.ill) return {id: 'recover', text: 'Recover from your illness', hint: 'Drink clean water (the pump) so it does not get worse, and rest. A willowbark tonic from Cedar Market cuts it short.', target: PUMP};
  if (s.needs.rest < 25) return {id: 'sleep', text: 'Get some sleep at Rowan Lodging', hint: 'Your bed is inside the lodging on the street.', target: BED};
  if (S.hourOf(s) >= 19) return {id: 'position', text: 'Choose where to be at midnight', hint: 'Read the board for the odds, then ride the 23:20 or stand in a field.', target: BOARD};
  // Tier B: once settled in, the far worlds are the next horizon
  const far = F.farAt(s.pos[0], s.pos[2]);
  const link = F.FAR_IDS.find((w) => F.linked(s, w) && !s.visited.includes(w));
  if (!far && link && S.day(s) >= 2 && S.hourOf(s) >= 6 && S.hourOf(s) < 20) { const d = F.FAR[link]; return {id: 'far', text: `Take the ${d.vehicle} to ${d.hub}`, hint: `${S.WORLDS[link].name} is linked today. Take ${d.imports.map((k) => S.item(k).name).join(' or ')} to sell. Fare ${S.money(d.fare)}; mind the last departure home at 21:00.`, target: d.terminal}; }
  if (tr) return {id: 'cargo', text: `Gather cargo the trader wants (${Object.keys(tr.wants).filter((k) => tr.wants[k as S.ItemId]).map((k) => S.item(k as S.ItemId).name).join(', ')})`, hint: 'Pick apples in the orchard, firewood in the woods, stone at the quarry.', target: tr};
  if (!s.flags.emberline && s.tunnel && S.day(s) >= 1) return {id: 'emberline', text: 'Ride the West Cut shuttle to Emberline', hint: 'From the west end of the platform. Emberline pays well for food and firewood.', target: {x: S.WSTOP, z: -6}};
  if (Soc.pointsFault(s) && !carrying) return {id: 'points', text: 'Free the jammed points in the freight yard', hint: 'The red lamp by the track, east of the yard. ₥3.00, and people will notice.', target: Soc.POINTS};
  return {id: 'work', text: carrying ? 'Deliver the crate to the freight shed' : 'Earn money: haul freight or run errands', hint: 'Talk to townsfolk for errands.', target: carrying ? SHED : CRATES};
}
