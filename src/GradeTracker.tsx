import ResponsiveNav from "./ResponsiveNav";
import "./GradeTracker.css";

const folder = "/grade-tracker/";
const walkthrough = folder + "grade-tracker-walkthrough.mp4";
const captions = folder + "grade-tracker-captions.vtt";
const preview = folder + "grade-tracker-preview.webp";

export default function GradeTracker() {
  return (
    <div className="poster-site-shell grade-tracker-page">
      <a className="poster-skip-link" href="#tracker-main">Skip to main content</a>
      <header className="poster-site-header poster-hero">
        <div className="poster-topbar poster-wrap">
          <a className="poster-brand" href="/"><span className="poster-brand-mark">AQR</span><span className="poster-brand-name">Applied Quantitative Reasoning</span></a>
          <ResponsiveNav className="poster-topnav" ariaLabel="Site navigation">
            <a href="/">Home</a><a href="/why-aqr">Why AQR</a><a href="/course-overview">Course Overview</a><a href="/resources">Resources</a><a href="/grade-tracker" aria-current="page">Grade Tracker</a>
          </ResponsiveNav>
        </div>
      </header>
      <main id="tracker-main">
        <section className="grade-tracker-hero">
          <div className="poster-wrap grade-tracker-hero-grid">
            <div>
              <p className="poster-kicker">Public classroom resource</p>
              <h1>Grade Tracker: Know your grade. Plan your next move.</h1>
              <p className="grade-tracker-lead">A free, downloadable grade tracker spreadsheet that helps students see what they have earned, test realistic what-if grades, and make better decisions about their learning.</p>
              <div className="poster-file-actions grade-tracker-actions"><a href="/grade-tracker/aqr-grade-tracker.xlsx" download>Download grade tracker (.xlsx)</a><a href="/grade-tracker/aqr-grade-tracker-field-guide.pdf" download>Download field guide (PDF)</a></div>
              <p className="grade-tracker-small">Blank practice template · Excel or Google Sheets · No sign-in or student records required</p>
            </div>
            <div className="grade-tracker-video-card">
              <video controls preload="metadata" poster={preview} playsInline width={1280} height={720} aria-label="AQR Grade Tracker walkthrough video">
                <source src={walkthrough} type="video/mp4" />
                <track kind="captions" src={captions} srcLang="en" label="English" />
                Your browser does not support video playback.
              </video>
              <div className="grade-tracker-video-caption"><strong>Watch the Grade Tracker walkthrough</strong><span>3:10 · AI-narrated classroom example</span></div>
            </div>
          </div>
        </section>
        <section className="poster-section poster-section-silver" aria-labelledby="why-tracker">
          <div className="poster-wrap">
            <div className="poster-section-head poster-section-head-dark">
              <h2 id="why-tracker">A grade calculator that teaches decision-making</h2>
              <p>Most grade calculators tell students where they stand. AQR's grade tracker helps them think about where they're going. The spreadsheet distinguishes actual evidence from assumptions, models the effect of different choices, and makes the cost of a missed opportunity visible.</p>
            </div>
            <div className="grade-tracker-concepts">
              <article><h3>Reality</h3><p>Enter earned points, not percentages. Leave future work blank; enter confirmed zeros when appropriate.</p></article>
              <article><h3>What If</h3><p>Predict realistically. Change assumptions when assignments close or correction opportunities disappear.</p></article>
              <article><h3>Next move</h3><p>Compare the net improvement from realistic choices. Use the tracker to decide what to work on next.</p></article>
            </div>
            <blockquote className="grade-tracker-quote">A spreadsheet filled with well-meaning lies is useless.</blockquote>
          </div>
        </section>
        <section className="poster-section" aria-labelledby="try-tracker">
          <div className="poster-wrap grade-tracker-example">
            <div>
              <h2 id="try-tracker">Try the grade tracker with an example</h2>
              <p>The downloadable example uses AQR's 4,000-point quarter: eight Catchers worth 320 each (best five count), four 150-point Formatives, and six 300-point Summatives. It also includes separate bonus columns.</p>
              <p>Start by predicting half the normal points for every assignment, assuming every assignment will be submitted. Notice that completing the final feedback survey earns 320 points in this example. Then enter two actual results and account for a missed assignment. Look at how the forecast changes.</p>
              <p>This is a model from a real high school classroom, not a universal grading policy. Adapt the rules and point values to your own course.</p>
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
            <h2 id="tracker-use">How to use the free grade tracker template</h2>
            <ol><li>Download the blank spreadsheet. Open in Excel or upload and open as a personal copy in Google Sheets.</li><li>Follow the video and public field guide using the fictional scores. The walkthrough references the AQR classroom; public visitors can use the downloads here instead.</li><li>Keep actual grades separate from predictions. Match predictions to actual scores when work is finished.</li><li>Compare two possible next actions. Check the assumptions before trusting the result.</li></ol>
            <p>All downloads are independent public copies. Editing your own workbook cannot change the hosted copy, classroom master, or official grades. Nothing you type in the spreadsheet is submitted to AQR.</p>
            <div className="poster-file-actions grade-tracker-actions"><a href="/grade-tracker/aqr-grade-tracker.xlsx" download>Download the grade tracker</a><a href="/grade-tracker/aqr-grade-tracker-field-guide.pdf" download>Download the illustrated instructions</a></div>
          </div>
        </section>
      </main>
      <footer className="aqr-footer"><div className="aqr-wrap aqr-footer-inner"><p>© 2026 Applied Quantitative Reasoning · Vista PEAK Prep · <a className="site-footer-link" href="/resources">Explore public resources</a> · <a className="site-footer-link" href="/contact">Contact</a></p></div></footer>
    </div>
  );
}
