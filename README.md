# Learn

Short, game-like lessons in AI, coding, science, biology, physics and statistics, for students aged 13 and over, from middle school to college.

Learners give their age, school year and (in college) major. That sets the starting difficulty and the order of subjects. Lessons earn XP and stars, a daily streak counts days with at least one lesson, and missed questions come back before the lesson ends. The large button on the home screen reopens the lesson in progress, or the next one in the current subject.

Lessons work offline and keep all progress in the browser. The app has no dependencies or build step, and can be installed to a phone's home screen.

## Community

Learners pick a nickname and join private groups (20 people at most) with a code. Every week, everyone at a level gets the same eight questions and one try, and the group sees a leaderboard. After playing, members can comment on each question and mark clear explanations.

There are no public posts, private messages or photos. Text is filtered for abuse, links and contact details. People can report a comment or block its author, two reports hide a comment until it is reviewed, and group owners can remove comments and members. Accounts have no password or email: they live on one device and cannot be recovered.

Someone has to review reports:

```bash
npm run moderate list
```

Then use `npm run moderate keep <comment id>`, `remove <comment id>` or `ban <user id>`.

## Run

Needs Node 22.13 or newer.

```bash
npm start
```

Then open http://localhost:8080. Run the tests with `npm test`.

Settings are environment variables: `PORT`, `DB_PATH` (default `data/learn.db`; put it on a persistent disk), and `IP_HEADER` when hosted behind a proxy, naming the header it puts the visitor's address in (`X-Real-IP` on Railway). Run one server process per database.

## Layout

- `js/content.js`: lessons and majors. Add lessons here; the format is described at the top.
- `js/engine.js`: progress, XP, streaks and lesson order, with no DOM code.
- `js/app.js`: screens. `js/community.js`: community screens.
- `js/challenge.js`: picks and grades the weekly questions, in the browser and on the server. Changing lesson content mid-week can change that week's questions.
- `server/`: web server, API, text filter and moderation tool.
- `sw.js`: offline cache. Add new files to its list.
