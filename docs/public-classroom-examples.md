# Annual public classroom example refresh

The public Q2 and Q3 examples are maintained as static, read-only documents in
`src/quarterClassroomExamples.ts`, rendered on the existing quarter pages.
They are course transparency examples, never a distribution or submission path.
Google Classroom provides live assignments, instructions, and student trackers;
Infinite Campus is the official grade record.

At each school-year refresh:

1. Check the actual student-facing roadmap, assignment checklist, and blank tracker.
   Preserve verified titles, point maxima, legitimate dates or planned windows, and
   overall tracker structure. Do not infer dates from draft documents.
2. Separate completed/archival materials from planned/current materials; label the
   school year, snapshot status, and any TBD dates. Distinguish scheduled meetings,
   actual final work cutoffs, and assignment due dates.
3. Review all visible text and bundled source for student information, identifiers,
   grades, live Classroom/Drive links, assessment prompts or upcoming scenario names, and
   hidden/internal metadata. Publish only a stripped read-only representation;
   keep score and prediction cells empty. Do not imply illustrative raw-point
   shares are district gradebook category weights.
4. Replace the annual examples rather than adding extra menus/resources. Keep Q1
   unfilled for 2026–27; there is no backfill planned. Keep the generic downloadable
   grade tracker an optional independent sample, not the current classroom file.
5. Run `npm run test:classroom-examples`, `npm run build`, and the vocabulary/session
   browser smoke test (`npm run test:vocabulary`). Review the rendered Q2/Q3 examples
   on desktop and mobile, and verify that Grade Tracker's in-page links work.

The current Q2 archive distinguishes scheduled final classes on Dec 17 from the
regular-work closure on Dec 18. Q3 is a pre-launch plan beginning regular
instruction Jan 11 and working toward Mar 11, with remaining dates TBD.
