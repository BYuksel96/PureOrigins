import { type Context, type Parts, layer, texture, parts, path, shadow, taper } from "./artwork";
import { cargo } from "./cargo";
import { arm, glance, glove, joint, legs, torso } from "./rig";
import {
  climb,
  cones,
  delivery,
  ease,
  mix,
  loads,
  inspection,
  windowed,
  paintPot,
  coneGround,
  stations,
} from "./motion";
import { bananaBody, strawberryBody } from "./turns";
import { scenery } from "./set";

function painter(c: Context, image: HTMLImageElement, art: Parts, time: number) {
  const pose = climb(time);
  const { t, paint, dip, facing } = pose;
  const sweep = 0.5 - 0.5 * Math.cos(Math.PI * 4 * ease((t - 4.2) / 2.5));
  const lean = 0.08 * dip * facing + 0.047 * paint;
  const matrix = torso(pose, { x: 1040, y: 516 }, 1, lean, dip * 9);
  legs(c, pose, "strawberry", 46, 13, 11, facing, 9 * dip);
  const swing = Math.sin((t * Math.PI) / 0.72) * windowed(t, 0, 13.6, 0.35);
  const side = facing < 0 ? -1 : 1;
  // Bring the second hand up to steady the handle during the turn.
  const steady = ease(1 - Math.abs(facing) / 0.86);
  const far = joint(matrix, 1040 - side * 52, 414);
  const free = glove(
    c,
    art.rail,
    far.x - side * mix(16 + 8 * swing, -40, steady),
    far.y + 42,
    -side,
    0.42,
    mix(-1.2, -0.15, steady),
  );
  function freeArm() {
    arm(
      c,
      `M${far.x} ${far.y} Q${far.x - side * (21 - 15 * steady)} ${far.y + 12 + 31 * steady} ${free.wrist.x} ${free.wrist.y}`,
      11,
      "strawberry",
    );
  }
  freeArm();
  c.save();
  c.setTransform(c.getTransform().multiply(matrix));
  strawberryBody(c, image, art, facing, t, 3 - 7 * paint + dip);
  c.restore();

  if (steady > 0) freeArm();
  free.draw();

  // Anchor the tips on the leaf or in the pot. As the painter turns, the
  // brush points out towards the viewer and its projected length shortens.
  const shoulder = joint(matrix, 1040 + 16 * facing, 436);
  const tx =
    mix(mix(shoulder.x + 145 * facing, 1198 + 47 * sweep, paint), paintPot.x, dip) -
    Math.sin(dip * Math.PI) * 38;
  const ty = mix(mix(shoulder.y - 66 + swing * 4, 306 + 39 * sweep, paint), paintPot.y + 2, dip);
  const angle = ((mix(mix(23, 12 + 24 * sweep, paint), 128, dip) - 59.3) * Math.PI) / 180;
  const length = 112 * (1 - 0.28 * dip);
  const dx = length * Math.cos(angle) * facing,
    dy = length * Math.sin(angle);
  const hx = tx - dx,
    hy = ty - dy + 19 * (1 - facing ** 2);
  const projectedY = dy * (0.45 + 0.55 * facing ** 2);
  const brush = new DOMMatrix()
    .translate(hx, hy)
    .rotate((Math.atan2(projectedY, dx) * 180) / Math.PI)
    .scale(Math.hypot(projectedY, dx) / 112, 1 - 0.28 * dip)
    .rotate(59.3)
    .translate(-1115, -433);
  const turnWrist = ease((0.94 - Math.abs(facing)) / 0.75);
  const hand = glove(
    c,
    art.rail,
    hx + side * 12 * steady,
    hy,
    turnWrist < 0.5 ? -side : side,
    0.48 - 0.06 * steady,
    -0.12 - 1.36 * Math.sin(Math.PI * turnWrist),
  );
  const upper = joint(matrix, 1040 + side * mix(16, 52, turnWrist), 436 - 22 * turnWrist);
  if (t > 4.2 && t < 9.5) {
    c.save();
    c.clip(new Path2D("M1194 300 Q1252 311 1263 372 C1247 350 1207 365 1194 300Z"));
    c.beginPath();
    c.rect(1194, 297, 64 * ease((t - 4.2) / 0.8), 80);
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
    `M${upper.x} ${upper.y} Q${upper.x + side * (25 - 19 * turnWrist)} ${upper.y + 14 + 29 * turnWrist} ${hand.wrist.x} ${hand.wrist.y}`,
    13,
    "strawberry",
  );
  c.save();
  c.setTransform(c.getTransform().multiply(brush));
  art.tool(c);
  c.restore();
  hand.draw();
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
  // Keep the pencil and its original gripping hand rigidly attached.
  const pen = new DOMMatrix()
    .translate(pencil.x, pencil.y)
    .rotate((pencil.rotation * 180) / Math.PI)
    .translate(-757, -590);
  const wrist = joint(pen, 725, 605);
  arm(c, `M686 557 Q655 ${637 - 37 * check} ${wrist.x} ${wrist.y}`, 24, "orange");
  c.setTransform(c.getTransform().multiply(pen));
  art.pencil(c);
  c.restore();
}

