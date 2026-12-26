import Link from "next/link";

export const STOP_RULE = "Stop if you feel pain, chest pressure or dizziness.";

export const DOCTOR_RULE =
  "Ask a doctor first if you have a heart or lung problem, high blood pressure, an injury or a recent operation, if you are pregnant, or if you have not exercised for a long time.";

/** The short warning under every exercise. */
export function StopNote() {
  return (
    <p className="mt-4 text-sm text-muted">
      {STOP_RULE}{" "}
      <Link href="/disclaimer" className="underline underline-offset-4 hover:text-text">
        Safety and disclaimer
      </Link>
    </p>
  );
}
