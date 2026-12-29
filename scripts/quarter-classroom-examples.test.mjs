import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { quarterClassroomExamples as examples } from "../src/quarterClassroomExamples.ts";

test("only Q2 archive and Q3 planned examples; dates and year stay distinct", () => {
  assert.deepEqual(Object.keys(examples), ["q2", "q3"]);
  const { q2, q3 } = examples;
  assert.equal(q2.year, "2026–27");
  assert.equal(q3.year, "2026–27");
  assert.match(q2.status, /Completed/);
  assert.match(q2.calendarNote, /December 18, 2026/);
  assert.ok(q2.lessons.some((row) => row[1] === "Dec 7–17"));
  assert.match(q3.status, /Pre-launch.*planned.*TBD/);
  assert.match(q3.calendarNote, /January 11–12, 2027/);
  assert.match(q3.calendarNote, /March 11/);
  assert.ok(q3.checklist.some((row) => row[1] === "TBD"));
  assert.match(q3.lessons.find((row) => row[0] === "Q3-02").join(" "), /Team practice first; then complete the independent assessment/);
});

test("blank trackers reconcile raw 4000 points and preserve actual assignment maxima", () => {
  for (const example of Object.values(examples)) {
    const { columns, maximum, reality, whatIf, groups, dateRows } = example.tracker;
    assert.equal(columns.length, maximum.length);
    assert.equal(columns.length, reality.length);
    assert.equal(columns.length, whatIf.length);
    assert.equal(columns.length, groups.reduce((sum, group) => sum + group.columns, 0));
    assert.ok(reality.every((value) => value === null));
    assert.ok(whatIf.every((value) => value === null));
    assert.ok(dateRows.every((row) => row.cells.length === columns.length));
    assert.equal(example.checklist.length, 18);
    const regular = (prefix) => columns.map((col, i) => ({ col, n: maximum[i] })).filter(({ col }) => new RegExp(`^${prefix}\\d+$`).test(col)).map(({ n }) => n);
    const catchers = regular("C");
    const form = regular("F");
    const summ = regular("S");
    assert.deepEqual(catchers, [320,320,320,320,320,320,320,320]);
    assert.deepEqual(form, [150,150,150,150]);
    assert.equal(summ.length, 6);
    assert.equal(catchers.slice(0,5).reduce((a,b)=>a+b) + form.reduce((a,b)=>a+b) + summ.reduce((a,b)=>a+b), 4000);
    assert.match(example.gradeNote, /raw.point/i);
    assert.match(example.gradeNote, /40%.*15%.*45%/);
  }
  assert.deepEqual(examples.q2.checklistHeaders, ["Assignment", "Scheduled", "Closed by"]);
  const closedBy = examples.q2.tracker.dateRows.find((row) => row.label === "Closed by");
  for (const row of examples.q2.checklist) {
    const code = row[0].split(" · ")[0];
    const cutoff = /^[CF][1-4]$/.test(code) ? "Dec 7" : "Dec 18";
    assert.equal(row[2], cutoff);
    assert.equal(closedBy.cells[examples.q2.tracker.columns.indexOf(code)], cutoff);
  }
  assert.deepEqual(examples.q2.tracker.maximum.slice(-6), [250,300,300,300,250,400]);
  assert.deepEqual(examples.q3.tracker.maximum.filter((_, i) => examples.q3.tracker.columns[i].startsWith("S") && /^S\d+$/.test(examples.q3.tracker.columns[i])), [300,300,300,300,300,300]);
  for (const col of ["Learning process bonus", "Formative bonus", "Summative bonus"]) {
    assert.equal(examples.q3.tracker.maximum[examples.q3.tracker.columns.indexOf(col)], 0, "Bonus column adds no possible points");
  }
  assert.ok(examples.q3.tracker.dateRows.every((row) => row.cells.every((value) => value === null)));
});

test("public data excludes live classroom/drive links, assessment scenarios, and private artifacts", () => {
  const publicText = JSON.stringify(examples);
  assert.doesNotMatch(publicText, /https?:\/\/|www\.|@[-\w.]+\.[a-z]{2,}|classroom\.google|drive\.google|docs\.google|sourceSnapshotDate|sheetValues|answer key/i);
  assert.doesNotMatch(JSON.stringify(examples.q3), /Maker Club|Maya/i, "Upcoming assessment scenarios are not public");
  assert.ok(examples.q2.checklist.some((row) => row[0] === "F3 · The Cedar Valley Data Investigation"), "Retain actual completed Q2 assignment title");
  const source = readFileSync(new URL("../src/QuarterClassroomExamples.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /<(?:iframe|input|textarea|form)\b|href=|contentEditable|dangerouslySetInnerHTML/);
  assert.match(source, /Google Classroom.*Infinite Campus/s);
  assert.match(source, /<details[\s>]/);
  assert.match(source, /<caption>/);
  assert.match(source, /scope="colgroup"/);
  assert.match(source, /tabIndex=\{0\}/);
});
