import PrimaryNav from "./PrimaryNav";
import "./StudentGuide.css";

const sections = [
  {
    id: "ready",
    number: "01",
    title: "Be ready and follow the room",
    lead: "AQR should feel predictable. Students should know where to look, what to do first, and how to get moving without waiting for a private explanation.",
    items: [
      "Bring the materials and charged device needed for the day.",
      "Use the First Five to get seated, get set up, and get ready. The First Five is setup time, not the day’s lesson.",
      "Use the day’s Slides, Daily Brief, and Google Classroom materials as the lesson path.",
      "Open the posted examples, files, forms, and submission links when the Slides or Daily Brief direct you there.",
      "Follow school policy for phones and tardies.",
      "Close class by saving work, submitting visible evidence, and completing the exit routine.",
    ],
  },
  {
    id: "progress",
    number: "02",
    title: "Do real work and show progress",
    lead: "AQR rewards demonstrated reasoning, completed assessments, honest evidence, and improvement through feedback. Waiting for a perfect project is not a substitute for submitting the assigned work.",
    items: [
      "Complete the assessments and checkpoints assigned in Google Classroom; use the Daily Brief and the assigned grade and assignment tracker to see what comes next.",
      "Verify earned scores in Google Classroom and check official grades in Infinite Campus. Enter earned points in REALITY and honest forecasts in WHAT IF; leave unknown scores blank until verified.",
      "Compare available tasks by realistic improvement and learning value. Submit and verify your work, then update REALITY when the score posts.",
      "Submit partial but real work instead of disappearing when the full task is not finished.",
      "Use screenshots, drafts, tables, notes, prototypes, and short explanations as proof of progress.",
      "Use the Learning Catcher to show honest evidence of your work and progress.",
      "Revise after feedback, testing, or a conference.",
      "Use Gemini and other tools for help, not as a replacement for your decisions or explanations.",
      "Keep responsibility for the sources, numbers, claims, and final work you submit.",
    ],
  },
  {
    id: "ai",
    number: "03",
    title: "Use AI to learn — not to avoid thinking",
    lead: "AI is allowed in AQR because learning how to use powerful tools responsibly is part of the course. The student must still understand, check, explain, and defend the work.",
    items: [
      "Use AI to get another explanation, organize information, brainstorm approaches, recall a method, test an idea, revise, or get unstuck.",
      "Do not submit AI-produced work that you cannot explain, check, defend, or use again.",
      "Stay responsible for every source, number, claim, assumption, choice, and conclusion in the work you submit.",
      "Be ready to explain why you chose an approach, where a number came from, what changed, and what the result means.",
      "Helping you gain understanding is allowed. Doing the thinking for you is failing.",
    ],
  },
  {
    id: "support",
    number: "04",
    title: "Think, talk, and get support",
    lead: "Students are expected to contribute ideas, listen closely, ask questions, and use the supports that make rigorous work accessible.",
    items: [
      "Restate or summarize another person’s thinking before adding your own.",
      "Agree, disagree, question, or extend an idea with a reason.",
      "Use the vocabulary, sentence starters, visuals, models, translations, and organizers provided.",
      "Respond through writing, speaking, visuals, tables, screenshots, or digital artifacts when the task allows it.",
      "When you get stuck, use the help resources linked in Google Classroom for the current lesson. Your classroom work stays your responsibility.",
      "If you are still stuck, ask for a conference, model, chunked next step, or clarification before giving up.",
      "Use extension choices to deepen the reasoning, not just add decoration.",
    ],
  },
  {
    id: "graduation",
    number: "05",
    title: "Math graduation option and course credit",
    lead: "Demonstrating the district's math graduation competency is distinct from earning math course credits or recovering credit.",
    items: [
      "The district-approved AQR Quarter 1 performance task provides a Mathematics Menu of Options pathway. Regular Quarter 2–4 assessments and credit recovery should not be assumed to satisfy that separate requirement.",
      "For the approved performance task, the documented C-level (70%) threshold and separate Infinite Campus recording are required. Passing the AQR course alone is not a Menu of Options record.",
      "For current credit recovery options and procedures, students should follow school guidance or consult their teacher or counselor.",
    ],
  },
];

export default function StudentGuide() {
  return (
    <div className="guide-site-shell">
      <a className="guide-skip-link" href="#guide-main-content">Skip to main content</a>
      <header className="guide-site-header">
        <div className="guide-topbar guide-wrap">
          <a className="guide-brand" href="/"><span className="guide-brand-mark">AQR</span><span className="guide-brand-name">Applied Quantitative Reasoning</span></a>
          <PrimaryNav className="guide-topnav" ariaLabel="Student Guide navigation" currentPath="/student-guide" />
        </div>
      </header>

      <main id="guide-main-content">
        <section className="guide-hero">
          <div className="guide-wrap guide-hero-inner">
            <p className="guide-kicker">Student Guide</p>
            <h1>How to work, make progress, and get support in AQR.</h1>
            <p className="guide-hero-lead">A public look at the routines, supports, and expectations that make AQR predictable. Students receive their current assignments, course materials, and submission instructions through Google Classroom; official grades are recorded in Infinite Campus.</p>
            <p className="guide-hero-lead">Looking for a course page, quarter plan, vocabulary, or classroom poster? <a href="/resources">Find it in the AQR Resource Finder</a>.</p>
            <nav className="guide-jump-links" aria-label="Jump to a guide section">
              {sections.map((section) => <a key={section.id} href={`#${section.id}`}>{section.number} {section.title}</a>)}
            </nav>
          </div>
        </section>

        <section className="guide-principles">
          <div className="guide-wrap guide-principles-grid">
            <article><strong>Predictable</strong><span>Know where to look and what happens next.</span></article>
            <article><strong>Belonging</strong><span>Your ideas and perspective are part of the work.</span></article>
            <article><strong>Supported</strong><span>Use scaffolds that help you reach the real task.</span></article>
          </div>
        </section>

        {sections.map((section, index) => (
          <section key={section.id} id={section.id} className={`guide-section ${index % 2 === 0 ? "guide-section-silver" : "guide-section-black"}`} aria-labelledby={`${section.id}-title`}>
            <div className="guide-wrap guide-section-grid">
              <div className="guide-section-copy">
                <p className="guide-section-number">{section.number}</p>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                <p>{section.lead}{section.id === "progress" && <> See <a href="/grade-tracker">how AQR tracks progress</a>, with blank public examples of the materials students use.</>}</p>
              </div>
              <ul className="guide-checklist">
                {section.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </section>
        ))}

        <section className="guide-policy-note" aria-labelledby="guide-policy-title">
          <div className="guide-wrap guide-policy-card">
            <p className="guide-kicker">Schoolwide consistency</p>
            <h2 id="guide-policy-title">AQR follows school policy for phones and tardies.</h2>
          </div>
        </section>
      </main>

      <footer className="guide-footer"><div className="guide-wrap"><p>© 2026 Applied Quantitative Reasoning • <span className="site-footer-school">Vista PEAK Prep</span></p></div></footer>
    </div>
  );
}
