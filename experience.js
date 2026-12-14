// Client-only exports. Neither file contains login credentials.
function saveFile(blob, name) {
  const url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function calendarFile() {
  const stamp = (ms) =>
    new Date(ms)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const field = (s) =>
    String(s)
      .replaceAll("\\", "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/[,;]/g, (m) => "\\" + m);
  const end = start + data.timeline.at(-1)[0] * 60000;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Code Rush//Event//EN",
    "BEGIN:VEVENT",
    "UID:" + data.classroom.id + "-" + start + "@coderush.local",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(start),
    "DTEND:" + stamp(end),
    "SUMMARY:" + field(data.name),
    "LOCATION:" + field(classroom.label()),
    "DESCRIPTION:" +
      field(
        [
          data.organizer,
          ...data.timeline.map(
            ([offset, label]) => time(offset) + " IST - " + label,
          ),
          "Contact " + data.email,
        ].join("\n"),
      ),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  // Fold content lines without splitting a UTF-8 character.
  const encoder = new TextEncoder();
  const ics = lines
    .map((line) => {
      let result = "",
        bytes = 0;
      for (const char of line) {
        const n = encoder.encode(char).length;
        if (bytes + n > 75) {
          result += "\r\n ";
          bytes = 1;
        }
        result += char;
        bytes += n;
      }
      return result;
    })
    .join("\r\n");
  saveFile(
    new Blob([ics], { type: "text/calendar;charset=utf-8" }),
    data.name + ".ics",
  );
}
function drawPass(participant) {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 800;
  canvas.className = "passArt";
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    [
      data.name,
      participant[1],
      participant[0],
      classroom.label(),
      $("#date").textContent,
    ].join(" · "),
  );
  const c = canvas.getContext("2d");
  const gradient = c.createLinearGradient(0, 0, 1440, 720);
  gradient.addColorStop(0, "#3e3029");
  gradient.addColorStop(0.49, "#151311");
  gradient.addColorStop(1, "#562709");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1440, 800);
  const halo = c.createRadialGradient(1250, 350, 20, 1250, 350, 600);
  halo.addColorStop(0, "#ff8239aa");
  halo.addColorStop(1, "#ff823900");
  c.fillStyle = halo;
  c.fillRect(0, 0, 1440, 800);
  for (let i = 0; i < 45; i++) {
    c.beginPath();
    c.ellipse(
      1210,
      350,
      170 + i * 10,
      210 + i * 7,
      0.74 + i * 0.012,
      0,
      Math.PI * 2,
    );
    c.strokeStyle = "rgba(255,167,99," + (0.45 - i * 0.009) + ")";
    c.lineWidth = 2;
    c.stroke();
  }
  const print = (
    text,
    x,
    y,
    size,
    max,
    color = "#fff",
    family = "inter",
    weight = 600,
  ) => {
    c.fillStyle = color;
    c.font = weight + " " + size + "px " + family;
    c.fillText(text, x, y, max);
  };
  c.save();
  c.translate(1055, 235);
  c.scale(5.6, 5.6);
  for (const p of all("#brand path")) {
    c.fillStyle = p.getAttribute("fill");
    c.fill(new Path2D(p.getAttribute("d")));
  }
  c.restore();
  print(data.name.toUpperCase(), 70, 104, 58, 810, "#ff9243", "orbitron", 900);
  print("PARTICIPANT PASS    /    LOCAL PREVIEW", 73, 166, 26, 830, "#c2c5ce");
  print(participant[1], 70, 334, 94, 880, "#fff", "inter", 800);
  print("PARTICIPANT ID", 74, 448, 26, 360, "#bec2ce");
  print(participant[0], 70, 525, 60, 840, "#ffb87a", "orbitron", 800);
  c.setLineDash([10, 10]);
  c.strokeStyle = "#ffffff58";
  c.beginPath();
  c.moveTo(0, 600);
  c.lineTo(1440, 600);
  c.stroke();
  for (const x of [0, 1440]) {
    c.fillStyle = "#0a0908";
    c.beginPath();
    c.arc(x, 600, 24, 0, Math.PI * 2);
    c.fill();
  }
  print("EVENT START", 70, 675, 25, 620, "#fff0df");
  print($("#date").textContent, 70, 737, 37, 640);
  print("CLASSROOM", 790, 675, 25, 520, "#fff0df");
  print(classroom.label(), 790, 737, 37, 580);
  return canvas;
}
function showPass(participant) {
  const modal = document.createElement("dialog");
  modal.className = "passDialog";
  modal.setAttribute("aria-labelledby", "passTitle");
  const ticket = drawPass(participant);
  modal.innerHTML =
    '<div class="row"><h3 id="passTitle">Your event pass</h3><button aria-label="Close" class="closePass">×</button></div><p>Keep your participant ID handy. You’ll still need your password and the classroom code to log in.</p><div class="row"><button class="btn primary" id="savePass">Save pass ↓</button><button class="btn" data-calendar>Add to calendar</button></div>';
  modal.querySelector("p").before(ticket);
  document.body.append(modal);
  $("#savePass").onclick = () =>
    ticket.toBlob((blob) =>
      saveFile(blob, participant[0] + "-participant-pass.png"),
    );
  $(".closePass").onclick = () => modal.close();
  modal.onclose = () => modal.remove();
  modal.showModal();
}
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-calendar]")) calendarFile();
});
const score = (t) => t[2] + t[3];
const standings = () =>
  participants().sort((a, b) => score(b) - score(a) || a[4] - b[4]);
