import { type Context, type Parts, oval, path, taper } from "./artwork";
import { glance } from "./rig";

// Facing runs from -1 through 0 (looking out at us) to +1. During the
// pivot, project the stem, brim and facial features separately. Keep the
// body full width, including the frame where both feet face the viewer.
function face(c: Context, image: HTMLImageElement, berry: boolean, facing: number) {
  const x = berry ? 1041 + 34 * facing : 1555 + 7 * facing;
  const y = berry ? 379 : 477;
  const spacing = berry ? 20 : 22;
  c.save();
  c.translate(x, y);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * spacing, side * facing * (berry ? -3 : -1));
    c.scale(1 - side * facing * 0.15, 1);
    // The rim sits outside the white of the eye, with a shadow under the brow.
    c.shadowColor = "#61340093";
    c.shadowBlur = 4;
    c.shadowOffsetY = 1;
    oval(c, 0, 0, berry ? 14 : 15, berry ? 17 : 21, berry ? "#b83310" : "#b26b04");
    c.shadowColor = "transparent";
    c.beginPath();
    c.ellipse(0, 0, berry ? 13 : 14, berry ? 16 : 20, 0, 0, 2 * Math.PI);
    c.clip();
    const white = c.createRadialGradient(2, -7, 1, 0, 0, 20);
    white.addColorStop(0, "#fffef6");
    white.addColorStop(1, "#d6b37a");
    c.fillStyle = white;
    c.fillRect(-16, -22, 32, 44);
    c.beginPath();
    c.ellipse(facing * 5, 1, berry ? 7.5 : 9, berry ? 10 : 12, 0, 0, Math.PI * 2);
    c.clip();
    if (berry) c.drawImage(image, 1054, 374, 16, 20, facing * 5 - 8, -9, 16, 20);
    else c.drawImage(image, 1554, 468, 18, 24, facing * 5 - 9, -11, 18, 24);
    c.restore();
    c.beginPath();
    c.moveTo(side * 9, -(berry ? 25 : 36));
    c.quadraticCurveTo(side * 21, berry ? -31 : -42, side * 30, berry ? -19 : -31);
    c.lineWidth = berry ? 3 : 4;
    c.lineCap = "round";
    c.strokeStyle = berry ? "#76210d" : "#643707";
    c.stroke();
  }
  c.beginPath();
  c.translate(0, berry ? 33 : 48);
  c.scale(berry ? 0.65 : 1, berry ? 0.78 : 1);
  c.moveTo(-27, -10);
  c.quadraticCurveTo(-1, 2, 27, -10);
  c.bezierCurveTo(22, 20, -20, 21, -27, -10);
  c.closePath();
  c.clip();
  if (berry) c.drawImage(image, 1059, 398, 36, 27, -28, -17, 56, 34);
  else c.drawImage(image, 1520, 508, 57, 34, -28, -17, 57, 34);
  c.restore();
}

export function strawberryBody(
  c: Context,
  im: HTMLImageElement,
  art: Parts,
  facing: number,
  t: number,
  look: number,
) {
  c.save();
  if (Math.abs(facing) > 0.98) {
    c.translate(1040, 0);
    c.scale(Math.sign(facing), 1);
    c.translate(-1040, 0);
    art.berry(c);
    glance(
      c,
      im,
      [
        [1056, 382, 13, 15, 1062, 384, 7.5, 10],
        [1094, 375, 9.5, 14, 1097, 377, 5.5, 9],
      ],
      (t + 0.13) % 4.62,
      -1,
      look,
      "#e84c1b",
    );
  } else {
    const tip = 1040 + 16 * facing;
    const skin = c.createRadialGradient(1066, 354, 3, 1040, 380, 92);
    skin.addColorStop(0, "#ff722b");
    skin.addColorStop(0.42, "#e74612");
    skin.addColorStop(0.79, "#ae2409");
    skin.addColorStop(1, "#791900");
    const body = new Path2D(`M1040 308 C1150 312 1115 465 ${tip} 481 C${tip - 36} 488 897 322 1040 308Z`);
    c.fillStyle = skin;
    c.fill(body);
    c.save();
    c.clip(body);
    const sheen = c.createRadialGradient(1062, 354, 1, 1062, 354, 30);
    sheen.addColorStop(0, "#ffecafa8");
    sheen.addColorStop(1, "#ffc0aa00");
    oval(c, 1062, 354, 33, 31, sheen);
    for (let row = 0; row < 6; row++) {
      for (let column = -4; column <= 4; column++) {
        const angle = (column + 0.5 * (row % 2)) * 0.47 + facing * 0.55;
        if (Math.abs(angle) > 1.5) continue;
        const x = 1040 + (68 - Math.max(0, row - 2) * 10) * Math.sin(angle),
          y = 345 + 23 * row + 4 * Math.cos(angle);
        if (Math.abs(x - 1041 - 34 * facing) < 39 && y < 428) continue;
        c.save();
        c.translate(x, y);
        c.rotate(angle * 0.32);
        c.scale(Math.cos(angle), 1);
        oval(c, 0, 0, 4.4, 6, taper(c, 0, -5, 0, 6, "#861d0b", "#b72b02", "#fa673c"));
        oval(c, 0, -0.6, 2.25, 4, taper(c, -2, -2, 2, 2, "#ffa353", "#df6317", "#8e3009"));
        c.restore();
      }
    }
    c.restore();
    // The hard hat and leaves are a single rigid piece of the original illustration.
    c.save();
    c.translate(1040, 322);
    c.rotate((1 - facing) * 0.225);
    c.translate(-1040, -322);
    c.clip(
      new Path2D(
        "M963 266 H1106 V339 L1079 330 Q1072 349 1056 337 Q1043 360 1023 345 Q1000 378 997 357 L966 374Z",
      ),
    );
    art.berry(c);
    c.restore();
    face(c, im, true, facing);
  }
  c.restore();
}

