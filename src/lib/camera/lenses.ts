export type Facing = "environment" | "user";

/** TypeScript does not list `zoom` for cameras yet. */
export type ZoomCapabilities = { zoom?: { min?: number; max?: number } };

/** The zoom buttons to show: the widest view, 1x and 2x, but only what this camera can do. */
export function zoomSteps({ zoom }: ZoomCapabilities): number[] {
  const { min = 1, max = 1 } = zoom ?? {};
  const steps = [...(min < 1 ? [min] : []), 1, 2].filter((step) => step >= min && step <= max);
  return steps.length > 1 ? steps : [];
}

export const zoomLabel = (step: number) => `${Math.round(step * 10) / 10}x`;

/** Only the name of a camera says on which side of the phone it is, for example "camera2 2, facing back". */
const SIDE: Record<Facing, RegExp> = { environment: /\b(back|rear)\b/i, user: /\bfront\b/i };

/**
 * Chrome on Android cannot zoom out to the wide lens: there, each lens is a camera of its own.
 * Returns the next one on the same side, or null when there is only one.
 */
export function nextLens(devices: Pick<MediaDeviceInfo, "kind" | "label" | "deviceId">[], currentId: string | undefined, facing: Facing): string | null {
  const lenses = devices.filter((d) => d.kind === "videoinput" && SIDE[facing].test(d.label));
  if (lenses.length < 2) return null;
  return lenses[(lenses.findIndex((d) => d.deviceId === currentId) + 1) % lenses.length].deviceId;
}
