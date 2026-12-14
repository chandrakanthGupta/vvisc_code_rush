// One opening strike per home-page load. Nothing in the hash router replays it.
(() => {
  const screen = document.getElementById("loader");
  let frame,
    ready = false,
    done = false;
  const events = [
    "pointerdown",
    "keydown",
    "wheel",
    "touchstart",
    "hashchange",
  ];
  // Two short, synthesized cues. Nothing is downloaded or played in the hero loop.
  const HIT = 0.96,
    BREAK = 0.13;
  let audio,
    soundButton,
    queued = false;
  function soundtrack(ctx, at) {
    const mix = ctx.createDynamicsCompressor();
    mix.threshold.value = -14;
    mix.knee.value = 8;
    mix.ratio.value = 5;
    mix.attack.value = 0.002;
    mix.release.value = 0.12;
    const master = ctx.createGain();
    master.gain.value = 0.72;
    mix.connect(master).connect(ctx.destination);
    const noise = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * 1.4),
      ctx.sampleRate,
    );
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    function envelope(
      source,
      node,
      start,
      level,
      tail,
      pan = 0,
      attack = 0.002,
    ) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(level, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tail);
      if (pan && ctx.createStereoPanner) {
        const stereo = ctx.createStereoPanner();
        stereo.pan.value = pan;
        node.connect(gain).connect(stereo).connect(mix);
      } else node.connect(gain).connect(mix);
      source.start(start);
      source.stop(start + tail);
    }
    function burst(type, hz, level, delay, tail, pan = 0, attack = 0.002) {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      src.buffer = noise;
      filter.type = type;
      filter.frequency.value = hz;
      filter.Q.value = type === "bandpass" ? 1.6 : 0.65;
      src.connect(filter);
      envelope(src, filter, at + delay, level, tail, pan, attack);
    }
    function tone(hz, end, level, delay, tail, pan = 0) {
      const src = ctx.createOscillator(),
        start = at + delay;
      src.frequency.setValueAtTime(hz, start);
      src.frequency.exponentialRampToValueAtTime(end, start + tail * 0.47);
      envelope(src, src, start, level, tail, pan);
    }
    // Initial snap, then a deep rolling pressure wave and softer reflections.
    burst("lowpass", 5300, 0.84, 0, 0.14);
    burst("bandpass", 460, 1.6, 0.011, 0.52, -0.16);
    burst("lowpass", 175, 4.8, 0.008, 1.29, 0, 0.026);
    burst("lowpass", 230, 2.4, 0.165, 1.05, 0.25, 0.085);
    burst("lowpass", 120, 2.3, 0.37, 0.94, -0.22, 0.09);
    tone(139, 43, 0.5, 0, 0.68);
    tone(83, 37, 0.24, 0.053, 1.08);
    // Fracture transient and irregular pairs of inharmonic glass resonances.
    burst("highpass", 3100, 0.32, BREAK, 0.19);
    burst("bandpass", 5400, 0.23, BREAK + 0.04, 0.49, 0.22);
    for (let i = 0; i < 26; i++) {
      const phase = i / 26,
        delay = BREAK + phase * phase * 0.81 + Math.random() * 0.009;
      const hz = 1150 + Math.random() * 3200;
      const level = (1 - phase * 0.82) * 0.068;
      const pan = Math.random() * 1.6 - 0.8;
      tone(hz, hz * 0.985, level, delay, 0.14 + Math.random() * 0.33, pan);
      tone(hz * 1.62, hz * 1.61, level * 0.48, delay, 0.13, pan);
    }
  }
  function closeSound() {
    soundButton?.remove();
    if (audio && audio.state !== "closed") audio.close().catch(() => {});
  }
  function syncSound(elapsed) {
    if (!audio || queued || audio.state !== "running" || elapsed > HIT + 0.045)
      return;
    queued = true;
    soundButton?.remove();
    const latency = Math.min(0.08, audio.outputLatency || 0);
    try {
      soundtrack(
        audio,
        audio.currentTime + Math.max(0.003, HIT - elapsed - latency),
      );
    } catch {
      closeSound();
    }
  }
  // Some browsers require a user gesture. Only show the control on blocked loads.
  function enableSound() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio = new Audio({ latencyHint: "interactive" });
    } catch {
      return;
    }
    if (audio.state === "running") return;
    soundButton = document.createElement("button");
    soundButton.type = "button";
    soundButton.textContent = "Play with sound";
    soundButton.style.cssText =
      "position:fixed;bottom:7%;left:50%;transform:translateX(-50%);z-index:101;color:#fff3eb;background:#141210e8;border:1px solid #ffa46b80;border-radius:40px;padding:9px 18px;font:600 14px inter,sans-serif;white-space:nowrap";
    soundButton.onclick = async () => {
      try {
        await audio.resume();
        if (done || queued || audio.state !== "running") return;
        const now = performance.now();
        // If the hit already passed, replay just the brief lead-in on explicit request.
        if (start != null && now - start > 710) {
          start = now - 550;
          screen.style.opacity = 1;
        }
        syncSound(start == null ? 0 : (now - start) / 1000);
      } catch {
        closeSound();
      }
    };
    setTimeout(() => {
      if (!done && !queued && !ready && audio.state === "suspended")
        document.body.append(soundButton);
    }, 90);
  }

  function startArena() {
    if (ready) return;
    ready = true;
    window.dispatchEvent(new Event("arena-ready"));
  }
  function finish(event) {
    if (
      event &&
      event.target === soundButton &&
      (event.type === "pointerdown" ||
        event.type === "touchstart" ||
        event.key === " " ||
        event.key === "Enter")
    )
      return;
    if (done) return;
    done = true;
    closeSound();
    cancelAnimationFrame(frame);
    screen.remove();
    startArena();
    for (const event of events) window.removeEventListener(event, finish);
  }
  if (reduced || (location.hash && location.hash !== "#home")) {
    finish();
    return;
  }
  for (const event of events)
    window.addEventListener(event, finish, { passive: true });
  const c = screen.getContext("2d");
  if (!c) {
    finish();
    return;
  }
  const w = innerWidth,
    h = innerHeight,
    x = w * 0.5,
    y = h * 0.5;
  const ratio = Math.min(devicePixelRatio, 2, 2560 / Math.max(w, h));
  screen.width = Math.round(w * ratio);
  screen.height = Math.round(h * ratio);
  c.scale(ratio, ratio);
  const size = Math.min(w * 0.92, h);
  const random = Math.random,
    clamp = (n) => Math.max(0, Math.min(1, n));
  // Cache a single jagged channel so the return stroke follows the same path.
  const bolt = document.createElement("canvas");
  bolt.width = screen.width;
  bolt.height = Math.ceil(screen.height * 0.54);
  const ink = bolt.getContext("2d");
  ink.scale(ratio, ratio);
  function fork(a, b, width, n) {
    if (!n) return [a, b];
    const m = [
      (a[0] + b[0]) / 2 + (random() - 0.5) * width,
      (a[1] + b[1]) / 2 + (random() - 0.5) * width * 0.35,
    ];
    return fork(a, m, width * 0.53, n - 1)
      .slice(0, -1)
      .concat(fork(m, b, width * 0.53, n - 1));
  }
  function line(context, pts, width, color) {
    context.beginPath();
    for (const [u, v] of pts) context.lineTo(u, v);
    context.lineJoin = "round";
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }
  let path;
  function buildBolt() {
    path = fork([x + size * 0.09, -12], [x, y], size * 0.47, 8);
    ink.shadowColor = "#ff762c";
    ink.shadowBlur = 0;
    for (let i = 12; i < 221; i += 13) {
      const p = path[i],
        side = random() > 0.5 ? 1 : -1;
      const wire = fork(
        p,
        [
          p[0] + side * size * (0.2 + random() * 0.4),
          p[1] + y * (0.08 + random() * 0.32),
        ],
        size * 0.18,
        6,
      );
      line(ink, wire, 3.2, "#ff743b59");
      line(ink, wire, 1.3, "#ffe6cb");
      for (let k = 12; k < 48; k += 17) {
        const v = wire[k];
        line(
          ink,
          fork(
            v,
            [v[0] + side * size * 0.16, v[1] + size * 0.12],
            size * 0.075,
            4,
          ),
          0.85,
          "#ffd6b47a",
        );
      }
    }
    // Two secondary arcs meet the core at the impact point.
    for (const side of [-1, 1]) {
      const arc = fork([x + side * size * 0.42, -5], [x, y], size * 0.48, 7);
      line(ink, arc, 9, "#ff621a33");
      line(ink, arc, 3.5, "#ff892f");
      line(ink, arc, 1.6, "#fff7e3");
    }
    const weight = Math.min(1.25, size / 660 + 0.28);
    for (const [width, color] of [
      [56, "#ff460c10"],
      [31, "#ff691f32"],
      [18, "#ff9d4777"],
      [11, "#ffcb84"],
      [6, "#fffef6"],
    ]) {
      line(ink, path, width * weight, color);
    }
    // Soft bloom from a tiny copy instead of blurring every fork.
    const bloom = document.createElement("canvas");
    bloom.width = Math.ceil(bolt.width / 9);
    bloom.height = Math.ceil(bolt.height / 9);
    const soft = bloom.getContext("2d");
    soft.filter = "blur(1.5px)";
    soft.drawImage(bolt, 0, 0, bloom.width, bloom.height);
    ink.save();
    ink.globalCompositeOperation = "lighter";
    ink.globalAlpha = 0.88;

    ink.drawImage(bloom, 0, 0, w, bolt.height / ratio);
    ink.restore();
  }
  const cracks = Array.from({ length: 19 }, (_, i) => {
    const angle = (i * 2 * Math.PI) / 19,
      len = size * (0.23 + random() * 0.48);
    return fork(
      [x, y],
      [x + Math.cos(angle) * len, y + Math.sin(angle) * len * 0.32],
      len * 0.22,
      5,
    );
  });

  // Reuse a small radial texture for every impact flare.
  const flare = document.createElement("canvas");
  flare.width = flare.height = 256;
  const light = flare.getContext("2d");
  const gradient = light.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, "#fff9ee");
  gradient.addColorStop(0.14, "#ffb370");
  gradient.addColorStop(0.51, "#ff571462");
  gradient.addColorStop(1, "#ff550000");
  light.fillStyle = gradient;
  light.fillRect(0, 0, 256, 256);
  function glow(rx, ry, opacity) {
    if (opacity < 0.008) return;
    c.save();
    c.globalAlpha = clamp(opacity);
    c.drawImage(flare, x - rx, y - ry, rx * 2, ry * 2);
    c.restore();
  }
  // The title and the fragments use the same glyph pixels. Cut the image into
  // Voronoi cells once, then only move the small pieces during the explosion.
  const title = document.createElement("canvas");
  const pen = title.getContext("2d");
  const pieces = [];
  const stacked = w < 700;
  const words = data.name.toUpperCase().trim().split(/\s+/);
  const rows =
    stacked && words.length > 1
      ? [words[0], words.slice(1).join(" ")]
      : [words.join(" ")];
  const scale = Math.min(2.5, Math.max(1.5, devicePixelRatio), 2800 / w);
  let tw, th;
  function makeTitle() {
    pen.font = "900 100px orbitron, sans-serif";
    const longest = Math.max(...rows.map((r) => pen.measureText(r).width));
    const fontSize = Math.min((w * 0.835 * 100) / longest, h * 0.26);
    tw = Math.ceil((longest * fontSize) / 100 + fontSize * 0.23);
    th = Math.ceil(fontSize * (rows.length + 0.18));
    title.width = Math.ceil(tw * scale);
    title.height = Math.ceil(th * scale);
    pen.scale(scale, scale);
    pen.font = "900 " + fontSize + "px orbitron, sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    for (let j = 0; j < rows.length; j++) {
      const cy = th / 2 + (j - (rows.length - 1) / 2) * fontSize;
      pen.save();
      pen.translate(tw / 2, cy);
      pen.transform(1, 0, -0.135, 1, 0, 0);
      const width = pen.measureText(rows[j]).width;
      const split =
        rows.length === 1 && words.length > 1
          ? pen.measureText(words[0]).width + fontSize * 0.08 - width / 2
          : j
            ? -width
            : width;
      for (const warm of [false, true]) {
        pen.save();
        pen.beginPath();
        pen.rect(
          warm ? split : -tw,
          -fontSize,
          warm ? tw - split : tw + split,
          2 * fontSize,
        );
        pen.clip();
        const paint = pen.createLinearGradient(
          0,
          -fontSize * 0.42,
          0,
          fontSize * 0.45,
        );
        const colors = warm
          ? ["#ffe6c9", "#ffab67", "#ff7823", "#ff5210"]
          : ["#ffffff", "#fffbf8", "#e6e6ed", "#9da3b1"];
        colors.forEach((v, i) => paint.addColorStop(i / 3, v));
        pen.fillStyle = paint;
        pen.lineJoin = "round";
        pen.lineWidth = fontSize * 0.019;
        pen.strokeStyle = warm ? "#872800" : "#505362";
        pen.strokeText(rows[j], 0, fontSize * 0.018);
        pen.fillText(rows[j], 0, 0);
        pen.lineWidth = fontSize * 0.008;
        pen.strokeStyle = "#fff4e6bd";
        pen.strokeText(rows[j], 0, 0);
        pen.restore();
      }
      pen.restore();
    }
  }
  function buildShards() {
    const cols = stacked ? 9 : 24,
      lines = stacked ? 9 : 5;
    const seeds = Array.from({ length: cols * lines }, (_, i) => [
      (((i % cols) + 0.1 + 0.8 * random()) * tw) / cols,
      ((Math.floor(i / cols) + 0.1 + 0.8 * random()) * th) / lines,
    ]);
    // Smaller splinters at the point of contact.
    for (let i = 0; i < (stacked ? 14 : 28); i++) {
      seeds.push([
        tw * (0.5 + (random() - 0.5) * 0.28),
        th * (0.5 + (random() - 0.5) * 0.77),
      ]);
    }
    // Pack all texture patches into one canvas, with a darker copy for cut edges.
    const patches = [];
    let cursor = 0,
      rowY = 0,
      rowHeight = 0;
    const width = Math.ceil(tw * scale);
    for (const seed of seeds) {
      const [u, v] = seed;
      let polygon = [
        [0, 0],
        [tw, 0],
        [tw, th],
        [0, th],
      ];
      for (const other of seeds) {
        if (seed === other) continue;
        const dx = other[0] - u,
          dy = other[1] - v;
        if (
          Math.abs(dx) > (tw / cols) * 3.5 ||
          Math.abs(dy) > (th / lines) * 3.5
        )
          continue;
        const side = ([px, py]) =>
          (px - u - dx / 2) * dx + (py - v - dy / 2) * dy;
        const clipped = [];
        polygon.forEach((a, i) => {
          const b = polygon[(i + 1) % polygon.length],
            da = side(a),
            db = side(b);
          if (da <= 0) clipped.push(a);
          if (da <= 0 !== db <= 0) {
            const f = da / (da - db);
            clipped.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
          }
        });
        polygon = clipped;
      }
      const left = Math.floor(Math.min(...polygon.map((p) => p[0]))),
        top = Math.floor(Math.min(...polygon.map((p) => p[1])));
      const sw = Math.ceil(
        (Math.max(...polygon.map((p) => p[0])) - left) * scale,
      );
      const sh = Math.ceil(
        (Math.max(...polygon.map((p) => p[1])) - top) * scale,
      );
      if (cursor + sw + 2 > width) {
        cursor = 0;
        rowY += rowHeight + 4;
        rowHeight = 0;
      }
      patches.push({ polygon, left, top, sx: cursor, sy: rowY, sw, sh, u, v });
      cursor += sw + 4;
      rowHeight = Math.max(rowHeight, sh);
    }
    const half = rowY + rowHeight + 2;
    atlas.width = width;
    atlas.height = half * 2;
    const brush = atlas.getContext("2d");
    for (const { polygon, left, top, sx, sy, sw, sh, u, v } of patches) {
      brush.save();
      brush.translate(sx, sy);
      brush.scale(scale, scale);
      brush.translate(-left, -top);
      brush.beginPath();
      polygon.forEach((p) => brush.lineTo(...p));
      brush.closePath();
      brush.clip();
      brush.drawImage(title, 0, 0, tw, th);
      brush.globalCompositeOperation = "source-atop";
      brush.lineWidth = 2.4;
      brush.strokeStyle = "#fff4daae";
      brush.stroke();
      brush.restore();
      const dx = u - tw / 2,
        dy = v - th / 2;
      const radial = Math.hypot(dx / tw, dy / th);
      const angle = Math.atan2(dy * 1.8, dx) + (random() - 0.5) * 1.6;
      const speed = (0.29 + random() * 0.72) * (1.3 - radial * 0.55);
      pieces.push({
        sx,
        sy,
        sw,
        sh,
        dx,
        dy,
        left: left - u,
        top: top - v,
        vx: Math.cos(angle) * speed * w * 0.81,
        vy: (Math.sin(angle) * speed - 0.26) * h,
        depth: random() * 1.26 - 0.64,
        spin: (random() - 0.5) * 7,
        pitch: (random() - 0.5) * 10,
        yaw: (random() - 0.5) * 13,
        delay: Math.abs(dx / tw) * 0.22,
      });
    }
    brush.drawImage(atlas, 0, 0, width, half, 0, half, width, half);
    brush.globalCompositeOperation = "source-atop";
    brush.fillStyle = "#472b23ce";
    brush.fillRect(0, half, width, half);
    pieces.sort((a, b) => a.depth - b.depth);
  }
  const atlas = document.createElement("canvas");
  function drawTitle(t, age) {
    const scatter = age - BREAK;
    if (scatter <= 0 || prepared < 2) {
      c.save();
      c.translate(x, y);
      c.globalAlpha = clamp(t / 0.16);
      const s = 0.952 + 0.048 * clamp(t / 0.93);
      c.scale(s, s);
      c.drawImage(title, -tw / 2, -th / 2, tw, th);
      c.restore();
      return;
    }
    // Project each shard's local axes after pitch, yaw and roll.
    for (const part of pieces) {
      const {
        sx,
        sy,
        sw,
        sh,
        dx,
        dy,
        left,
        top,
        vx,
        vy,
        spin,
        pitch,
        yaw,
        depth,
        delay,
      } = part;
      const p = Math.max(0, scatter - delay);
      const flight = p * (1.48 - 0.58 * p),
        z = 1 / (1 - depth * flight);
      const cx = x + (dx + vx * flight) * z,
        cy = y + (dy + vy * flight + h * 0.56 * p * p) * z;
      const margin = (Math.max(sw, sh) * z) / scale;
      if (cx < -margin || cx > w + margin || cy < -margin || cy > h + margin)
        continue;
      const a = Math.cos(yaw * p),
        b = Math.sin(yaw * p),
        d = Math.cos(pitch * p),
        e = Math.sin(pitch * p);
      c.save();
      c.globalAlpha = clamp((1.08 - p) * 2.3);
      c.translate(cx, cy);
      c.scale(z, z);
      c.rotate(spin * p);
      const thickness = Math.min(4, th * 0.023);
      const paint = (offset, back) => {
        c.save();
        c.transform(a, 0, b * e, d, b * d * offset, -e * offset);
        c.drawImage(
          atlas,
          sx,
          sy + (back ? atlas.height / 2 : 0),
          sw,
          sh,
          left,
          top,
          sw / scale,
          sh / scale,
        );
        c.restore();
      };
      const steps = Math.min(3, Math.ceil(thickness * Math.hypot(b * d, e)));
      for (let i = steps; i > 0; i--) paint((-i * thickness) / steps, true);
      paint(0, a * d < 0);
      c.restore();
    }
  }
  const sparks = Array.from({ length: stacked ? 92 : 190 }, () => {
    const angle = random() * Math.PI * 2,
      speed = (0.16 + random() ** 2) * size;
    return {
      vx: Math.cos(angle) * speed * 1.7,
      vy: Math.sin(angle) * speed - 0.16 * size,
      lag: random() * 0.14,
      life: 0.35 + random() * 0.7,
    };
  });
  function discharge(age) {
    const shock = Math.exp(-age * 7);
    c.save();
    c.globalCompositeOperation = "lighter";
    glow(w * 0.74, h * 0.13, shock * 0.73);
    glow(size * 0.26, size * 0.26, shock);
    const wave = 1 - Math.exp(-age * 4);
    c.strokeStyle = "rgba(255,182,114," + 0.68 * (1 - wave) ** 2 + ")";
    c.beginPath();
    c.ellipse(x, y, w * 0.62 * wave, h * 0.225 * wave, 0, 0, 2 * Math.PI);
    c.stroke();
    for (const { vx, vy, lag, life } of sparks) {
      const p = age - lag;
      if (p < 0 || p > life) continue;
      const f = p * (1.7 - 0.72 * p),
        l = 0.019 * (1 - p / life);
      const u = x + vx * f,
        v = y + vy * f + h * 0.32 * p * p;
      c.globalAlpha = 1 - p / life;
      c.strokeStyle = lag < 0.08 ? "#ff812b" : "#fff0c6";
      c.lineWidth = lag < 0.08 ? 1.7 : 0.9;
      c.beginPath();
      c.moveTo(u, v);
      c.lineTo(u - vx * l, v - (vy + h * 0.64 * p) * l);
      c.stroke();
    }
    c.restore();
  }
  let start,
    prepared = 0;
  function animate(now) {
    start ??= now;
    const t = (now - start) / 1000,
      age = t - HIT;
    if (t > 0.21 && audio === undefined) {
      audio = false;
      enableSound();
    }
    if (t > 0.45) syncSound(t);
    if (t >= 2.38) {
      finish();
      return;
    }
    c.clearRect(0, 0, w, h);
    // Build caches after first paint, on separate frames.
    if (t > 0.025 && prepared === 0) {
      buildBolt();
      prepared = 1;
    } else if (t > 0.07 && prepared === 1) {
      buildShards();
      prepared = 2;
    }
    c.save();
    if (age >= 0) {
      const kick = Math.exp(-age * 10) * Math.min(13, w * 0.014);
      c.translate(kick * Math.sin(74 * age), kick * Math.cos(58 * age));
    }
    // Strike the wordmark, break it apart and reveal the original arena.
    glow(size * 0.88, th * 0.95, 0.075 * clamp(t / 0.3) * clamp(1 - age));
    drawTitle(t, age);
    if (t > 0.72 && age < 0.92) {
      const reach = clamp((t - 0.72) / 0.24);
      c.save();
      c.beginPath();
      const tip = path[Math.floor(reach * (path.length - 1))];
      const spread = clamp((reach - 0.83) / 0.17);
      c.moveTo(0, 0);
      c.lineTo(0, y * reach * (0.52 + spread * 0.48));
      c.lineTo(tip[0], tip[1]);
      c.lineTo(w, y * reach * (0.52 + spread * 0.48));
      c.lineTo(w, 0);
      c.clip();
      c.globalAlpha = age < 0 ? 1 : Math.exp(-age * 3.2);
      c.drawImage(bolt, 0, 0, w, bolt.height / ratio);
      if (age >= 0) {
        const rise = clamp(age / 0.18);
        c.beginPath();
        c.rect(0, y * (1 - rise), w, y * rise);
        c.clip();
        c.drawImage(bolt, 0, 0, w, bolt.height / ratio);
      }
      c.restore();
    }
    if (age >= 0 && age < 0.9) {
      const pulse = Math.exp(-age * 3.6);
      glow(size * 0.87, h * 0.55, pulse);
      glow(size * 0.83, h * 0.044, pulse * 1.5);
      c.save();
      c.globalAlpha = Math.exp(-age * 2);
      for (const points of cracks) {
        const visible = points.slice(0, 2 + Math.floor(clamp(age / 0.24) * 31));
        line(c, visible, 3, "#ff641766");
        line(c, visible, 1, "#ffdbac");
      }
      c.restore();
      c.save();
      c.translate(x, y);
      c.scale(1, -0.31);
      c.globalAlpha = pulse * 0.52;
      c.drawImage(bolt, -x, -y, w, bolt.height / ratio);
      c.restore();
    }
    c.restore();
    if (age >= 0 && age < 1.2) discharge(age);
    if (t > 1.53) soundButton?.remove();
    if (t > 1.53) {
      startArena();
      const p = clamp((t - 1.53) / 0.85);
      screen.style.opacity = 1 - p * p * (3 - 2 * p);
    }
    frame = requestAnimationFrame(animate);
  }
  // Keep the local display font ready before measuring the glyphs.
  setTimeout(finish, 4000);
  document.fonts
    .load("900 100px orbitron")
    .catch(() => {})
    .then(() => {
      if (done) return;
      makeTitle();
      frame = requestAnimationFrame(animate);
    });
})();

