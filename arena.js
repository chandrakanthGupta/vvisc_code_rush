// All meshes are built locally. One transparent WebGL canvas follows the story.
(() => {
  const T = THREE,
    mobile = () => innerWidth <= 760,
    renderer = new T.WebGLRenderer({ alpha: true, antialias: !mobile() });
  $("#world").append(renderer.domElement);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.1, 120);
  cam.position.z = 12;
  let W, H;
  function resize() {
    W = innerWidth;
    H = innerHeight;
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.25 : 1.6));
    renderer.setSize(W, H);
  }
  resize();
  addEventListener("resize", resize);
  function put(parent, obj, x = 0, y = 0, z = 0) {
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  const group = (p, ...pos) => put(p, new T.Group(), ...pos),
    mat = (color, metalness = 0.18, roughness = 0.28) =>
      new T.MeshStandardMaterial({ color, metalness, roughness }),
    lit = (color) => new T.MeshBasicMaterial({ color });
  const white = mat(0xf7f4ee, 0.24, 0.22),
    black = mat(0x191a1e, 0.55),
    glass = mat(0x08090d, 0.42, 0.15),
    plasma = lit(0xff9d56),
    bronze = mat(0x9d512f),
    pearl = lit(0xd8e5fa),
    copper = mat(0xff9959, 0.32, 0.2),
    highlight = lit(0xffe1cd);
  const mesh = (p, g, m, ...pos) => put(p, new T.Mesh(g, m), ...pos);
  function box(p, m, w, h, d, r, ...pos) {
    return mesh(
      p,
      new RoundedBoxGeometry(w, h, d, mobile() ? 2 : 4, r),
      m,
      ...pos,
    );
  }
  function ball(p, m, w, h, d, ...pos) {
    let o = mesh(p, new T.SphereGeometry(1, 24, 16), m, ...pos);
    o.scale.set(w, h, d);
    return o;
  }
  function cyl(p, m, a, b, h, ...pos) {
    return mesh(p, new T.CylinderGeometry(a, b, h, 48), m, ...pos);
  }
  function ring(p, m, r, t, ...pos) {
    return mesh(p, new T.TorusGeometry(r, t, 8, 64), m, ...pos);
  }
  function line(p, m, pts, r) {
    return mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a))),
        20,
        r,
        8,
        false,
      ),
      m,
    );
  }
  scene.add(new T.HemisphereLight(0xffffff, 0x9faec7, 1.65));
  put(scene, new T.DirectionalLight(0xfff6ed, 2.5), 4, 7, 5);
  put(scene, new T.DirectionalLight(0xdadde4, 3.1), -6, 1, 0);
  put(scene, new T.DirectionalLight(0xff6418, 5), 4, 1, -3);
  // Soft additive light around the eyes and landing pad.
  function texture(draw, w = 128, h = w) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    return new T.CanvasTexture(c);
  }
  const halo = texture((c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function glow(p, color, w, h, ...pos) {
    const s = put(
      p,
      new T.Sprite(
        new T.SpriteMaterial({
          map: halo,
          color,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
      ...pos,
    );
    s.scale.set(w, h, 1);
  }
  const stage = group(scene),
    bot = group(stage),
    head = group(bot, 0, 1.04),
    eyes = group(head, 0, 0, 0.82);
  box(head, white, 2.97, 2.01, 1.6, 0.74, 0, 0, 0);
  box(head, black, 2.66, 1.65, 0.93, 0.46, 0, -0.03, 0.43);
  box(head, glass, 2.51, 1.51, 0.82, 0.41, 0, -0.03, 0.52);
  eyes.position.z = 0.96;
  line(
    head,
    plasma,
    [
      [-0.19, -0.22, 0.95],
      [0, -0.32, 0.96],
      [0.19, -0.22, 0.95],
    ],
    0.033,
  );
  cyl(head, black, 0.036, 0.056, 0.46, 0, 1.15, 0);
  ball(head, plasma, 0.13, 0.13, 0.13, 0, 1.43, 0);
  glow(head, 0xff7625, 0.74, 0.74, 0, 1.43, 0.08);
  box(bot, black, 1.47, 1.27, 1, 0.46, 0, -0.67, 0);
  box(bot, white, 1.66, 1.16, 1.22, 0.48, 0, -0.63, 0.03);
  box(bot, black, 0.93, 0.52, 0.16, 0.08, 0, -0.57, 0.63);
  line(
    bot,
    plasma,
    [
      [0.06, -0.41, 0.73],
      [-0.06, -0.73, 0.73],
    ],
    0.027,
  );
  const arms = [];
  for (const s of [-1, 1]) {
    const x = s * 0.54;
    box(eyes, plasma, 0.205, 0.43, 0.08, 0.1, x, 0.07, 0);
    glow(eyes, 0xff7821, 0.73, 0.95, x, 0.07, 0.06);
    for (const [m, a, d, k] of [
      [black, 0.52, 0.32, 1.4],
      [white, 0.46, 0.26, 1.53],
      [bronze, 0.34, 0.08, 1.68],
      [plasma, 0.25, 0.085, 1.72],
    ])
      cyl(head, m, a, a, d, s * k, -0.05, 0).rotation.z = Math.PI / 2;
    line(
      bot,
      plasma,
      [
        [s * 0.18, -0.47, 0.73],
        [s * 0.3, -0.57, 0.73],
        [s * 0.18, -0.67, 0.73],
      ],
      0.028,
    );
    const leg = group(bot, s * 0.46, -1.21, 0);
    leg.rotation.z = s * 0.13;
    cyl(leg, black, 0.25, 0.26, 0.55, 0, -0.1, 0);
    box(leg, white, 0.66, 0.64, 0.78, 0.28, 0, -0.47, 0.05);
    box(leg, black, 0.65, 0.23, 0.8, 0.11, 0, -0.73, 0.07);
    box(leg, plasma, 0.47, 0.045, 0.05, 0.02, 0, -0.71, 0.46);
    const arm = group(bot, s * 0.84, -0.36, 0),
      elbow = group(arm, 0, -0.8, 0),
      hand = group(elbow, 0, -0.79, 0);
    ball(arm, black, 0.3, 0.3, 0.32);
    box(arm, white, 0.53, 0.67, 0.58, 0.24, 0, -0.34, 0);
    ball(elbow, black, 0.255, 0.26, 0.26);
    box(elbow, white, 0.51, 0.62, 0.55, 0.23, 0, -0.39, 0);
    cyl(elbow, black, 0.19, 0.18, 0.19, 0, -0.73, 0);
    cyl(elbow, plasma, 0.2, 0.2, 0.05, 0, -0.72, 0);
    box(hand, white, 0.59, 0.54, 0.34, 0.16, 0, -0.28, 0);
    const fingers = [];
    for (let j = 0; j < 4; j++) {
      let f = group(hand, (j - 1.5) * 0.15, -0.46, 0);
      f.rotation.z = (j - 1.5) * 0.14;
      box(
        f,
        white,
        0.139,
        0.37 - Math.abs(j - 1) * 0.045,
        0.19,
        0.069,
        0,
        -0.14,
        0,
      );
      fingers.push(f);
    }
    box(hand, white, 0.19, 0.34, 0.23, 0.09, s * 0.33, -0.26, 0.07).rotation.z =
      s * 0.62;
    arms.push({ arm, elbow, hand, fingers, s });
  }
  const pad = group(stage, 0, -2.28, 0);
  cyl(pad, black, 2.27, 2.2, 0.17, 0, -0.09, 0);
  for (const [r, m, t, y] of [
    [2.5, pearl, 0.012, 0],
    [2.24, plasma, 0.035, 0],
    [2.2, pearl, 0.027, -0.16],
    [1.92, bronze, 0.028, 0.01],
    [1.6, plasma, 0.014, 0.02],
    [1.17, plasma, 0.022, 0.02],
  ])
    ring(pad, m, r, t, 0, y, 0).rotation.x = Math.PI / 2;
  glow(pad, 0xff5814, 6, 0.96, 0, 0.06, 1);
  // One transparent WebGL plane draws the electric portal. The rings are
  // generated in polar coordinates, so no images or postprocessing are needed.
  const portal = mesh(
    stage,
    new T.PlaneGeometry(7.45, 7.45),
    new T.ShaderMaterial({
      uniforms: { phase: { value: 0 }, dim: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 tex;
      void main(){
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 tex;
      uniform float phase;
      uniform float dim;
      float beam(float dist,float width){
        float v=dist/width;
        return 1./(1.+v*v);
      }
      void main(){
        vec2 p=tex*2.-1.;
        float r=length(p);
        if(r>.99 || r<.26)discard;
        float a=atan(p.y,p.x);
        float t=phase;
        float fade=smoothstep(-.72,-.25,p.y);
        float mixLight=smoothstep(-.73,.65,p.x+.18*sin(t*.87+a*2.));
        vec3 hue=mix(vec3(1.,.76,.51),vec3(1.,.27,.045),mixLight);
        float center=.718+.014*sin(a*4.+t*1.5);
        float d=r-center;
        float power=0.;
        for(int i=0;i<3;i++){
          float k=float(i);
          float q=a*3.+k*2.094+t*(.78+k*.1);
          float bend=.034*sin(q)+.009*sin(11.*a-1.7*t+k)+.004*sin(22.*a+t*3.);
          float wave=d+bend;
          power+=beam(wave,.0038)*(.54+.36*cos(q*2.));
          power+=beam(wave,.026)*.125;
        }
        float pulse=pow(max(0.,cos(2.*a-t*1.2)),18.);
        float inner=beam(r-.648,.0024)*(.24+pulse);
        float track=beam(r-.814,.0022)*smoothstep(.04,.14,fract(a*1.90986+t*.22))*.39;
        float marks=beam(r-.84,.009)*smoothstep(.84,.98,cos(112.*a-t*2.))*.42;
        float spark=beam(d,.016)*pulse*1.3;
        float light=power+inner+track+marks+spark;
        vec3 tint=mix(hue,vec3(1.,.975,.94),smoothstep(.56,1.45,light));
        float halo=beam(d,.135)*.35;
        gl_FragColor=vec4(tint,min(1.,light+halo)*fade*dim*(1.-smoothstep(.86,.99,r)));
      }`,
    }),
    0.38,
    0.13,
    -1.55,
  );

  const cup = group(scene);
  // Procedural studio reflections keep the metal bright without an HDR download.
  const alloy = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying vec3 n, eye;
      void main(){
        vec4 pos=modelViewMatrix*vec4(position,1.);
        eye=-pos.xyz;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader: `varying vec3 n, eye;
      void main(){
        vec3 N=normalize(n), V=normalize(eye);
        vec3 r=reflect(-V,N);
        float stripe=.5+.5*sin(7.*r.x+2.*r.z+3.*r.y);
        vec3 col=mix(vec3(.53,.19,.09),vec3(1.,.67,.34),smoothstep(.04,.82,stripe));
        col+=vec3(.38,.37,.56)*pow(stripe,12.);
        col+=.23*smoothstep(-.45,.3,r.y);
        col=mix(col,vec3(1.,.89,.78),pow(1.-abs(dot(N,V)),2.));
        gl_FragColor=vec4(col,1.);
      }`,
  });
  cyl(cup, black, 0.53, 0.63, 0.24, 0, -0.9, 0);
  const profile = [
    [0, -0.79],
    [0.54, -0.79],
    [0.54, -0.72],
    [0.45, -0.68],
    [0.23, -0.63],
    [0.14, -0.54],
    [0.12, -0.36],
    [0.16, -0.27],
    [0.38, -0.17],
    [0.52, -0.04],
    [0.6, 0.09],
    [0.67, 0.33],
    [0.73, 0.74],
    [0.78, 0.97],
    [0.73, 0.97],
    [0.65, 0.5],
    [0.49, 0.12],
    [0, 0],
  ];
  mesh(
    cup,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      mobile() ? 40 : 80,
    ),
    alloy,
  );
  for (const [y, r, size, m] of [
    [-0.98, 0.62, 0.015, plasma],
    [-0.8, 0.54, 0.014, pearl],
    [-0.3, 0.16, 0.035, alloy],
    [0.88, 0.76, 0.012, highlight],
    [0.97, 0.78, 0.037, alloy],
  ])
    ring(cup, m, r, size, 0, y, 0).rotation.x = Math.PI / 2;
  for (const s of [-1, 1])
    line(
      cup,
      alloy,
      [
        [s * 0.7, 0.75, 0],
        [s * 1.1, 0.8, 0],
        [s * 1.04, 0.41, 0],
        [s * 0.52, -0.02, 0],
      ],
      0.065,
    );
  ball(cup, glass, 0.31, 0.31, 0.064, 0, 0.48, 0.7);
  ring(cup, alloy, 0.304, 0.026, 0, 0.48, 0.716);
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.107 : 0.222;
    star[i ? "lineTo" : "moveTo"](r * Math.sin(a), r * Math.cos(a));
  }
  star.closePath();
  mesh(
    cup,
    new T.ExtrudeGeometry(star, {
      depth: 0.02,
      bevelSize: 0.008,
      bevelThickness: 0.01,
      bevelSegments: 2,
    }),
    highlight,
    0,
    0.48,
    0.766,
  );
  const decor = group(stage),
    laptop = group(decor, -2.9, -0.98, 0),
    watch = group(decor, 2.77, -1.55, 0);
  box(laptop, white, 1.05, 0.07, 0.73, 0.03, 0, -0.29, 0.22);
  box(laptop, bronze, 1, 0.68, 0.08, 0.04, 0, 0.03, -0.12);
  box(laptop, glass, 0.93, 0.6, 0.06, 0.03, 0, 0.03, -0.07);
  for (let j = 0; j < 5; j++)
    box(
      laptop,
      j % 2 ? plasma : pearl,
      0.3 + (j % 3) * 0.12,
      0.028,
      0.02,
      0.01,
      -0.11,
      0.2 - j * 0.09,
      0,
    );
  laptop.rotation.set(0.36, 0.55, -0.26);
  ring(watch, pearl, 0.36, 0.055);
  ball(watch, black, 0.34, 0.34, 0.08);
  box(watch, white, 0.16, 0.12, 0.12, 0.03, 0, 0.45, 0);
  line(
    watch,
    plasma,
    [
      [0, 0.25, 0.1],
      [0, 0, 0.1],
      [0.16, -0.06, 0.1],
    ],
    0.024,
  );
  watch.rotation.z = -0.38;
  const brackets = group(decor, -2.77, 1.54, 0);
  for (const s of [-1, 1])
    line(
      brackets,
      pearl,
      [
        [0.25 * s, 0.26, 0],
        [s * 0.53, 0, 0],
        [s * 0.25, -0.26, 0],
      ],
      0.055,
    );
  box(brackets, pearl, 0.09, 0.77, 0.09, 0.04).rotation.z = -0.3;
  brackets.rotation.z = 0.23;
  const cubes = [
    [-2.05, 2.66],
    [2.58, 2.25],
    [-2.52, -1.96],
    [3.15, -0.57],
  ].map(([x, y], i) => {
    let c = box(
      decor,
      i % 2 ? bronze : black,
      0.34,
      0.34,
      0.34,
      0.035,
      x,
      y,
      0,
    );
    c.add(
      new T.LineSegments(
        new T.EdgesGeometry(new T.BoxGeometry(0.34, 0.34, 0.34)),
        new T.LineBasicMaterial({ color: i % 2 ? 0xff9c55 : 0xfff6ee }),
      ),
    );
    return c;
  });
  // Perspective floor, stars and code tunnel.
  const grid = put(
    scene,
    new T.GridHelper(90, 100, 0xbc774d, 0x8b8290),
    0,
    -3.6,
    0,
  );
  grid.material.transparent = true;
  grid.material.opacity = 0.3;
  scene.fog = new T.FogExp2(0x09090a, 0.045);
  let points = [];
  for (let i = 0; i < (mobile() ? 550 : 1600); i++)
    points.push(
      Math.random() * 48 - 24,
      Math.random() * 26 - 13,
      Math.random() * -22 + 4,
    );
  const stars = put(
    scene,
    new T.Points(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(points, 3),
      ),
      new T.PointsMaterial({
        size: 0.046,
        color: 0xfff0df,
        transparent: true,
        opacity: 0.8,
      }),
    ),
  );
  const tunnel = group(scene),
    code = texture(
      (c) => {
        c.font = "bold 28px monospace";
        c.fillStyle = "#ff985d";
        c.fillText("const solve = (n) => { return n * 2 }", 4, 38);
      },
      680,
      56,
    );
  for (let i = 0; i < 32; i++) {
    const layer = group(tunnel, 0, 0, -i * 2.2);
    mesh(layer, new T.TorusGeometry(4, 0.024, 5, 8), i % 3 ? bronze : pearl);
    mesh(
      layer,
      new T.PlaneGeometry(4, 0.36),
      new T.MeshBasicMaterial({ map: code, transparent: true }),
      0,
      3.12,
      0,
    );
    layer.rotation.z = (i * Math.PI) / 4;
  }
  const strike = reduced ? null : createStorm($("#world"));
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const play = createPlayers({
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
  });
  const bounce = put(scene, new T.DirectionalLight(0xff9855, 0), -4, -2, 2);
  // A machined code medallion with one orbit marker per schedule milestone.
  let dial;
  function makeDial() {
    const root = group(scene);
    const coin = group(root);
    const rim = mat(0xce7644, 0.64, 0.23);
    const shell = mat(0x30313a, 0.64, 0.25);
    const disk = (material, radius, depth, z) => {
      const part = cyl(coin, material, radius, radius, depth, 0, 0, z);
      part.rotation.x = Math.PI / 2;
    };
    disk(rim, 1.57, 0.32, 0);
    disk(shell, 1.49, 0.34, 0.02);
    disk(black, 1.33, 0.36, 0.025);
    ring(coin, plasma, 1.36, 0.018, 0, 0, 0.21);
    ring(coin, highlight, 1.535, 0.015, 0, 0, 0.17);
    for (const s of [-1, 1]) {
      for (const vertical of [-1, 1]) {
        const stroke = box(
          coin,
          s < 0 ? white : copper,
          0.69,
          0.17,
          0.16,
          0.065,
          s * 0.73,
          vertical * 0.225,
          0.29,
        );
        stroke.rotation.z = -s * vertical * 0.785;
      }
    }
    box(coin, plasma, 0.16, 1.34, 0.15, 0.065, 0, 0, 0.29).rotation.z = -0.3;
    const orbit = group(root);
    ring(orbit, rim, 2.26, 0.018);
    ring(orbit, pearl, 2.33, 0.006);
    const dots = milestones.map((_, i) => {
      const angle = Math.PI / 2 - (2 * Math.PI * i) / milestones.length;
      const marker = group(
        orbit,
        Math.cos(angle) * 2.26,
        Math.sin(angle) * 2.26,
        0,
      );
      const bead = ball(marker, pearl, 0.076, 0.076, 0.076);
      glow(marker, 0xff872c, 0.68, 0.68, 0, 0, 0.08);
      return { marker, bead };
    });
    const axis = group(root);
    ring(axis, copper, 2.48, 0.023);
    const satellite = group(axis);
    ball(satellite, plasma, 0.097, 0.097, 0.097);
    glow(satellite, 0xff7821, 0.65, 0.65, 0, 0, 0.1);
    return {
      root,
      update(t, amount) {
        root.position.set((W / H) * 2.1, -0.12 + Math.sin(t * 1.45) * 0.09, 0);
        root.scale.setScalar(Math.min(1, (W / H) * 0.57) * amount);
        coin.rotation.set(
          -0.16 + 0.12 * Math.sin(t * 0.8),
          -0.39 +
            0.19 * Math.cos(t * 0.74) +
            mouse.x * 0.17 +
            (1 - amount) * 2.7,
          -0.12,
        );
        orbit.rotation.set(0.28, -0.34, 0.085 * Math.sin(t * 0.42));
        axis.rotation.set(1.23 + 0.1 * Math.sin(t * 0.56), -0.2, -0.51);
        satellite.position.set(2.48 * Math.cos(t), 2.48 * Math.sin(t), 0);
        dots.forEach(({ marker, bead }, i) => {
          bead.material = i <= activeStep ? plasma : pearl;
          marker.children[1].visible = i === activeStep;
          marker.scale.setScalar(
            i === activeStep ? 1.82 + 0.16 * Math.sin(t * 3) : 1,
          );
        });
      },
    };
  }

  const mouse = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX / W - 0.73;
    mouse.y = 0.47 - e.clientY / H;
  });

  let enter = { v: reduced ? 1 : 0 },
    guard = 0;
  window.addEventListener(
    "arena-ready",
    () =>
      gsap.to(enter, {
        v: 1,
        duration: reduced ? 0 : 1.28,
        ease: "back.out(1.35)",
      }),
    { once: true },
  );
  function render(ms) {
    const t = reduced ? 0 : ms * 0.001,
      m = mobile(),
      auth = mode === "auth",
      home = mode === "home";
    const rect = (id) => $(id).getBoundingClientRect(),
      hero = rect("#home");
    const visibility = (id) => {
      let r = rect(id);
      return clamp(1.36 - (Math.abs(r.top + r.height / 2 - H / 2) / H) * 2);
    };
    let about = home ? visibility("#about") : 0,
      join = home ? visibility("#join") : 0,
      prize = home ? visibility("#prizes") : 0;
    // Lazy creation keeps the orbit model off the intro's loading path.
    const schedule = home ? visibility("#schedule") : 0;
    if (schedule > 0 && !m && !dial) dial = makeDial();
    if (dial) {
      dial.root.visible = schedule > 0 && !m;
      if (dial.root.visible) dial.update(t, schedule);
    }
    const move =
      home && !reduced
        ? clamp(
            (scrollY - hero.height * 0.19) / (hero.height * 0.81 + H * 0.64),
          )
        : 0;
    const initial = home && scrollY < hero.height * 0.8,
      point = Math.max(about, join);
    tunnel.visible = move > 0.15 && move < 0.94;
    tunnel.position.z = 6 + move * 77;
    tunnel.rotation.z = move * 2;
    stars.rotation.z = t * 0.009;
    grid.visible = initial || point > 0 || auth || prize > 0;
    const lightMode = document.body.classList.contains("light");
    bounce.intensity = 1.5 * play(t, initial, W, H, m, hero, lightMode, strike);
    scene.fog.color.setHex(lightMode ? 0xf6f1eb : 0x09090a);
    grid.material.opacity = lightMode ? 0.1 : 0.3;
    stage.visible = initial || point > 0 || auth;
    pad.visible = decor.visible = initial;
    const zoom = initial ? move * 3 : 0;
    const scale = m
      ? Math.min(W / 705, 0.65, 580 / H)
      : Math.min(1.08, (W / H) * 0.68, 900 / H);
    let y = initial
      ? hero.top * (m ? 1 : 0.27) + hero.height * (m ? 0.732 : 0.59)
      : m
        ? H * 0.76
        : H * 0.53;
    if (auth && m) y = rect("#app > .panel").bottom + H * 0.22;
    stage.position.set(
      m ? 0 : (W / H) * 2.29 * (1 - zoom),
      9.94 * (0.5 - y / H),
      zoom * 12,
    );
    stage.scale.setScalar(scale * (initial || auth ? 1 : point));
    portal.visible = initial || auth;
    portal.material.uniforms.phase.value = t;
    portal.material.uniforms.dim.value = lightMode ? 0.64 : 1;
    portal.rotation.y = -0.08 + mouse.x * 0.14;
    portal.rotation.x = mouse.y * 0.12;
    eyes.scale.y = reduced
      ? 1
      : 1 - 0.94 * Math.pow(Math.max(0, Math.sin(t * 1.3)), 190);
    bot.position.y = (1 - enter.v) * 7 + Math.sin(t * 2.4) * 0.055;
    bot.rotation.y = -0.29 + (1 - enter.v) * 4;
    head.rotation.y = mouse.x * 0.36;
    head.rotation.x = -mouse.y * 0.24;
    eyes.position.x = mouse.x * 0.21;
    eyes.position.y = mouse.y * 0.19;
    guard += (Number(cover) - guard) * (reduced ? 1 : 0.16);
    for (const { arm, elbow, hand, s, fingers } of arms) {
      let wave = s === 1 && initial;
      arm.rotation.z =
        s *
        ((wave ? 1.09 : s < 0 && point ? 1.98 : 0.32) * (1 - guard) +
          2.2 * guard);
      elbow.rotation.z =
        s *
        ((wave ? 1.54 + Math.sin(t * 5) * 0.18 : 0.03) * (1 - guard) +
          1.79 * guard);
      arm.position.z = 0.76 * guard;
      arm.rotation.x = 0.36 * guard;
      elbow.rotation.x = -0.15 * (1 - guard);
      hand.rotation.z = wave ? Math.sin(t * 5) * 0.18 : 0;
      fingers.forEach(
        (f, i) => (f.rotation.x = point && s < 0 && i !== 0 ? -1.95 : 0),
      );
    }
    cubes.forEach((c, i) => c.rotation.set(t * 0.6 + i, t + i, 0.5));
    decor.position.y = Math.sin(t * 1.6) * 0.09;
    cup.visible = initial || prize > 0;
    if (initial) {
      cup.position
        .copy(stage.position)
        .add(
          new T.Vector3(
            2.94 * scale,
            (0.69 + Math.cos(t * 2) * 0.08) * scale,
            0,
          ),
        );
      cup.scale.setScalar(0.49 * scale);
      cup.rotation.set(0.15, -0.34, -0.27);
    } else {
      cup.position.set(
        m ? 0 : (W / H) * 2.22,
        (m ? -2.4 : 0) - (1 - prize) * 4,
        0,
      );
      cup.scale.setScalar(scale * 2 * prize);
      cup.rotation.set(
        0.12,
        reduced ? 0 : (1 - prize) * Math.PI * 2 + 0.32 * Math.sin(t * 0.96),
        -0.045 * Math.cos(t),
      );
    }
    renderer.render(scene, cam);
    if (!reduced) requestAnimationFrame(render);
  }
  window.addEventListener("arena-ready", () => requestAnimationFrame(render), {
    once: true,
  });
  if (reduced)
    for (const ev of [
      "routechange",
      "palettechange",
      "scroll",
      "resize",
      "hashchange",
      "focusin",
      "focusout",
      "pointermove",
    ])
      addEventListener(ev, () => requestAnimationFrame(render));
})();
