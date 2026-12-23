# Keystone, a habit architect

Say what you want to do, or stop doing. Keystone turns it into one if-then plan, picks a size you are likely to manage, and changes the plan from your daily check-ins.

**Use it: https://amogh-code.github.io/keystone-habits/**

Built by Amogh Sai Krishnan. See [All my cool projects](https://amogh-code.github.io/).

It is rules and probability. No AI model, no server, no account. Your data stays in your browser.

## What the engine does

1. **Reads the goal** (`src/engine/parse.js`). Matches 36 habits to build and 16 to replace, spots amounts and frequency, tells “stop scrolling” from “stop skipping the gym”, and declines unsafe goals. Anything it does not know is built from your own words.
2. **Plans** (`plan.js`). Scores each moment in your day on seven factors, estimates your odds for each size, and picks the biggest one near 80%. Habits you want to lose get a replacement, because plans worded “I will not” tend to backfire.
3. **Estimates how automatic it is** (`model.js`). A Bayesian estimate over 61 learning speeds, following the published habit curve and corrected by four weekly questions.
4. **Adapts** (`adapt.js`). Weighs nine causes for missed days, scores twelve possible changes, proposes one, then checks whether it helped. It grows the habit when it is easy and removes supports when it is strong.

The arch shows the state: 25 stones span the habit curve, and the timber under it is the set of supports in use.

## Does it work?

It has not been tested with real people in a trial. On 300 made-up people over 12 weeks, those people did the habit 74% of the time in weeks 5 to 12 with the engine, 70% with random changes at the same moments, and 63% with a fixed plan. They follow the same assumptions the engine was written with, so this checks the logic and nothing more.

The 18 studies behind the rules, with the weak point of each, and the numbers I had to guess, are on the Evidence page and in `src/engine/evidence.js`.

## Run it

`docs/index.html` is the whole app in one file. Open it, online or offline.

```
npm install
npm run build                      # writes docs/index.html
npm test                           # engine and goal reading
npx playwright install chromium && npm run test:browser
node test/simulate.mjs engine      # or random, or static
```

Add `?today=2026-01-31` to the address to try the app on another date.

## Credits

Code under the MIT licence. Fonts: Marcellus and Alegreya Sans, SIL Open Font License. The weekly questions are from the Self-Report Behavioural Automaticity Index (Gardner et al., 2012), CC BY 2.0.

Keystone is a planning tool, not treatment.
