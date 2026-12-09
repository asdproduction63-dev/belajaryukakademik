import type { CSSProperties, ReactNode } from "react";

import type { Level, Subject } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

/**
 * Hand-drawn cover art per subject, in the level's ink with paper-filled
 * shapes (the same sticker look as the cards). Formulas follow the level, so
 * an SD maths cover reads "12 × 3" and an SMA one reads "∫ x dx".
 *
 * Motion (globals.css, "Subject art"): the pieces settle in one after another
 * once, then each answers a hover on its card in its own way: the formula card
 * straightens, the force arrow pushes, bubbles rise, the leaf sways.
 */
const FORMULA: Partial<Record<Subject, Partial<Record<Level, string>> & { default: string }>> = {
  Matematika: { SD: "12 × 3", SMP: "y = 2x + 1", SMA: "∫ x dx", default: "a² + b²" },
  Fisika: { SD: "v = s/t", SMP: "v = s/t", SMA: "F = m·a", default: "F = m·a" },
  Kimia: { default: "H₂O" },
  "Bahasa Indonesia": { default: "Aa" },
};

function formulaFor(subject: Subject, level: Level) {
  const entry = FORMULA[subject];
  return entry ? (entry[level] ?? entry.default) : null;
}

const STROKE = {
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

type Move = "tilt" | "nudge" | "rise" | "sway" | "spin" | "lift";

/**
 * One piece of a drawing: `order` staggers its entrance, `move` names what it
 * does when the card is hovered. Two groups, so the two transforms never fight.
 */
function Piece({ order, move, children }: { order: number; move?: Move; children: ReactNode }) {
  return (
    <g className="art-piece" style={{ "--i": order } as CSSProperties}>
      <g className={move ? `art-${move}` : undefined}>{children}</g>
    </g>
  );
}

/** A tilted paper card holding a formula, the shared "papan tulis" piece. */
function FormulaCard({ text, x, y, tilt = -6 }: { text: string; x: number; y: number; tilt?: number }) {
  const width = Math.min(112, 18 + text.length * 9);
  return (
    <g transform={`rotate(${tilt} ${x + width / 2} ${y + 16})`}>
      <rect x={x} y={y} width={width} height={32} rx={8} className="fill-paper" {...STROKE} />
      <text
        x={x + width / 2}
        y={y + 22}
        textAnchor="middle"
        fontSize={17}
        fontWeight={600}
        fill="currentColor"
      >
        {text}
      </text>
    </g>
  );
}

function Matematika({ formula }: { formula: string }) {
  return (
    <>
      <Piece order={0} move="lift">
        {/* Set square with its scale. */}
        <path d="M66 88 H120 V40 Z" className="fill-paper" {...STROKE} />
        <path d="M80 88 v-6 M92 88 v-6 M104 88 v-6 M120 76 h-6 M120 64 h-6" {...STROKE} strokeWidth={2} />
        <path d="M100 74 H112 V62 Z" fill="none" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={1} move="tilt">
        <FormulaCard text={formula} x={6} y={10} />
      </Piece>
      {/* Kept off the bottom-left corner, where the subject name sits. */}
      <Piece order={2} move="spin">
        <path d="M44 54 v14 M37 61 h14" {...STROKE} />
      </Piece>
      <Piece order={3} move="rise">
        <path d="M38 80 h14 M45 74 v0.1 M45 86 v0.1" {...STROKE} strokeWidth={3} />
      </Piece>
    </>
  );
}

function Fisika({ formula }: { formula: string }) {
  return (
    <>
      <Piece order={0} move="tilt">
        <FormulaCard text={formula} x={8} y={8} tilt={-5} />
      </Piece>
      <Piece order={1} move="nudge">
        {/* A ball in motion, pushed by a force arrow. */}
        <path d="M14 66 h14 M8 74 h18 M14 82 h14" {...STROKE} strokeWidth={2} />
        <circle cx={46} cy={74} r={13} className="fill-paper" {...STROKE} />
        <path d="M40 68 q6 -4 12 2" fill="none" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={2} move="nudge">
        <path d="M66 74 H112 M102 64 L114 74 L102 84" fill="none" {...STROKE} strokeWidth={3} />
        <text x={86} y={64} textAnchor="middle" fontSize={15} fontWeight={600} fill="currentColor">
          F
        </text>
      </Piece>
    </>
  );
}

function Kimia({ formula }: { formula: string }) {
  return (
    <>
      <Piece order={0} move="lift">
        {/* Erlenmeyer flask, half full. */}
        <path d="M72 64 L64 82 q-2 6 4 6 h40 q6 0 4 -6 L104 64 Z" fill="currentColor" opacity={0.22} />
        <path d="M78 10 h20 M82 10 v26 L62 82 q-3 6 4 6 h44 q7 0 4 -6 L94 36 V10" fill="none" {...STROKE} />
        <path d="M70 64 h36" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={1} move="rise">
        <circle cx={84} cy={76} r={3} fill="none" {...STROKE} strokeWidth={2} />
        <circle cx={94} cy={70} r={2} fill="none" {...STROKE} strokeWidth={2} />
        <circle cx={88} cy={28} r={3} fill="none" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={2} move="tilt">
        <FormulaCard text={formula} x={6} y={40} tilt={-8} />
      </Piece>
    </>
  );
}

function Biologi() {
  return (
    <>
      <Piece order={0} move="lift">
        {/* DNA double helix with its rungs. */}
        <path d="M78 6 C110 22 78 38 110 54 C78 70 110 86 78 92" fill="none" {...STROKE} />
        <path d="M110 6 C78 22 110 38 78 54 C110 70 78 86 110 92" fill="none" {...STROKE} />
        <path d="M86 14 h16 M88 46 h12 M86 62 h16 M88 82 h12" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={1} move="sway">
        {/* A leaf with its veins. */}
        <path d="M12 84 C10 52 34 34 62 30 C62 60 44 82 12 84 Z" className="fill-paper" {...STROKE} />
        <path d="M12 84 L54 40 M28 66 h14 M36 56 l2 -12" fill="none" {...STROKE} strokeWidth={2} />
      </Piece>
    </>
  );
}

function Ipa() {
  return (
    <>
      <Piece order={0} move="lift">
        {/* A magnifying glass... */}
        <circle cx={50} cy={44} r={30} className="fill-paper" {...STROKE} />
        <path d="M72 66 L100 92" {...STROKE} strokeWidth={6} />
      </Piece>
      <Piece order={1} move="sway">
        {/* ...over a sprout. */}
        <path d="M50 64 V40" {...STROKE} />
        <path d="M50 46 C38 46 32 38 32 30 C42 30 50 36 50 46 Z" fill="currentColor" opacity={0.25} {...STROKE} strokeWidth={2} />
        <path d="M50 40 C62 40 68 32 68 24 C58 24 50 30 50 40 Z" fill="currentColor" opacity={0.25} {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={2} move="spin">
        {/* A little atom beside it. */}
        <ellipse cx={104} cy={22} rx={16} ry={6} fill="none" {...STROKE} strokeWidth={2} />
        <ellipse cx={104} cy={22} rx={16} ry={6} fill="none" {...STROKE} strokeWidth={2} transform="rotate(60 104 22)" />
        <ellipse cx={104} cy={22} rx={16} ry={6} fill="none" {...STROKE} strokeWidth={2} transform="rotate(-60 104 22)" />
        <circle cx={104} cy={22} r={2.5} fill="currentColor" />
      </Piece>
    </>
  );
}

function BahasaIndonesia({ formula }: { formula: string }) {
  return (
    <>
      <Piece order={0} move="lift">
        {/* An open book. */}
        <path d="M64 40 C52 32 36 32 22 36 V86 C36 82 52 82 64 90 Z" className="fill-paper" {...STROKE} />
        <path d="M64 40 C76 32 92 32 106 36 V86 C92 82 76 82 64 90 Z" className="fill-paper" {...STROKE} />
        <path d="M32 50 h22 M32 60 h22 M32 70 h16 M74 50 h22 M74 60 h22 M74 70 h16" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={1} move="sway">
        {/* A pencil leaning on it. */}
        <path d="M96 30 L118 8 L124 14 L102 36 L94 38 Z" className="fill-paper" {...STROKE} strokeWidth={2} />
      </Piece>
      <Piece order={2} move="tilt">
        <FormulaCard text={formula} x={8} y={4} tilt={-8} />
      </Piece>
    </>
  );
}

function BahasaInggris() {
  return (
    <>
      <Piece order={0} move="tilt">
        <path d="M10 10 h66 q8 0 8 8 v22 q0 8 -8 8 H34 l-12 10 v-10 h-12 q-8 0 -8 -8 V18 q0 -8 8 -8 Z" className="fill-paper" {...STROKE} />
        <text x={43} y={35} textAnchor="middle" fontSize={17} fontWeight={600} fill="currentColor">
          Hello!
        </text>
      </Piece>
      <Piece order={1} move="rise">
        <path d="M118 52 H62 q-8 0 -8 8 v16 q0 8 8 8 h34 l12 8 v-8 h10 q8 0 8 -8 V60 q0 -8 -8 -8 Z" fill="currentColor" opacity={0.18} />
        <path d="M118 52 H62 q-8 0 -8 8 v16 q0 8 8 8 h34 l12 8 v-8 h10 q8 0 8 -8 V60 q0 -8 -8 -8 Z" fill="none" {...STROKE} />
        <text x={90} y={74} textAnchor="middle" fontSize={15} fontWeight={600} fill="currentColor">
          A B C
        </text>
      </Piece>
    </>
  );
}

export function SubjectArt({
  subject,
  level,
  className,
}: {
  subject: Subject;
  level: Level;
  className?: string;
}) {
  const formula = formulaFor(subject, level) ?? "";
  const art: Record<Subject, ReactNode> = {
    Matematika: <Matematika formula={formula} />,
    IPA: <Ipa />,
    Fisika: <Fisika formula={formula} />,
    Kimia: <Kimia formula={formula} />,
    Biologi: <Biologi />,
    "Bahasa Indonesia": <BahasaIndonesia formula={formula} />,
    "Bahasa Inggris": <BahasaInggris />,
  };
  return (
    <svg
      viewBox="0 0 128 96"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      focusable="false"
      className={cn("subject-art font-display", className)}
    >
      {art[subject]}
    </svg>
  );
}