const qualification = (t) =>
  t[5] ? "Qualified" : t[6] === "out" ? "Not qualified" : "Pending";

function medal(rank) {
  const leaves = Array.from(
    { length: 7 },
    (_, i) =>
      '<path transform="rotate(' +
      (i * 13 - 39) +
      ' 60 60)" d="M14 62Q3 56 6 42Q17 49 14 62Z M14 62Q27 56 24 47Q14 53 14 62Z"/>',
  ).join("");
  return `<svg class="medal" viewBox="0 0 120 120" aria-label="Rank ${rank}" role="img">
 <defs><linearGradient id="foil${rank}" x1="0" y1="0" x2=".82" y2="1"><stop stop-color="white"/><stop offset=".34" stop-color="currentColor"/><stop offset=".68" stop-color="currentColor" stop-opacity=".56"/><stop offset="1" stop-color="white"/></linearGradient></defs>
 <g fill="url(#foil${rank})">${leaves}<g transform="translate(120 0) scale(-1 1)">${leaves}</g>
 <path d="M60 13L99 36V82L60 105L21 82V36Z"/></g>
 <path d="M60 18L94 38V80L60 100L26 80V38Z" fill="#222123"/>
 <path d="M60 23L90 41V77L60 95L30 77V41Z" fill="none" stroke="currentColor" opacity=".45"/>
 <text x="60" y="74" text-anchor="middle" font-family="orbitron" font-size="40" font-weight="900" fill="url(#foil${rank})">${rank}</text></svg>`;
}
function results() {
  const ranked = standings(),
    mine = current();
  app.className = "results";
  app.innerHTML = `<div class="row"><small>Event standings</small><a class="link" href="#scores">Demo leaderboard →</a></div>
 <div class="row"><h2>Leaderboard</h2>${btn(mine ? "dashboard" : "login", mine ? "Dashboard" : "Login")}</div>
 <div class="winners">${[1, 0, 2]
   .filter((i) => ranked[i])
   .map((i) => {
     const participant = ranked[i];
     return `<article class="winner rank${i + 1}">${medal(i + 1)}<b>${esc(participant[1])}</b><div>${score(participant)} <span>pts</span></div><span>${participant[4]} min</span></article>`;
   })
   .join("")}</div>
 <div class="rankTools"><input type="search" id="findParticipant" placeholder="Search name or participant ID" aria-label="Find a participant"><select id="rankFilter" aria-label="Qualification status"><option value="">All participants</option><option>Qualified</option><option>Pending</option><option>Not qualified</option></select>${mine ? '<button class="link" id="findMine">My rank</button>' : ""}</div>
 <div class="row"><p id="matchCount" aria-live="polite"></p><p>Lower time breaks ties</p></div>
 <div id="standings">${table(["Rank", "Participant", "Round 1", "Round 2", "Total", "Time", "Qualification"], "")}</div>`;
  const field = $("#findParticipant"),
    select = $("#rankFilter");
  function filter() {
    const q = field.value.trim().toLowerCase();
    let count = 0;
    $("#standings tbody").innerHTML =
      ranked
        .map((t, i) => {
          const status = qualification(t),
            self = mine?.[0] === t[0];
          if (
            !(t[0] + " " + t[1]).toLowerCase().includes(q) ||
            (select.value && select.value !== status)
          )
            return "";
          count++;
          return `<tr class="${self ? "self" : ""}"><td>#${i + 1}</td><td><b>${esc(t[1])}</b> ${self ? "<strong>· You</strong>" : ""}<span>${esc(t[0])}</span></td><td>${t[2]}</td><td>${t[3]}</td><td><strong>${score(t)}</strong></td><td>${t[4]} min</td><td>${badge(status)}</td></tr>`;
        })
        .join("") ||
      '<tr class="noMatch"><td colspan="7">No matching participants. Try another name or filter.</td></tr>';
    $("#matchCount").textContent =
      count + " of " + ranked.length + " participants";
  }
  field.oninput = select.onchange = filter;
  if (mine)
    $("#findMine").onclick = () => {
      field.value = mine[0];
      select.value = "";
      filter();
      $("#standings .self")?.scrollIntoView({
        block: "center",
        behavior: reduced ? "instant" : "smooth",
      });
    };
  filter();
  if (!reduced)
    gsap.from(".medal", {
      scale: 0.65,
      y: 12,
      opacity: 0,
      stagger: 0.09,
      delay: 0.23,
      duration: 0.58,
      ease: "back.out(1.7)",
    });
  burst();
}
