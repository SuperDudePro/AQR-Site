import type { MouseEventHandler } from "react";
import ResponsiveNav from "./ResponsiveNav";
import "./PrimaryNav.css";

type PrimaryNavProps = {
  className: string;
  ariaLabel: string;
  currentPath?: "/why-aqr" | "/course-overview" | "/student-guide" | "/resources";
  onNavigateWhy?: MouseEventHandler<HTMLAnchorElement>;
  onNavigateOverview?: MouseEventHandler<HTMLAnchorElement>;
};

/** The main destinations for content pages. Deep links belong in their related content. */
export default function PrimaryNav({
  className,
  ariaLabel,
  currentPath,
  onNavigateWhy,
  onNavigateOverview,
}: PrimaryNavProps) {
  return (
    <ResponsiveNav className={`${className} aqr-primary-nav`} ariaLabel={ariaLabel}>
      <a href="/why-aqr" onClick={onNavigateWhy} aria-current={currentPath === "/why-aqr" ? "page" : undefined}>Why AQR</a>
      <a href="/course-overview" onClick={onNavigateOverview} aria-current={currentPath === "/course-overview" ? "page" : undefined}>Course Overview</a>
      <a href="/student-guide" aria-current={currentPath === "/student-guide" ? "page" : undefined}>Student Guide</a>
      <a href="/resources" aria-current={currentPath === "/resources" ? "page" : undefined}>Resources</a>
    </ResponsiveNav>
  );
}
