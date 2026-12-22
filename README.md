# Mathe-Rennen (math-race-game)

A three-lane racing game with maths riddles for children aged 5 to 8. It runs in the browser on
phones and tablets.

**Play:** https://patst.github.io/math-race-game/

## How it plays

- The car stays in place and the road comes towards it. Swipe (one lane per swipe), tap a lane or use the arrow keys.
- Obstacles (stones, road works, logs) slow the car down for a moment. They never cost anything.
- A riddle appears at the bottom, and signs with three answers hang over the lanes. Drive under
  the right one for **+1 point**. A wrong answer costs nothing; the right one is shown.
- Every riddle is read aloud in German, and so is the solution. The speaker button repeats it.
- Nothing else is on the road while a riddle is on.
- A round always has 10 riddles, so points (0 to 10) can be compared. It ends with 1 to 3 stars.

## Difficulty

The game follows the child: **4 right answers in a row** make it one step harder, **2 wrong ones in
a row** one step easier. The step is saved per player. The age only decides where a new player starts.

| Step | Starts at age | Questions | Time per riddle |
|---|---|---|---|
| 1 | | plus up to 5 with dots, next number up to 10 | 10 s |
| 2 | 6 | plus up to 10 and minus up to 5, with dots | 9 s |
| 3 | 7 | plus and minus up to 10, doubles | 8 s |
| 4 | 8 | plus and minus up to 20 without carrying, and up to 10 | 7.5 s |
| 5 | | as 4, and plus up to 20 with carrying (8 + 5) | 7.5 s |
| 6 | | plus and minus up to 20 with carrying and borrowing (13 − 5) | 8.5 s |

**Age 5 has steps of its own**: no minus, never above 10, always dots to count, always 10 s.

| Step | Questions at age 5 |
|---|---|
| 1 | mostly: hear a number up to 10 and find it. Some plus up to 5 |
| 2 | find the number, plus up to 5, next number |
| 3 | plus up to 10, find the number, plus up to 5, next number |

A number to find is only spoken, not shown, until it is answered. With the sound off it is shown.

The question levels come from [3d-quiz-game](https://github.com/patst/3d-quiz-game), where they are
mapped to the Lower Saxony curriculum. That game has no time pressure and this one does, so the
starting steps are roughly one school year easier. Questions, times and speeds are all in
[`src/content/packs.ts`](src/content/packs.ts).

## Players, coins and cars

- Up to six players, each an animal: no names to type or read, no personal data.
- Coins buy cars. A right answer gives 5, and there are 38 on the road in every round. Coins always
  lie in a free lane. They have nothing to do with points.
- Five cars ([`src/content/cars.ts`](src/content/cars.ts)). Faster cars drive faster between riddles,
  but **the time to answer is the same in every car**, so points stay comparable.
- Speed can be seen without reading: in the garage the cars stand side by side from slow to fast, the
  road under a faster car runs faster, its flame is longer and it has more lightning bolts.
- Everything is saved in the browser on the device only. Previews of pull requests have their own save.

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
