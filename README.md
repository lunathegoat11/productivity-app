# Learn

Short, game-like lessons in AI, coding, science, biology, physics and statistics, for grades 6–12 and college.

Learners give their age, school year and (in college) major. That sets the starting difficulty and the order of subjects. Lessons earn XP and stars, a daily streak counts days with at least one lesson, and missed questions come back before the lesson ends. The large button on the home screen reopens the lesson in progress, or the next one in the current subject.

Learners aged 13 and over earn 5 break minutes per lesson. Settings has a clearly labelled break screen that opens TikTok or Instagram in their own app or tab, with a timer and a large button back to the lesson. Age is self-reported.

It is a static web app with no dependencies or build step. It can be installed to a phone's home screen and works offline. All data stays in the browser's local storage.

## Run

```bash
npm start
```

Then open http://localhost:8080. Run the tests with `npm test`.

## Layout

- `js/content.js`: lessons and majors. Add lessons here; the format is described at the top.
- `js/engine.js`: progress, XP, streaks and lesson order, with no DOM code.
- `js/app.js`: screens.
- `sw.js`: offline cache. Add new files to its list.
