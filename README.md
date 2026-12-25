# Kosha Learn

Short, game-like lessons in AI, coding, science, biology, physics and statistics, for students aged 13 and over, from middle school to college.

Learners give their age, school year and (in college) major. That sets the starting difficulty and the order of subjects. Lessons earn XP and stars, a daily streak counts days with at least one lesson or eight feed answers, and missed questions come back before the lesson ends. The large button on the home screen reopens the lesson in progress, or the next one in the current subject.

The swipe feed mixes facts, questions, slider cards and review. Questions from lessons and the feed come back after 1, 3, 7, 21 and 60 days, and missed ones start over. It offers a stopping point every 20 cards.

Lessons and the feed work offline and keep progress in the browser. Signing in with Google also syncs it between devices. The app has no dependencies or build step, and can be installed to a phone's home screen.

## Community

Learners pick a nickname and join private groups (20 people at most) with a code. Every week, everyone at a level gets the same eight questions and one try, and the group sees a leaderboard. After playing, members can comment on each question and mark clear explanations.

There are no public posts, private messages or photos. Text is filtered for abuse, links and contact details. People can report a comment or block its author, two reports hide a comment until it is reviewed, and group owners can remove comments and members. A nickname-only account lives on one device and cannot be recovered. Signing in with Google links it, so it works on any device.

Someone has to review reports. Open `/admin.html` and sign in with the password in the `ADMIN_PASSWORD` environment variable. It must be at least 12 characters, and the page stays off until it is set. The same actions work on the server's command line: `npm run moderate list`, then `keep <comment id>`, `remove <comment id>`, `ban <user id>`, `banned` or `unban <user id>`.

Banning removes someone's comments and group memberships. It cannot stop them making a new account, but they would need a group code to get back in.

## Sign in with Google

The button stays hidden until these environment variables are set: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `PUBLIC_URL` (the site's address, such as `https://example.com`).

To get the first two, open the Google Cloud console, set up the Google Auth Platform for external users, and create an OAuth client of type "Web application". Add `PUBLIC_URL` followed by `/auth/google/callback` as an authorised redirect URI. Publish the app there, or only the test users you list can sign in.

The app asks Google for an account ID only, with no name, email or photo. Age and school are never sent to the server. When two devices are combined, each lesson keeps its best stars, each question its latest review, and XP the higher total.

## Run

Needs Node 22.13 or newer.

```bash
npm start
```

Then open http://localhost:8080. Run the tests with `npm test`.

Settings are environment variables: `PORT`, `DB_PATH` (default `data/learn.db`; put it on a persistent disk), `ADMIN_PASSWORD`, and `IP_HEADER` when hosted behind a proxy, naming the header it puts the visitor's address in (`X-Real-IP` on Railway). Run one server process per database.

## Layout

- `js/content.js` and `js/content-2.js`: lessons and majors. Add lessons here; the format is described at the top.
- `js/engine.js`: progress, XP, streaks and lesson order, with no DOM code.
- `js/app.js`: screens. `js/account.js`: sign-in and sync. `js/icons.js`: icons and drawings. `js/community.js`: community screens. `admin.html` and `js/admin.js`: report review.
- `js/feed.js`: decides what the feed shows. `js/feed-view.js`: the feed screen. `js/explore.js`: slider cards.
- `js/challenge.js`: picks and grades the weekly questions. The server saves each week's pick, so adding lessons is safe at any time. Do not delete or renumber questions, or reword a right answer in the current week: saved attempts are marked against its text.
- `fonts/`: Geist, under the SIL Open Font License.
- `server/`: web server, API, Google sign-in, text filter and moderation tool.
- `sw.js`: offline cache. Add new files to its list.
