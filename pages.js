// Local demonstration only. No credentials or submissions leave the browser.
const app = $("#app"),
  landing = $("#landing");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const saved = () =>
  JSON.parse(localStorage.getItem("rush.participants") || "[]");
const participants = () => [
  ...data.participants,
  ...saved().map((x) => x.participant),
];
const current = () => participants().find((t) => t[0] === classroom.session());
const statusFor = (t) => [
  t[6] === "first" ? "Live" : "Completed",
  !t[5] ? "Locked" : t[6] === "done" ? "Completed" : "Live",
];
const btn = (url, label, primary = false) =>
  '<a class="btn ' +
  (primary ? "primary" : "") +
  '" href="#' +
  url +
  '">' +
  label +
  "</a>";
const panel = (html) => '<article class="panel">' + html + "</article>";
const badge = (t) => '<span class="badge">' + t + "</span>";
const table = (head, rows) =>
  '<div class="panel table"><table><thead><tr>' +
  head.map((h) => "<th>" + h + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows +
  "</tbody></table></div>";
function authPage(register) {
  mode = "auth";
  app.className = "auth";
  if (!register && !classroom.available()) {
    app.innerHTML =
      '<article class="panel closedRoom"><h2>Classroom closed</h2>' +
      (sessionStorage.getItem("rush.individual.registered")
        ? "<strong>Registration saved.</strong>"
        : "") +
      classroom.card() +
      "<p>Check with your coordinator and refresh when the room opens.</p>" +
      btn("home", "Home") +
      " " +
      btn("demo", "Play demos", true) +
      "</article>";
    return;
  }
  const title = register ? "Register" : "Participant login";
  app.innerHTML = `<form class="panel"><h2>${title}</h2>
 ${register ? '<label>Full name<input id="name" required maxlength="60" autocomplete="name" placeholder="Your name on the leaderboard"></label>' : ""}
 ${register ? "" : '<div class="roomLabel">' + classroom.label() + '</div><label>Classroom code<input id="roomCode" required autocomplete="off" placeholder="Ask your coordinator"></label>'}
 <label>Participant ID<input required id="participant" title="3–20 letters, numbers or underscores" autocomplete="username" minlength="3" maxlength="20" pattern="[a-zA-Z0-9_]{3,20}" placeholder="${register ? "Choose your ID" : "Enter your participant ID"}"></label>
 <label for="password">Password</label><div class="pass"><input id="password" required type="password" minlength="6" maxlength="64" autocomplete="${register ? "new" : "current"}-password" placeholder="6+ characters"><button type="button">Show</button></div>
 <div class="error" role="alert"></div><button class="btn primary">${title}</button>
 ${
   register
     ? 'Individual entry · Use a test password only.<p>Already registered? <a class="link" href="#login">Login</a></p>'
     : '<a class="link" href="#register">Register as a participant</a><p>Demo accounts · ' +
       data.password +
       " · Room " +
       esc(data.classroom.demoCode) +
       '</p><div class="row">' +
       data.demos
         .map(
           (id) =>
             '<button class="link" type="button" data-demo="' +
             id +
             '">' +
             id +
             " · " +
             statusFor(data.participants.find((t) => t[0] === id)).join(" / ") +
             "</button>",
         )
         .join("") +
       "</div>"
 }
 </form>`;
  const pw = $("#password"),
    id = $("#participant");
  if (!register && sessionStorage.getItem("rush.individual.registered")) {
    id.value = sessionStorage.getItem("rush.individual.registered");
    sessionStorage.removeItem("rush.individual.registered");
    $("form h2").insertAdjacentHTML(
      "afterend",
      "<strong>Registered! Enter your classroom code to join.</strong>",
    );
  }
  pw.onfocus = () => (cover = true);
  pw.onblur = () => (cover = false);
  $(".pass button").onclick = (e) => {
    pw.type = pw.type === "text" ? "password" : "text";
    e.target.textContent = pw.type === "text" ? "Hide" : "Show";
    pw.focus();
  };
  all("[data-demo]").forEach(
    (b) =>
      (b.onclick = () => {
        id.value = b.dataset.demo;
        pw.value = data.password;
        $("#roomCode").value = data.classroom.demoCode;
        pw.focus();
      }),
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const key = id.value.toUpperCase(),
      existing = participants().find((t) => t[0] === key);
    const error = (msg) => ($(".error").textContent = msg);
    if (pw.value.trim().length < 6)
      return error("Use at least six characters after trimming spaces.");
    if (register) {
      if (existing) return error("Participant ID already registered.");
      const name = $("#name").value.trim();
      if (!name) return error("Enter your name.");
      const participant = [key, name, 0, 0, 0, false, "first"];
      localStorage.setItem(
        "rush.participants",
        JSON.stringify([...saved(), { participant, password: pw.value }]),
      );
      sessionStorage.setItem("rush.individual.registered", key);
      showPass(participant);
      location.hash = "login";
      return;
    } else if (
      !existing ||
      pw.value !==
        (saved().find((x) => x.participant[0] === key)?.password ??
          data.password)
    )
      return error("Incorrect participant ID or password.");
    const issue = classroom.login(key, $("#roomCode").value);
    if (issue) return error(issue);
    location.hash = "dashboard";
  };
}
function dashboard(t) {
  const state = statusFor(t);
  let rows = "";
  data.rounds.forEach((r, i) => {
    let score = t[i + 2];
    for (const p of r.problems)
      if (score >= p[2]) {
        score -= p[2];
        rows +=
          "<tr><td>Round " +
          (i + 1) +
          "</td><td>" +
          p[0] +
          "</td><td>Accepted</td><td>" +
          p[2] +
          "</td></tr>";
      }
  });
  const rank = standings().findIndex((item) => item[0] === t[0]) + 1;
  app.className = "hub";
  app.innerHTML = `<div class="row"><small>My dashboard / ${esc(t[0])}</small><button id="logout" class="link">Log out ↗</button></div>
  <div class="playerHead"><h2>${esc(t[1])}</h2>
  <div class="row"><button id="passOpen" class="btn">My pass</button>${btn("results", "Leaderboard")}</div></div>
  <div class="playerStats">
  <div><small>My rank</small><b>#${rank}</b></div>
  <div><small>Score</small><b>${score(t)} pts</b></div>
  <div><small>Qualification</small><b>${qualification(t)}</b></div>
  <div><small>Classroom</small><b>${esc(data.classroom.name)}</b></div></div>
  <div class="grid">${data.rounds
    .map((r, i) => {
      const max = r.problems.reduce((sum, p) => sum + p[2], 0);
      return panel(
        `<div class="row"><small>Round 0${i + 1}</small>${badge(state[i])}</div><h3>${esc(r.name)}</h3><progress aria-label="Round ${i + 1} score" value="${t[i + 2]}" max="${max}"></progress><div class="row"><p>${t[i + 2]} / ${max} pts</p>${state[i] === "Locked" ? "Qualify in Round 1 to unlock" : btn("round" + (i + 1), state[i] === "Live" ? "Open round →" : "Review problems", state[i] === "Live")}</div>`,
      );
    })
    .join("")}</div>
  <div class="grid activity"><div><h3>Submission history</h3>${rows ? table(["Round", "Problem", "Verdict", "Points"], rows) : "<p>Your submissions will appear here.</p>"}</div>
  <div><h3>Announcements</h3>${data.news.map((n) => "<p>" + esc(n) + "</p>").join("")}<button class="link" data-calendar>Save event to calendar ↓</button></div></div>
  ${demoSummary()}`;
  $("#passOpen").onclick = () => showPass(t);
  $("#logout").onclick = () => {
    classroom.logout();
    location.hash = "login";
  };
}

function roundPage(t, i) {
  if (i && !t[5]) {
    history.replaceState(null, "", "#dashboard");
    dashboard(t);
    return;
  }
  const r = data.rounds[i],
    state = statusFor(t)[i];
  app.innerHTML = `<div class="row"><a class="link" href="#dashboard">← Dashboard</a><div class="roomLabel">${classroom.label()} · ${state}</div></div><h2>Round ${i + 1} · ${r.name}</h2><div class="grid">${r.problems
    .map(([name, diff, points, text, input, output, sample, result, limit]) =>
      panel(`
 ${badge(diff)} · ${points} points<h3>${name}</h3><p>${text}</p><strong>Input</strong><p>${input}</p><strong>Output</strong><p>${output}</p>Example input<pre>${sample}</pre>Example output<pre>${result}</pre><strong>Constraints</strong><p>${limit}</p>
 <a class="btn primary" href="${data.judge}" target="_blank" rel="noopener">Open in Judge ↗</a>`),
    )
    .join("")}</div>`;
}
function route() {
  cover = false;
  const path = location.hash.slice(1) || "home",
    section = all("section").find((e) => e.id === path),
    wasHome = !landing.hidden;
  $("#links").classList.remove("open");
  const signedIn = current();
  const heroLogin = $('.hero [data-icon="login"]');
  heroLogin.href = signedIn ? "#dashboard" : "#login";
  heroLogin.lastChild.textContent = signedIn ? "Dashboard" : "Login";
  $(".hero .primary").hidden = !!signedIn;
  const join = $("#join a");
  join.href = signedIn ? "#dashboard" : "#register";
  join.lastChild.textContent = signedIn ? "My dashboard" : "Register Now";
  const resume = demoState().rounds.some((a) => a && !a.finished);
  $(".hero .tryDemo").textContent = resume
    ? "Resume demo rounds →"
    : "Play demo rounds →";
  $("#menu").setAttribute("aria-expanded", "false");
  landing.hidden = !section;
  app.hidden = !!section;
  app.className = "";
  app.innerHTML = "";
  mode = section ? "home" : "page";
  if (section) {
    if (!wasHome) ScrollTrigger.refresh();
    const target =
      path === "rounds" &&
      section.parentElement.classList.contains("pin-spacer")
        ? section.parentElement
        : section;
    scrollTo({
      top:
        target.getBoundingClientRect().top +
        scrollY +
        (path === "rounds" && !reduced ? innerHeight * 0.88 : 0),
      behavior: reduced || !wasHome ? "instant" : "smooth",
    });
  } else {
    scrollTo(0, 0);
    if (["quiz", "debug", "demo", "scores"].includes(path)) {
      app.className = "demo";
      if (path === "demo") demoHub();
      else if (path === "scores") demoScores();
      else playDemo(path === "quiz" ? 0 : 1);
    } else if (path === "results") results();
    else if (path === "register" || path === "login" || !current())
      authPage(path === "register");
    else if (/^round[12]$/.test(path))
      roundPage(current(), Number(path.at(-1)) - 1);
    else dashboard(current());
    if (!reduced)
      gsap.from(app.children, {
        opacity: 0,
        y: 22,
        rotationX: -6,
        duration: 0.48,
        stagger: 0.04,
      });
  }
  progress();
  window.dispatchEvent(new Event("routechange"));
}
history.scrollRestoration = "manual";
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  history.pushState(null, "", a.hash);
  route();
});
addEventListener("hashchange", route);
route();
