const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const icon = {
  date: "M3 5h18v16H3z M3 10h18 M8 3v4m8-4v4",
  pin: "M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  login: "M3 12h12m-5-5 5 5-5 5M14 3h7v18h-7",
  cup: "M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v6m-5 0h10",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
};
all("[data-icon]").forEach((e) =>
  e.insertAdjacentHTML(
    "afterbegin",
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icon[e.dataset.icon] +
      '"/></svg>',
  ),
);
const [first, ...last] = data.name.trim().split(/\s+/);
document.title = data.name;
for (const [selector, tag] of [
  ["#brand span", "em"],
  ["h1", "span"],
]) {
  const title = $(selector);
  title.textContent = first;
  if (last.length) {
    const accent = document.createElement(tag);
    accent.textContent = last.join(" ");
    title.append(accent);
  }
}
function fitTitle() {
  const title = $("h1");
  title.style.fontSize = "";
  const max = innerWidth * (innerWidth <= 760 ? 0.91 : 0.43);
  if (title.scrollWidth > max)
    title.style.fontSize =
      (parseFloat(getComputedStyle(title).fontSize) * max) / title.scrollWidth +
      "px";
}
document.fonts.ready.then(fitTitle);
addEventListener("resize", fitTitle);
const start = Date.parse(data.start),
  format = (m, opts) =>
    new Date(start + m * 60000).toLocaleString("en-US", {
      timeZone: "Asia/Kolkata",
      ...opts,
    }),
  time = (m) => format(m, { hour: "numeric", minute: "2-digit" });
$("#date").append(
  format(0, { month: "short", day: "numeric", year: "numeric" }) +
    " • " +
    time(0) +
    " IST",
);
$("#venue").append(data.venue);
$("#roomCard").innerHTML = classroom.card();
$("#intro").innerHTML = data.about
  .split(" ")
  .map((w) => "<span>" + w + "</span>")
  .join(" ");
$("#host").textContent = "Organized by " + data.organizer;
$("#cards").innerHTML = data.rounds
  .map(
    (r, i) =>
      '<article class="panel"><small>Round 0' +
      (i + 1) +
      "</small><h3>" +
      r.name +
      "</h3><p>" +
      r.text +
      "</p><strong>" +
      r.problems.reduce((sum, p) => sum + p[2], 0) +
      " pts · " +
      r.problems.length +
      " problems</strong></article>",
  )
  .join("");
$("#timeline").innerHTML =
  "<b></b>" +
  data.timeline
    .map(([m, v]) => "<div><strong>" + time(m) + " IST</strong>" + v + "</div>")
    .join("");
$("#money").innerHTML = data.prizes
  .map(
    (n, i) =>
      "<div>" +
      ["Champion", "First runner-up", "Second runner-up"][i] +
      "<strong>₹" +
      n.toLocaleString("en-IN") +
      "</strong></div>",
  )
  .join("");
$("ol").innerHTML = data.rules.map((t) => "<li>" + t + "</li>").join("");
$("#questions").innerHTML = data.faq
  .map(([q, a]) => "<details><summary>" + q + "</summary>" + a + "</details>")
  .join("");
$("footer").innerHTML =
  data.organizer +
  " · " +
  data.coordinators.join(" & ") +
  '<a class="link" href="mailto:' +
  data.email +
  '">' +
  data.email +
  "</a>";
$("#theme").onclick = () => {
  document.body.classList.toggle("light");
  updateTheme();
  localStorage.setItem(
    "rush.theme",
    document.body.classList.contains("light") ? "light" : "dark",
  );
  window.dispatchEvent(new Event("palettechange"));
};
$("#menu").onclick = () =>
  $("#menu").setAttribute(
    "aria-expanded",
    String($("#links").classList.toggle("open")),
  );
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("#links").classList.contains("open")) {
    $("#links").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    $("#menu").focus();
  }
});
let mode = "home",
  cover = false;
function burst() {
  if (reduced) return;
  for (let i = 0; i < 70; i++) {
    const e = document.createElement("div");
    document.body.append(e);
    e.style.cssText =
      "position:fixed;pointer-events:none;z-index:12;top:52%;left:50%;width:7px;height:12px;background:" +
      ["#ff8438", "#fff3ea", "#fff4ea"][i % 3];
    const x = Math.random() * 110 - 55;
    e.animate(
      [
        {},
        {
          transform:
            "translate(" +
            x / 2 +
            "vw,-" +
            (Math.random() * 55 + 10) +
            "vh) rotate(240deg)",
          offset: 0.35,
        },
        { transform: "translate(" + x + "vw,60vh) rotate(720deg)" },
      ],
      1200 + Math.random() * 1100,
    ).onfinish = () => e.remove();
  }
}
// Reveal each phrase in reading order. Preserve the original accessible text.
const quotes = all("blockquote");
for (const quote of quotes) {
  const text = quote.textContent.trim();
  quote.setAttribute("aria-label", text);
  quote.replaceChildren();
  for (const phrase of text.split(/(?<=\.)\s+/)) {
    const span = document.createElement("span");
    span.textContent = phrase;
    span.setAttribute("aria-hidden", "true");
    quote.append(span, " ");
  }
}
const milestones = all("#timeline div");
const theme = $("#theme");
if (localStorage.getItem("rush.theme") === "light")
  document.body.classList.add("light");
