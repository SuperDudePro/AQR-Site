import { useEffect, useState } from "react";
import AQR from "./AQR";
import GradeTracker from "./GradeTracker";
import ClassroomPosters from "./ClassroomPosters";
import ContactPage from "./ContactPage";
import CourseOverview from "./CourseOverview";
import QuarterDetail from "./QuarterDetail";
import ResourceLibrary from "./ResourceLibrary";
import StudentGuide from "./StudentGuide";
import VocabularyPage from "./VocabularyPage";
import VocabularyArcade from "./VocabularyArcade";
import WhyAQR from "./WhyAQR";
import WhyAI from "./WhyAI";
import { getRoute, normalizeRoute, publicRoutes, SITE_ORIGIN, type Page } from "./routeRegistry";

export type RouteState = { page: Page; path: string };
const GA_TRACKING_ID = "G-L6Y4XCS8L7";
const TRACKED_HOSTS = new Set(["appliedquantitativereasoning.com", "www.appliedquantitativereasoning.com"]);
let analyticsInitialized = false;
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }
function legacyHashToUrl(hash: string) { return hash.startsWith("#/") ? new URL(hash.slice(1), window.location.origin) : null; }
const publicPaths = new Set(publicRoutes.map(({ path }) => path));
function getRouteState(): RouteState {
  const legacyUrl = legacyHashToUrl(window.location.hash);
  const requestedPath = normalizeRoute(legacyUrl?.pathname ?? window.location.pathname);
  // The lab is temporarily unpublished; cached legacy hash links must not open it.
  const path = requestedPath === "/data-detective" ? "/resources" : requestedPath;
  if (legacyUrl || requestedPath !== path) window.history.replaceState({}, "", `${path}${legacyUrl?.search || window.location.search}${legacyUrl?.hash || ""}`);
  return { page: getRoute(path).page, path };
}
function ensureGoogleAnalytics() {
  if (analyticsInitialized) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag(...args: unknown[]) { window.dataLayer?.push(args); };
  window.gtag("js", new Date());
  window.gtag("config", GA_TRACKING_ID, { send_page_view: false, page_location: SITE_ORIGIN + getRoute(window.location.pathname).path, page_referrer: "", allow_google_signals: false, allow_ad_personalization_signals: false });
  analyticsInitialized = true;
}
function trackPageView(route: RouteState) {
  if (!TRACKED_HOSTS.has(window.location.hostname.toLowerCase())) return;
  ensureGoogleAnalytics();
  window.gtag?.("event", "page_view", { page_title: document.title, page_path: getRoute(route.path).path, page_location: SITE_ORIGIN + getRoute(route.path).path, page_referrer: "", aqr_section: route.page });
}
function upsertMeta(name: string, content: string) {
  let meta = document.querySelector(`meta[name='${name}']`) as HTMLMetaElement | null;
  if (!meta) { meta = document.createElement("meta"); meta.name = name; document.head.appendChild(meta); }
  meta.content = content;
}
function upsertProperty(property: string, content: string) {
  let meta = document.querySelector(`meta[property='${property}']`) as HTMLMetaElement | null;
  if (!meta) { meta = document.createElement("meta"); meta.setAttribute("property", property); document.head.appendChild(meta); }
  meta.content = content;
}
function rewriteLegacyLinks() {
  document.querySelectorAll<HTMLAnchorElement>("a[href^='#/']").forEach((anchor) => { const href = anchor.getAttribute("href"); if (href) { const url = legacyHashToUrl(href); if (url) anchor.setAttribute("href", normalizeRoute(url.pathname) + url.search + url.hash); } });
}
function setChrome(route: RouteState) {
  const meta = getRoute(route.path);
  document.title = meta.title;
  upsertMeta("description", meta.description);
  let canonical = document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
  if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
  canonical.href = `${SITE_ORIGIN}${route.path === "/" ? "/" : route.path}`;
  upsertProperty("og:url", canonical.href);
  upsertProperty("og:title", meta.title);
  upsertProperty("og:description", meta.description);
  upsertMeta("twitter:title", meta.title);
  upsertMeta("twitter:description", meta.description);
}
function App() {
  const [route, setRoute] = useState<RouteState>(() => getRouteState());
  useEffect(() => {
    let previousPath = getRouteState().path;
    let frame = 0;
    let lastAppliedUrl = "";
    const applyRoute = () => {
      const nextRoute = getRouteState();
      const currentUrl = window.location.pathname + window.location.search + window.location.hash;
      if (currentUrl === lastAppliedUrl) return;
      lastAppliedUrl = currentUrl;
      const changedPath = nextRoute.path !== previousPath;
      previousPath = nextRoute.path;
      setRoute(nextRoute); setChrome(nextRoute); trackPageView(nextRoute);
      const fragment = window.location.hash.slice(1);
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          rewriteLegacyLinks();
          let target: HTMLElement | null = null;
          if (fragment) {
            try { target = document.getElementById(decodeURIComponent(fragment)); } catch { /* malformed fragment */ }
          }
          if (target) target.scrollIntoView({ block: "start", behavior: "auto" });
          else if (changedPath) window.scrollTo({ top: 0, behavior: "auto" });
          if (changedPath) {
            const destination = target ?? document.querySelector("main");
            if (destination instanceof HTMLElement) {
              if (!destination.hasAttribute("tabindex")) destination.setAttribute("tabindex", "-1");
              destination.focus({ preventScroll: true });
            }
          }
        });
      });
    };
    const handleInternalLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a") as HTMLAnchorElement | null;
      const href = anchor?.getAttribute("href");
      if (!href || !anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target.toLowerCase() !== "_self")) return;
      const url = legacyHashToUrl(href) ?? (href.startsWith("/") && !href.startsWith("//") ? new URL(href, window.location.origin) : null);
      if (!url) return;
      const nextPath = normalizeRoute(url.pathname);
      // Static documents, downloads, and unknown URLs keep native browser navigation.
      if (!publicPaths.has(nextPath) && nextPath !== "/data-detective") return;
      event.preventDefault();
      const next = nextPath + url.search + url.hash;
      if (next !== window.location.pathname + window.location.search + window.location.hash) window.history.pushState({}, "", next);
      applyRoute();
    };
    applyRoute();
    window.addEventListener("popstate", applyRoute); window.addEventListener("hashchange", applyRoute); document.addEventListener("click", handleInternalLink);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("popstate", applyRoute); window.removeEventListener("hashchange", applyRoute); document.removeEventListener("click", handleInternalLink); };
  }, []);
  useEffect(() => { window.requestAnimationFrame(rewriteLegacyLinks); }, [route.path]);
  return pageElement(route);
}

