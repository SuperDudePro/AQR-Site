import PrimaryNav from "./PrimaryNav";
import "./ResourceLibrary.css";
import { useState } from "react";

const coreResources = [
  { group: "Course information", title: "What Is AQR Math?", kind: "Course page", href: "/why-aqr", summary: "A plain-language explanation of Applied Quantitative Reasoning, what students do in AQR class, and why it is a serious fourth-year math pathway." },
  { group: "Course information", title: "Why AI?", kind: "Course page", href: "/why-ai", summary: "AQR's position on using AI without surrendering student understanding, judgment, or responsibility." },
  { group: "Course information", title: "Course Overview", kind: "Course page", href: "/course-overview", summary: "The year structure, major projects, focus windows, tools, and expectations." },
  { group: "Course information", title: "2026–27 Course Syllabus", kind: "Course information", href: "https://appliedquantitativereasoning.com/syllabus.html", summary: "Student-facing AQR syllabus with grading, Weekly Catchers, technology, attendance, tardy, cell phone, revision, materials, and course expectations." },
  { group: "Course information", title: "Student Guide", kind: "Student resource", href: "/student-guide", summary: "Classroom routines, progress expectations, responsible tool use, discussion norms, language support, and getting help." },
  { group: "Student tools", title: "Free Grade Tracker Spreadsheet", kind: "Classroom tool", href: "/grade-tracker", summary: "Explore the AQR grade tracker, download the spreadsheet and field guide, watch a video tutorial, and learn how what-if grade calculations support honest decision-making." },
  { group: "Student tools", title: "Data Detective Lab", kind: "Student practice", href: "/data-detective", summary: "Solve four fictional data cases: missing versus zero, misleading chart axes, unusual values and comparing groups fairly. Includes feedback and an evidence summary." },
  { group: "Student tools", title: "Vocabulary Arcade", kind: "Student practice", href: "/vocabulary/arcade", summary: "Practice core and Quarter 1–4 words through Quick Quiz, Match Pairs, and Mystery Word; keep one combined practice session." },
  { group: "Student tools", title: "AQR Vocabulary", kind: "Student resource", href: "/vocabulary", summary: "Core AQR language and Quarter 1 through Quarter 4 vocabulary sections using one consistent entry format." },
  { group: "Quarter plans", title: "Quarter 1 — Know Yourself", kind: "Quarter", href: "/quarter-1", summary: "Learner profile, personalized support, measurement, misleading claims, and revision." },
  { group: "Quarter plans", title: "Quarter 2 — Track Yourself", kind: "Quarter", href: "/quarter-2", summary: "Self-tracking, surveys, data displays, claims, sampling, bias, and causation." },
  { group: "Quarter plans", title: "Quarter 3 — Build a Decision Tool", kind: "Quarter", href: "/quarter-3", summary: "Criteria, tradeoffs, assumptions, weighting, risk, cost, uncertainty, and testing." },
  { group: "Quarter plans", title: "Quarter 4 — Don’t Get Played", kind: "Quarter", href: "/quarter-4", summary: "Claims, evidence, source trust, misleading displays, and practical skepticism." },
  { group: "Classroom materials", title: "Classroom Posters", kind: "Poster collection", href: "/classroom-posters", summary: "Browse the AQR classroom poster collection." },
];

export default function ResourceLibrary() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const resources = coreResources;
  const normalizedQuery = query.trim().toLowerCase();
  const matches = resources.filter((resource) => {
    const searchable = `${resource.title} ${resource.kind} ${resource.summary}`.toLowerCase();
    return (!normalizedQuery || searchable.includes(normalizedQuery)) && (kind === "all" || resource.kind === kind);
  });
  const kinds = [...new Set(resources.map((resource) => resource.kind))];

  const filtering = normalizedQuery !== "" || kind !== "all";
  const sections = filtering ? [{ title: "Matching resources", items: matches }] :
    ["Student tools", "Course information", "Quarter plans", "Classroom materials"].map((title) => ({ title, items: resources.filter((resource) => resource.group === title) }));

  return (
    <div className="poster-site-shell aqr-resource-library">
      <a className="poster-skip-link" href="#resource-main-content">Skip to main content</a>
      <header className="poster-site-header poster-hero"><div className="poster-topbar poster-wrap"><a className="poster-brand" href="/"><span className="poster-brand-mark">AQR</span><span className="poster-brand-name">Applied Quantitative Reasoning</span></a><PrimaryNav className="poster-topnav" ariaLabel="Resource navigation" currentPath="/resources" /></div></header>
      <main className="poster-page" id="resource-main-content">
        <section className="poster-hero poster-hero-main"><div className="poster-wrap poster-hero-inner"><h1>AQR Resources</h1><p className="poster-hero-lead">Course information, student tools, quarter plans, and classroom posters.</p></div></section>
        <section className="poster-section poster-section-silver aqr-resource-section" aria-labelledby="resource-results-title">
          <div className="poster-wrap aqr-resource-wrap">
            <div className="aqr-resource-controls"><label>Search<input aria-label="Search AQR resources" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Sampling, AI, tradeoffs…" /></label><label>Type<select aria-label="Filter resource type" value={kind} onChange={(event) => setKind(event.target.value)}><option value="all">All resource types</option>{kinds.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div>
            <h2 className="aqr-resource-count" id="resource-results-title" aria-live="polite">{matches.length} matching resource{matches.length === 1 ? "" : "s"}</h2>
            {matches.length === 0 && <p role="status">No resources match your search. Try different words or choose All resource types.</p>}
            {sections.filter((section) => section.items.length > 0).map((section) => (
              <div className="aqr-resource-group" key={section.title}>
                {!filtering && <h3>{section.title}</h3>}
                <ul role="list">{section.items.map((resource) => (
                  <li key={resource.href}><a className="aqr-resource-row" href={resource.href}><span className="aqr-resource-title">{resource.title}</span><span className="aqr-resource-summary">{resource.summary}</span><span className="aqr-visually-hidden">Open resource</span></a></li>
                ))}</ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="poster-footer"><div className="poster-wrap poster-footer-inner"><p>© 2026 Applied Quantitative Reasoning • <span className="site-footer-school">Vista PEAK Prep</span></p></div></footer>
    </div>
  );
}

