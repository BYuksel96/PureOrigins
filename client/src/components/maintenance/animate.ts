import { type Context, type Parts, layer, texture, parts, path, shadow, taper } from "./artwork";
import { cargo } from "./cargo";
import { arm, glance, glove, joint, legs, torso } from "./rig";
import { climb, cones, delivery, ease, mix, loads, inspection, windowed, coneGround, stations } from "./motion";
import { scenery } from "./set";

function painter(c: Context, image: HTMLImageElement, art: Parts, time: number) {
  const pose = climb(time);
  const { t, paint, dip } = pose;
  const sweep = 0.5 - 0.5 * Math.cos(Math.PI * 4 * ease((t - 4.2) / 3.2));
  const lean = 0.08 * dip + 0.047 * paint;
  const matrix = torso(pose, { x: 1040, y: 516 }, 1, lean, dip * 9);
  legs(c, pose, "strawberry", 46, 13, 11, 1, 9 * dip);
  c.save();
  c.setTransform(c.getTransform().multiply(matrix));
  const swing = Math.sin((t * Math.PI) / 0.72) * windowed(t, 0, 13.6, 0.35);
  arm(c, `M990 411 q-21 12 ${-16 - 10 * swing} 37`, 11, "strawberry");
  glove(c, 974 - 10 * swing, 448, 10, 0, "strawberry");
  art.berry(c);
  glance(
    c,
    image,
    [
      [1056, 382, 13, 15, 1062, 384, 7.5, 10],
      [1094, 375, 9.5, 14, 1097, 377, 5.5, 9],
    ],
    (t + 0.13) % 4.62,
    -1,
    3 - 7 * paint + dip,
    "#e84c1b",
  );
  c.restore();

  // The brush pivots at the bristle tips. Lower it into the kettle only
  // at ground level, then follow the left leaf with two coats upstairs.
  const shoulder = joint(matrix, 1056, 436);
  const tx = mix(mix(shoulder.x + 145, 1198 + 47 * sweep, paint), 925, dip) + Math.sin(dip * Math.PI) * 38;
  const ty = mix(mix(shoulder.y - 66 + swing * 4, 306 + 39 * sweep, paint), 670, dip);
  const angle = mix(mix(23, 12 + 24 * sweep, paint), 128, dip);
  const brush = new DOMMatrix()
    .translate(tx, ty)
    .rotate(angle)
    .scale(1 - 0.28 * dip)
    .translate(-1172, -337);
  const hand = joint(brush, 1112, 433);
  if (t > 4.2 && t < 9.5) {
    c.save();
    c.clip(new Path2D("M1194 300 Q1252 311 1263 372 C1247 350 1207 365 1194 300Z"));
    c.beginPath();
    c.rect(1194, 297, 64 * ease((t - 4.2) / 1.02), 80);
    c.clip();
    c.globalAlpha = 0.8 * (1 - ease((t - 7.65) / 1.85));
    path(
      c,
      "M1193 302 Q1225 314 1259 363 Q1211 351 1193 302Z",
      taper(c, 1196, 302, 1258, 354, "#9db753", "#5a842f", "#355a1b"),
    );
    path(c, "M1205 311 Q1230 321 1254 355 Q1222 319 1205 313Z", "#fff4c7");
    c.restore();
  }
  arm(
    c,
    `M${shoulder.x} ${shoulder.y} Q${shoulder.x + 25} ${shoulder.y + 14} ${hand.x} ${hand.y}`,
    13,
    "strawberry",
  );
  c.save();
  c.setTransform(c.getTransform().multiply(brush));
  art.tool(c);
  c.restore();
}

function supervisor(c: Context, image: HTMLImageElement, art: Parts, time: number, left: number) {
  const state = inspection(time, left);
  if (!state) return;
  const { pose, t, check, nod, pencil } = state;
  const scale = 0.72;
  legs(c, pose, "orange", 53, 36, 18, 1);
  c.save();
  c.setTransform(
    c.getTransform().multiply(torso(pose, { x: 800, y: 746 }, scale, -0.075 * check + 0.066 * nod)),
  );
  art.orange(c);
  glance(
    c,
    image,
    [
      [811, 493, 18, 20, 818, 495, 10, 13],
      [861, 487, 14, 20, 866, 489, 8, 13],
    ],
    t % 4.95,
    -3 * nod,
    -7 * check + 6 * nod,
    "#f99715",
  );
  // The board travels with the far hand. The pencil stays upright in
  // the near hand, entirely to the left of the board, even during a nod.
  const { x, y } = pencil;
  arm(c, `M686 557 Q657 631 ${x} ${y}`, 24, "orange");
  c.save();
  c.translate(x, y);
  c.rotate(pencil.angle);
  c.fillStyle = taper(c, -6, 0, 6, 0, "#a66502", "#ffce16", "#fff171", "#ce7802");
  c.fillRect(-6, -75, 12, 95);
  path(c, "M-6 -75 L0 -94 L6 -75Z", "#e5bd79");
  path(c, "M-2 -87 L0 -94 L2 -87Z", "#423629");
  c.fillStyle = "#afaea1";
  c.fillRect(-6, 15, 12, 8);
  c.fillStyle = "#dc663b";
  c.fillRect(-6, 23, 12, 9);
  c.restore();
  glove(c, x, y, 24, -0.3, "orange");
  c.restore();
}