function updateTheme() {
  const light = document.body.classList.contains("light");
  theme.setAttribute(
    "aria-label",
    light ? "Switch to dark mode" : "Switch to light mode",
  );
  theme.setAttribute("aria-pressed", String(light));
}
updateTheme();
// Scrub section transitions in either direction.
gsap.registerPlugin(ScrollTrigger);
if (!reduced) {
  for (const quote of quotes) {
    gsap.from(quote.querySelectorAll("span"), {
      opacity: 0.12,
      y: 24,
      rotationX: -35,
      stagger: 0.3,
      ease: "power2.out",
      scrollTrigger: {
        trigger: quote,
        start: "top 88%",
        end: "center 54%",
        scrub: true,
      },
    });
  }
  gsap.from("#intro span", {
    opacity: 0.13,
    stagger: 0.08,
    scrollTrigger: {
      trigger: "#about",
      start: "top 65%",
      end: "center 38%",
      scrub: true,
    },
  });
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#rounds",
      start: "top top",
      end: "+=120%",
      pin: true,
      scrub: 0.35,
    },
  });
  tl.from("#cards article", {
    xPercent: 120,
    rotationY: -150,
    opacity: 0,
    stagger: 0.35,
    duration: 1,
  }).to("#cards", { xPercent: -8, duration: 0.5 });
  gsap.fromTo(
    "#timeline b",
    { height: 0 },
    {
      height: "100%",
      ease: "none",
      scrollTrigger: {
        trigger: "#timeline",
        start: "top 75%",
        end: "bottom 75%",
        scrub: true,
      },
    },
  );
  milestones.forEach((el) =>
    gsap.from(el, {
      opacity: 0.52,
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        end: "top 70%",
        scrub: true,
      },
    }),
  );
  all("#money strong").forEach((el, i) => {
    const val = { n: 0 };
    gsap.to(val, {
      n: data.prizes[i],
      onUpdate: () =>
        (el.textContent = "₹" + Math.round(val.n).toLocaleString("en-IN")),
      scrollTrigger: {
        trigger: "#money",
        start: "top 85%",
        end: "center 62%",
        scrub: true,
      },
    });
  });
  ScrollTrigger.create({
    trigger: "#prizes",
    start: "center 55%",
    onEnter: burst,
  });
}
// One scroll read drives the highlighted event and the Three.js dial.
let activeStep = 0;
function progress() {
  if (mode === "home") {
    const bounds = $("#timeline").getBoundingClientRect();
    const count = milestones.length;
    const index = Math.min(
      count - 1,
      Math.max(
        0,
        Math.floor(
          ((innerHeight * 0.75 - bounds.top) * count) /
            Math.max(1, bounds.height),
        ),
      ),
    );
    if (index !== activeStep || !milestones[index].classList.contains("lit")) {
      activeStep = index;
      milestones.forEach((el, i) => el.classList.toggle("lit", i === index));
    }
  }
  $("#progress").style.width =
    (100 * scrollY) /
      Math.max(1, document.documentElement.scrollHeight - innerHeight) +
    "%";
  let current = all("section")
    .filter(
      (s) =>
        (s.closest(".pin-spacer") || s).getBoundingClientRect().top <
        innerHeight * 0.5,
    )
    .pop();
  all("#links a").forEach((a) =>
    a.classList.toggle(
      "active",
      mode === "home" && a.hash === "#" + current?.id,
    ),
  );
}
addEventListener("resize", progress);
addEventListener("scroll", progress, { passive: true });

let typed = reduced ? data.speech.length : 0;
function type() {
  $("#bubble").textContent = data.speech.slice(0, typed);
  if (typed++ < data.speech.length) setTimeout(type, 37);
}
window.addEventListener(
  "arena-ready",
  () => setTimeout(type, reduced ? 0 : 650),
  { once: true },
);
// Native pointer events keep hover highlights off touch screens.
if (!reduced) {
  const cards = all("#cards article");
  for (const [index, card] of cards.entries()) {
    const motif = document.createElement("span");
    motif.setAttribute("aria-hidden", "true");
    motif.className = "roundGlyph";
    motif.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round">${index === 0 ? '<path d="M8 18L36 50 8 82M34 18L62 50 34 82M60 18L88 50 60 82" stroke-width="11"/>' : '<circle cx="50" cy="50" r="39"/><circle cx="50" cy="50" r="23"/><path d="M50 0V26M50 74V100M0 50H26M74 50H100"/><circle cx="50" cy="50" r="4" />'}</svg>`;
    card.append(motif);
  }
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  let hovered = null;
  document.addEventListener(
    "pointermove",
    (event) => {
      if (!fine.matches) return;
      const target = event.target.closest(
        ".panel:not(.table),.winner,.roomPass,.option",
      );
      if (hovered !== target) {
        hovered?.classList.remove("tracking");
        hovered = target;
        target?.classList.add("tracking");
      }
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      target.style.setProperty("--spot-x", event.clientX - bounds.left + "px");
      target.style.setProperty("--spot-y", event.clientY - bounds.top + "px");
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    hovered?.classList.remove("tracking");
    hovered = null;
  });
  window.addEventListener(
    "arena-ready",
    () => {
      if (mode !== "home" || scrollY > 80) return;
      gsap.fromTo(
        ".hero > *",
        { opacity: 0, y: 19 },
        {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.072,
          ease: "power3.out",
          clearProps: "opacity,transform",
        },
      );
      gsap.from("#bubble", {
        opacity: 0,
        scale: 0.82,
        delay: 0.58,
        duration: 0.55,
        ease: "back.out(1.6)",
        clearProps: "opacity,transform",
      });
    },
    { once: true },
  );
  for (const element of all("#money > div,#faq article,#join article")) {
    gsap.from(element, {
      y: 32,
      opacity: 0.12,
      scrollTrigger: {
        trigger: element,
        start: "top 98%",
        end: "top 78%",
        scrub: true,
      },
    });
  }
}
