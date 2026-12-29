import { getRoute, SITE_ORIGIN } from "./routeRegistry";
import { GRADE_TRACKER_YOUTUBE_URL, GRADE_TRACKER_YOUTUBE_TITLE } from "./gradeTrackerVideo";
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const COURSE_ID = `${SITE_ORIGIN}/#course`;

type JsonLd = Record<string, unknown>;

function absoluteUrl(path: string) {
  return new URL(path, SITE_ORIGIN).href;
}

// Pure builder: returns the JSON-LD object for a route. No DOM access, so it is
// safe to call at build time (prerender) and in the browser (applyStructuredData).
export function buildStructuredData(path: string) {
  const route = getRoute(path);
  const { title, description } = route;
  const canonicalUrl = absoluteUrl(path === "/" ? "/" : path);
  const graph: JsonLd[] = [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${SITE_ORIGIN}/`,
      name: "Applied Quantitative Reasoning",
      description,
    },
    {
      "@type": "Course",
      "@id": COURSE_ID,
      name: "Applied Quantitative Reasoning",
      description:
        "A high school quantitative reasoning course using real data, evidence, uncertainty, modeling, practical decisions, and clear communication.",
      provider: {
        "@type": "EducationalOrganization",
        name: "Vista PEAK Preparatory",
      },
      url: `${SITE_ORIGIN}/course-overview`,
    },
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": COURSE_ID },
    },
  ];

  if (path === "/grade-tracker") {
    graph.push({ "@type": "VideoObject", "@id": `${canonicalUrl}#walkthrough`, name: GRADE_TRACKER_YOUTUBE_TITLE, description: "A three-minute tutorial demonstrating honest what-if grade forecasts and actual scores using the AQR grade tracker.", thumbnailUrl: absoluteUrl("/grade-tracker/grade-tracker-preview.webp"), uploadDate: "2026-12-18", duration: "PT3M10S", url: GRADE_TRACKER_YOUTUBE_URL, embedUrl: "https://www.youtube.com/embed/amafhrOgCcQ", isPartOf: { "@id": `${canonicalUrl}#webpage` } });
    graph.push({ "@type": "LearningResource", "@id": `${canonicalUrl}#resource`, name: "AQR Grade Tracker Example", description, learningResourceType: "Spreadsheet example", educationalUse: "Classroom demonstration", isAccessibleForFree: true, url: canonicalUrl });
  }

  if (path !== "/") {
    const items: JsonLd[] = [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
    ];
    if (route.parentPath) items.push({ "@type": "ListItem", position: 2, name: getRoute(route.parentPath).breadcrumbLabel, item: absoluteUrl(route.parentPath) });
    items.push({ "@type": "ListItem", position: items.length + 1, name: route.breadcrumbLabel, item: canonicalUrl });
    graph.push({ "@type": "BreadcrumbList", itemListElement: items });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function applyStructuredData(path: string) {
  const data = buildStructuredData(path);
  let element = document.head.querySelector<HTMLScriptElement>("script[data-site-jsonld]");
  if (!element) {
    element = document.createElement("script");
    element.type = "application/ld+json";
    element.dataset.siteJsonld = "true";
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(data);
}
