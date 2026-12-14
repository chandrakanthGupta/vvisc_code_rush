// A cached branching bolt, upward return stroke and broken floor reflection.
// Use the arena's animation clock. No extra frame loop or full-screen flashes.
function createStorm(world) {
  const layer = document.createElement("canvas");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
  world.prepend(layer);
  const ctx = layer.getContext("2d");
  const bolt = document.createElement("canvas");
  const ink = bolt.getContext("2d");
  let width,
    height,
    x,
    y,
    span,
    cycle,
    shown = false;
  const clamp = (n) => Math.min(1, Math.max(0, n));

  // Midpoint displacement keeps each fork attached to its parent.
  function branch(a, b, roughness, depth) {
    if (!depth) return [a, b];
    const mid = [
      (a[0] + b[0]) / 2 + (Math.random() - 0.5) * roughness,
      (a[1] + b[1]) / 2 + (Math.random() - 0.5) * (b[1] - a[1]) * 0.38,
    ];
    return branch(a, mid, roughness * 0.56, depth - 1)
      .slice(0, -1)
      .concat(branch(mid, b, roughness * 0.56, depth - 1));
  }
  function trace(points, size, color, blur) {
    ink.strokeStyle = color;
    ink.lineWidth = size;
    ink.shadowColor = "#ff7024";
    ink.shadowBlur = blur;
    ink.beginPath();
    points.forEach(([u, v]) => ink.lineTo(u, v));
    ink.stroke();
  }
  function build(w, h, mobile, round, light, cx, ground, unit, gap) {
    width = w;
    height = h;
    cycle = round;
    const ratio = Math.min(devicePixelRatio, 1.5);
    layer.width = w * ratio;
    layer.height = h * ratio;
    layer.style.width = w + "px";
    layer.style.height = h + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    layer.style.maskImage = mobile
      ? "linear-gradient(transparent, #0003 39%, #000 61%)"
      : "none";
    x = cx;
    y = ground;
    span = mobile ? w : Math.max(unit * 8, Math.min(w * 0.34, h * 0.65));
    bolt.width = Math.ceil(span * ratio);
    bolt.height = Math.ceil(y * ratio);
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.lineJoin = "round";
    const sign = round % 2 ? -1 : 1;
    const joint = [span * 0.5, mobile ? ground * 0.55 : ground - unit * 4.6];
    const path = branch([span * (0.5 + sign * 0.18), 0], joint, span * 0.27, 7);
    for (const s of [-1, 1]) {
      const target = [span * 0.5 + s * unit * gap, ground - unit * 2.25];
      // Send each fork around the mascot on narrow screens.
      const shoulder = [span * (0.5 + s * 0.33), ground * 0.69];
      const flank = [span * (0.5 + s * 0.38), ground * 0.84];
      const fork = mobile
        ? [
            ...branch(joint, shoulder, unit, 5),
            ...branch(shoulder, flank, unit, 5),
            ...branch(flank, target, unit, 5),
          ]
        : branch(joint, target, unit * 0.73, 5);
      trace(fork, 6, "#ff64115a", 20);
      trace(fork, 3, "#ff883d", 9);
      trace(fork, 1.6, "#fff9ed", 5);
    }
    for (let j = 12; j < 112; j += 8 + Math.floor(Math.random() * 10)) {
      const [u, v] = path[j];
      const fork = branch(
        [u, v],
        [
          u +
            span *
              (Math.random() > 0.5 ? 1 : -1) *
              (0.12 + Math.random() * 0.19),
          v + y * (0.08 + Math.random() * 0.2),
        ],
        span * 0.13,
        5,
      );
      trace(fork, 0.85, light ? "#bf542c99" : "#ffb786a8", 5);
      const tip = fork[15];
      trace(
        branch(
          tip,
          [tip[0] + span * (Math.random() - 0.5) * 0.28, tip[1] + y * 0.08],
          span * 0.05,
          3,
        ),
        0.55,
        "#ff94458a",
        3,
      );
    }
    trace(path, 7, "#ff641142", 28);
    trace(path, 3.5, light ? "#d55b20" : "#ff893e", 12);
    trace(path, 1.5, "#fff9ed", 5);
  }
  function glow(rx, ry, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, "#fff5dfff");
    grad.addColorStop(0.18, "#ffad63c0");
    grad.addColorStop(0.48, "#ff680f60");
    grad.addColorStop(1, "#ff521000");
    ctx.fillStyle = grad;
    ctx.globalAlpha = opacity;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  return function strike(
    age,
    active,
    w,
    h,
    mobile,
    light,
    cx,
    ground,
    unit,
    gap,
    round,
  ) {
    if (!active || age < -0.34 || age > 1.48) {
      if (shown) ctx.clearRect(0, 0, width, height);
      shown = false;
      return 0;
    }
    if (
      width !== w ||
      height !== h ||
      cycle !== round ||
      !shown ||
      ground !== y
    )
      build(w, h, mobile, round, light, cx, ground, unit, gap);
    shown = true;
    ctx.clearRect(0, 0, w, h);
    const impact = Math.exp(-Math.max(0, age) * 3.4);
    const echo = Math.exp(-Math.max(0, age) * 3.5) * clamp((1.48 - age) * 3);
    const reveal = clamp(1 + age / 0.34);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, (y - unit * 2.25) * reveal);
    ctx.clip();
    ctx.globalAlpha = age < 0 ? 0.55 : echo;
    ctx.drawImage(bolt, x - span / 2, 0, span, y);
    if (age >= 0) {
      // Bright return stroke travels from the ground up the same channel.
      const rise = clamp(age / 0.23);
      ctx.beginPath();
      ctx.rect(0, y * (1 - rise), w, y * rise);
      ctx.clip();
      ctx.globalAlpha = impact;
      ctx.drawImage(bolt, x - span / 2, 0, span, y);
    }
    ctx.restore();
    if (age < 0) return 0;
    // Reflect the exact bolt in narrow rippling strips below the impact.
    const length = (h - y) * clamp(age / 0.26);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, -0.55);
    for (let d = 0; d < length; d += 3) {
      const v = d / (h - y),
        offset = Math.sin(d * 1.9 + age * 7) * (1 + v * 12);
      ctx.globalAlpha = echo * (1 - v) * 0.73;
      ctx.drawImage(
        bolt,
        0,
        bolt.height * (1 - (unit * 2.25) / y - (d + 3) / (0.55 * y)),
        bolt.width,
        (bolt.height * 3) / (0.55 * y),
        -span / 2 + offset,
        -(d + 3) / 0.55,
        span,
        4.5,
      );
    }
    ctx.restore();
    for (const side of [-1, 1]) {
      x = cx + unit * gap * side;
      y = ground - unit * 2.25;
      glow(unit * 2, unit * 2, impact);
      y = ground;
      glow(unit * 2, unit * 0.42, impact);
    }
    x = cx;
    glow(span * 0.52, h * 0.2, impact * 0.52);
    glow(span * 0.55, h * 0.026, echo);
    const radius = span * 0.58 * (1 - Math.exp(-age * 2.8));
    ctx.save();
    ctx.strokeStyle = "#ffb678";
    ctx.globalAlpha = echo * 0.83;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.155, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return impact;
  };
}

