import { IC_QUESTIONS, requiredKeys, type Answers, type IcKey, type Prep, type TalkStep } from "./ic";

const IC_KEYS = new Set<string>(IC_QUESTIONS.map((q) => q.key));

/** Checks for the fields a step must collect. Only required fields count (SOP), so optional ones never block a step. */
function checks(step: TalkStep, prep: Prep, required: Set<IcKey>, extras: Set<string>): ((a: Answers) => boolean)[] {
  return step.covers.flatMap((c) => {
    if (IC_KEYS.has(c)) return required.has(c as IcKey) ? [(a: Answers) => !!a[c as IcKey]?.value] : [];
    if (c.startsWith("extra:")) {
      const q = c.slice(6).trim();
      return extras.has(q) ? [(a: Answers) => !!a.extra?.[q]?.value] : [];
    }
    if (c === "probe" && prep.gaps[0]) return [(a: Answers) => !!a.extra?.[prep.gaps[0].question]?.value];
    return [];
  });
}

export type StepState = "done" | "partial" | "todo";

/**
 * Progress through the talk track. A step with nothing checkable (opener, resume check, close)
 * counts as done once any later step has been touched.
 */
export function trackProgress(prep: Prep, answers: Answers, clientExtras: string[] = []): StepState[] {
  const required = new Set(requiredKeys(answers));
  const extras = new Set(clientExtras);
  const raw = (prep.talkTrack ?? []).map((s) => {
    const cs = checks(s, prep, required, extras);
    if (!cs.length) return null;
    const n = cs.filter((f) => f(answers)).length;
    return n === cs.length ? "done" : n > 0 ? "partial" : "todo";
  });
  const lastTouched = raw.reduce((acc: number, s, i) => (s === "done" || s === "partial" ? i : acc), -1);
  return raw.map((s, i) => s ?? (i < lastTouched ? "done" : "todo"));
}

/**
 * The step to say next: the first unfinished step after the furthest one the conversation has reached.
 * Steps skipped earlier don't freeze the prompt; they show up in the "not covered" list instead.
 */
export function currentStep(states: StepState[]): number {
  const lastTouched = states.reduce((acc, s, i) => (s !== "todo" ? i : acc), -1);
  const ahead = states.findIndex((s, i) => i > lastTouched && s !== "done");
  if (ahead !== -1) return lastTouched >= 0 && states[lastTouched] === "partial" ? lastTouched : ahead;
  const any = states.findIndex((s) => s !== "done");
  return any === -1 ? states.length : any;
}
