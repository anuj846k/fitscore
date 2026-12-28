/**
 * Lets each visitor ask `max` times in `windowMs`. It counts in the memory of one server, so it
 * stops one person who asks again and again, not an attack from many servers.
 */
export function createLimit(max: number, windowMs: number) {
  const visits = new Map<string, number[]>();
  return (visitor: string, nowMs: number): boolean => {
    for (const [key, times] of visits) if (nowMs - times.at(-1)! >= windowMs) visits.delete(key);
    const recent = (visits.get(visitor) ?? []).filter((time) => nowMs - time < windowMs);
    if (recent.length >= max) return false;
    visits.set(visitor, [...recent, nowMs]);
    return true;
  };
}
