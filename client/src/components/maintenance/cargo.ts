import { type Context, type Parts, layer, oval, path, shadow, taper } from "./artwork";
import { type Load, loads } from "./motion";
import { plank } from "./set";

const palettes = {
  oranges: ["#ffd562", "#ff9306", "#d54400", "#973000"],
  apples: ["#ff9d74", "#f7411d", "#bd1a02", "#77190a"],
  plums: ["#ba80c9", "#874780", "#4b2359", "#291430"],
};

function fruit(ctx: Context, kind: Exclude<Load, "greens">, x: number, y: number, i: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(i * 4) * 0.38);
  const g = ctx.createRadialGradient(6, -10, 1, 2, -4, 26);
  palettes[kind].forEach((col, j) => g.addColorStop(j / 3, col));
  shadow(ctx, 0, 14, 25, 9);
  if (kind === "apples") path(ctx, "M0 -15 C-31 -25 -21 18 -6 19 L4 18 C23 24 32 -25 0 -15Z", g);
  else oval(ctx, 0, 0, kind === "plums" ? 16 : 19, 20, g);
  oval(ctx, 9, -10, 4, 2.7, "#fff8c477");
  path(ctx, "M-1 -14 L-4 -25 H-1 L2 -14Z", "#624722");
  if (i % 3 !== 1)
    path(
      ctx,
      "M0 -18 Q10 -35 23 -25 Q16 -14 0 -18Z",
      taper(ctx, 4, -27, 9, -15, "#b4c74b", "#42691d", "#263916"),
    );
  ctx.restore();
}

// The origin of each load is the centre of its base. The side handles,
// slats and produce stay in the same coordinate space until it leaves.
export function cargo(image: HTMLImageElement, art: Parts) {
  return loads.map((kind) =>
    layer(-106, -193, 212, 199, (c) => {
      c.fillStyle = "#602a06";
      c.fillRect(-92, -98, 184, 96);
      plank(c, image, -93, -112, 186, 44);
      path(c, "M-95 -108 H95 L88 -82 H-88Z", "#66390f");
      if (kind === "greens") {
        c.save();
        c.translate(-1015, -669);
        c.scale(0.9, 0.9);
        art.greens(c);
        c.restore();
      } else {
        for (let row = 0; row < 3; row++)
          for (let i = 0; i < 4 + row; i++) {
            fruit(
              c,
              kind,
              (i - (3 + row) * 0.5) * 30,
              -134 + row * 19 + 5 * Math.sin(13 * i + row),
              i + row * 3,
            );
          }
      }
      for (let i = 0; i < 3; i++) plank(c, image, -93, -94 + 31 * i, 186, 30);
      for (const x of [-95, 78]) {
        plank(c, image, x, -98, 17, 98);
        for (const y of [-86, -12]) oval(c, x + 8, y, 2, 2.5, "#663807");
      }
      c.fillStyle = "#60360b";
      c.beginPath();
      c.roundRect(-27, -85, 54, 13, 6);
      c.fill();
      path(c, "M-26 -77 V-80 Q-24 -85 -20 -85 H21 Q26 -85 26 -80 V-78 Q20 -83 12 -82 H-18Z", "#361c04");
    }),
  );
}
