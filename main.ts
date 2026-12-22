// One Egg, One Seriously Upgraded Breakfast
// Judge order: on-brief (one egg, one smart addition/trick) > instant
// craving > simplicity > flavour punch > smart/effective trick.
// Gate: UTF-8 text, 1..199 chars; the brief asks for <=180, no URLs or
// hashtags, G-rated. This program scores a small bank of original
// candidates deterministically and writes the winner to /output/entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  additions: number; // distinct added ingredients / tricks claimed
  craving: number; // 0..10 sensory pull: texture, temperature, yolk
  flavour: number; // 0..10 punch beyond plain egg
  smart: number; // 0..10 how clever yet effective the single move is
};

const BANK: Candidate[] = [
  {
    text: "Fry one egg on a scatter of Parmesan until the cheese becomes a lacy, golden, crisp skirt around the runny yolk: salty, molten, unforgettable.",
    additions: 1, craving: 10, flavour: 9, smart: 10,
  },
  {
    text: "Fry one egg in a spoonful of chili crisp until the white's edges frizzle, then spoon the crunchy, garlicky oil over the runny yolk.",
    additions: 1, craving: 9, flavour: 10, smart: 8,
  },
  {
    text: "Whisk one egg with a teaspoon of miso, scramble it low and slow, and stop while it is still glossy: deep, savoury, almost custardy.",
    additions: 1, craving: 8, flavour: 9, smart: 9,
  },
  {
    text: "Crack one egg into sizzling pesto and fry until the basil oil crisps the edges; the yolk turns rich, herby and bright.",
    additions: 1, craving: 8, flavour: 9, smart: 7,
  },
  {
    text: "Melt crumbled feta in the pan, crack one egg into its salty pool, and fry until the cheese browns at the edges and the yolk stays jammy.",
    additions: 1, craving: 9, flavour: 8, smart: 8,
  },
  {
    text: "Brown a knob of butter until it smells nutty, fry one egg in it, and baste the white so the yolk stays liquid gold.",
    additions: 1, craving: 9, flavour: 8, smart: 8,
  },
  {
    text: "Steam one egg under a lid with a splash of water for exactly one minute: a set, silky white around a yolk that pours like sauce.",
    additions: 1, craving: 7, flavour: 5, smart: 9,
  },
  {
    text: "Fold one beaten egg through hot leftover rice in the pan until every grain is glossy and the curds stay soft and golden.",
    additions: 1, craving: 7, flavour: 6, smart: 7,
  },
  {
    text: "Dust one fried egg with smoked paprika while the yolk is still runny, so each bite tastes warm, smoky and faintly sweet.",
    additions: 1, craving: 7, flavour: 8, smart: 6,
  },
  {
    text: "Put cheese, avocado and hot sauce on toast, add a fried egg, and finish with herbs for a loaded breakfast.",
    additions: 4, craving: 8, flavour: 8, smart: 3,
  },
];

const SENSORY = ["crisp", "lacy", "golden", "runs", "runny", "molten",
  "frizzle", "crunchy", "glossy", "jammy", "silky", "sizzling", "liquid"];

function score(c: Candidate): number {
  const t = c.text.toLowerCase();
  // Hard brief checks first: one egg named, length within the brief,
  // no URL or hashtag, and exactly one addition or trick.
  if (!/\b(one|an?)\s+(\w+\s+)?egg\b/.test(t)) return -Infinity;
  if (c.text.length > 180 || /https?:|www\.|#/.test(t)) return -Infinity;
  if (c.additions !== 1) return -Infinity;

  const sensoryHits = SENSORY.filter((w) => t.includes(w)).length;
  const words = c.text.split(/\s+/).length;
  // Simplicity: fewer words and fewer commas (steps) read as quicker.
  const simplicity = Math.max(0, 10 - Math.max(0, words - 24) * 0.35
    - Math.max(0, (c.text.match(/,/g) ?? []).length - 2) * 0.6);

  // Weights follow the judge's stated order: craving first, then
  // simplicity, then flavour punch, then smartness of the trick.
  return c.craving * 4 + sensoryHits * 1.2 + simplicity * 2.5
    + c.flavour * 2 + c.smart * 1.5;
}

const ranked = BANK
  .map((c) => ({ c, s: score(c) }))
  .sort((a, b) => b.s - a.s || a.c.text.length - b.c.text.length);

const winner = ranked[0].c.text;

// Validate against the gate (1..199 chars, non-blank UTF-8) and the
// stricter 180-char brief before writing anything.
const chars = [...winner].length;
if (chars < 1 || chars > 199 || chars > 180 || winner.trim().length === 0) {
  throw new Error(`winner outside gate: ${chars} chars`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner, "utf8");
console.log(`winner (${chars} chars, score ${ranked[0].s.toFixed(2)}): ${winner}`);
for (const r of ranked) {
  console.log(`  ${r.s === -Infinity ? "  DQ " : r.s.toFixed(2).padStart(6)}  ${r.c.text.slice(0, 72)}...`);
}
