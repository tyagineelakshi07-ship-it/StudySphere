// Decorative thin line-art drawing (SVG). It only adds visual texture,
// so it is hidden from screen readers with aria-hidden.
// "type" picks which drawing to show.

const DOODLE_PATHS = {
  laptop: (
    <>
      <rect x="10" y="14" width="44" height="28" rx="3" />
      <path d="M6 46h52l-4 6H10z" />
      <circle cx="32" cy="28" r="7" opacity="0.7" />
      <path d="M28 28l3 3 6-6" opacity="0.7" />
    </>
  ),

  coffee: (
    <>
      <path d="M14 24h28v16a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10z" />
      <path d="M42 28h5a6 6 0 0 1 0 12h-5" />
      <path d="M20 18c-1-3 2-4 1-7" opacity="0.7" />
      <path d="M28 18c-1-3 2-4 1-7" opacity="0.7" />
      <path d="M36 18c-1-3 2-4 1-7" opacity="0.7" />
    </>
  ),
  books: (
    <>
      <rect x="8" y="38" width="40" height="8" rx="1.5" />
      <rect x="12" y="30" width="34" height="8" rx="1.5" />
      <rect x="10" y="22" width="30" height="8" rx="1.5" />
    </>
  ),
  openBook: (
    <>
      <path d="M32 16c-5-4-14-5-22-3v34c8-2 17-1 22 3" />
      <path d="M32 16c5-4 14-5 22-3v34c-8-2-17-1-22 3" />
      <path d="M32 16v37" />
      <path d="M14 22c5-1.5 10-1.5 14 0" opacity="0.6" />
      <path d="M14 30c5-1.5 10-1.5 14 0" opacity="0.6" />
      <path d="M36 22c4-1.5 9-1.5 14 0" opacity="0.6" />
      <path d="M36 30c4-1.5 9-1.5 14 0" opacity="0.6" />
    </>
  ),
  plant: (
    <>
      <path d="M18 40h28l-3 16H21z" />
      <path d="M32 40V22" />
      <path d="M32 30c0-8-8-12-14-11 0 8 6 13 14 11z" />
      <path d="M32 26c1-7 8-10 13-9 0 7-5 11-13 9z" />
    </>
  ),
  notebook: (
    <>
      <rect x="14" y="10" width="34" height="44" rx="3" />
      <path d="M14 18h34M14 46h34" opacity="0.5" />
      <circle cx="10" cy="16" r="2" />
      <circle cx="10" cy="26" r="2" />
      <circle cx="10" cy="36" r="2" />
      <circle cx="10" cy="46" r="2" />
      <path d="M22 28h18M22 34h14" opacity="0.6" />
    </>
  ),
  lightbulb: (
    <>
      <path d="M32 8a16 16 0 0 0-9 29c2 1.5 3 3 3 5h12c0-2 1-3.5 3-5a16 16 0 0 0-9-29z" />
      <path d="M26 48h12M28 53h8" />
      <path d="M32 16v14M27 25l10 6M37 25l-10 6" opacity="0.6" />
    </>
  ),
  rocket: (
    <>
      <path d="M32 6c8 6 10 18 8 28l-8 6-8-6c-2-10 0-22 8-28z" />
      <circle cx="32" cy="20" r="4" opacity="0.7" />
      <path d="M24 30l-8 4 4 10" />
      <path d="M40 30l8 4-4 10" />
      <path d="M28 40l-2 12 6-4 6 4-2-12" />
    </>
  ),
  stars: (
    <>
      <path d="M20 8l2.4 6.6L28 17l-5.6 2.4L20 26l-2.4-6.6L12 17l5.6-2.4z" />
      <path d="M46 24l1.6 4.4L52 30l-4.4 1.6L46 36l-1.6-4.4L40 30l4.4-1.6z" opacity="0.75" />
      <path d="M40 46l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2z" opacity="0.6" />
    </>
  ),
  planet: (
    <>
      <circle cx="30" cy="32" r="12" />
      <ellipse cx="30" cy="32" rx="22" ry="6.5" transform="rotate(-18 30 32)" />
      <circle cx="24" cy="27" r="1.6" opacity="0.7" />
    </>
  ),
  target: (
    <>
      <circle cx="32" cy="32" r="18" />
      <circle cx="32" cy="32" r="11" opacity="0.7" />
      <circle cx="32" cy="32" r="4" opacity="0.7" />
    </>
  ),
};

function Doodle({ type, className = "", style, size = 64 }) {
  const svgProps = {
    viewBox: "0 0 64 64",
    width: size,
    height: size,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  return (
    <div className={`doodle ${className}`} style={style} aria-hidden="true">
      <svg {...svgProps}>{DOODLE_PATHS[type]}</svg>
    </div>
  );
}

export default Doodle;
