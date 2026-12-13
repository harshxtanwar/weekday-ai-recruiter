import { IC_QUESTIONS, type Answers, type IcKey, type Prep, type TalkStep } from "./ic";

const IC_KEYS = new Set<string>(IC_QUESTIONS.map((q) => q.key));

/** Fields a step is responsible for that we can actually check. */
function checks(step: TalkStep, prep: Prep): ((a: Answers) => boolean)[] {
  return step.covers.flatMap((c) => {
    if (IC_KEYS.has(c)) return [(a: Answers) => !!a[c as IcKey]?.value];
    if (c.startsWith("extra:")) {
      const q = c.slice(6).trim();
      return [(a: Answers) => !!a.extra?.[q]?.value];
    }
    if (c === "probe" && prep.gaps[0]) return [(a: Answers) => !!a.extra?.[prep.gaps[0].question]?.value];
    return [];
  });
}

export type StepState = "done" | "partial" | "todo";

/**
 * Progress through the talk track. A step with nothing checkable (opener, close)
 * counts as done once any later step has started.
 */
export function trackProgress(prep: Prep, answers: Answers): StepState[] {
  const steps = prep.talkTrack ?? [];
  const raw = steps.map((s) => {
    const cs = checks(s, prep);
    if (!cs.length) return null;
    const n = cs.filter((f) => f(answers)).length;
    return n === cs.length ? "done" : n > 0 ? "partial" : "todo";
  });
  const lastTouched = raw.reduce((acc: number, s, i) => (s === "done" || s === "partial" ? i : acc), -1);
  return raw.map((s, i) => s ?? (i < lastTouched ? "done" : "todo"));
}

/** Index of the step the caller should be on: the first one not done. */
export function currentStep(states: StepState[]): number {
  const i = states.findIndex((s) => s !== "done");
  return i === -1 ? states.length : i;
}
