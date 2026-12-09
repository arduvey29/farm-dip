/*
  The eight drawings of the ghee journey, one per step in data/process.ts.
  Fine single-weight line drawings in ink, drawn in when their step becomes active (.draw, pathLength 1),
  on a stage whose colour is the batch itself: milk white at the start, molten gold at the end
  (batch colours in globals.css, .journey[data-step]). Each drawing keeps at most one slow loop.
  Scroll-tied parts read --sp, the progress through the current step, set by driveJourney().
*/

const box = {
  viewBox: "0 0 200 200",
  className: "absolute inset-0 m-auto size-full",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
} as const;

/** What the batch is at each step, shown under the drawing. Same order as processSteps. */
export const batchStates = [
  "Buffalo milk",
  "Warm milk",
  "Dahi",
  "Butter rising",
  "Fresh butter",
  "Washed butter",
  "Golden ghee",
  "Strained ghee",
];

/** A stroke that draws itself in; d is the order it starts in. */
function D({ d, o = 0, className = "" }: { d: string; o?: number; className?: string }) {
  return <path d={d} pathLength={1} className={`draw ${className}`} style={{ "--o": o } as React.CSSProperties} />;
}

/** Low flame row under a pan. */
function Burner({ y = 168, o = 3 }: { y?: number; o?: number }) {
  return (
    <>
      <D o={o} d={`M64 ${y}H136`} />
      <g className="j-flame">
        <D o={o + 1} d={`M86 ${y - 4}c-4-4-3-9 0-13c3 4 4 9 0 13Z`} />
        <D o={o + 1} d={`M100 ${y - 4}c-5-5-4-11 0-16c4 5 5 11 0 16Z`} />
        <D o={o + 1} d={`M114 ${y - 4}c-4-4-3-9 0-13c3 4 4 9 0 13Z`} />
      </g>
    </>
  );
}

/** 01. Full-fat buffalo milk, in a dairy can. */
export function MilkScene() {
  return (
    <svg {...box}>
      <D o={0} d="M84 40h32a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H84a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z" />
      <D o={1} d="M88 50v10c0 10-18 12-18 26v68a6 6 0 0 0 6 6h48a6 6 0 0 0 6-6V86c0-14-18-16-18-26V50" />
      <D o={2} d="M70 96c-12 0-12 18 0 18M130 96c12 0 12 18 0 18" />
      <D o={3} d="M70 128h60M70 136h60" />
      <D o={4} className="j-drop" d="M156 70c-5 7-7 11-7 14a7 7 0 0 0 14 0c0-3-2-7-7-14Z" />
    </svg>
  );
}

/** 02. A deep pan of milk on a low flame, steaming. */
export function BoilScene() {
  return (
    <svg {...box}>
      <g className="j-steam">
        <D o={0} d="M84 80c-6-7 6-12 0-20s6-13 0-20" />
        <D o={0.4} d="M100 80c-6-7 6-12 0-20s6-13 0-20" />
        <D o={0.8} d="M116 80c-6-7 6-12 0-20s6-13 0-20" />
      </g>
      <D o={1} d="M50 94h100M56 94v32c0 14 10 20 24 20h40c14 0 24-6 24-20V94M50 94h-10M150 94h10" />
      <D o={2} d="M62 106c8-3 14 3 22 0s14 3 22 0 14 3 22 0 8 2 12 0" />
      <Burner y={168} o={3} />
    </svg>
  );
}

/** 03. Covered and left to set for 8 to 12 hours: the hand of a clock sweeps with the scroll. */
export function SetScene() {
  return (
    <svg {...box}>
      <D o={0} d="M100 20a80 80 0 1 1 0 160a80 80 0 1 1 0-160Z" className="opacity-25" />
      <path
        d="M100 20a80 80 0 1 1 0 160a80 80 0 1 1 0-160Z"
        pathLength={1}
        className="j-hours"
        strokeWidth={2.4}
      />
      <D o={1} d="M100 20v6M180 100h-6M100 180v-6M20 100h6" />
      <D o={2} d="M74 82h52M70 76h60M80 76c2-14 38-14 40 0M100 62v-4" />
      <D o={3} d="M76 82c-18 8-20 26-14 40s20 26 38 26 32-12 38-26 4-32-14-40" />
      <D o={4} d="M74 112c10 4 42 4 52 0" className="opacity-50" />
    </svg>
  );
}

