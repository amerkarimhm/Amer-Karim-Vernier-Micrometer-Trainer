import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const S = require("../lib.js");
const near = (g, w, t, m) => assert.ok(Math.abs(g - w) <= t, `${m || ""} got ${g}, wanted ${w} ± ${t}`);

test("a vernier caliper reading", () => {
  near(S.vernier(12, 3, 0.1).reading, 12.3, 1e-12);
  near(S.vernier(12, 7, 0.05).reading, 12.35, 1e-12);
  near(S.vernier(12, 9, 0.02).reading, 12.18, 1e-12);
  near(S.vernier(0, 0, 0.1).reading, 0, 1e-12, "closed on zero");
  assert.equal(S.vernier(12, 3, 0.1).vernierPart, 0.3);
});

test("the vernier refuses what it cannot read", () => {
  assert.equal(S.vernier(NaN, 1, 0.1).ok, false);
  assert.equal(S.vernier(1, 1.5, 0.1).ok, false, "a half line index");
  assert.equal(S.vernier(1, -1, 0.1).ok, false);
  assert.equal(S.vernier(1, 1, 0).ok, false);
});

test("a micrometer reading", () => {
  const m = S.micrometer(3.5, 24, 0);
  near(m.raw, 3.74, 1e-12);
  assert.equal(m.zeroError, 0);
  near(S.micrometer(0, 5, 0).raw, 0.05, 1e-12);
  near(S.micrometer(7, 0, 0).raw, 7, 1e-12);
});

test("the micrometer refuses a thimble division off the scale", () => {
  assert.equal(S.micrometer(1, 50, 0).ok, false);
  assert.equal(S.micrometer(1, -1, 0).ok, false);
  assert.equal(S.micrometer(1, 2.5, 0).ok, false);
  assert.equal(S.micrometer(NaN, 2, 0).ok, false);
});

test("a zero error is subtracted, not added", () => {
  near(S.micrometer(3.5, 24, 0.02).corrected, 3.72, 1e-12);
  near(S.micrometer(3.5, 24, -0.03).corrected, 3.77, 1e-12, "a negative zero error adds back");
  near(S.correctZero(12.34, 0.04).corrected, 12.30, 1e-12);
  near(S.correctZero(12.34, -0.04).corrected, 12.38, 1e-12);
});

test("the questions are repeatable and their answers are right", () => {
  const a = S.makeQuestion(7), b = S.makeQuestion(7);
  assert.deepEqual(a, b);
  let verniers = 0, mics = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const q = S.makeQuestion(seed);
    assert.equal(S.checkAnswer(q, q.answer).correct, true, `seed ${seed}`);
    assert.equal(S.checkAnswer(q, q.answer + 1).correct, false);
    if (q.kind === 'vernier') {
      verniers += 1;
      assert.ok(q.main >= 1 && q.line < q.lines);
      near(S.vernier(q.main, q.line, q.leastCount).reading, q.answer, 1e-12);
    } else {
      mics += 1;
      assert.ok(q.sleeve >= 0 && q.thimble >= 0 && q.thimble < 50);
      near(S.micrometer(q.sleeve, q.thimble, 0).raw, q.answer, 1e-12);
    }
  }
  assert.ok(verniers > 10 && mics > 10, "both kinds of question come up");
});

test("an answer that is not a number is refused", () => {
  assert.equal(S.checkAnswer({ answer: 1 }, 'abc').ok, false);
  assert.equal(S.checkAnswer({ answer: 1 }, '').ok, false);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.ScaleLib = api/);
  for (const fn of ["vernier", "micrometer", "makeQuestion", "checkAnswer"]) {
    assert.match(html, new RegExp("ScaleLib\\." + fn + "\\("), `page never calls ScaleLib.${fn}`);
  }
  assert.match(html, /Amer Karim/);
});
