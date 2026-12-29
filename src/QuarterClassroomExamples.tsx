import { quarterClassroomExamples, type PublicQuarterKey } from "./quarterClassroomExamples";
import "./QuarterClassroomExamples.css";

function DocumentTable({ caption, headers, rows, checklist = false }: {
  caption: string;
  headers: string[];
  rows: string[][];
  checklist?: boolean;
}) {
  return (
    <div className="classroom-example-scroll" role="region" aria-label={caption + ", scroll horizontally if needed"} tabIndex={0}>
      <table className="classroom-example-table">
        <caption>{caption}</caption>
        <thead><tr>{headers.map((header, index) => <th key={header} scope="col">{checklist && index === 0 ? "Assignment (submission box shown blank)" : header}</th>)}</tr></thead>
        <tbody>{rows.map((row) => (
          <tr key={row[0]}>
            <th scope="row">{checklist && <span className="classroom-example-checkbox" aria-hidden="true">□ </span>}{row[0]}</th>
            {row.slice(1).map((cell, index) => <td key={index}>{cell}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function BlankCell() {
  return <span className="aqr-visually-hidden">Blank — no entry</span>;
}

export default function QuarterClassroomExamples({ quarter }: { quarter: PublicQuarterKey }) {
  const example = quarterClassroomExamples[quarter];
  const tracker = example.tracker;
  return (
    <section className="quarter-section quarter-section-black classroom-examples" id="classroom-examples" aria-labelledby="classroom-examples-title">
      <div className="quarter-wrap">
        <div className="quarter-section-head">
          <p className="quarter-section-kicker">{example.year} · {example.status}</p>
          <h2 id="classroom-examples-title">What students see in {example.quarter}</h2>
          <p>{example.intro} These read-only examples show the roadmap, assignment checklist, and blank grade and assignment tracker. Students receive their own materials and submit work in Google Classroom; official grades are in Infinite Campus.</p>
          <p>{example.calendarNote}</p>
        </div>
        <div className="classroom-example-documents">
          <details className="classroom-example-document">
            <summary>Course roadmap</summary>
            <div className="classroom-example-body">
              <h3>{example.quarter} roadmap · {example.year}</h3>
              <p>{example.question}</p>
              <h4>Path through the quarter</h4>
              <ol className="classroom-example-path">{example.path.map((step) => <li key={step.title}><strong>{step.title}</strong> — {step.description}</li>)}</ol>
              <h4>Lesson sequence</h4>
              <DocumentTable caption={example.quarter + " lesson sequence"} headers={example.lessonHeaders} rows={example.lessons} />
              <h4>Quarter shape</h4>
              <dl className="classroom-example-shape">{example.shape.map((step) => <div key={step.meetings}><dt>{step.meetings}</dt><dd>{step.description}</dd></div>)}</dl>
            </div>
          </details>
          <details className="classroom-example-document">
            <summary>Assignment checklist</summary>
            <div className="classroom-example-body">
              <h3>{example.quarter} assignment checklist · {example.year}</h3>
              <p>{example.checklistNote}</p>
              {example.checklist.some(row => row.some(cell => cell.includes("*"))) && <p>* Tentative date or window; confirm in Google Classroom.</p>}
              <DocumentTable caption={example.quarter + " classroom checklist, unfilled public example"} headers={example.checklistHeaders} rows={example.checklist} checklist />
            </div>
          </details>
          <details className="classroom-example-document">
            <summary>Blank grade and assignment tracker</summary>
            <div className="classroom-example-body">
              <h3>{tracker.title}</h3>
              <p>{example.gradeNote}</p>
              <p>The score cells are intentionally blank. No student information is shown, and this is a read-only example, not a working or submitted tracker.</p>
              <div className="classroom-example-scroll" role="region" aria-label={example.quarter + " grade tracker, scroll horizontally if needed"} tabIndex={0}>
                <table className="classroom-example-table classroom-example-tracker">
                  <caption>{example.quarter} grade tracker — read-only blank score cells</caption>
                  <colgroup><col /></colgroup>
                  {tracker.groups.map((group) => <colgroup key={group.title} span={group.columns} />)}
                  <thead>
                    <tr><th scope="col" rowSpan={2}>Assignment</th>{tracker.groups.map((group) => <th key={group.title} scope="colgroup" colSpan={group.columns}>{group.title}</th>)}</tr>
                    <tr>{tracker.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Max points</th>{tracker.maximum.map((maximum, index) => <td key={tracker.columns[index]}>{maximum}</td>)}</tr>
                    {[{label:"1 · REALITY", cells:tracker.reality}, {label:"2 · WHAT IF", cells:tracker.whatIf}].map((row) => (
                      <tr key={row.label} className="classroom-example-empty"><th scope="row">{row.label}</th>{row.cells.map((cell, index) => <td key={tracker.columns[index]}>{cell === null ? <BlankCell /> : cell}</td>)}</tr>
                    ))}
                    {tracker.dateRows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{row.cells.map((cell, index) => <td key={tracker.columns[index]}>{cell ?? <BlankCell />}</td>)}</tr>)}
                  </tbody>
                </table>
              </div>
              <h4>At a glance</h4>
              <dl className="classroom-example-totals">
                {tracker.atAGlance.map((label) => <div key={label}><dt>{label}</dt><dd>—</dd></div>)}
              </dl>
              <h4>How the classroom tracker works</h4>
              <ul className="classroom-example-path">{tracker.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