function banana(c: Context, image: HTMLImageElement, art: Parts, time: number) {
  const { pose, active, grip, crouch, index } = cones(time);
  const matrix = torso(pose, { x: 1555, y: 784 }, 0.76, -0.105 * crouch, 25 * crouch);
  const near = joint(matrix, 1622, 568),
    far = joint(matrix, 1517, 559);
  const hx = mix(near.x + 18 * pose.swing, active.x + 34, grip);
  const hy = mix(near.y + 94, active.y - 37, grip);
  const fx = mix(far.x - 27 * pose.swing - 18, active.x - 32, grip);
  const fy = mix(far.y + 87, active.y - 48, grip);
  legs(c, pose, "banana", 72, 20, 17, -1, crouch * 27);
  arm(c, `M${far.x} ${far.y} Q${fx - 18} ${fy - 42} ${fx} ${fy}`, 16, "banana");
  glove(c, fx, fy, 13, 3);
  c.save();
  c.setTransform(c.getTransform().multiply(matrix));
  art.banana(c);
  glance(
    c,
    image,
    [
      [1527, 476, 10.5, 19, 1527, 479, 8, 12],
      [1568, 477, 14.5, 20, 1563, 480, 9, 12],
    ],
    (time + 0.9) % 4.2,
    1 - grip,
    4 * grip,
    "#f8bc12",
  );
  c.restore();
  function cone(x: number, y: number) {
    shadow(c, x, coneGround, 72, 11, 0.7 * ease((y - coneGround + 95) / 95));
    c.save();
    c.translate(x, y);
    c.scale(1.07, 1.07);
    c.translate(-962, -811);
    art.cone(c);
    c.restore();
  }
  if (index === 1) cone(stations[0], coneGround);
  cone(active.x, active.y);
  arm(c, `M${near.x} ${near.y} Q${near.x + 10} ${hy + 5} ${hx} ${hy}`, 17, "banana");
  glove(c, hx, hy, 16, -0.28);
}

function porter(
  c: Context,
  image: HTMLImageElement,
  art: Parts,
  boxes: ReturnType<typeof cargo>,
  time: number,
  left: number,
) {
  const { pose, direction, carry, crouch, crate, grip, load } = delivery(time, left);
  const matrix = torso(
    pose,
    { x: 1319, y: 797 },
    0.81,
    direction * (0.09 * crouch + 0.025 * carry),
    26 * crouch,
    -direction,
  );
  legs(c, pose, "avocado", 59, 27, 18, direction, 26 * crouch);
  const rear = joint(matrix, 1241, 595),
    near = joint(matrix, 1381, 616);
  const backX = mix(rear.x + direction * (22 + 38 * pose.swing), crate.x + direction * 99, grip);
  const backY = mix(rear.y + 92, crate.y - 81, grip);
  const handX = mix(near.x - direction * (30 + 44 * pose.swing), crate.x - direction * 92, grip);
  const handY = mix(near.y + 93, crate.y - 71, grip);
  arm(c, `M${rear.x} ${rear.y} Q${backX} ${backY - 55} ${backX} ${backY}`, 17, "avocado");
  glove(c, backX, backY, 14, direction < 0 ? Math.PI : 0);
  c.save();
  c.setTransform(c.getTransform().multiply(matrix));
  art.avocado(c);
  glance(
    c,
    image,
    [
      [1284, 545, 11, 18, 1284, 549, 8, 12],
      [1324, 550, 14, 18, 1319, 554, 9, 12],
    ],
    (time + 2) % 4.81,
    -0.7,
    5 * crouch + 1.2 * carry,
    "#b6b93e",
  );
  c.restore();
  const box = () => {
    shadow(c, crate.x, 842, 134, 20, 0.69 - 0.38 * carry);
    c.save();
    c.translate(crate.x, crate.y);
    boxes[loads.indexOf(load)](c);
    c.restore();
  };
  // Walk behind the load after releasing it. While gripping, the two
  // hands wrap the side rails and only the near forearm crosses in front.
  if (grip > 0) box();
  arm(c, `M${near.x} ${near.y} Q${near.x - direction * 18} ${handY + 1} ${handX} ${handY}`, 19, "avocado");
  glove(c, handX, handY, 16, direction < 0 ? -0.28 : Math.PI);
  if (grip === 0) box();
}

export function createScene(c: Context, image: HTMLImageElement) {
  const art = parts(image),
    set = scenery(image, art),
    boxes = cargo(image, art);
  const tools = layer(500, 765, 350, 138, (c) => {
    shadow(c, 706, 866, 105, 14);
    c.translate(125, 208);
    c.scale(0.81, 0.81);
    texture(
      c,
      image,
      "M649 800 V743 L652 738 Q641 719 664 720 Q678 693 694 713 L704 706 L704 718 L741 722 Q743 708 776 706 L768 721 L786 715 L791 727 L777 746 L817 754 V807 L720 824Z",
    );
  });
  return (seconds: number, left = 0) => {
    // Open on the first brush stroke and delivery, with all four workers in view.
    const t = seconds + 3.45;
    const margin = c.canvas.width - 1672;
    c.save();
    c.translate(margin, 0);
    if (margin) {
      c.save();
      c.scale(-margin / 340, 1);
      set(c);
      c.restore();
    }
    set(c);
    painter(c, image, art, t);
    banana(c, image, art, t + 0.15);
    supervisor(c, image, art, t, left);
    porter(c, image, art, boxes, t, left);
    tools(c);
    c.restore();
  };
}