export function bananaBody(
  c: Context,
  im: HTMLImageElement,
  art: Parts,
  facing: number,
  time: number,
  grip: number,
) {
  c.save();
  if (Math.abs(facing) > 0.98) {
    c.translate(1555, 0);
    c.scale(-Math.sign(facing), 1);
    c.translate(-1555, 0);
    art.banana(c);
    glance(
      c,
      im,
      [
        [1527, 476, 10.5, 19, 1527, 479, 8, 12],
        [1568, 477, 14.5, 20, 1563, 480, 9, 12],
      ],
      (time + 0.9) % 4.2,
      1 - grip,
      4 * grip,
      "#f8bc12",
    );
  } else {
    const stem = 1555 + 21 * facing;
    const tip = 1555 + 90 * facing;
    const middle = 1555 - 17 * facing;
    // Each side of the peel curves from the stem through the widest part
    // of the fruit to the blossom end. The outside arc swaps as it turns.
    function edge(side: number) {
      const depth = side * facing;
      return {
        neck: stem + side * 22,
        shoulder: 1555 + 6 * facing + side * 25,
        cheek: middle + side * (65 - 4 * depth),
        belly: middle + side * (75 - 11 * depth),
        base: tip + side * 20,
      };
    }
    const a = edge(-1),
      b = edge(1);
    const peel = taper(
      c,
      middle - 89,
      530,
      middle + 87,
      530,
      "#ad5f00",
      "#ee9f04",
      "#ffbf09",
      "#ffd330",
      "#fff3b0",
    );
    const outline = new Path2D(`M${a.neck} 314 L${b.neck} 314 Q${b.neck} 339 ${b.shoulder} 351
      C${b.cheek} 377 ${b.belly} 471 ${b.belly} 550
      Q${b.belly} 714 ${b.base} 750 Q${tip} 774 ${a.base} 750
      Q${a.belly} 714 ${a.belly} 550 C${a.belly} 471 ${a.cheek} 377 ${a.shoulder} 351
      Q${a.neck} 339 ${a.neck} 314Z`);
    c.save();
    c.clip(outline);
    c.fillStyle = peel;
    c.fillRect(1430, 310, 255, 470);
    c.fillStyle = taper(c, 0, 314, 0, 390, "#583603", "#d1800870", "#ffc52100");
    c.fillRect(1440, 314, 230, 77);
    const shine = c.createRadialGradient(middle + 27, 414, 2, middle + 27, 414, 75);
    shine.addColorStop(0, "#fff8bc79");
    shine.addColorStop(1, "#fff6a000");
    oval(c, middle + 27, 414, 79, 79, shine);
    path(
      c,
      `M${stem - 4} 323 Q${middle - 83} 482 ${tip - 5} 750 Q${middle - 64} 482 ${stem - 4} 323Z`,
      "#8e4a0018",
    );
    c.translate(tip, 753);
    c.rotate(-0.52 * facing);
    oval(c, 0, 0, 21, 11, taper(c, 0, -8, 1, 9, "#603301", "#ab6c19", "#653206"));
    c.restore();
    c.save();
    c.translate(stem, 314);
    c.rotate(0.37 * (1 + facing));
    c.beginPath();
    c.ellipse(0, 0, 22, 13, -0.37, 0, Math.PI * 2);
    c.clip();
    c.drawImage(im, 1511, 298, 46, 32, -23, -16, 46, 32);
    c.restore();
    face(c, im, false, facing);
  }
  c.restore();
}
