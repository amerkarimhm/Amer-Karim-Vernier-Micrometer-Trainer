(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ScaleLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function round(v, dp) { var p = Math.pow(10, dp); return Math.round(v * p) / p; }

  // Vernier caliper: the main scale reading plus the vernier line that coincides.
  // leastCount is the smallest value the vernier can read, typically 0.1, 0.05 or 0.02 mm.
  function vernier(mainMm, lineIndex, leastCount) {
    if (!fin(mainMm)) return { ok: false, reason: 'The main scale reading must be a number of millimetres.' };
    if (!fin(lineIndex) || lineIndex < 0 || lineIndex !== Math.round(lineIndex)) return { ok: false, reason: 'The coinciding vernier line must be a whole number, 0 or more.' };
    if (!fin(leastCount) || leastCount <= 0) return { ok: false, reason: 'The least count must be a positive number.' };
    var vernierPart = lineIndex * leastCount;
    return { ok: true, main: mainMm, line: lineIndex, leastCount: leastCount, vernierPart: round(vernierPart, 4), reading: round(mainMm + vernierPart, 4) };
  }

  // Micrometer: sleeve reading in millimetres plus the thimble division (0.01 mm each).
  function micrometer(sleeveMm, thimbleDivision, zeroError) {
    if (!fin(sleeveMm)) return { ok: false, reason: 'The sleeve reading must be a number of millimetres.' };
    if (!fin(thimbleDivision) || thimbleDivision < 0 || thimbleDivision > 49 || thimbleDivision !== Math.round(thimbleDivision)) {
      return { ok: false, reason: 'The thimble division must be a whole number from 0 to 49.' };
    }
    if (zeroError !== undefined && !fin(zeroError)) return { ok: false, reason: 'The zero error must be a number of millimetres.' };
    var ze = zeroError || 0;
    var raw = sleeveMm + thimbleDivision * 0.01;
    return { ok: true, sleeve: sleeveMm, thimble: thimbleDivision, raw: round(raw, 4), zeroError: ze, corrected: round(raw - ze, 4) };
  }

  // Correct a vernier reading for a zero error, in the same sign convention: a
  // caliper that closes on +0.03 reads 0.03 too much, so the error is subtracted.
  function correctZero(reading, zeroError) {
    if (!fin(reading)) return { ok: false, reason: 'The reading must be a number.' };
    if (!fin(zeroError)) return { ok: false, reason: 'The zero error must be a number.' };
    return { ok: true, reading: reading, zeroError: zeroError, corrected: round(reading - zeroError, 4) };
  }

  // A seeded question: a caliper or a micrometer reading to work out.
  function makeQuestion(seed) {
    var s = seed >>> 0;
    function rnd() { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }
    var kind = rnd() < 0.5 ? 'vernier' : 'micrometer';
    if (kind === 'vernier') {
      var counts = [0.1, 0.05, 0.02];
      var lc = counts[Math.floor(rnd() * counts.length)];
      var main = Math.floor(rnd() * 60) + 1;
      var lines = Math.round(10 * (lc === 0.1 ? 1 : (lc === 0.05 ? 2 : 5)));
      var line = Math.floor(rnd() * lines);
      var r = vernier(main, line, lc);
      return { kind: kind, main: main, line: line, leastCount: lc, lines: lines, answer: r.reading, unit: 'mm' };
    }
    var sleeve = Math.floor(rnd() * 20) / 2; // 0.5 mm steps, as the sleeve is marked
    var thimble = Math.floor(rnd() * 50);
    var m = micrometer(sleeve, thimble, 0);
    return { kind: kind, sleeve: sleeve, thimble: thimble, answer: m.raw, unit: 'mm' };
  }

  function checkAnswer(question, given) {
    var text = String(given).trim();
    if (text === '') return { ok: false, reason: 'Type a number of millimetres.' };
    var g = Number(text);
    if (!fin(g)) return { ok: false, reason: 'That is not a number of millimetres.' };
    var diff = Math.abs(g - question.answer);
    return { ok: true, correct: diff < 1e-6, expected: question.answer, offBy: round(diff, 4) };
  }

  function fmt(v, dp) {
    if (!fin(v)) return '—';
    var d = dp === undefined ? 2 : dp;
    return v.toFixed(d);
  }

  return { vernier: vernier, micrometer: micrometer, correctZero: correctZero, makeQuestion: makeQuestion, checkAnswer: checkAnswer, fmt: fmt };
});
