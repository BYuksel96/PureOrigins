import { type Context, type Parts, layer, oval, path, taper, texture, shadow } from "./artwork";
import { steps, paintPot } from "./motion";

// Draw the woodwork with the grain of the original crate and sign.
export function plank(c: Context, im: HTMLImageElement, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(h / 5, 3));
  c.clip();
  c.drawImage(im, 1050, 669, 84, 20, x, y, w, h);
  c.fillStyle = taper(c, x, y, x, y + h, "#fff1bd92", "#ffa9310d", "#5624001a", "#2d0e0080");
  c.fillRect(x, y, w, h);
  c.restore();
}

function stairs(ctx: Context, image: HTMLImageElement) {
  shadow(ctx, 978, 706, 182, 22);
  for (const x of [1011, 1085]) {
    ctx.drawImage(image, 1126, 467, 39, 82, x, 521, 21, 180);
    shadow(ctx, x + 7, 701, 33, 7);
  }
  for (const shift of [-8, 26]) {
    ctx.save();
    ctx.translate(837 + shift, 682);
    ctx.rotate(-0.67);
    plank(ctx, image, 0, 0, 263, 23);
    ctx.restore();
  }
  for (let i = 1; i < steps.length; i++) {
    const { x, y } = steps[i],
      w = i === 5 ? 120 : 64;
    const l = x - 28;
    path(ctx, `M${l} ${y + 4} l19 -11 h${w} l-19 11Z`, taper(ctx, l, y - 7, l, y + 6, "#9e6028", "#e6b979"));
    path(ctx, `M${l + w} ${y + 4} l19 -11 v13 l-19 11Z`, "#825124");
    plank(ctx, image, l, y + 4, w, 14);
    for (const dx of [7, w - 7]) oval(ctx, l + dx, y + 11, 1.8, 2.2, "#593512");
  }
  // Paint kettle on the ground, clear of the lowest tread.
  ctx.save();
  ctx.translate(paintPot.x, paintPot.y);
  shadow(ctx, 0, 45, 58, 10);
  path(
    ctx,
    "M-26 0 H26 L23 40 Q0 49 -23 40Z",
    taper(ctx, -26, 2, 26, 2, "#796039", "#c4af87", "#fff4d9", "#a58e67", "#66522b"),
  );
  ctx.fillStyle = taper(ctx, -23, 27, 24, 27, "#264123", "#638447", "#2a4b22");
  ctx.fillRect(-23, 11, 47, 23);
  oval(ctx, 0, 0, 26, 6, "#eed8a3");
  oval(ctx, 0, 0, 23, 4, "#62813b");
  ctx.restore();
}

function shrub(ctx: Context, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  for (let i = 0; i < 10; i++) {
    ctx.save();
    ctx.rotate(Math.sin(i * 7.25) * 1.25);
    const h = 90 + Math.cos(i * 2.55) * 44;
    ctx.scale(0.84, h / 110);
    path(
      ctx,
      "M0 0 Q-3 -37 -17 -58 Q-35 -95 0 -111 Q35 -70 0 -27Z",
      taper(ctx, -21, -69, 18, -76, i % 2 ? "#535d11" : "#7f841e", "#a2a644", "#d3d076"),
    );
    path(ctx, "M0 0 Q-6 -56 -2 -92 L1 -19Z", "#fff3bb6b");
    ctx.restore();
  }
  ctx.restore();
}

export function scenery(im: HTMLImageElement, art: Parts) {
  return layer(0, 0, 1672, 941, (c) => {
    c.drawImage(im, 0, 0, 520, 941, 0, 0, 1672, 941);
    c.fillStyle = taper(c, 0, 647, 0, 881, "#e7cb9700", "#d5bb8e84", "#efd8b14a", "#ffe8c200");
    c.fillRect(0, 647, 1672, 234);
    c.save();
    c.globalAlpha = 0.77;
    c.filter = "blur(2px)";
    // Rebuild the tall stems without any of the old workers behind them.
    path(c, "M932 644 Q968 389 911 236 Q978 390 942 644Z", "#858c37");
    path(c, "M933 416 Q929 331 873 284 Q934 330 938 416Z", "#8d903a");
    path(c, "M940 360 Q956 251 980 212 Q960 252 945 372Z", "#9aa047");
    texture(c, im, "M916 267 C849 226 828 158 864 120 Q955 117 916 267Z");
    path(c, "M939 305 L963 223 L947 310Z", "#889039");
    texture(c, im, "M950 245 Q963 131 1025 145 Q1040 169 950 245Z");
    texture(c, im, "M789 238 Q844 207 908 316 Q851 260 789 238Z");
    texture(c, im, "M937 329 Q979 189 1033 216 Q1029 247 937 329Z");
    path(c, "M1444 450 Q1472 293 1511 276 Q1479 306 1451 456Z", "#98a143");
    texture(c, im, "M1494 300 Q1508 197 1607 232 Q1548 244 1494 300Z");
    shrub(c, 935, 654, 2.17);
    shrub(c, 1567, 658, 2.53);
    shrub(c, 1251, 671, 1.58);
    c.restore();
    for (let i = 0; i < 10; i++) {
      c.save();
      c.globalAlpha = 0.63;
      c.filter = "blur(1.5px)";
      shrub(c, 752 + 104 * i, 693, i === 0 ? 0.55 : 1 + Math.cos(i * 4.1) * 0.39);
      c.restore();
    }
    for (const [x, y] of [
      [1125, 166],
      [1400, 129],
    ]) {
      c.save();
      c.beginPath();
      c.roundRect(x, y, 44, 691 - y, 8);
      c.clip();
      shadow(c, x + 21, 690, 78, 15);
      c.drawImage(im, 1126, 467, 41, 86, x, y, 44, 691 - y);
      c.fillStyle = taper(c, x, y, x + 44, y, "#5d2d1055", "#ffda990a", "#ffd07c6c", "#64340d80");
      c.fillRect(x, y, 44, 691 - y);
      c.fillStyle = taper(c, x, 443, x, 531, "#391a00ab", "#5a290000");
      c.fillRect(x, 443, 44, 85);
      c.restore();
      shadow(c, x + 20, 694, 59, 9, 0.4);
    }
    c.save();
    c.shadowColor = "#75370845";
    c.shadowBlur = 12;
    c.shadowOffsetY = 8;
    art.board(c);
    c.restore();
    stairs(c, im);
    for (const [x, y, size] of [
      [646, 739, 0.91],
      [1404, 727, 0.8],
      [1245, 862, 1.12],
      [762, 844, 0.9],
      [984, 858, 0.77],
      [535, 813, 0.75],
      [1589, 825, 1],
      [360, 858, 0.6],
      [992, 746, 0.65],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      shadow(c, 40, 28, 43, 6, 0.28);
      c.scale(0.91, 0.91);
      c.translate(-1195, -830);
      texture(c, im, "M1201 860 Q1232 819 1280 842 Q1252 867 1201 860Z");
      c.restore();
    }
  });
}
