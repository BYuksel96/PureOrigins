// Coordinates are in the 1672 x 941 artwork. Y increases towards the viewer
// on the ground plane. Only the front lane crosses under the page copy.
export const cycleLength = 23;
export const loads = ["greens", "oranges", "plums", "apples"] as const;
export type Load = (typeof loads)[number];
export type Point = { x: number; y: number };

export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const clamp = (u: number) => Math.min(1, Math.max(0, u));
export function ease(u: number) {
  u = clamp(u);
  return u * u * (3 - 2 * u);
}
export function windowed(t: number, start: number, end: number, fade: number) {
  return ease((t - start) / fade) - ease((t - end) / fade);
}

// Cruise at constant speed between short acceleration and braking phases.
function travel(t: number, seconds: number) {
  const ramp = Math.min(0.36, seconds / 3);
  const u = clamp(t / seconds) * seconds;
  const d = Math.min(u, seconds - u);
  const x = (d < ramp ? (d * d) / (2 * ramp) : d - ramp / 2) / (seconds - ramp);
  return u < seconds / 2 ? x : 1 - x;
}

export type Walk = {
  x: number;
  y: number;
  feet: Point[];
  bob: number;
  swing: number;
  roll: number;
};

// Distance drives footsteps. A planted shoe stays in world space while
// the other swings and the body travels over it. End with both feet down.
export function walk(
  t: number,
  seconds: number,
  from: number,
  to: number,
  stride: number,
  stance: number,
  ground: (x: number) => number,
): Walk {
  const steps = 2 * Math.max(2, Math.round(Math.abs(to - from) / (2 * stride)));
  const progress = travel(t, seconds) * steps;
  const xAt = (i: number) => mix(from, to, clamp(i / steps));
  const x = xAt(progress);
  const phase = progress * Math.PI;
  const feet = [0, 1].map((side) => {
    const offset = to > from ? 1 - side : side;
    const start = 2 * Math.floor((progress - offset) / 2) + offset;
    const u = clamp((progress - start - 0.05) / 0.9);
    const foothold = (k: number) => {
      const center = k <= 0.5 ? from : k >= steps - 0.5 ? to : xAt(k);
      return { x: center + (side ? stance : -stance), y: ground(center) + (side ? 4 : -4) };
    };
    const a = foothold(start - 0.5),
      b = foothold(start + 1.5);
    return { x: mix(a.x, b.x, ease(u)), y: mix(a.y, b.y, ease(u)) - Math.sin(Math.PI * u) * stride * 0.25 };
  });
  return {
    x,
    y: ground(x),
    feet,
    bob: -(Math.sin(phase) ** 2) * stride * 0.095,
    swing: Math.sin(phase),
    roll: Math.sin(phase) * 0.043,
  };
}

export const steps = Array.from({ length: 6 }, (_, i) => ({ x: 805 + 47 * i, y: 701 - 37 * i }));
const stepTime = 0.72;

// A pivot is a pair of short steps with a planted foot between them.
// Facing is the lateral component of the heading, from -1 (left) to +1 (right).
function pivot(feet: Point[], progress: number) {
  const lift = feet.map((foot, i) => {
    const step = clamp(progress * 2 - i);
    const rise = Math.sin(Math.PI * step);
    return { x: foot.x + (i ? -1 : 1) * 4 * rise, y: foot.y - 6 * rise };
  });
  return { facing: Math.cos(Math.PI * ease(progress)), feet: lift };
}

export const paintPot = { x: 685, y: 668 };

// Both shoes land on a tread before advancing. Turn on the top landing,
// walk down facing the kettle, and turn uphill after reloading.
export function climb(time: number) {
  // Two painting trips per delivery. Arrive before the inspection so the
  // supervisor never stands in front of the worker at the paint kettle.
  const trip = cycleLength / 2;
  const t = ((time % trip) / trip) * 14;
  const descending = t >= 8.15;
  const beat = clamp((descending ? t - 8.15 : t) / (stepTime * 5)) * 5;
  const index = Math.min(4, Math.floor(beat));
  const u = beat - index;
  const from = steps[descending ? 5 - index : index],
    to = steps[descending ? 4 - index : index + 1];
  const feet = [-1, 1].map((side) => {
    const leading = descending ? side < 0 : side > 0;
    const p = clamp((u - (leading ? 0.03 : 0.52)) / 0.45);
    return {
      x: mix(from.x, to.x, ease((p - (descending ? 0 : 0.27)) / 0.73)) + side * 12,
      y: mix(from.y, to.y, ease((p - (descending ? 0.32 : 0)) / 0.68)) - Math.sin(Math.PI * p) * 10,
    };
  });
  const support = ease((u - 0.16) / 0.62);
  const turn = pivot(feet, clamp((t - 7.4) / 0.7) - clamp((t - 13.24) / 0.7));
  return {
    t,
    ...turn,
    x: mix(from.x, to.x, ease(u)),
    y: mix(from.y, to.y, support),
    bob: -Math.sin(u * Math.PI) * 9,
    roll: Math.sin(u * Math.PI) * 0.084,
    paint: windowed(t, 3.65, 6.8, 0.55),
    dip: windowed(t, 11.83, 12.8, 0.42),
  };
}

