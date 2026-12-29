import { notFound } from "next/navigation";
import { AppCamera } from "@/components/app/app-camera";
import { EXERCISE_IDS, isExerciseId } from "@/lib/pose/exercises";

/** The app always opens this page by itself, so there is no navigation that has to feel instant. */
export const instant = false;

export function generateStaticParams() {
  return EXERCISE_IDS.map((exercise) => ({ exercise }));
}

export default async function AppCameraPage({ params }: PageProps<"/app/camera/[exercise]">) {
  const { exercise } = await params;
  if (!isExerciseId(exercise)) notFound();
  return <AppCamera id={exercise} />;
}
