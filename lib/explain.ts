// Explains a match in the visitor's own words: "You said 'dies by 3pm' → measured 15h 32m of active use".
// Uses only computed scores and the factor values on file — never adds claims of its own.
import { GROUPS } from "./rubrics.ts";
import { scorePhone } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export interface Reason {
  id: PriorityId;
  name: string;
  weight: number;
  /** What the visitor wrote that made this matter, if anything. */
  trigger?: string;
  /** Short verdict: "9.0/10", "provisional", "not measured yet". */
  scoreText: string;
  /** Plain-language evidence line. */
  detail: string;
  tone: "good" | "ok" | "weak" | "unknown";
}

export function reasonsFor(phone: PhoneData, selection: Partial<Record<PriorityId, number>>, triggers: Partial<Record<PriorityId, string>> = {}): Reason[] {
  const s = scorePhone(phone);
  return (Object.entries(selection) as [PriorityId, number][])
    .filter(([, w]) => w > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id, weight]) => {
      const g = s.groups[id];
      const name = GROUPS[id].name;
      if (g.score === null)
        return { id, name, weight, trigger: triggers[id], scoreText: "not measured yet", detail: `Basis has no verified ${name.toLowerCase()} evidence for this phone yet.`, tone: "unknown" as const };
      const counted = g.factors.filter((f) => f.counted).sort((a, b) => b.weight - a.weight);
      // Lead with the heaviest evidenced factor (usually the independent test), then the next one.
      const facts = counted.slice(0, 2).map((f) => `${f.definition.name}: ${f.entry!.value}`);
      if (g.provisional)
        return {
          id, name, weight, trigger: triggers[id],
          scoreText: `provisional ${g.score.toFixed(1)}`,
          detail: `Only ${g.coverage}% of the evidence is in, so this isn't counted. What's known — ${facts.join(" · ")}.`,
          tone: "unknown" as const,
        };
      const score = g.confident as number;
      return {
        id, name, weight, trigger: triggers[id],
        scoreText: `${score.toFixed(1)}/10`,
        detail: facts.join(" · ") + ".",
        tone: score >= 7.5 ? ("good" as const) : score >= 5.5 ? ("ok" as const) : ("weak" as const),
      };
    });
}
