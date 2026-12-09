// PH054 crowd steering: agents walk to a door, then to a goal, keeping apart and out of walls.
// Pure 2D: used for disembarking and boarding through train doors. Deterministic, fixed step.
export interface Walker {x: number; z: number; door: number; goal: [number, number]; out: boolean}
export interface Car {minX: number; maxX: number; minZ: number; maxZ: number; doors: number[]; side: 1 | -1; width: number}

const R = 0.3, SPEED = 1.4;

/** Advance every walker one step of dt seconds. Returns how many are still aboard. */
export function step(ws: Walker[], car: Car, dt = 0.1): number {
  const wall = car.side > 0 ? car.maxZ : car.minZ;
  for (const w of ws) {
    const dx0 = car.doors[w.door]!;
    // inside: head for the door; at the door: step through; outside: head for the goal
    const [tx, tz] = w.out ? w.goal : Math.abs(w.x - dx0) > car.width / 2 - R ? [dx0, w.z] : [dx0, wall + car.side];
    let vx = tx - w.x, vz = tz - w.z;
    const d = Math.hypot(vx, vz) || 1;
    vx = (vx / d) * SPEED; vz = (vz / d) * SPEED;
    // separation with right of way: you only yield to people ahead of you (nearer the way out),
    // so the leader always moves and the queue never locks
    const ahead = (o: Walker) => (o.out !== w.out ? o.out : (o.z - w.z) * car.side > 1e-9 || (Math.abs(o.z - w.z) <= 1e-9 && ws.indexOf(o) < ws.indexOf(w)));
    for (const o of ws) {
      if (o === w || !ahead(o)) continue;
      const ox = w.x - o.x, oz = w.z - o.z, od = Math.hypot(ox, oz);
      if (od > 0 && od < 4 * R) { vx += (ox / od) * (4 * R - od) * 2; vz += (oz / od) * (4 * R - od) * 2; }
      else if (od === 0) vx += w.door % 2 ? 0.2 : -0.2;
    }
    const nx = w.x + vx * dt, nz = w.z + vz * dt;
    w.x = nx; w.z = nz;
    clamp(w, car);
    if (!w.out && (car.side > 0 ? w.z > wall + R : w.z < wall - R)) w.out = true;
  }
  return ws.filter((w) => !w.out).length;
}

/** Walls: aboard you stay inside the car except through a door gap; outside you cannot re-enter. */
function clamp(w: Walker, car: Car) {
  const wall = car.side > 0 ? car.maxZ : car.minZ;
  const inDoor = car.doors.some((d) => Math.abs(w.x - d) <= car.width / 2 - R);
  if (!w.out) {
    w.x = Math.min(car.maxX - R, Math.max(car.minX + R, w.x));
    const inner = car.side > 0 ? car.minZ + R : car.maxZ - R;
    if (car.side > 0) w.z = Math.max(inner, inDoor ? w.z : Math.min(w.z, wall - R));
    else w.z = Math.min(inner, inDoor ? w.z : Math.max(w.z, wall + R));
  } else if (car.side > 0 ? w.z < wall + R : w.z > wall - R) w.z = car.side > 0 ? wall + R : wall - R;
}

/** Is a point inside a wall (not in a door gap) of the car's door side? For tests. */
export const inWall = (x: number, z: number, car: Car) => {
  const wall = car.side > 0 ? car.maxZ : car.minZ;
  return Math.abs(z - wall) < R * 0.5 && !car.doors.some((d) => Math.abs(x - d) <= car.width / 2) && x > car.minX && x < car.maxX;
};
