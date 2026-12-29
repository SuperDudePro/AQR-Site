import PrimaryNav from "./PrimaryNav";
import "./GradeTracker.css";
import { GRADE_TRACKER_YOUTUBE_URL } from "./gradeTrackerVideo";

const folder = "/grade-tracker/";
const preview = folder + "grade-tracker-preview.webp";

export default function GradeTracker() {
  return (
    <div className="poster-site-shell grade-tracker-page">
      <a className="poster-skip-link" href="#tracker-main">Skip to main content</a>
      <header className="poster-site-header poster-hero">
        <div className="poster-topbar poster-wrap">
          <a className="poster-brand" href="/"><span className="poster-brand-mark">AQR</span><span className="poster-brand-name">Applied Quantitative Reasoning</span></a>
          <PrimaryNav className="poster-topnav" ariaLabel="Site navigation" />
        </div>
      </header>
      <main id="tracker-main">
        <section className="grade-tracker-hero">
          <div className="poster-wrap grade-tracker-hero-grid">
            <div>
              <p className="poster-kicker">Student progress in AQR</p>
              <h1>How AQR tracks student progress</h1>
              <p className="grade-tracker-lead">Students use a grade and assignment tracker to see what they have earned, test realistic what-if grades, and decide what to work on next. This page shows how that works.</p>
              <p className="grade-tracker-small">Current AQR students receive their assigned tracker and instructions in Google Classroom. Official grades are recorded in Infinite Campus.</p>
              <p className="grade-tracker-lead">See the classroom examples: <a href="/quarter-2#classroom-examples">Quarter 2 (completed)</a> and <a href="/quarter-3#classroom-examples">Quarter 3 (planned)</a>.</p>
            </div>
            <a className="grade-tracker-video-card" href={GRADE_TRACKER_YOUTUBE_URL} aria-label="Watch the AQR Grade Tracker walkthrough on YouTube">
              <div className="grade-tracker-video-thumbnail">
                <img src={preview} width={1280} height={720} alt="" />
                <span className="grade-tracker-video-play" aria-hidden="true" />
              </div>
              <div className="grade-tracker-video-caption"><strong>Watch the Grade Tracker walkthrough on YouTube</strong><span>3:10 · AI-narrated classroom example</span></div>
            </a>
          </div>
        </section>
        <section className="poster-section poster-section-silver" aria-labelledby="why-tracker">
          <div className="poster-wrap">
            <div className="poster-section-head poster-section-head-dark">
              <h2 id="why-tracker">A grade calculator that teaches decision-making</h2>
              <p>Most grade calculators tell students where they stand. AQR's grade tracker helps them think about where they're going. The spreadsheet distinguishes actual evidence from assumptions, models the effect of different choices, and makes the cost of a missed opportunity visible.</p>
            </div>
            <div className="grade-tracker-concepts">
              <article><h3>Reality</h3><p>Verify earned scores in Classroom and check official grades in Infinite Campus. Enter earned points, not percentages. Leave unknown scores blank; enter confirmed zeros when appropriate.</p></article>
              <article><h3>What If</h3><p>Predict realistically. Change assumptions when assignments close or correction opportunities disappear.</p></article>
              <article><h3>Next move</h3><p>Compare the realistic net improvement of available tasks. Submit and verify your work, then update REALITY when the score posts.</p></article>
            </div>
            <blockquote className="grade-tracker-quote">A spreadsheet filled with well-meaning lies is useless.</blockquote>
          </div>
        </section>
        <section className="poster-section" aria-labelledby="try-tracker">
          <div className="poster-wrap grade-tracker-example">
            <div>
              <h2 id="try-tracker">A worked example from AQR</h2>
              <p>The public sample models a 4,000-point quarter: eight Catchers worth 320 each (best five count), four 150-point Formatives, and six 300-point Summatives. It also includes separate bonus columns.</p>
              <p>Start by predicting half the normal points for every assignment, assuming every assignment will be submitted. Notice that completing the final feedback survey earns 320 points in this example. Then enter two actual results and account for a missed assignment. Look at how the forecast changes.</p>
              <p>This example illustrates the tracker’s approach, not the current quarter’s assignment list or an official grade.</p>
            </div>
            <div className="grade-tracker-table-wrap">
              <table><caption>One continuous example — invented scores</caption><thead><tr><th scope="col">Scenario</th><th scope="col">Points earned</th><th scope="col">Forecast</th></tr></thead><tbody>
                <tr><th scope="row">50% starting assumptions</th><td>0</td><td>50.00%</td></tr>
                <tr><th scope="row">C8 forecast: 320</th><td>0</td><td>54.00%</td></tr>
                <tr><th scope="row">F1: 120; C1: 300</th><td>420</td><td>58.63%</td></tr>
                <tr><th scope="row">F2 closes unsubmitted</th><td>420</td><td>56.75%</td></tr>
              </tbody></table>
              <p>After F1 and C1, 420 points represent 10.5% of the full quarter and 89.36% of entered work. Neither is the official gradebook grade.</p>
            </div>
          </div>
        </section>
        <section className="poster-section poster-section-silver" aria-labelledby="tracker-use">
          <div className="poster-wrap grade-tracker-use">
            <h2 id="tracker-use">Explore the optional blank practice example</h2>
            <p>The generic spreadsheet and field guide below illustrate the tracking method independently of quarter assignments. They are not the files currently distributed in class.</p>
            <div className="poster-file-actions grade-tracker-actions"><a href="/grade-tracker/aqr-grade-tracker.xlsx" download>Download grade tracker (.xlsx)</a><a href="/grade-tracker/aqr-grade-tracker-field-guide.pdf" download>Download field guide (PDF)</a></div>
            <details>
              <summary>Read the field guide in accessible text</summary>
              <h3>Know your grade. Plan your next move.</h3>
              <p>Use invented scores for practice. Make a personal copy in Excel or Google Sheets; edits cannot change the hosted file. Use official scores and teacher deadlines in your own class.</p>
              <ol><li>Start WHAT IF (row 7) at half each regular maximum: Catcher 160 of 320 (best five of eight), Formative 75 of 150 (four), Summative 150 of 300 (six). Leave REALITY (row 6) blank until confirmed. Enter points, not percentages. The 4,000-point quarter includes 1,600 Catcher, 600 Formative and 1,800 Summative points; initial forecast is 2,000 (50%), not guaranteed credit.</li><li>Change C8 to 320 for genuine feedback submission regardless of opinions. Forecast: 2,160 points (54%).</li><li>Enter F1 = 120 and C1 = 300 in REALITY; match WHAT IF when finished. Higher predictions require available corrections and realistic improvement. Banked: 420; forecast: 2,345 (58.63%). Earned points are 10.5% of the full quarter or 420/470 = 89.36% of entered work, not the official grade.</li><li>If F2 closes unsubmitted, enter confirmed zero and change WHAT IF from 75 to 0. Forecast: 2,270 (56.75%). Blank is not zero; predictions cannot reopen assignments.</li><li>Compare next moves: improving a 240-point Summative to 270 adds 30; replacing a counted 200-point Catcher with 320 adds 120 if it enters the best five. Consider time, learning, deadlines and net points. Never invent or double-count separate bonus points.</li></ol>
              <p>A spreadsheet filled with well-meaning lies is useless.</p>
            </details>
            <p className="grade-tracker-small">Public blank example and field guide · Excel or Google Sheets · No student records</p>
            <ol><li>Download the blank spreadsheet. Open in Excel or upload and open as a personal copy in Google Sheets.</li><li>Follow the YouTube walkthrough and public field guide using the fictional scores.</li><li>Keep actual grades separate from predictions. Match predictions to actual scores when work is finished.</li><li>Compare two possible next actions. Check the assumptions before trusting the result.</li></ol>
            <p>These are independent public examples, not live classroom trackers. Editing a copy cannot change the classroom master or official grades. Current students use the assigned files in Google Classroom.</p>
          </div>
        </section>
      </main>
      <footer className="aqr-footer"><div className="aqr-wrap aqr-footer-inner"><p>© 2026 Applied Quantitative Reasoning · Vista PEAK Prep · <a className="site-footer-link" href="/resources">Explore public resources</a> · <a className="site-footer-link" href="/contact">Contact</a></p></div></footer>
    </div>
  );
}
