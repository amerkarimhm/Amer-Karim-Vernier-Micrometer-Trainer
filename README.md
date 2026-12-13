# Amer Karim — Vernier and Micrometer Trainer

Reading a vernier caliper and a micrometer is the first thing asked in a physics
practical and the first thing lost marks on: the main scale is easy, the
coinciding line and the zero error are not. This page shows the reading, draws
the scales, and then drills it with a score.

Live page: <https://amerkarimhm.github.io/Amer-Karim-Vernier-Micrometer-Trainer/>

## What it does

- **Vernier caliper**: reading = main scale + (coinciding line × least count),
  with least counts of 0.1, 0.05 and 0.02 mm, and a drawing of the two scales
  with the coinciding line marked.
- **Micrometer**: reading = sleeve + (thimble division × 0.01 mm), then the zero
  error is subtracted, with the sign shown. A caliper or micrometer that closes
  on +0.02 reads 0.02 mm too much, so the error comes off; a negative zero error
  is added back.
- **Drill**: a new question each time, checked to a thousandth of a millimetre,
  with a score and how far out the answer was.

## What it does not do

It does not read a real instrument from a photograph; you type the scale
positions. It does not cover the travelling microscope or the screw gauge with a
different pitch, and it assumes the instrument has no wear beyond the zero error
you enter.

## Why the numbers can be trusted

`lib.js` holds the readings and is loaded by both the page and the test suite. The
suite checks a vernier at each least count (12 mm plus 3 lines at 0.1 mm is 12.3,
plus 7 at 0.05 is 12.35, plus 9 at 0.02 is 12.18), a closed caliper reading zero,
a micrometer (3.5 mm and 24 divisions is 3.74), the zero-error correction in both
signs, the refusals for a half line index, a thimble division off the scale and a
zero least count, and sixty seeded questions where the stored answer always
matches a fresh calculation.

## Run it

```sh
git clone https://github.com/amerkarimhm/Amer-Karim-Vernier-Micrometer-Trainer.git
cd Amer-Karim-Vernier-Micrometer-Trainer
node --test        # 8 tests, Node 18 or newer
```

Open `index.html` in a browser. No build step, no network calls.

## Files

- `lib.js` — the two readings, the zero-error correction and the drill (UMD: `require("./lib.js")` in Node, `ScaleLib` in the browser).
- `index.html` — the page, with the drawn scales.
- `test/scale.test.mjs` — reading tests and page wiring.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.

الصفحة عربية بالكامل: العنوان والبطاقات الثلاث والتلميحات وجداول النتائج ورسائل الرفض، مع عزل الأرقام في اتجاه من اليسار إلى اليمين.