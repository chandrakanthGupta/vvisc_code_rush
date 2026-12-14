// A separate, local contest. No external code execution or event-score changes.
const demoKey = "rush.individual.demo.v1.";
function demoId() {
  return current()?.[0] || "@guest";
}
function readRun(id = demoId()) {
  return JSON.parse(
    localStorage.getItem(demoKey + id) || '{"rounds":[],"history":[]}',
  );
}
function saveRun(run) {
  localStorage.setItem(demoKey + demoId(), JSON.stringify(run));
}
function correct(item, choice) {
  return (
    choice?.pick === item.answer && (!item.code || choice.line === item.line)
  );
}
function earned(a, i) {
  return a
    ? a.answers.filter((v, j) => correct(data.demo[i].questions[j], v)).length
    : 0;
}
function unlocked(run) {
  return (
    (run.best?.[0]?.points ?? 0) >= data.demo[0].pass * data.demo[0].points
  );
}
function finishDemo(run, i) {
  const a = run.rounds[i];
  if (a.finished) return;
  a.finished = true;
  const round = data.demo[i];
  const correctCount = earned(a, i);
  run.history.unshift({
    i,
    points: correctCount * round.points,

    when: Date.now(),
  });
  // Keep personal records even after older attempts leave recent history.
  run.best ??= [];
  const best = run.best[i],
    latest = run.history[0];
  if (!best || latest.points > best.points) run.best[i] = latest;
  run.history = run.history.slice(0, 24);
  saveRun(run);
}
function demoState(id = demoId()) {
  const run = readRun(id);
  return run;
}
function demoSummary() {
  const run = demoState();
  return (
    '<div class="row panel demoStrip"><div><small>Playable demos</small><h3>CS quiz & Python debugging</h3>' +
    (run.history.length
      ? "Last attempt · Round " +
        (run.history[0].i + 1) +
        " · " +
        run.history[0].points +
        " pts"
      : "Play in your browser. Event scores stay separate.") +
    "</div>" +
    btn("demo", run.rounds.length ? "My demos" : "Try demos", true) +
    "</div>"
  );
}
function demoHub() {
  const run = demoState(),
    pass = data.demo[0].pass;
  app.innerHTML = `<div class="row"><small>Demo arena / ${esc(current()?.[1] || "Guest")}</small>${btn("scores", "Demo leaderboard")}</div>
 <h2>Play the demo rounds</h2><p>Get ${pass} of ${data.demo[0].questions.length} answers right to unlock Python debugging. Your answers are saved as you go.</p>
 <div class="grid">${data.demo
   .map((r, i) => {
     const a = run.rounds[i],
       locked = i && !unlocked(run),
       done = a?.finished;
     const status = locked
       ? "Locked"
       : done
         ? earned(a, i) + " / " + r.questions.length + " correct"
         : a
           ? "In progress"
           : "Ready";
     return panel(`<div class="row"><small>Round 0${i + 1}</small>${badge(status)}</div><h3>${r.name}</h3><p>${r.description}</p>
 <div class="facts">${r.questions.length} ${i ? "bugs" : "questions"} · ${r.points * r.questions.length} pts</div>
 ${locked ? "Qualify in Round 1 to unlock" : btn(i ? "debug" : "quiz", done ? "Review results" : a ? "Resume round" : i ? "Start debugging →" : "Start quiz →", true)}`);
   })
   .join(
     "",
   )}</div><div class="row"><p>Scores stay in this browser. Your best demo scores count.</p>${btn(current() ? "dashboard" : "home", current() ? "Dashboard" : "Home")}</div>
 ${run.history.length ? "<h3>Recent attempts</h3>" + table(["Round", "Score", "Submitted"], run.history.map((h) => "<tr><td>" + data.demo[h.i].name + "</td><td>" + h.points + "</td><td>" + new Date(h.when).toLocaleString() + "</td></tr>").join("")) : ""}`;
}
function demoScores() {
  const people = [["@guest", "Guest"], ...participants()];
  const ranks = people
    .map(([id, name]) => {
      const run = demoState(id);
      const best = run.best || [];
      const total = best.reduce((s, b) => s + (b?.points || 0), 0);
      return { id, name, best, total };
    })
    .filter((x) => x.best[0])
    .sort((a, b) => b.total - a.total);
  app.innerHTML =
    '<div class="row">' +
    btn("demo", "← Demo rounds") +
    btn("results", "Event leaderboard") +
    '</div><h2>Demo leaderboard</h2><p>Best score for each round in this browser. Each round counts once.</p><label>Find a player<input type="search" placeholder="Name or participant ID"></label>' +
    table(["Rank", "Participant", "CS quiz", "Python", "Total"], "");
  const filter = () => {
    let query = $("input").value.toLowerCase().trim();
    $("tbody").innerHTML =
      ranks
        .map(({ id, name, best, total }, i) =>
          (name + " " + id).toLowerCase().includes(query)
            ? "<tr><td>" +
              (i + 1) +
              "</td><td>" +
              esc(name) +
              (id === demoId() ? " <strong>· You</strong>" : "") +
              "</td><td>" +
              best[0].points +
              "</td><td>" +
              (best[1]?.points ?? "—") +
              "</td><td>" +
              total +
              "</td></tr>"
            : "",
        )
        .join("") ||
      '<tr><td colspan="5">No matching submissions yet.</td></tr>';
  };
  $("input").oninput = filter;
  filter();
}
function playDemo(i) {
  const run = demoState(),
    r = data.demo[i],
    qs = r.questions;
  if (i && !unlocked(run)) {
    history.replaceState(null, "", "#demo");
    demoHub();
    return;
  }
  function begin() {
    run.rounds[i] = {
      answers: [],
      index: 0,
    };
    saveRun(run);
  }
  if (!run.rounds[i]) begin();
  let a = run.rounds[i];
  function report() {
    const n = earned(a, i),
      passed = unlocked(run);
    app.innerHTML = `<div class="row"><a class="link" href="#demo">← Demo rounds</a>${badge("Round complete")}</div>
 <h2>${n === qs.length ? "Perfect round!" : i ? "Debugging complete" : passed ? "Round 2 unlocked" : "Quiz complete"}</h2>
 <div class="row panel"><div><small>${r.name}</small><h3>${n} / ${qs.length} correct · ${n * r.points} pts</h3>${!i && !passed ? "Get " + r.pass + " correct to advance." : ""}</div>
 <div class="row">${!i && passed ? btn("debug", run.rounds[1] ? "View Round 2" : "Start Round 2 →", true) : ""}
 <button class="btn" id="retry">Try again</button>${btn("scores", "View scores")}</div></div>
 <h3>Answer review</h3>${qs
   .map((q, j) => {
     const v = a.answers[j],
       right = correct(q, v);
     return (
       "<details><summary>" +
       (right ? "✓ Correct" : v ? "✕ Incorrect" : "Skipped") +
       " · " +
       esc(q.topic) +
       "</summary><p>" +
       esc(q.prompt) +
       "</p>" +
       (q.code ? "<pre>" + esc(q.code.join("\n")) + "</pre>" : "") +
       (v
         ? "Your answer · " +
           (q.code ? "Line " + v.line + " · " : "") +
           esc(q.choices[v.pick]) +
           "<br>"
         : "") +
       "<strong>Solution · " +
       (q.code ? "Line " + q.line + " · " : "") +
       esc(q.choices[q.answer]) +
       "</strong><p>" +
       esc(q.why) +
       "</p></details>"
     );
   })
   .join("")}`;
    if ($("#retry"))
      $("#retry").onclick = () => {
        begin();
        playDemo(i);
      };
    scrollTo(0, 0);
  }
  if (a.finished) {
    report();
    return;
  }
  function draw() {
    const j = a.index,
      q = qs[j],
      v = a.answers[j],
      checked = !!v;
    let line = v?.line ?? a.line,
      pick = v?.pick ?? a.pick;
    const header = `<div class="row"><a href="#demo" class="link">← Demo rounds</a><div class="row"><strong>${earned(a, i) * r.points} pts</strong><span class="badge">${a.answers.length} / ${qs.length} answered</span></div></div>
 <div class="segments">${qs.map((item, k) => '<span class="' + (a.answers[k] ? (correct(item, a.answers[k]) ? "good" : "bad") : k === j ? "now" : "") + '"></span>').join("")}</div>
 <div class="row"><small>${r.name} / ${j + 1} of ${qs.length}</small>${badge(q.topic)}</div><h3>${esc(q.prompt)}</h3>`;
    const code = q.code
      ? `<div class="snippet"><div class="row"><strong>Python 3</strong>1 · Select the faulty line</div>
 ${q.code.map((s, k) => '<button class="source" data-line="' + (k + 1) + '"><span>' + (k + 1) + "</span><code>" + pythonTokens(s) + "</code></button>").join("")}
 <div class="testcase"><code>${esc(q.test)}</code><br>Actual <code>${q.actual}</code><br>Expected <strong>${q.expected}</strong></div></div>`
      : "";
    app.innerHTML =
      '<section class="play">' +
      header +
      '<div class="challenge ' +
      (i ? "split" : "") +
      '">' +
      code +
      '<div class="answers">' +
      (i ? "<b>2 · Choose the replacement</b>" : "") +
      q.choices
        .map(
          (s, k) =>
            '<button class="option" data-pick="' +
            k +
            '"><span>' +
            String.fromCharCode(65 + k) +
            "</span>" +
            (i ? "<code>" + pythonTokens(s) + "</code>" : esc(s)) +
            "</button>",
        )
        .join("") +
      "</div></div>" +
      (checked
        ? '<div class="feedback ' +
          (correct(q, v) ? "good" : "bad") +
          '" role="status"><b>' +
          (correct(q, v)
            ? "Correct! +" + r.points + " pts"
            : "Solution · " +
              (i ? "Line " + q.line + " · " : "") +
              esc(q.choices[q.answer])) +
          "</b><br>" +
          esc(q.why) +
          "</div>"
        : "") +
      '<div class="row controls"><span>' +
      (checked
        ? "Answer saved"
        : r.points +
          " points · " +
          (i ? "Both choices must be correct" : "Choose one answer")) +
      '</span><button class="btn primary" id="advance">' +
      (checked
        ? j === qs.length - 1
          ? "See results →"
          : "Next →"
        : "Check answer") +
      "</button></div></section>";

    const next = $("#advance");
    function sync() {
      for (const b of all(".play [data-line],.play [data-pick]")) {
        const isLine = b.hasAttribute("data-line"),
          value = Number(isLine ? b.dataset.line : b.dataset.pick);
        const selected = value === (isLine ? line : pick);
        b.setAttribute("aria-pressed", selected);
        b.disabled = checked;
        if (checked)
          b.classList.add(
            value === (isLine ? q.line : q.answer)
              ? "good"
              : selected
                ? "bad"
                : "muted",
          );
        b.onclick = () => {
          if (isLine) a.line = line = value;
          else a.pick = pick = value;
          saveRun(run);
          sync();
        };
      }
      next.disabled = pick == null || (i === 1 && !line);
    }
    sync();
    next.onclick = () => {
      if (!checked) {
        a.answers.push({ line, pick });
        delete a.line;
        delete a.pick;
        if (a.answers.length === qs.length) {
          finishDemo(run, i);
          report();
          if (earned(a, i) >= (r.pass || 1)) burst();
          return;
        }
      } else a.index++;
      saveRun(run);
      draw();
      if (checked) scrollTo(0, 0);
      else $("#advance")?.scrollIntoView({ block: "nearest" });
    };
  }

  draw();
}

// Highlight read-only Python snippets without evaluating them.
function pythonTokens(line) {
  return esc(line)
    .replace(/\b(def|for|in|return|or|if|and)\b/g, '<b class="keyword">$1</b>')
    .replace(/\b(range|len|copy)\b/g, "<em>$1</em>")
    .replace(/\b(\d+)\b/g, '<span class="number">$1</span>');
}
