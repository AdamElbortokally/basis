import type { CSSProperties } from "react";

// Skeleton screens: grey blocks shaped like the content that is loading, so the layout is visible before
// the data arrives (and nothing jumps when it does). Decorative only: screen readers get the real status
// text from the caller (role="status"), so every block here is aria-hidden. The shimmer is CSS and is turned
// off by prefers-reduced-motion (app/globals.css, "Skeleton screens").

const bar = (w: string, h = 12, extra?: CSSProperties): CSSProperties => ({ width: w, height: h, ...extra });

/** Find My Phone: the priority chips, then three result rows (score, name, two lines). */
export function MatcherSkeleton() {
  return (
    <div className="skeleton-wrap" aria-hidden="true">
      <div className="skeleton-row">
        {[84, 104, 72, 96, 88, 76].map((w, i) => (
          <span key={i} className="skeleton skeleton-chip" style={bar(`${w}px`, 34)} />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton-card">
          <span className="skeleton skeleton-block" style={bar("56px", 56)} />
          <div className="skeleton-stack">
            <span className="skeleton skeleton-line" style={bar(i === 1 ? "46%" : "58%", 16)} />
            <span className="skeleton skeleton-line" style={bar("82%")} />
            <span className="skeleton skeleton-line" style={bar("64%")} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Upgrade check: two pickers side by side, then a few comparison rows. */
export function UpgradeSkeleton() {
  return (
    <div className="skeleton-wrap" aria-hidden="true">
      <div className="skeleton-row">
        <span className="skeleton skeleton-block" style={bar("min(320px,100%)", 44)} />
        <span className="skeleton skeleton-block" style={bar("min(320px,100%)", 44)} />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton-stack skeleton-rowline">
          <span className="skeleton skeleton-line" style={bar("30%", 14)} />
          <span className="skeleton skeleton-line" style={bar(`${70 - i * 8}%`)} />
        </div>
      ))}
    </div>
  );
}

/** An answer being written: a headline line and a few bullet lines. */
export function AnswerSkeleton() {
  return (
    <div className="skeleton-stack skeleton-answer" aria-hidden="true">
      <span className="skeleton skeleton-line" style={bar("70%", 14)} />
      <span className="skeleton skeleton-line" style={bar("92%")} />
      <span className="skeleton skeleton-line" style={bar("86%")} />
      <span className="skeleton skeleton-line" style={bar("54%")} />
    </div>
  );
}
