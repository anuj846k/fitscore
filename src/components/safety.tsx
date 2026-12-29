import Link from "next/link";
import { STOP_RULE } from "@/lib/safety";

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
