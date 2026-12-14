# Code Rush classroom preview

Open index.html directly or run `python -m http.server 8000 --bind 127.0.0.1` from this folder. Keep the vendor folder beside the HTML.

This is an individual contest. Each participant has a single ID, name, personal scores, submissions and qualification status. Previous group registrations are left untouched in the browser and are not used as individual accounts. Register separately for the individual contest.

The event pass is a local keepsake and does not grant access. The calendar download uses the configured start and last timeline entry, converted to UTC.

## Change names and access

Edit data.js and refresh the page. The first settings control the event name, organizer, venue, date, contact, judge link, classroom and coordinator names. The classroom name appears on the home page and at login. Coordinator names appear in the footer. Change the sample individual names under participants at the bottom. Keep participant IDs unique and update demos if IDs change.

- Set classroom.open to false to preview a closed room. Refresh to load changes. Registration and demos stay available. Event login, the participant dashboard and event rounds require an open classroom.
- Set classroom.open to true and select CR104 on the login page to fill sample credentials. The sample code is CSE204 and the password is Rush123!. CR106 is in Round 1, CR104 is qualified, CR105 is eliminated and CR101 has completed both rounds.
- Each person registers independently before signing in with the classroom code. Use test credentials only. This preview stores registration passwords in plain text locally and includes public demo codes.
- The schedule is informational. No countdown or automatic submission runs. Event ranks use total points then recorded judge time. The separate demo leaderboard uses best scores only.
- Select Play demo rounds for the self-paced quiz and Python debugging. Four correct quiz answers unlock debugging. The code is read-only and never executed.

## Backend handoff

This static preview cannot establish physical presence, check a real roster, or enforce classroom restrictions. The code is public and the browser state is editable. Keep all real access decisions on the server.

| File | Responsibility |
| --- | --- |
| data.js | Sample settings, roster, problems, answer keys and schedule |
| classroom.js | Preview room status, login, logout, and session access |
| experience.js | Personal pass image, calendar export, rankings and filters |
| pages.js | Route handling, registration, dashboard, event rounds and results |
| demo.js | Public demo attempts, answer review and demo scores |
| main.js / arena.js | Landing content, scroll story and WebGL |
| style.css / demo.css | Event and demo styles |

### Suggested integration order

1. Load the public room ID, display name and open status from GET /api/classrooms/{id} before rendering the home page. Remove demo credentials, account autofill and public room codes from production.
2. Replace saved(), participants() and authPage() storage in pages.js with a registration request and a session request. POST /api/participants accepts full name, participant ID and password. Registration alone grants no event access.
3. POST /api/session accepts participant ID, password, room ID and code. Verify credentials, assignment, room state and coordinator check-in on the server. A shared code alone can be forwarded. For in-person attendance, require a coordinator to mark the participant present. Return the signed-in participant using a server-managed session. GET /api/session restores it. DELETE /api/session signs out.
4. Replace classroom.session() and current() with the authenticated participant returned by the server. Await session loading before rendering protected routes. Recheck room access when a tab resumes and on every protected request. Clear protected UI after a 401 or 403. If live closure is needed, send room status changes to active clients.
5. GET /api/rounds/{id} must enforce open-room assignment and Round 2 qualification before returning problems. Keep official questions and submissions off the public bundle. GET /api/submissions returns participant history. Import verified scores from the judge for GET /api/results. Replace the sample judge URL before use.

The preview participant array fields in order are ID, full name, first score, second score, recorded minutes, qualification flag, and stage. Prefer named fields in API responses and map them once at the boundary. Stages are first, final, out and done.

### Checks before launch

Verify that a closed room, incorrect code, missing check-in, wrong classroom and unqualified direct Round 2 request are rejected on the server. Verify room closure invalidates an existing session. Test registration before opening, session restoration, logout, duplicate IDs and results on two different devices.