// Pure route -> element mapping. Shared by the client (App) and the build-time
// prerender so both always agree on which component renders for a given path.
// eslint-disable-next-line react-refresh/only-export-components
export function pageElement(route: RouteState) {
  if (route.page === "why") return <WhyAQR />;
  if (route.page === "ai") return <WhyAI />;
  if (route.page === "overview") return <CourseOverview />;
  if (route.page === "guide") return <StudentGuide />;
  if (route.page === "vocabulary") return <VocabularyPage />;
  if (route.page === "vocabArcade") return <VocabularyArcade />;
  if (route.page === "vocabCore") return <VocabularyPage section="core" />;
  if (route.page === "vocabQ1") return <VocabularyPage section="q1" />;
  if (route.page === "vocabQ2") return <VocabularyPage section="q2" />;
  if (route.page === "vocabQ3") return <VocabularyPage section="q3" />;
  if (route.page === "vocabQ4") return <VocabularyPage section="q4" />;
  if (route.page === "posters") return <ClassroomPosters currentHash={`#${route.path}`} />;
  if (route.page === "resources") return <ResourceLibrary />;
  if (route.page === "gradeTracker") return <GradeTracker />;
  if (route.page === "contact") return <ContactPage />;
  if (route.page === "q1") return <QuarterDetail quarter="q1" />;
  if (route.page === "q2") return <QuarterDetail quarter="q2" />;
  if (route.page === "q3") return <QuarterDetail quarter="q3" />;
  if (route.page === "q4") return <QuarterDetail quarter="q4" />;
  return <AQR />;
}
export default App;