export function inspection(time: number, left: number) {
  const t = (time + 2.63) % cycleLength;
  if (t > 13) return;
  const lane = (x: number) => 759 + 77 * ease((765 - x) / 140) + 32 * ease((x - 1080) / 199);
  const pose =
    t < 7.1 ? walk(t, 5, left - 140, 765, 48, 24, lane) : walk(t - 7.1, 5.5, 765, 1815, 48, 24, lane);
  const check = windowed(t, 5.61, 6.26, 0.33);
  const nod = windowed(t, 6.3, 6.61, 0.28);

  const pencil = {
    x: 743 + 7 * pose.swing - 10 * check,
    y: 602 - 49 * check + 4 * pose.swing,
    rotation: 0.19 * (1 - check),
  };
  return { pose, t, check, nod, pencil };
}

export const dropX = 1145,
  dropY = 842;
export function delivery(time: number, left: number) {
  const t = time % cycleLength;
  const load = loads[Math.floor(time / cycleLength) % loads.length];
  const direction = t < 11 ? -1 : 1;
  const stop = dropX - direction * 84;
  const off = left - 155;
  // The empty-handed trips pass behind the parked crate, with a short
  // step back to make room to walk past its side.
  const emptyGround = (x: number) =>
    808 + 24 * ease((900 - x) / 280) - 39 * ease((stop - x) / 135) * ease((x - 703) / 231);
  const lane = (x: number) => 808 + 24 * ease((900 - x) / 280);
  const pose =
    t < 4.95
      ? walk(t, 3.5, 1900, stop, 52, 26, lane)
      : t < 11
        ? walk(t - 4.95, 5.65, stop, off, 52, 26, emptyGround)
        : t < 17.85
          ? walk(t - 11.16, 5.18, off, stop, 52, 26, emptyGround)
          : walk(t - 17.85, 4.22, stop, 1900, 52, 26, lane);
  const carry = 1 - windowed(t, 3.55, 16.97, 0.83);
  const grip = 1 - windowed(t, 4.42, 16.4, 0.5);
  const crouch = windowed(t, 3.47, 4.42, 0.52) + windowed(t, 16.29, 17.28, 0.56);
  const crate = { x: mix(dropX, pose.x + direction * 84, carry), y: mix(dropY, pose.y - 19 + pose.bob, carry) };
  return { pose, direction, load, carry, grip, crouch, crate };
}

export const stations = [1312, 1494];
export const coneGround = 758;
export function cones(time: number) {
  const t = time % cycleLength;
  // Place from the far end of the line, collect in reverse order.
  const stops = [
    { start: 0, at: 2.48, leave: 4.38, end: 6.72, index: 0, placing: true },
    { start: 7, at: 8.4, leave: 10.3, end: 11.8, index: 1, placing: true },
    { start: 12.2, at: 13.6, leave: 15.5, end: 17.1, index: 1, placing: false },
    { start: 17.25, at: 19.18, leave: 21.08, end: 22.99, index: 0, placing: false },
  ];
  // Stay at the exit until the next trip starts offscreen.
  const stop = stops.findLast((s) => t >= s.start)!;
  const { at, leave, start, end, index, placing } = stop;
  const anchor = stations[index] + 93;
  const lane = (x: number) => 728 - 28 * ease((x - anchor) / 200);
  const pose =
    t < leave
      ? walk(t - start, at - start, 1820, anchor, 49, 24, lane)
      : walk(t - leave, end - leave, anchor, 1820, 49, 24, lane);
  const lower = ease((t - at) / 0.72);
  const carry = placing ? 1 - lower : ease((t - at - 0.48) / 0.75);
  const grip = placing ? 1 - ease((t - at - 0.75) / 0.5) : ease((t - at) / 0.43);
  const crouch = windowed(t, at - 0.12, at + 0.72, 0.53);
  // Finish the release or lift before pivoting. A carried cone swings
  // in front of the body, while one on the ground stays at its station.
  const turn = pivot(pose.feet, (t - at - 1.27) / 0.59);
  const facing = -turn.facing;
  const active = {
    x: mix(stations[index], pose.x + 93 * facing, carry),
    y: mix(coneGround, pose.y - 49 + pose.bob + 13 * (1 - facing ** 2), carry),
  };
  return { pose: { ...pose, feet: turn.feet }, facing, active, crouch, grip, index };
}