function banana(c: Context, image: HTMLImageElement, art: Parts, time: number) {
  const { pose, active, grip, crouch, index, facing } = cones(time);
  const matrix = torso(pose, { x: 1555, y: 784 }, 0.76, -0.105 * crouch, 25 * crouch);
  legs(c, pose, "banana", 72, 20, 17, facing, crouch * 27);
  function reach(side: number) {
    const shoulder = joint(matrix, 1555 + side * (54 + 16 * (1 - facing ** 2)) - 14 * facing, 568);
    const x = mix(shoulder.x + side * (18 + pose.swing * 20), active.x + side * 39, grip);
    const y = mix(shoulder.y + 98, active.y - 22, grip);
    const hand = glove(c, art.coneHand, x, y, side, 0.77, -1.05 * (1 - grip), true);
    const loose = glove(c, art.rail, x, y, side, 0.64, -1.28 * (1 - grip));
    const wrist = { x: mix(loose.wrist.x, hand.wrist.x, grip), y: mix(loose.wrist.y, hand.wrist.y, grip) };

    arm(
      c,
      `M${shoulder.x} ${shoulder.y} Q${shoulder.x + side * 25} ${wrist.y + 1} ${wrist.x} ${wrist.y}`,
      17,
      "banana",
    );
    return () => {
      c.save();
      if (grip < 1) {
        c.globalAlpha = 1 - grip;
        loose.draw();
      }
      if (grip > 0) {
        c.globalAlpha = grip;
        hand.draw();
      }
      c.restore();
    };
  }
  const side = facing < 0 ? -1 : 1;
  const far = reach(side);
  c.save();
  c.setTransform(c.getTransform().multiply(matrix));
  bananaBody(c, image, art, facing, time, grip);
  c.restore();
  const near = reach(-side);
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
  far();
  near();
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
  const backX = mix(rear.x + direction * (22 + 38 * pose.swing), crate.x + direction * 92, grip);
  const backY = mix(rear.y + 92, crate.y - 81, grip);
  const handX = mix(near.x - direction * (30 + 44 * pose.swing), crate.x - direction * 89, grip);
  const handY = mix(near.y + 93, crate.y - 71, grip);
  const back = glove(c, art.rail, backX, backY, direction, 0.64, -1.34 * (1 - grip));
  const front = glove(c, art.rail, handX, handY, -direction, 0.75, -1.28 * (1 - grip));
  arm(
    c,
    `M${rear.x} ${rear.y} Q${rear.x + direction * 26} ${backY - 35} ${back.wrist.x} ${back.wrist.y}`,
    17,
    "avocado",
  );
  back.draw();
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
  if (grip > 0) {
    box();
    // Curl the far fingers over the upright, leaving the sleeve behind it.
    c.save();
    c.globalAlpha = ease((grip - 0.68) / 0.32);
    back.draw();
    c.restore();
  }
  arm(
    c,
    `M${near.x} ${near.y} Q${near.x - direction * 18} ${handY + 1} ${front.wrist.x} ${front.wrist.y}`,
    19,
    "avocado",
  );
  front.draw();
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
