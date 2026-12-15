export type Context = CanvasRenderingContext2D;
export type Sprite = (ctx: Context) => void;

export function path(ctx: Context, d: string, color: string | CanvasGradient) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}

export function taper(ctx: Context, x: number, y: number, endX: number, endY: number, ...colors: string[]) {
  const g = ctx.createLinearGradient(x, y, endX, endY);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

export function oval(ctx: Context, x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function shadow(ctx: Context, x: number, y: number, w: number, h: number, alpha = 0.6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(66,32,0,${alpha})`);
  g.addColorStop(1, "rgba(77,42,5,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// Cache each rigid piece at native resolution. Everything inside a piece
// uses the source coordinates so its joints can be located on the original.
export function layer(x: number, y: number, width: number, height: number, paint: Sprite): Sprite {
  const tile = document.createElement("canvas");
  tile.width = width;
  tile.height = height;
  const ctx = tile.getContext("2d")!;
  ctx.translate(-x, -y);
  paint(ctx);
  return (target) => target.drawImage(tile, x, y);
}

export function texture(ctx: Context, image: HTMLImageElement, outline: string, paint?: Sprite) {
  ctx.save();
  ctx.clip(new Path2D(outline));
  ctx.drawImage(image, 0, 0);
  paint?.(ctx);
  ctx.restore();
}

// Keep the real grip on the pencil. The cutout includes the cuff so the
// wrist can rotate without exposing the join at the end of the sleeve.
const pencilGrip = `M725 512 C721 505 732 500 736 506 L776 565
 Q799 573 789 586 L800 602 L806 619 L791 608 L781 595
 Q783 601 774 604 Q774 620 758 614 Q749 622 739 618
 Q725 627 719 608 Q716 594 730 589 Q743 565 762 564 Z`;

// Separate the bristles from the hand so they can pivot at the grip.
const brush = `M1118 421 Q1128 409 1124 397 L1135 379 L1149 347
 L1154 334 L1157 335 L1161 332 L1161 335 L1166 334 L1166 336
 L1170 334 L1170 337 L1175 336 L1175 339 L1180 337 L1182 340
 L1186 340 L1186 343 L1191 343 L1182 369 L1160 396 L1148 413
 Q1136 411 1130 425Z`;

// The thumb is above the fingers in all three grips. Mirror horizontally
// for the opposite hand, without turning the glove upside down.
const railGrip = `M1276 675 Q1288 665 1291 687 Q1296 705 1281 707
 C1272 721 1233 739 1230 718 Q1214 714 1221 699 Q1214 691 1226 682
 L1243 680 Q1226 669 1238 659 Q1244 655 1276 675Z`;
const coneGrip = `M1563 635 Q1576 629 1583 647 Q1585 660 1576 664
 Q1566 685 1543 686 Q1538 687 1536 683 Q1523 684 1523 675
 L1532 673 L1546 654 Q1526 651 1527 640 Q1527 625 1563 635Z`;

function restore(ctx: Context, image: HTMLImageElement) {
  function patch(
    path: string,
    x: number,
    y: number,
    w: number,
    h: number,
    tx: number,
    ty: number,
    tw = w,
    th = h,
  ) {
    ctx.save();
    ctx.clip(new Path2D(path));
    ctx.drawImage(image, x, y, w, h, tx, ty, tw, th);
    ctx.restore();
  }

  // Feather the transitions between the original surface and the area
  // previously hidden by an arm, preserving the light across the fruit.
  function blend(x: number, y: number, rx: number, ry: number, color: string) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0.62, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color + "00");
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Wood grain, bolt and strawberry cheek underneath the brush.
  ctx.save();
  ctx.clip(new Path2D("M1094 438 Q1113 407 1111 369 L1111 329 L1192 310 L1208 360 H1230 V456 H1094Z"));
  blend(1146, 404, 82, 77, "#e4caa4");
  blend(1171, 353, 33, 36, "#edd6b5");
  blend(1118, 433, 43, 42, "#dcb98a");
  ctx.globalAlpha = 0.44;
  patch(
    "M1098 433 L1111 352 L1151 328 L1185 324 L1198 361 L1194 438 L1140 448 L1098 456Z",
    1348,
    298,
    92,
    110,
    1094,
    320,
    104,
    137,
  );
  ctx.restore();
  patch("M1123 427 Q1130 419 1141 424 Q1149 440 1137 446 Q1120 448 1123 427", 1398, 414, 23, 27, 1122, 421);
  patch("M1095 445 H1118 V460 H1104 L1094 454Z", 1200, 445, 30, 16, 1094, 445);
  ctx.save();
  ctx.clip(new Path2D("M1042 426 L1072 426 L1099 423 Q1091 446 1081 458 H1042Z"));
  blend(1073, 441, 41, 13, "#a72307");
  blend(1094, 434, 12, 15, "#bf300b");
  blend(1054, 436, 14, 13, "#ae2106");
  ctx.restore();

  // Peel, shaded rim and reflective vest under the writing hand.
  patch("M721 512 Q722 499 737 503 L777 560 L761 568Z", 743, 495, 45, 70, 720, 499, 60, 78);
  blend(750, 552, 22, 21, "#ed8100");
  ctx.save();
  ctx.clip(new Path2D("M681 546 H801 L817 622 Q738 629 693 619Z"));
  blend(747, 591, 72, 39, "#e37400");
  blend(772, 576, 38, 27, "#f08500");
  blend(704, 599, 37, 33, "#c85b00");
  blend(750, 615, 75, 16, "#d59000");
  blend(790, 612, 29, 20, "#edaa02");
  ctx.restore();
}

// Build whole bodies with the original faces, helmets and skin. The lower
// contours behind the carried objects were never visible in the still.
export function parts(image: HTMLImageElement) {
  const board = layer(1093, 150, 380, 314, (ctx) => {
    texture(
      ctx,
      image,
      "M1100 210 Q1100 200 1111 199 L1441 154 Q1463 155 1463 169 V446 Q1463 457 1452 457 L1110 460 Q1096 460 1096 447Z",
      (c) => {
        restore(c, image);
        c.drawImage(image, 1200, 423, 100, 38, 1292, 423, 108, 38);
        c.drawImage(image, 1380, 242, 25, 187, 1094, 254, 19, 187);
        c.drawImage(image, 1370, 406, 22, 40, 1094, 411, 23, 36);
      },
    );
  });
  const berry = layer(964, 270, 150, 216, (ctx) => {
    texture(
      ctx,
      image,
      `M980 347 L985 340 C983 303 1000 280 1031 275 Q1067 272 1081 312
      Q1109 312 1082 321 L1101 338 L1090 336 C1138 390 1085 480 1057 481
      C1023 482 962 420 978 366 L967 370Z`,
      (c) => restore(c, image),
    );
  });
  const pencil = layer(715, 500, 95, 130, (ctx) => texture(ctx, image, pencilGrip));
  const rail = layer(1214, 654, 82, 80, (ctx) => texture(ctx, image, railGrip));
  const coneHand = layer(1520, 627, 68, 64, (ctx) => texture(ctx, image, coneGrip));
  const tool = layer(1095, 330, 100, 132, (ctx) => {
    path(
      ctx,
      "M1098 454 L1122 413 L1132 422 L1109 458Z",
      taper(ctx, 1108, 434, 1122, 442, "#713414", "#d69643", "#753408"),
    );
    texture(ctx, image, brush);
  });
  const orange = layer(676, 342, 272, 354, (ctx) => {
    texture(
      ctx,
      image,
      `M710 436 L717 430 C714 386 739 348 781 346 Q827 343 848 405 Q882 413 839 417
    Q916 447 916 562 L941 561 Q947 562 939 577 L931 594 Q949 616 930 639 Q925 647 906 643
    L901 655 L879 658 Q803 724 706 656 Q691 628 681 557 Q676 492 727 440 L710 439Z`,
      (c) => {
        restore(c, image);
        // Reflective jacket beneath the supervisor's free hand.
        path(
          c,
          "M678 601 Q743 612 813 607 L805 628 Q738 631 686 620Z",
          taper(c, 690, 603, 810, 625, "#aa6712", "#eea309", "#fabb12"),
        );
      },
    );
  });
  const avocado = layer(1204, 435, 217, 311, (ctx) => {
    const outline = `M1307 476 L1295 466 Q1291 454 1311 457 C1334 426 1375 436 1390 463
      Q1401 478 1401 505 L1401 521 L1394 516 C1410 580 1455 734 1336 740
      C1232 749 1191 687 1227 607 Q1268 500 1307 476Z`;
    texture(ctx, image, outline, (c) => {
      // Continue the rind and the pear-shaped flesh behind the crate.
      c.save();
      c.clip(new Path2D("M1200 584 H1416 V745 H1200Z"));
      path(c, outline, taper(c, 1265, 610, 1320, 740, "#676b29", "#495021", "#212807"));
      c.drawImage(image, 1362, 535, 31, 71, 1344, 584, 70, 137);
      path(
        c,
        "M1290 644 Q1356 668 1415 611 V746 H1290Z",
        taper(c, 1375, 643, 1375, 731, "#33440700", "#1b2804c9"),
      );
      c.restore();
      const flesh = `M1259 532 Q1320 445 1353 521 C1371 638 1351 739 1264 721
        C1199 706 1205 626 1259 532Z`;
      const g = c.createRadialGradient(1309, 570, 30, 1300, 586, 142);
      g.addColorStop(0, "#eedf77");
      g.addColorStop(0.68, "#c9c545");
      g.addColorStop(1, "#898819");
      path(c, flesh, g);
      texture(
        c,
        image,
        "M1297 479 Q1333 453 1354 500 L1358 580 C1350 603 1317 617 1270 606 Q1240 597 1239 578 Q1267 504 1297 479Z",
      );
      texture(c, image, "M1293 456 Q1347 417 1397 448 L1405 522 Q1355 493 1293 469Z");
      const cheek = c.createRadialGradient(1342, 606, 4, 1342, 606, 31);
      cheek.addColorStop(0, "#dfd763");
      cheek.addColorStop(1, "#dfd76300");
      oval(c, 1342, 606, 21, 34, cheek);
      shadow(c, 1288, 680, 50, 26);
      const pit = c.createRadialGradient(1295, 630, 1, 1280, 648, 45);
      pit.addColorStop(0, "#e99b50");
      pit.addColorStop(0.56, "#ab5118");
      pit.addColorStop(1, "#592305");
      oval(c, 1282, 650, 36, 41, pit);
      oval(c, 1296, 632, 5, 3, "#ffcf8c77");
    });
  });
  const banana = layer(1444, 295, 206, 479, (ctx) => {
    texture(
      ctx,
      image,
      `M1512 323 C1507 309 1549 284 1556 310 Q1560 339 1573 348
      C1683 390 1676 761 1477 762 Q1447 759 1452 732 C1481 647 1501 551 1512 449 Q1516 390 1525 363Z`,
      (c) => {
        const gold = taper(
          c,
          1474,
          606,
          1636,
          656,
          "#b06a00",
          "#e79900",
          "#ffbc08",
          "#ffca17",
          "#ffda49",
          "#ffed91",
        );
        path(c, "M1450 496 L1516 512 Q1521 551 1560 543 Q1607 530 1656 546 L1657 749 L1448 771Z", gold);
        const fade = taper(c, 1500, 492, 1500, 583, "#e5970000", "#e89900", "#eaa00000");
        path(c, "M1498 502 L1517 498 L1520 571 L1491 604Z", fade);
        const shine = c.createRadialGradient(1579, 573, 7, 1579, 573, 62);
        shine.addColorStop(0, "#ffcc1b");
        shine.addColorStop(1, "#ffcc1b00");
        oval(c, 1579, 573, 68, 68, shine);
        const peel = c.createRadialGradient(1553, 622, 36, 1553, 622, 122);
        peel.addColorStop(0, "#ffbd0500");
        peel.addColorStop(1, "#8c4b0037");
        path(c, "M1448 527 L1513 530 Q1548 561 1650 548 V776 H1448Z", peel);
        const highlight = c.createRadialGradient(1604, 550, 7, 1604, 550, 55);
        highlight.addColorStop(0, "#ffce2e");
        highlight.addColorStop(1, "#ffce2e00");
        oval(c, 1604, 550, 60, 60, highlight);
        path(c, "M1453 735 Q1507 593 1511 537 Q1514 651 1453 735Z", "#8e4a001f");
        texture(c, image, "M1450 736 Q1474 737 1479 764 H1446Z");
      },
    );
  });
  const cone = layer(914, 702, 98, 113, (ctx) =>
    texture(
      ctx,
      image,
      `M917 793 Q917 789 939 784 L955 708
    Q963 704 970 708 L989 782 L1008 789 V798 L977 811 Q959 813 917 801Z`,
    ),
  );
  const greens = layer(1029, 556, 197, 97, (ctx) =>
    texture(
      ctx,
      image,
      `M1031 620 Q1040 606 1055 608 Q1033 566 1077 581
    Q1075 561 1105 582 Q1131 536 1146 585 Q1163 566 1194 570 L1182 591 Q1214 583 1217 602 L1208 604
    L1200 613 Q1215 613 1220 625 L1180 646 L1063 628Z`,
    ),
  );
  return { board, berry, tool, pencil, rail, coneHand, orange, avocado, banana, cone, greens };
}
export type Parts = ReturnType<typeof parts>;
