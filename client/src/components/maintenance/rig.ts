import { type Context, type Sprite, oval, shadow, taper } from "./artwork";
import { type Point, type Walk, ease } from "./motion";
const sleeves = {
  orange: ["#263408", "#3e5019", "#52622d", "#677641", "#7c864f"],
  strawberry: ["#891d07", "#b12a0c", "#d13c0e", "#ed531c", "#ff8650"],
  avocado: ["#313c0d", "#49551a", "#5c6c2b", "#72813b", "#919e5a"],
  banana: ["#d48806", "#eeaa10", "#ffc126", "#ffda52", "#ffec9a"],
};

// The curved forearm bends between a fixed shoulder and the moving glove.
// Offset highlights stay on the sunlit side as the elbow flexes.
export function arm(ctx: Context, curve: string, width: number, fruit: keyof typeof sleeves) {
  const path = new Path2D(curve);
  ctx.save();
  ctx.lineCap = "round";
  const palette = sleeves[fruit];
  ctx.shadowColor = "#47200077";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;
  ctx.lineWidth = width;
  ctx.strokeStyle = palette[0];
  ctx.stroke(path);
  ctx.shadowColor = "transparent";
  for (let i = 1; i <= 16; i++) {
    ctx.lineWidth = width * (1 - 0.056 * i);
    ctx.strokeStyle = palette[Math.ceil(i / 4)];
    ctx.globalAlpha = 0.36;
    ctx.translate(-width * 0.007, -width * 0.018);
    ctx.stroke(path);
  }
  ctx.restore();
}

function stroke(ctx: Context, path: string, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.stroke(new Path2D(path));
}

// Centre, radii, and pupil details of each eye in the source illustration.
type Eye = [number, number, number, number, number, number, number, number];
export function glance(
  ctx: Context,
  image: HTMLImageElement,
  eyes: Eye[],
  time: number,
  dx: number,
  dy: number,
  lid: string,
) {
  const blink = ease(time / 0.085) - ease((time - 0.105) / 0.115);
  if (!blink && !dx && !dy) return;
  for (const [x, y, rx, ry, px, py, pw, ph] of eyes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    const white = ctx.createRadialGradient(x + 3, y - 6, 1, x, y, ry);
    white.addColorStop(0, "#fffef3");
    white.addColorStop(1, "#d6b580");
    ctx.fillStyle = white;
    ctx.fillRect(x - rx, y - ry, 2 * rx, 2 * ry);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(px + dx, py + dy, pw, ph, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(image, px - pw, py - ph, 2 * pw, 2 * ph, px - pw + dx, py - ph + dy, 2 * pw, 2 * ph);
    ctx.restore();
    if (blink) {
      const edge = y - ry + blink * ry * 1.08;
      ctx.fillStyle = lid;
      ctx.fillRect(x - rx, y - ry, rx * 2, edge - y + ry);
      ctx.fillRect(x - rx, y + ry * (1 - blink), rx * 2, ry);
      stroke(ctx, `M${x - rx} ${edge - 3} Q${x} ${edge + 3} ${x + rx} ${edge - 3}`, "#45240b", 2.5);
    }
    ctx.restore();
  }
}

type Fruit = keyof typeof sleeves;
// These anchors are measured in the source picture. The arm ends inside
// the rolled cuff, while the fingers stay centred on the prop's edge.
export function glove(
  c: Context,
  sprite: Sprite,
  x: number,
  y: number,
  side: number,
  size: number,
  angle: number,
  cone = false,
) {
  const matrix = new DOMMatrix()
    .translate(x, y)
    .scale(side * size, size)
    .rotate((angle * 180) / Math.PI)
    .translate(cone ? -1552 : -1254, cone ? -658 : -693);
  return {
    wrist: cone ? joint(matrix, 1575, 649) : joint(matrix, 1284, 690),
    draw() {
      c.save();
      c.setTransform(c.getTransform().multiply(matrix));
      c.shadowColor = "rgba(57,31,0,.38)";
      c.shadowOffsetY = 2;
      c.shadowBlur = 3;
      sprite(c);
      c.restore();
    },
  };
}

// Feet are placed in scene coordinates, independent of torso motion. Solve
// each knee between hip and boot so the supporting foot never slides.
export function legs(
  c: Context,
  pose: Omit<Walk, "swing">,
  fruit: Fruit,
  hipHeight: number,
  spread: number,
  width: number,
  facing: number,
  crouch = 0,
) {
  const colors = sleeves[fruit];
  const hipY = pose.y + pose.bob - hipHeight + crouch;
  if (fruit !== "strawberry") shadow(c, pose.x, pose.y, spread * 3.8, 19, 0.5);
  pose.feet.forEach(({ x, y }, i) => {
    const hipX = pose.x + (i ? spread : -spread);
    const ankle = y - width * 0.7;
    const dx = x - hipX,
      dy = ankle - hipY;
    const reach = Math.hypot(dx, dy);
    const bend = Math.sqrt(Math.max(0, (hipHeight - 0.55 * width) ** 2 - reach ** 2)) * 0.52 * facing;
    const kx = (x + hipX) / 2 + bend;
    const ky = (ankle + hipY) / 2;
    shadow(c, x, y, width * 1.8, width * 0.32, 0.7 * Math.max(0, 1 - Math.abs(pose.y - y) / 25));
    arm(c, `M${hipX} ${hipY} Q${kx} ${ky} ${x} ${ankle}`, width, fruit);
    c.save();
    c.translate(x + facing * width * 0.25, y - width * 0.55);
    c.rotate(Math.min(0.34, Math.max(0, (pose.y - y) * 0.013)) * facing);
    const g = c.createRadialGradient(width * 0.34, -width * 0.24, 1, 0, 0, width * 0.93);
    g.addColorStop(0, colors[4]);
    g.addColorStop(0.45, colors[2]);
    g.addColorStop(1, colors[0]);
    oval(c, 0, 0, width * 1.09, width * 0.57, g);
    oval(c, 0, width * 0.385, width * 0.87, width * 0.15, colors[0]);
    c.restore();
  });
}

// This transform only moves rigid anatomy. Attachments use the same joints
// in world space, including when the worker faces the opposite direction.
export function torso(
  pose: Omit<Walk, "swing">,
  origin: Point,
  scale: number,
  angle = 0,
  lower = 0,
  mirror = 1,
) {
  return new DOMMatrix()
    .translate(pose.x, pose.y + pose.bob + lower)
    .rotate(((angle + pose.roll) * 180) / Math.PI)
    .scale(scale * mirror, scale)
    .translate(-origin.x, -origin.y);
}

export function joint(matrix: DOMMatrix, x: number, y: number) {
  return matrix.transformPoint(new DOMPoint(x, y));
}