// Miniature 3D actors. The floor, lightning and actors share screen-space anchors.
function createPlayers({
  scene,
  T,
  group,
  box,
  ball,
  mat,
  lit,
  black,
  white,
  glass,
  halo,
  clamp,
}) {
  const root = group(scene);
  const sides = [-1, 1];
  const players = sides.map((side) => {
    const pivot = group(root);
    const suit = group(pivot);
    const paint = mat(side < 0 ? 0xff7422 : 0x739bdf, 0.24, 0.3);
    const lamp = lit(side < 0 ? 0xffaa66 : 0x9cdeff);
    const head = group(suit, 0, 1.49, 0);
    box(head, paint, 1.37, 1.04, 0.97, 0.33, 0, 0, 0);
    box(head, glass, 1.17, 0.78, 0.52, 0.24, 0, -0.03, 0.285);
    box(head, black, 0.065, 0.29, 0.07, 0.03, 0, 0.62, 0);
    const beacon = ball(head, lamp, 0.102, 0.102, 0.102, 0, 0.79, 0);
    box(suit, white, 0.86, 0.7, 0.65, 0.23, 0, 0.71, 0);
    box(suit, paint, 0.49, 0.22, 0.09, 0.044, 0, 0.71, 0.33);
    const eyes = [],
      arms = [],
      feet = [];
    for (const s of sides) {
      eyes.push(box(head, lamp, 0.146, 0.302, 0.07, 0.035, 0.24 * s, 0, 0.56));
      ball(head, white, 0.114, 0.238, 0.205, s * 0.68, 0, 0);
      const arm = group(suit, s * 0.43, 0.86, 0);
      box(arm, black, 0.214, 0.48, 0.22, 0.094, 0, -0.2, 0);
      ball(arm, paint, 0.195, 0.195, 0.195, 0, -0.48, 0);
      arms.push(arm);
      box(suit, black, 0.24, 0.36, 0.3, 0.09, s * 0.244, 0.34, 0);
      feet.push(
        box(suit, paint, 0.418, 0.285, 0.61, 0.12, s * 0.25, 0.144, 0.06),
      );
    }
    const shadow = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: 0x000000,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    root.add(shadow);
    return { side, pivot, suit, head, arms, eyes, feet, beacon, lamp, shadow };
  });
  const orb = ball(root, lit(0xffefdb), 0.176, 0.176, 0.176);
  const shine = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color: 0xff6d15,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  orb.add(shine);
  shine.scale.setScalar(6);
  const sparks = Array.from({ length: 16 }, (_, i) =>
    ball(root, i % 2 ? orb.material : players[0].lamp, 0.04, 0.075, 0.04),
  );
  const smooth = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
  const period = 10,
    hit = 5.4;
  let origin;
  return (time, active, w, h, mobile, hero, light, strike) => {
    root.visible = active && !document.hidden;
    if (!root.visible) {
      origin = undefined;
      return strike?.(0, false) || 0;
    }
    if (origin === undefined) origin = time;
    const elapsed = strike ? time - origin : 1.35;
    const cycle = Math.floor(elapsed / period),
      t = elapsed % period,
      age = t - hit;
    const compact = mobile || w < 1100;
    const unit = compact
      ? Math.min(w * 0.061, hero.height * 0.028)
      : Math.min(w * 0.025, h * 0.045);
    const x = mobile ? w * 0.5 : compact ? w * 0.37 : w * 0.454;
    const ground = hero.top + hero.height * (compact ? 0.978 : 0.871);
    const gap = compact ? 2.25 : 1.92;
    const px = (2 * 11 * Math.tan(Math.PI / 8)) / h;
    root.position.set((x - w * 0.5) * px, (h * 0.5 - ground) * px, 1);
    root.scale.setScalar(unit * px);
    // Four throws end with a low catch on the left. Both robots lean into each toss.
    const pass = Math.min(t, hit) / 1.35;
    const ballX = -Math.cos(Math.PI * pass) * (gap - 0.93);
    const arc = Math.abs(Math.sin(Math.PI * pass));
    const energy =
      1 - smooth((age + 0.18) / 0.18) + smooth((age - 3.65) / 0.55);
    for (const p of players) {
      const s = p.side;
      const a = age - (s === 1 ? 0.065 : 0);
      const fall = clamp((a - 0.12) / 0.48);
      const rise = smooth((a - 3.1) / 0.68);
      const rebound = Math.max(0, a - 0.6);
      const tilt =
        fall * fall * (1 - rise) -
        0.165 * Math.abs(Math.sin(rebound * 15)) * Math.exp(-rebound * 5);
      const angle = -s * tilt * Math.PI * 0.5;
      const jolt = clamp(1 - Math.abs(a - 0.13) / 0.15);
      const hop =
        0.21 *
        Math.max(0, Math.sin((Math.PI * (a - 3.4)) / 0.53)) *
        (a > 3.4 && a < 3.93 ? 1 : 0);
      const reach =
        clamp(1 - Math.abs(ballX - s * (gap - 0.93)) * 0.67) * energy;
      p.pivot.rotation.z = angle + s * 0.07 * reach;
      p.pivot.position.set(
        s * (gap + 0.14 * tilt),
        0.72 * Math.abs(Math.sin(angle)) +
          0.22 * jolt +
          hop +
          0.064 * arc * energy,
        0,
      );
      p.suit.rotation.y = -s * 0.32 * (1 - tilt);
      p.head.rotation.x = -arc * 0.27 * energy + 0.15 * reach;
      p.head.rotation.z = 0.07 * s * energy + 0.18 * Math.sin(58 * a) * jolt;
      const awake = a < 0.095 || a > 3.02;
      p.beacon.material = awake ? p.lamp : black;
      p.eyes.forEach((eye, i) => {
        eye.visible = awake;
        eye.scale.y =
          (a > 3 ? clamp((a - 3) * 6) : 1) *
          (1 - 0.91 * Math.pow(Math.max(0, Math.cos(4 * t + s)), 52));
        p.arms[i].rotation.z =
          sides[i] *
          (0.39 +
            (sides[i] === -s
              ? 1.46 * reach + 0.48 * energy
              : 0.24 * arc * energy) +
            1.61 * jolt +
            0.58 * hop);
        p.feet[i].rotation.x = sides[i] * 0.17 * arc * energy;
      });
      p.shadow.position.set(s * (gap + 0.82 * tilt), 0, -0.42);
      p.shadow.scale.set(2.5 + tilt, 0.47, 1);
    }
    // The dropped ball bounces toward the middle, then the rebooted pair retrieve it.
    const pickup = smooth((age - 3.65) / 0.92);
    const drop = clamp(age / 0.95);
    const bounce =
      age < 0.35
        ? 1 - clamp(age / 0.35) ** 2
        : Math.abs(Math.sin((age - 0.35) * 10)) *
          Math.exp(-(age - 0.35) * 4) *
          0.52;
    orb.position.set(
      age < 0 ? ballX : (0.93 - gap) * (1 - drop + pickup),
      age < 0
        ? 1.12 + 1.64 * arc
        : 0.18 +
            0.94 * bounce +
            0.94 * pickup +
            Math.sin(Math.PI * pickup) * 0.84,
      0.53,
    );
    sparks.forEach((spark, i) => {
      const a = age - 0.01 * (i % 5),
        s = i % 2 ? 1 : -1;
      spark.visible = a >= 0 && a < 0.58;
      if (!spark.visible) return;
      const vx = Math.sin(i * 23) * 3.6;
      spark.position.set(
        s * gap + a * vx,
        2 + a * (2 + (i % 4)) - 12 * a * a,
        0.6,
      );
      spark.rotation.z = -vx * 0.2;
      spark.scale.setScalar(0.06 * (1 - a / 0.58));
    });
    return (
      strike?.(age, true, w, h, compact, light, x, ground, unit, gap, cycle) ||
      0
    );
  };
}