/** 04. The bilona: a madhani turned back and forth in a pot of dahi. */
export function ChurnScene() {
  return (
    <svg {...box}>
      <g className="j-churn">
        <D o={0} d="M100 26v104" />
        <D o={0} d="M100 22a4 4 0 1 1 0 .1" />
        <D o={1} d="M86 52h28M86 60h28" />
      </g>
      <D o={2} d="M76 46c-6 6-6 14 0 20M124 46c6 6 6 14 0 20" className="opacity-60" />
      <D o={2} d="M66 98h68M72 98c-18 10-22 30-14 44s22 20 42 20 34-6 42-20 4-34-14-44" />
      <D o={3} d="M70 116c10-3 20 3 30 0s20 3 30 0" className="opacity-50" />
    </svg>
  );
}

/** 05. Butter lifted out with a spoon, over the bowl. */
export function CollectScene() {
  return (
    <svg {...box}>
      <g className="j-lift">
        <D o={0} d="M120 74h36" />
        <D o={0} d="M60 74h60c-2 12-14 18-30 18s-28-6-30-18Z" />
        <D o={1} d="M68 74c-2-10 6-16 14-14 4-8 18-6 20 2 8 0 10 8 8 12" />
      </g>
      <D o={2} d="M48 120h104M52 120c2 22 20 36 48 36s46-14 48-36" />
      <D o={3} d="M64 132c10-3 18 3 28 0s18 3 28 0 12 2 16 0" className="opacity-50" />
    </svg>
  );
}

/** 06. Washed in cold water: drops falling into the bowl. */
export function WashScene() {
  return (
    <svg {...box}>
      <g className="j-fall">
        <D o={0} d="M84 34c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12Z" />
        <D o={0.3} d="M116 22c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12Z" />
      </g>
      <D o={1} d="M100 82a18 18 0 1 1 0 36a18 18 0 1 1 0-36Z" />
      <D o={2} d="M44 108h112M48 108c2 28 22 48 52 48s50-20 52-48" />
      <D o={3} d="M58 122c8-4 16 4 24 0M118 122c8-4 16 4 24 0" />
      <D o={3} d="M70 136c10-3 20 3 30 0s20 3 30 0" className="opacity-50" />
    </svg>
  );
}

/** 07. Cooked gently in a wide pan until it clarifies into ghee. */
export function ClarifyScene() {
  return (
    <svg {...box}>
      <D o={0} d="M100 30c-10 14-14 22-14 30a14 14 0 0 0 28 0c0-8-4-16-14-30Z" />
      <D o={1} d="M40 104h120M46 104c6 24 26 36 54 36s48-12 54-36M40 104c-10 0-10 12-2 12M160 104c10 0 10 12 2 12" />
      <g className="j-bubbles">
        <D o={2} d="M80 116a3 3 0 1 1 0 .1" />
        <D o={2} d="M100 120a4 4 0 1 1 0 .1" />
        <D o={2} d="M120 115a2.5 2.5 0 1 1 0 .1" />
      </g>
      <Burner y={168} o={3} />
    </svg>
  );
}

/** 08. Strained through muslin into the jar, which fills as you scroll. */
export function StrainScene() {
  const inside = "M74 114c-8 4-12 10-12 18v30a8 8 0 0 0 8 8h60a8 8 0 0 0 8-8v-30c0-8-4-14-12-18Z";
  return (
    <svg {...box}>
      <defs>
        <clipPath id="jar-inside">
          <path d={inside} />
        </clipPath>
      </defs>
      <g transform="translate(0 -14)">
        <g clipPath="url(#jar-inside)">
          <rect x="60" y="114" width="80" height="58" className="j-fill" fill="currentColor" stroke="none" opacity="0.16" />
        </g>
        <D o={0} d="M56 70c22-5 66-5 88 0M60 71c6 20 26 28 40 28s34-8 40-28M56 70l-4 14M144 70l4 14" />
        <D o={1} d="M100 99v62" className="j-stream" />
        <D o={2} d="M74 104h52v10H74ZM74 114c-8 4-12 10-12 18v30a8 8 0 0 0 8 8h60a8 8 0 0 0 8-8v-30c0-8-4-14-12-18" />
      </g>
    </svg>
  );
}

export const journeyScenes = [MilkScene, BoilScene, SetScene, ChurnScene, CollectScene, WashScene, ClarifyScene, StrainScene];
