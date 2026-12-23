# Keystone, a habit playground

Learn how habits work by playing with them. Six short games, then a casebook of people whose habits keep failing.

**Play it: https://amogh-code.github.io/keystone-habits/**

Built by Amogh Sai Krishnan. See [All my cool projects](https://amogh-code.github.io/).

It is not a tracker. It takes about half an hour, and you leave with one plan of your own. It runs on rules and probability: no AI model, no server, no account.

## What is in it

- **Six games** (`src/ui/lessons.js`): train your hands and then swap the rule, draw the habit curve, break a chain, find a hook, pick a starting size, and try not to think of a bear.
- **The casebook** (`src/ui/casebook.js`): six people and any number of strangers, each failing for a hidden reason. You get five decisions. So does the engine.
- **Your plan** (`src/ui/builder.js`): one if-then plan to take away.
- **Evidence**: 20 studies, each drawn, each with its weak point.

## The engine

`src/engine/` has no dependencies. `parse.js` reads a goal, `plan.js` builds the if-then plan, `model.js` estimates how automatic a habit is, `adapt.js` works out why it is failing and what to change, `sim.js` holds the made-up people, and `toys.js` holds the small models behind the games. The pictures are in `src/ui/pics.js` and `src/ui/arch.js`.

## Does it work?

It has not been tested with real people. On 300 made-up people over 12 weeks, they did the habit 76% of the time in weeks 5 to 12 with the engine, 72% with random changes at the same moments, and 64% with a plan that never changed. They follow the same assumptions the engine was written with, so this checks the logic and nothing more.

## Run it

`docs/play.html` is the whole app in one file. Open it, online or offline.

```
npm install
npm run build                      # writes docs/play.html
npm test                           # engine, goal reading, and the claims the games make
npx playwright install chromium && npm run test:browser
node test/simulate.mjs engine      # or random, or static
```

## Credits

Code under the MIT licence. Fonts: Marcellus and Alegreya Sans, SIL Open Font License. The four questions on the plan page are from the Self-Report Behavioural Automaticity Index (Gardner et al., 2012), CC BY 2.0.

Keystone is for learning, not treatment.

## The start page

`index.html` is the start page: what this is, how to use it, then Start. The project itself is `play.html` beside it. The start page is written by [`start/make.mjs`](https://github.com/amogh-code/amogh-code.github.io/tree/main/start) in the home page repo, so change it there. Links with a `?` or `#` skip straight to `play.html`.
