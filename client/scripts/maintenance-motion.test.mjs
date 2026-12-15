// Run with Node 22.18+ via node --test scripts/maintenance-motion.test.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import {
  climb,
  cones,
  coneGround,
  cycleLength,
  delivery,
  dropX,
  dropY,
  inspection,
  loads,
  stations,
  steps,
  walk,
} from "../src/components/maintenance/motion.ts";

test("each tread is reached in order, and painting and dipping happen on their respective landings", () => {
  const landings = [];
  for (let frame = 0; frame < (cycleLength / 2) * 60; frame++) {
    const pose = climb(frame / 60);
    const level = steps.findIndex((step) =>
      pose.feet.every((foot) => Math.abs(foot.y - step.y) < 0.01 && Math.abs(foot.x - step.x) < 14),
    );
    if (level >= 0 && landings.at(-1) !== level) landings.push(level);
    if (pose.paint) assert.equal(level, 5);
    if (pose.dip) assert.equal(level, 0);
  }
  assert.deepEqual(landings, [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]);
  assert.equal(climb(5).paint, 1);
  assert.equal(climb(10.5).dip, 1);
});

test("supervisor enters, inspects and exits with pencil and glove clear of the clipboard", () => {
  assert.ok(inspection(20.4, 0).pose.x < 0);
  assert.ok(inspection(3.45, 0).check > 0.9);
  assert.ok(inspection(9.9, 0).pose.x > 1672);
  for (let frame = 0; frame < cycleLength * 60; frame++) {
    const state = inspection(frame / 60, 0);
    if (!state) continue;
    if (state.check) assert.equal(climb(frame / 60).y, steps[5].y);
    // The back of the board starts at x=803 in torso space.
    const { x, angle } = state.pencil;
    assert.ok(x + Math.max(30, 32 * Math.abs(Math.sin(angle)) + 6) < 803);
    assert.ok(angle < 0);
  }
});

test("the same crate is released, left in place, reclaimed and carried away before the load changes", () => {
  assert.equal(new Set(loads).size, 4);
  for (const left of [0, 590, -420]) {
    for (let i = 0; i < loads.length; i++) {
      const at = (t) => delivery(i * cycleLength + t, left);
      assert.ok(at(0).crate.x - 95 > 1672);
      assert.equal(at(2).direction, -1);
      assert.equal(at(2).carry, 1);
      for (let frame = 0; frame < cycleLength * 60; frame++) {
        const s = at(frame / 60);
        assert.equal(s.load, loads[i]);
        if (s.carry > 0) assert.equal(s.grip, 1);
        if (!s.carry) assert.deepEqual(s.crate, { x: dropX, y: dropY });
      }
      assert.equal(at(6).grip, 0);
      assert.ok(at(10.7).pose.x + 115 < left);
      assert.ok(at(11.15).pose.x + 115 < left);
      assert.equal(at(13).direction, 1);
      assert.equal(at(16).carry, 0);
      assert.equal(at(19).carry, 1);
      assert.ok(at(22.5).crate.x - 95 > 1672);
      assert.notEqual(at(22.5).load, at(cycleLength).load);
    }
  }
});

test("cones are put down and then retrieved in reverse order without moving unheld", () => {
  for (const [time, index, grip] of [
    [1, 0, 1],
    [5, 0, 0],
    [8, 1, 1],
    [11, 1, 0],
    [13, 1, 0],
    [16, 1, 1],
    [18, 0, 0],
    [22, 0, 1],
  ]) {
    const state = cones(time);
    assert.equal(state.index, index);
    assert.equal(state.grip, grip);
  }
  for (let frame = 0; frame < cycleLength * 60; frame++) {
    const { active, index, grip } = cones(frame / 60);
    if (grip < 1) assert.deepEqual(active, { x: stations[index], y: coneGround });
  }
});

test("at least one boot stays planted during every walking step", () => {
  for (const dir of [-1, 1]) {
    let prev = walk(0, 4, 0, dir * 760, 48, 22, () => 751);
    for (let i = 1; i <= 240; i++) {
      const next = walk(i / 60, 4, 0, dir * 760, 48, 22, () => 751);
      assert.ok(next.feet.some((p, j) => Math.hypot(p.x - prev.feet[j].x, p.y - prev.feet[j].y) < 0.01));
      prev = next;
    }
  }
});
