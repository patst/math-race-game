# Mathe-Rennen (math-race-game)

A three-lane racing game with maths riddles for children aged 5 to 8. It runs in the browser on
phones and tablets.

**Play:** https://patst.github.io/math-race-game/

## How it plays

- The car stays in place and the road comes towards it. Swipe, tap a lane or use the arrow keys.
- Obstacles (stones, road works, logs) slow the car down for a moment. They never cost points.
- A riddle appears at the bottom, and signs with three answers hang over the lanes. Drive under
  the right one for **+1 point**. A wrong answer costs nothing; the right one is shown.
- Every riddle is read aloud in German, and so is the solution. The speaker button repeats it, and
  for ages 5 and 6 the question is repeated once on its own.
- No obstacles appear while a riddle is on.
- A round has 10 riddles and ends with 1 to 3 stars.

## Questions by age

The question levels come from [3d-quiz-game](https://github.com/patst/3d-quiz-game), where they are
mapped to the Lower Saxony curriculum. That game has no time pressure and this one does, so the
questions are roughly one school year easier.

| Age | Questions | Time per riddle |
|---|---|---|
| 5 | plus up to 5 with dots, next number up to 10 | 10 s |
| 6 | plus up to 10 with dots, minus up to 5 with dots | 9 s |
| 7 | plus and minus up to 10, doubles | 8 s |
| 8 | plus and minus up to 20 without carrying, and up to 10 | 7.5 s |

Questions, times and speeds are all in [`src/content/packs.ts`](src/content/packs.ts).

## Development

```bash
npm ci
npm run dev     # http://localhost:5173
npm run check   # typecheck and tests
npm run build
```

- `src/core/`: game rules without any drawing, tested with fixed random seeds
- `src/content/`: question packs
- `src/ui/`: drawing, sprites, sounds, styles

## Voice

The clips in `public/audio/de/` are copied from
[3d-quiz-game](https://github.com/patst/3d-quiz-game) (German voice "Thorsten", Piper
`de_DE-thorsten-high`, CC0). A test fails when a question has no clip. To copy new ones:

```bash
npm run voice -- ../3d-quiz-game
```

Sentences that 3d-quiz-game does not have must first be generated there (see its `docs/audio.md`).

## Publishing

- Every push to `main` goes to the link above.
- Every pull request gets its own playable version at `…/math-race-game/pr-preview/pr-<number>/`.
  The link is posted as a comment, and the preview is removed when the pull request is closed.
  Pull requests from forks have no preview.

Needed once: **Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`**.
