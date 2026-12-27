import { toggle } from "@/components/camera/camera-copy";
import type { CoachChoice } from "@/components/camera/use-coach-voice";
import { COACH_IDS, COACHES } from "@/lib/coach/coaches";
import { LANGUAGE_IDS } from "@/lib/languages/languages";

const OPTIONS: { id: CoachChoice; label: string }[] = [...COACH_IDS.map((id) => ({ id, label: COACHES[id].name })), { id: "off", label: "Off" }];

/** Chooses who talks during the exercise, or silence. */
export function CoachPicker({ choice, failed, onChoose }: { choice: CoachChoice; failed: boolean; onChoose: (c: CoachChoice) => void }) {
  return (
    <fieldset>
      <legend className="font-semibold">Coach voice</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {OPTIONS.map((o) => (
          <button key={o.id} type="button" className={toggle(choice === o.id)} aria-pressed={choice === o.id} onClick={() => onChoose(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
      {choice === "calm" && <p className="mt-2 text-sm text-muted">Speaks {LANGUAGE_IDS.length} languages. Choose yours under “How to do it”.</p>}
      {choice === "ustad" && <p className="mt-2 text-sm text-muted">Hindi with a little Punjabi. Strict on form, generous with the jokes.</p>}
      {failed && <p className="mt-2 text-sm text-muted">The coach voice could not load. Counting still works.</p>}
    </fieldset>
  );
}
