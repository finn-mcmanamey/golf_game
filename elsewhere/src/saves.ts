// PH144 versioned, validated saves. A bad or old save never overwrites a good one:
// it is migrated, or rejected with a reason, and the last good save is kept as a backup.
import {newGame, PASSENGERS, type State} from './sim';

export const SAVE_VERSION = 3; // 3: Tier B far worlds (s.far, accounts.far)
export type Loaded = {ok: true; state: State; note: string} | {ok: false; reason: string};

/** Fill fields that newer versions added, from a fresh game with the same seed and passenger. */
function migrate(d: Record<string, unknown>): State {
  const base = newGame(d.seed as number, d.pid as string) as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(base)) if (!(k in d)) d[k] = v;
  (d.accounts as Record<string, number>).far ??= (base.accounts as Record<string, number>).far!;
  d.sv = SAVE_VERSION;
  return d as unknown as State;
}
/** Check the invariants a save must hold before it may become the live game. */
export function validate(s: State): string | null {
  if (!Number.isFinite(s.minute) || s.minute < 0) return 'its clock is broken';
  if (!PASSENGERS.some((p) => p.id === s.pid)) return 'it names no known passenger';
  if (Object.values(s.accounts).some((v) => !Number.isInteger(v) || v < 0)) return 'its money does not add up';
  if (Object.values(s.inv).some((n) => !Number.isInteger(n) || n! < 0)) return 'its pack has impossible counts';
  if (s.needs && Object.values(s.needs).some((v) => !Number.isFinite(v))) return 'its needs are corrupt';
  return null;
}
export function parse(json: string | null): Loaded {
  if (!json) return {ok: false, reason: 'there is no save'};
  let d: Record<string, unknown>;
  try { d = JSON.parse(json); } catch { return {ok: false, reason: 'the file is not readable (it may be cut short)'}; }
  if (!d || d.v !== 1 || typeof d.seed !== 'number' || typeof d.pid !== 'string') return {ok: false, reason: 'it is not an ELSEWHERE save'};
  if (typeof d.sv === 'number' && d.sv > SAVE_VERSION) return {ok: false, reason: 'it comes from a newer version of the game'};
  const old = d.sv !== SAVE_VERSION, state = migrate(d), bad = validate(state);
  return bad ? {ok: false, reason: bad} : {ok: true, state, note: old ? 'An older save: updated to this version.' : ''};
}
