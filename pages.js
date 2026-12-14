// Local demonstration only. No credentials or submissions leave the browser.
const app = $("#app"),
  landing = $("#landing");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const saved = () => JSON.parse(localStorage.getItem("rush.teams") || "[]");
const teams = () => [...data.teams, ...saved().map((x) => x.team)];
const current = () => teams().find((t) => t[0] === classroom.session());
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
      (sessionStorage.getItem("rush.registered")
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
  const title = register ? "Register team" : "Team login";
  app.innerHTML = `<form class="panel"><h2>${title}</h2>
 ${register ? '<label>Team name<input id="name" required maxlength="40" pattern=".*\\S.*"></label><label>Members, separated by commas<input required maxlength="120" id="members"></label>' : ""}
 ${register ? "" : '<div class="roomLabel">' + classroom.label() + '</div><label>Classroom code<input id="roomCode" required autocomplete="off" placeholder="Ask your coordinator"></label>'}
 <label>Team ID<input required id="team" autocomplete="username" minlength="3" maxlength="20" pattern="[a-zA-Z0-9_]{3,20}" placeholder="${register ? "Choose a unique ID" : "Enter your team ID"}"></label>
 <label for="password">Password</label><div class="pass"><input id="password" required type="password" minlength="6" maxlength="64" autocomplete="${register ? "new" : "current"}-password" placeholder="6+ characters"><button type="button">Show</button></div>
 <div class="error" role="alert"></div><button class="btn primary">${title}</button>
 ${
   register
     ? 'Local demo only. Use a test password.<p>Already registered? <a class="link" href="#login">Login</a></p>'
     : '<a class="link" href="#register">Register a team</a><p>Demo accounts · ' +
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
             statusFor(data.teams.find((t) => t[0] === id)).join(" / ") +
             "</button>",
         )
         .join("") +
       "</div>"
 }
 </form>`;
  const pw = $("#password"),
    id = $("#team");
  if (!register && sessionStorage.getItem("rush.registered")) {
    id.value = sessionStorage.getItem("rush.registered");
    sessionStorage.removeItem("rush.registered");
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
      existing = teams().find((t) => t[0] === key);
    const error = (msg) => ($(".error").textContent = msg);
    if (pw.value.trim().length < 6)
      return error("Enter at least six non-padding characters.");
    if (register) {
      if (existing) return error("Team ID already registered.");
      const members = $("#members")
        .value.split(",")
        .map((s) => s.trim());
      if (members.length > 3 || members.some((s) => !s))
        return error("Enter one to three member names.");
      const team = [
        key,
        $("#name").value.trim(),
        0,
        0,
        0,
        false,
        "first",
        members.join(", "),
      ];
      localStorage.setItem(
        "rush.teams",
        JSON.stringify([...saved(), { team, password: pw.value }]),
      );
      sessionStorage.setItem("rush.registered", key);
      location.hash = "login";
      return;
    } else if (
      !existing ||
      pw.value !==
        (saved().find((x) => x.team[0] === key)?.password ?? data.password)
    )
      return error("Incorrect team ID or password.");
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
  app.innerHTML = `<div class="row"><h2>Team dashboard</h2><button id="logout" class="btn">Log out</button></div>
 ${demoSummary()}<div class="grid">${panel("<small>" + esc(t[0]) + "</small><h3>" + esc(t[1]) + "</h3><p>" + esc(t[7]) + "<br>" + classroom.label() + "</p>" + badge(t[5] ? "Qualified" : t[6] === "out" ? "Not qualified" : "Qualification pending"))}
 ${panel("<h3>Announcements</h3>" + data.news.map((n) => "<p>" + n + "</p>").join(""))}
 ${data.rounds.map((r, i) => panel("<small>Round " + (i + 1) + "</small><h3>" + r.name + '</h3><div class="row">' + badge(state[i]) + (state[i] === "Locked" ? "Qualification required" : btn("round" + (i + 1), "View problems", true)) + "</div>")).join("")}</div>
 <h3>Submission history</h3>${rows ? table(["Round", "Problem", "Verdict", "Points"], rows) : "<p>No submissions yet.</p>"}`;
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
function results() {
  const sum = (t) => t[2] + t[3],
    ranked = teams().sort((a, b) => sum(b) - sum(a) || a[4] - b[4]);
  app.innerHTML = `<div class="row"><h2>Leaderboard</h2>${btn(current() ? "dashboard" : "login", current() ? "Dashboard" : "Login")}</div>
 <a class="link" href="#scores">View demo leaderboard →</a><div class="podium">${[1, 0, 2].map((i) => '<div class="panel"><small>#' + (i + 1) + "</small><br>" + esc(ranked[i][1]) + "<br><strong>" + sum(ranked[i]) + " pts</strong></div>").join("")}</div>
 <label>Search teams<input type="search" placeholder="Team name or ID"></label>${table(["Rank", "Team", "Round 1", "Round 2", "Total", "Time", "Qualification"], "")}`;
  function filter() {
    const q = $("input").value.trim().toLowerCase();
    $("tbody").innerHTML =
      ranked
        .map((t, i) =>
          (t[0] + " " + t[1]).toLowerCase().includes(q)
            ? "<tr>" +
              [
                i + 1,
                esc(t[1]) + " · " + esc(t[0]),
                t[2],
                t[3],
                sum(t),
                t[4] + " min",
                badge(
                  t[5]
                    ? "Qualified"
                    : t[6] === "out"
                      ? "Not qualified"
                      : "Pending",
                ),
              ]
                .map((v) => "<td>" + v + "</td>")
                .join("") +
              "</tr>"
            : "",
        )
        .join("") || '<tr><td colspan="7">No matching teams</td></tr>';
  }
  $("input").oninput = filter;
  filter();
  burst();
}
function route() {
  cover = false;
  const path = location.hash.slice(1) || "home",
    section = all("section").find((e) => e.id === path),
    wasHome = !landing.hidden;
  $("#links").classList.remove("open");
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
