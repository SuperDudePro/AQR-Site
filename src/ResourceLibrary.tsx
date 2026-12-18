import ResponsiveNav from "./ResponsiveNav";
import { useMemo, useState } from "react";
import { publishedPosterTypes } from "./posterData";

const coreResources = [
  { title: "What Is AQR Math?", kind: "Course page", href: "/why-aqr", summary: "A plain-language explanation of Applied Quantitative Reasoning, what students do in AQR class, and why it is a serious fourth-year math pathway." },
  { title: "Why AI?", kind: "Course page", href: "/why-ai", summary: "AQR's position on using AI without surrendering student understanding, judgment, or responsibility." },
  { title: "Course Overview", kind: "Course page", href: "/course-overview", summary: "The year structure, major projects, focus windows, tools, and expectations." },
  { title: "2026–27 Course Syllabus", kind: "Course information", href: "https://appliedquantitativereasoning.com/syllabus.html", summary: "Student-facing AQR syllabus with grading, Weekly Catchers, technology, attendance, tardy, cell phone, revision, materials, and course expectations." },
  { title: "Student Guide", kind: "Student resource", href: "/student-guide", summary: "Classroom routines, progress expectations, responsible tool use, discussion norms, language support, and getting help." },
  { title: "Free Grade Tracker Spreadsheet", kind: "Classroom tool", href: "/grade-tracker", summary: "Explore the AQR grade tracker, download the spreadsheet and field guide, watch a video tutorial, and learn how what-if grade calculations support honest decision-making." },
  { title: "Data Detective Lab", kind: "Student practice", href: "/data-detective", summary: "Solve four fictional data cases: missing versus zero, misleading chart axes, unusual values and comparing groups fairly. Includes feedback and an evidence summary." },
  { title: "Vocabulary Arcade", kind: "Student practice", href: "/vocabulary/arcade", summary: "Practice core and Quarter 1–4 words through Quick Quiz, Match Pairs, and Mystery Word; keep one combined practice session." },
  { title: "AQR Vocabulary", kind: "Student resource", href: "/vocabulary", summary: "Core AQR language and Quarter 1 through Quarter 4 vocabulary sections using one consistent entry format." },
  { title: "Quarter 1 — Know Yourself", kind: "Quarter", href: "/quarter-1", summary: "Learner profile, personalized support, measurement, misleading claims, and revision." },
  { title: "Quarter 2 — Track Yourself", kind: "Quarter", href: "/quarter-2", summary: "Self-tracking, surveys, data displays, claims, sampling, bias, and causation." },
  { title: "Quarter 3 — Build a Decision Tool", kind: "Quarter", href: "/quarter-3", summary: "Criteria, tradeoffs, assumptions, weighting, risk, cost, uncertainty, and testing." },
  { title: "Quarter 4 — Don’t Get Played", kind: "Quarter", href: "/quarter-4", summary: "Claims, evidence, source trust, misleading displays, and practical skepticism." },
  { title: "All Classroom Posters", kind: "Poster collection", href: "/classroom-posters/all", summary: "Every finished AQR poster design in one place." },
];

export default function ResourceLibrary() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const resources = useMemo(() => [
    ...coreResources,
    ...publishedPosterTypes.map((type) => ({ title: type.title, kind: "Poster category", href: `/classroom-posters/${type.slug}`, summary: `${type.summary} ${type.audienceUse}` })),
    ...publishedPosterTypes.flatMap((type) => type.posters.map((poster) => ({ title: poster.title, kind: "Poster", href: `/classroom-posters/${type.slug}`, summary: `${type.title}. ${poster.alt}` }))),
  ], []);
  const normalizedQuery = query.trim().toLowerCase();
  const matches = resources.filter((resource) => {
    const searchable = `${resource.title} ${resource.kind} ${resource.summary}`.toLowerCase();
    return (!normalizedQuery || searchable.includes(normalizedQuery)) && (kind === "all" || resource.kind === kind);
  });
  const kinds = [...new Set(resources.map((resource) => resource.kind))];

  return (
    <div className="poster-site-shell">
      <a className="poster-skip-link" href="#resource-main-content">Skip to main content</a>
      <header className="poster-site-header poster-hero"><div className="poster-topbar poster-wrap"><a className="poster-brand" href="/"><span className="poster-brand-mark">AQR</span><span className="poster-brand-name">Applied Quantitative Reasoning</span></a><ResponsiveNav className="poster-topnav" ariaLabel="Resource navigation"><a href="/">Home</a><a href="/why-ai">Why AI?</a><a href="/course-overview">Course Overview</a><a href="/student-guide">Student Guide</a><a href="/vocabulary">Vocabulary</a><a href="/classroom-posters">Posters</a><a href="/resources" aria-current="page">Resources</a></ResponsiveNav></div></header>
      <main className="poster-page" id="resource-main-content">
        <section className="poster-hero poster-hero-main"><div className="poster-wrap poster-hero-inner"><p className="poster-kicker">Resource Finder</p><h1>Find the AQR page, idea, or poster you need.</h1><p className="poster-hero-lead">Search across course pages, the Student Guide, vocabulary, quarter plans, poster categories, and every finished poster title.</p></div></section>
        <section className="poster-section poster-section-silver" aria-labelledby="resource-results-title"><div className="poster-wrap"><div className="poster-section-head poster-section-head-dark"><p className="poster-section-kicker">Search and filter</p><h2 id="resource-results-title">{matches.length} matching resource{matches.length === 1 ? "" : "s"}</h2></div>
          <div className="poster-back-link" style={{ alignItems: "end", flexWrap: "wrap", marginBottom: "2rem" }}><label><span className="poster-card-kicker">Words</span><input aria-label="Search AQR resources" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Sampling, AI, tradeoffs…" /></label><label><span className="poster-card-kicker">Type</span><select aria-label="Filter resource type" value={kind} onChange={(event) => setKind(event.target.value)}><option value="all">All resource types</option>{kinds.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div>
          {matches.length === 0 && <p role="status">No resources match your search. Try different words or choose All resource types.</p>}
          <ul className="poster-type-grid" role="list">{matches.map((resource) => <li className="poster-type-list-item" key={`${resource.kind}-${resource.title}-${resource.href}`}><a className="poster-type-card" href={resource.href}><div className="poster-type-copy"><p className="poster-card-kicker">{resource.kind}</p><h3>{resource.title}</h3><p>{resource.summary}</p><span className="poster-card-link">Open resource</span></div></a></li>)}</ul>
        </div></section>
      </main>
      <footer className="poster-footer"><div className="poster-wrap poster-footer-inner"><p>© 2026 Applied Quantitative Reasoning • <span className="site-footer-school">Vista PEAK Prep</span></p></div></footer>
    </div>
  );
}
