# Code Rush

Code Rush is a front-end preview of an **individual competitive programming event**. Visitors can try two self-paced challenges, explore the 3D arena, or sign in as a sample participant to see how qualification changes the dashboard.

The site uses HTML, CSS, JavaScript, Three.js and GSAP ScrollTrigger. The scripts and fonts are bundled in [vendor/](vendor/). No package installation or build step is required.

> **Use test credentials only.** This preview stores registration passwords in plain text in browser storage. Classroom codes, sample credentials and demo answers are public. The preview cannot verify attendance or enforce access for a real contest.

## Run locally

With Git and Python 3 installed, run these commands in a terminal. If you already have the project, open its folder and run only the last command.

```sh
git clone https://github.com/chandrakanthGupta/vvisc_code_rush.git
cd vvisc_code_rush
python -m http.server 8000 --bind 127.0.0.1
```

Open [Code Rush on localhost](http://127.0.0.1:8000/). On Windows, you can use `py` in place of `python`. Stop the server with **Ctrl+C**.

Use a browser with WebGL enabled for the 3D robot and trophy. The site supports light and dark themes and respects the device's reduced motion setting. Browsers may mute the opening thunder and glass effects until you interact with the page.

## Try the site

### Public demo rounds

Select **Play demo rounds** on the home page. These challenges remain available when the classroom is closed.

1. **CS Fundamentals** — Answer at least four of six multiple-choice questions to unlock the second challenge.
2. **Python Debugging** — Read the failing example, identify the faulty line and choose the correction. The browser never executes the sample code.

Demo progress and best scores are separate from event standings. Completing the quiz does not qualify a participant for the event's second round.

### Classroom contest

Choose **Login**, select a sample ID to fill the form, then sign in. All four accounts use password `Rush123!` and classroom code `CSE204` in the default configuration.

| Participant ID | Name | What to check |
| --- | --- | --- |
| `CR106` | Mira Sen | Round 1 is active and Round 2 is locked |
| `CR104` | Isha Mehta | Qualified for Round 2 |
| `CR105` | Alex Das | Did not qualify for Round 2 |
| `CR101` | Riya Kapoor | Completed both rounds |

To try registration, choose **Register Now** and create an individual account with a unique ID. Sign in separately when the classroom is open. Registrations stay in the current browser, and the signed-in session is stored in the current tab. Older team registrations are ignored.

The dashboard shows announcements, round status and sample submission history. Each problem includes a statement, examples and constraints. **Open in Judge** links to an external service. The default link is a placeholder, and the preview does not submit or grade solutions.

The leaderboard ranks participants by combined points, then by lower recorded judge time. The schedule is informational. There is no countdown or automatic submission. The downloadable pass is a keepsake and grants no access.

## Configure your event

Edit [data.js](data.js), save it and refresh the page. All sample content lives in this file.

| Settings | Purpose |
| --- | --- |
| `name`, `organizer`, `venue`, `email`, `coordinators` | Event identity and contacts |
| `start`, `timeline` | Start time with an explicit UTC offset and milestones in minutes from the start. The final milestone sets the calendar end time. |
| `classroom` | Room ID, display name, open status and sample code |
| `rounds`, `judge` | Event problems and the external judge URL |
| `demo` | Public questions, explanations and unlock threshold. Answer indexes start at zero and Python line numbers start at one. |
| `participants`, `demos`, `password` | Sample roster, login shortcuts and shared test password. Keep IDs unique and update shortcuts when IDs change. |
| `speech`, `about`, `news`, `prizes`, `rules`, `faq` | Landing page content and dashboard announcements |

To test a room closure, set `classroom.open` to `false` and refresh. Login, the dashboard and event rounds should be unavailable. Registration and public demos should still work. Restore `true` to reopen the preview.

## Project structure

| Files | Responsibility |
| --- | --- |
| [index.html](index.html), [style.css](style.css) | Page structure, responsive layout and themes |
| [main.js](main.js), [arena.js](arena.js) | Landing page, scroll animations and Three.js scene |
| [strike.js](strike.js), [storm.js](storm.js) | Opening lightning, sound and background robot effects |
| [classroom.js](classroom.js), [pages.js](pages.js) | Room access, sessions, registration, dashboard and event routes |
| [experience.js](experience.js) | Participant pass, calendar export and leaderboard filters |
| [demo.js](demo.js), [demo.css](demo.css) | Demo attempts, answer review, scores and styling |

## Backend handoff

The endpoints below are proposed integration points. This repository contains only the front end. Keep all real access decisions on the server.

### Suggested integration order

1. Load the public room ID, display name and open status from GET /api/classrooms/{id} before rendering the home page. Remove demo credentials, account autofill and public room codes from production.
2. Replace saved(), participants() and authPage() storage in pages.js with a registration request and a session request. POST /api/participants accepts full name, participant ID and password. Registration alone grants no event access.
3. POST /api/session accepts participant ID, password, room ID and code. Verify credentials, assignment, room state and coordinator check-in on the server. A shared code alone can be forwarded. For in-person attendance, require a coordinator to mark the participant present. Return the signed-in participant using a server-managed session. GET /api/session restores it. DELETE /api/session signs out.
4. Replace classroom.session() and current() with the authenticated participant returned by the server. Await session loading before rendering protected routes. Recheck room access when a tab resumes and on every protected request. Clear protected UI after a 401 or 403. If live closure is needed, send room status changes to active clients.
5. GET /api/rounds/{id} must enforce open-room assignment and Round 2 qualification before returning problems. Keep official questions and submissions off the public bundle. GET /api/submissions returns participant history. Import verified scores from the judge for GET /api/results. Replace the sample judge URL before use.

The preview participant array fields in order are ID, full name, first score, second score, recorded minutes, qualification flag, and stage. Prefer named fields in API responses and map them once at the boundary. Stages are first, final, out and done.

### Checks before launch

Verify that a closed room, incorrect code, missing check-in, wrong classroom and unqualified direct Round 2 request are rejected on the server. Verify room closure invalidates an existing session. Test registration before opening, session restoration, logout, duplicate IDs and results on two different devices.
