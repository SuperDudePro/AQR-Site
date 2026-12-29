import PrimaryNav from "./PrimaryNav";
import "./AQR.css";

function AQR() {
  return (
    <div className="aqr-site-shell aqr-home">
      <a className="aqr-skip-link" href="#main-content">Skip to main content</a>
      <header className="aqr-site-header aqr-hero">
        <div className="aqr-topbar aqr-wrap">
          <a className="aqr-brand" href="/">
            <span className="aqr-brand-mark">AQR</span>
            <span className="aqr-brand-name">Applied Quantitative Reasoning</span>
          </a>
          <PrimaryNav className="aqr-topnav" ariaLabel="Primary" />
        </div>
      </header>

      <main className="aqr-page" id="main-content">
        <section className="aqr-hero aqr-hero-main" id="top" aria-labelledby="aqr-home-title">
          <div className="aqr-wrap aqr-hero-inner">
            <p className="aqr-eyebrow">Vista PEAK Prep • 2026–27</p>
            <h1 className="aqr-mark" id="aqr-home-title">
              <span className="aqr-mark-text">AQR</span>
              <span className="aqr-full-name">Applied Quantitative Reasoning</span>
            </h1>
            <h2 className="aqr-lead">Serious fourth-year math for real decisions.</h2>
            <p className="aqr-hero-text">Applied Quantitative Reasoning (AQR) is a modern fourth-year high school math option built around real decisions, real data, real tools, and real communication.</p>
            <div className="aqr-hero-actions" role="group" aria-label="Page actions">
              <a className="aqr-button aqr-button-top" href="/course-overview">Course Overview</a>
              <a className="aqr-home-text-link" href="/resources">Find AQR Resources</a>
            </div>
          </div>
        </section>

        <section className="aqr-home-student" aria-labelledby="aqr-tools-title">
          <div className="aqr-wrap aqr-home-tools">
            <h2 id="aqr-tools-title">Student tools</h2>
            <ul role="list">
              <li><a href="/grade-tracker">Free Grade Tracker</a><p>Track progress and explore what-if grades.</p></li>
              <li><a href="/data-detective">Data Detective Lab</a><p>Practice evaluating data and evidence.</p></li>
              <li><a href="/vocabulary">AQR Vocabulary</a><p>Review terms from each quarter.</p></li>
              <li><a href="/vocabulary/arcade">Play Vocabulary Arcade</a><p>Practice course vocabulary through games.</p></li>
            </ul>
          </div>
        </section>

        <section className="aqr-section aqr-section-silver aqr-home-about" id="why-preview" aria-labelledby="aqr-why-preview-title">
          <div className="aqr-wrap aqr-home-about-inner">
            <div>
              <h2 className="aqr-heading-dark" id="aqr-why-preview-title">A real pathway in modern mathematics.</h2>
              <p>Applied Quantitative Reasoning belongs to the broader world of quantitative reasoning: data, modeling, evidence, uncertainty, decision-making, and practical application.</p>
              <p><a href="/why-ai">Why AI?</a> — using AI without surrendering student understanding, judgment, or responsibility.</p>
            </div>
            <blockquote>“AQR is for students who want mathematics to do something.”</blockquote>
          </div>
        </section>

        <div id="course-overview-preview">
        <section className="aqr-banner-section" aria-labelledby="aqr-banner-title">
          <div className="aqr-wrap aqr-banner-wrap">
            <h2 className="aqr-visually-hidden" id="aqr-banner-title">Course overview visual</h2>
            <div className="aqr-banner-card">
              <picture className="aqr-banner-picture">
                <source type="image/webp" srcSet="/AQR_How_It_Works_Banner-1024.webp 1024w, /AQR_How_It_Works_Banner-1600.webp 1600w, /AQR_How_It_Works_Banner.webp 2048w" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 92vw, 1060px" />
                <img src="/AQR_How_It_Works_Banner.png" alt="Illustrated banner showing the AQR course overview" width={2048} height={868} decoding="async" fetchPriority="high" loading="eager" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 92vw, 1060px" />
              </picture>
            </div>
          </div>
        </section>
        </div>
      </main>

      <footer className="aqr-footer">
        <div className="aqr-wrap aqr-footer-inner">
          <p>© 2026 Applied Quantitative Reasoning • <span className="site-footer-school">Vista PEAK Prep</span> • <a className="site-footer-link" href="/contact">Contact</a></p>
        </div>
      </footer>
    </div>
  );
}

export default AQR;

